<template>
  <figure class="grafica-ciclo">
    <figcaption>
      <h3>{{ titulo }}</h3>
      <p>{{ ayuda }}</p>
    </figcaption>
    <div class="grafica-area" :style="{ height: Math.max(205, etiquetas.length * 30 + 65) + 'px' }">
      <Bar :data="datos" :options="opciones" :aria-label="titulo" role="img" />
    </div>
    <details class="grafica-datos">
      <summary>Ver valores</summary>
      <ul><li v-for="(etiqueta, i) in etiquetas" :key="i">
        {{ etiqueta }} · {{ series.map(serie => serie.nombre + ' ' + formatear(serie.valores[i] ?? 0)).join(' · ') }}
      </li></ul>
    </details>
  </figure>
</template>

<script setup lang="ts">
import { Bar } from 'vue-chartjs'
import { BarElement, CategoryScale, Chart, Legend, LinearScale, Tooltip } from 'chart.js'
import type { ChartOptions } from 'chart.js'
import { useTheme } from 'vuetify'

Chart.register(BarElement, CategoryScale, Legend, LinearScale, Tooltip)
const props = defineProps<{ titulo: string; ayuda: string; etiquetas: string[];
  series: { nombre: string; valores: number[]; color: string | string[] }[]; porcentaje?: boolean }>()
const tema = useTheme()
const moneda = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const compacto = new Intl.NumberFormat('es-HN', { notation: 'compact', maximumFractionDigits: 1 })
const formatear = (valor: number) => props.porcentaje ? valor.toFixed(2) + '%' : moneda.format(valor)
const datos = computed(() => ({
  labels: props.etiquetas,
  datasets: props.series.map(s => ({ label: s.nombre, data: s.valores, backgroundColor: s.color, borderRadius: 5, maxBarThickness: 22 })),
}))
const opciones = computed<ChartOptions<'bar'>>(() => {
  const texto = tema.current.value.colors['on-surface'] ?? '#344557'
  return {
    responsive: true, maintainAspectRatio: false, indexAxis: 'y',
    plugins: { legend: { display: props.series.length > 1, position: 'bottom', labels: { color: texto, usePointStyle: true } },
      tooltip: { callbacks: { label: item => item.dataset.label + ' · ' + formatear(Number(item.parsed.x)) } } },
    scales: { x: { beginAtZero: true, ticks: { color: texto, callback: value => compacto.format(Number(value)) + (props.porcentaje ? '%' : '') } },
      y: { grid: { display: false }, ticks: { color: texto, autoSkip: false } } },
  }
})
</script>

<style scoped>
.grafica-ciclo { min-width: 0; padding: 1.1rem; border: 1px solid rgba(var(--v-theme-on-surface), .12); border-radius: 15px; background: rgb(var(--v-theme-surface)); }
h3 { margin: 0; font-size: 1.05rem; }
p { margin: .3rem 0 .9rem; color: rgba(var(--v-theme-on-surface), .72); font-size: .86rem; }
.grafica-area { position: relative; min-width: 0; }
.grafica-datos { margin-top: .65rem; font-size: .8rem; color: rgba(var(--v-theme-on-surface), .78); }
summary { cursor: pointer; }
ul { padding-inline-start: 1.2rem; }
</style>
