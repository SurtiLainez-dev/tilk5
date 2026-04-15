<template>
  <div class="wrap page">
    <header class="top">
      <img class="logo" src="/lainez-logo.png" alt="Tilk" />
      <div>
        <div class="brand">Surtidora Lainez</div>
        <div class="sub">Tilk</div>
      </div>
    </header>

    <h1 class="title">Objetivos del Reporte</h1>
    <p class="desc">
      Este documento presenta un análisis ejecutivo y operativo de las ventas registradas durante el
      período seleccionado, con enfoque en desempeño por sucursal, colaboradores y facturación.
    </p>

    <ol class="list">
      <li>
        <b>Medir el comportamiento de ventas por modalidad de pago</b>:
        cuantificar y comparar los totales de ventas al crédito y al contado por sucursal dentro del rango de fechas seleccionado.
      </li>
      <li>
        <b>Identificar a los colaboradores con mayor aporte a los resultados</b>:
        reconocer a los vendedores/colaboradores que han contribuido con los montos más altos en ventas, para apoyar decisiones comerciales e incentivos.
      </li>
      <li>
        <b>Evaluar el desempeño de la facturación</b>:
        consolidar información de ventas facturadas por las sucursales seleccionadas y detectar tendencias relevantes (volumen, montos y participación).
      </li>
    </ol>

    <div class="meta">
      <div v-for="(item, index) in data" :key="item.tabId">
        <div class="pill">#: <b>{{ index + 1 }} - Sucursal: {{item.sucursal}} Rango: {{ item.fi || "—" }}</b> — <b>{{ item.ff || "—" }}</b></div>
      </div>
    </div>

    <footer class="foot">
      <span>Generado por Tilk</span>
      <span>{{ today }}</span>
    </footer>
  </div>
</template>

<script setup lang="ts">


defineProps<{
  data: []
}>();

const today = new Date().toISOString().slice(0, 10);
</script>

<style scoped>
.page{
  width: 8.5in;
  min-height: 11in;
  height: auto;
  background: #fff;

  page-break-after: always;
  break-after: page;
}

.wrap { padding: 18mm 14mm; color: #111827; font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial; }
.top { display: flex; gap: 10px; align-items: start; }
.logo { width: 60px; height: 60px; object-fit: contain; border-radius: 5px; background: #f3f4f6; padding: 6px; }
.brand { font-weight: 900; font-size: 16px; }
.sub { font-size: 12px; color: #6b7280; margin-top: 2px; }
.title { margin: 16mm 0 6mm; font-size: 26px; font-weight: 900; }
.desc { color: #374151; font-size: 13px; line-height: 1.55; max-width: 150mm; }
.list { margin-top: 8mm; display: grid; gap: 10px; padding-left: 18px; }
.list li { font-size: 13px; line-height: 1.55; color: #111827; }
.meta { margin-top: 14mm; display: flex; gap: 10px; flex-wrap: wrap; }
.pill { padding: 10px 12px; border: 1px solid #e5e7eb; border-radius: 5px; font-size: 12px; background: #f9fafb; }
.foot { position: absolute; left: 14mm; right: 14mm; bottom: 10mm; display: flex; justify-content: space-between; color: #9ca3af; font-size: 11px; }
</style>
