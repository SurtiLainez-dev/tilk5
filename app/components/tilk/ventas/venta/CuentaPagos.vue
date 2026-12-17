<template>
  <v-card class="pagos" variant="outlined" rounded="xl">
    <header class="pagos-top">
      <div><h2>Pagos a la cuenta</h2><p>{{ pagos.length }} pagos en el contrato</p></div>
      <v-btn v-if="enlaceCalendario" :to="enlaceCalendario" variant="text" color="primary" prepend-icon="mdi-calendar-clock" class="text-none">
        Ajustar calendario
      </v-btn>
    </header>
    <v-btn-toggle v-model="vista" mandatory variant="outlined" density="comfortable" color="primary" class="pagos-modos" aria-label="Vista de pagos">
      <v-btn value="lista" prepend-icon="mdi-format-list-bulleted">Lista</v-btn>
      <v-btn value="tabla" prepend-icon="mdi-table">Tabla</v-btn>
      <v-btn value="tablero" prepend-icon="mdi-view-column-outline">Tablero</v-btn>
    </v-btn-toggle>
    <v-list v-if="vista === 'lista'" lines="two" class="pa-0">
      <v-list-item v-for="pago in pagos" :key="pago.id" :title="pago.detalle || 'Pago de cuota'"
        :subtitle="fecha(pago.fecha_pago)" prepend-icon="mdi-calendar-outline" @click="abrir(pago)">
        <template #append><strong class="importe">{{ dinero(pago.total_pago) }}</strong><v-chip class="mx-2" size="small" :color="estado(pago).color">{{ estado(pago).nombre }}</v-chip></template>
      </v-list-item>
    </v-list>
    <v-table v-else-if="vista === 'tabla'" density="comfortable">
      <thead><tr><th>Pago</th><th>Fecha</th><th>Total</th><th>Pagado</th><th>Saldo</th><th>Estado</th></tr></thead>
      <tbody><tr v-for="pago in pagos" :key="pago.id" @click="abrir(pago)">
        <td><v-btn variant="text" class="text-none px-0" @click.stop="abrir(pago)">{{ pago.detalle || 'Pago de cuota' }}</v-btn></td>
        <td>{{ fecha(pago.fecha_pago) }}</td><td>{{ dinero(pago.total_pago) }}</td>
        <td>{{ dinero(pago.total_abonado) }}</td><td>{{ dinero(pago.saldo_actual) }}</td><td>{{ estado(pago).nombre }}</td>
      </tr></tbody>
    </v-table>
    <div v-else class="tablero">
      <section v-for="col in columnas" :key="col.id" class="columna">
        <h3>{{ col.nombre }} <v-chip size="x-small" :color="col.color">{{ col.pagos.length }}</v-chip></h3>
        <p v-if="!col.pagos.length">Sin pagos</p>
        <button v-for="pago in col.pagos" :key="pago.id" type="button" class="tarjeta" @click="abrir(pago)">
          <span>{{ pago.detalle || 'Pago de cuota' }}</span><strong class="importe">{{ dinero(col.id === 3 ? pago.total_abonado : pago.saldo_actual) }}</strong>
          <small>{{ fecha(pago.fecha_pago) }}</small>
        </button>
      </section>
    </div>
    <p v-if="!pagos.length" class="pa-4">No hay pagos registrados.</p>
  </v-card>

  <Teleport to="body">
    <v-navigation-drawer v-model="drawer" location="right" temporary :width="Math.min(display.width.value, 485)" class="pago-drawer">
      <div v-if="seleccion" class="pa-5">
        <div class="d-flex align-center justify-space-between ga-3 mb-4">
          <div><h2 class="text-h6">{{ seleccion.detalle || 'Detalle del pago' }}</h2><v-chip size="small" :color="estado(seleccion).color">{{ estado(seleccion).nombre }}</v-chip></div>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar detalle" @click="drawer = false" />
        </div>
        <v-divider />
        <dl class="detalle">
          <template v-for="[etiqueta, valor] in datos" :key="etiqueta"><dt>{{ etiqueta }}</dt><dd>{{ valor }}</dd></template>
        </dl>
      </div>
    </v-navigation-drawer>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { useModulosStore } from '~/store/modulos.store'

const props = defineProps<{ venta: any }>()
const display = useDisplay()
const vista = ref('lista')
const drawer = ref(false)
const seleccion = ref<any>(null)
const modulos = useModulosStore()
const pagos = computed<any[]>(() => props.venta?.pagos_contratos ?? [])
const estados = [
  { id: 2, nombre: 'En mora', color: 'error' },
  { id: 1, nombre: 'Al día', color: 'primary' },
  { id: 3, nombre: 'Cancelados', color: 'success' },
  { id: 0, nombre: 'Sin estado', color: 'secondary' },
]
const estado = (pago: any) => estados.find(item => item.id === Number(pago.estado)) ?? estados[3]!
const columnas = computed(() => estados.map(item => ({ ...item, pagos: pagos.value.filter(p => estado(p).id === item.id) })).filter(item => item.id || item.pagos.length))
const enlaceCalendario = computed(() => {
  const slug = props.venta?.slug
  if (!slug || Number(props.venta?.tipo_venta) === 1 ||
      !modulos.activos.some(modulo => modulo.params?.path?.replace(/^\/+|\/+$/g, '') === 'apps/facturacion')) return undefined
  return { path: '/apps/facturacion/ventas/' + encodeURIComponent(slug), query: { calendario: '1' } }
})
const moneda = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const dinero = (valor: unknown) => valor != null && valor !== '' && Number.isFinite(Number(valor)) ? moneda.format(Number(valor)) : '—'
const fecha = (valor: unknown) => typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}/.test(valor) ? valor.slice(0, 10).split('-').reverse().join('/') : '—'
const siNo = (valor: unknown) => valor == null ? '—' : Number(valor) === 1 ? 'Sí' : 'No'
const datos = computed(() => {
  const p = seleccion.value
  if (!p) return []
  const moraHistorica = Number(p.is_mora) === 1 || Number(p.dias_mora) > 0 || Boolean(p.inicio_mora)
  return [
    ['Saldo inicial', dinero(p.saldo_inicial ?? p.pago_inicial)], ['Total del pago', dinero(p.total_pago)],
    ['Mora', dinero(p.mora)], ['Saldo actual', dinero(p.saldo_actual)], ['Total pagado', dinero(p.total_pagado ?? p.total_abonado)],
    ['Saldo de capital', dinero(p.saldo_cap ?? p.saldo_capital)], ['Fecha de pago', fecha(p.fecha_pago)],
    ['Días de mora', p.dias_mora ?? '—'], ['Ha tenido mora', moraHistorica ? 'Sí' : 'Sin mora registrada'],
    ['Cobro de mora activo', siNo(p.is_cobro_mora)], ['Días de gracia', p.dias_gracia ?? '—'],
  ]
})
function abrir(pago: any) { seleccion.value = pago; drawer.value = true }
</script>

<style scoped>
.pagos { overflow: hidden; border-color: #dbe4ec; }
.pagos-top { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding: 1.2rem; }
.pagos-top h2 { font-size: 1.25rem; }.pagos-top p,.columna p { color: #54677b; }
.pagos-modos { margin: 0 1.2rem 1rem; max-width: calc(100% - 2.4rem); }
.importe { white-space: nowrap; font-variant-numeric: tabular-nums; }
.v-table tr { cursor: pointer; }
.tablero { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(220px,1fr); gap:12px; overflow:auto; padding: 0 1.2rem 1.2rem; }
.columna { padding:12px; background:#f3f6fa; border-radius:14px; min-height:100px; }
.columna h3 { display:flex; justify-content:space-between; font-size:.95rem; margin-bottom:10px; }
.tarjeta { display:grid; grid-template-columns:1fr auto; width:100%; gap:3px 8px; background:white; border:1px solid #dbe4ec; border-radius:10px; margin-bottom:8px; padding:10px; text-align:left; }
.tarjeta:hover { border-color:#1766a5; }.tarjeta small { color:#54677b; }
.detalle { display:grid; grid-template-columns:1fr auto; gap:0 12px; }.detalle dt,.detalle dd { padding:10px 0; border-bottom:1px solid rgba(var(--v-border-color),.12); }.detalle dd { font-weight:700; text-align:right; }
@media(max-width:500px){.pagos-modos :deep(.v-btn){padding-inline:8px; font-size:11px}.pagos :deep(.v-list-item__append){align-items:flex-end;flex-direction:column}.pagos :deep(.v-list-item__append .v-chip){margin-inline:0!important}}
</style>
