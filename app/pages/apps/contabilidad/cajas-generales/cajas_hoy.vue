<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

definePageMeta({ alias: ['/apps/contabilidad/caja-generales/hoy'] })
useHead({ title: 'Cajas de hoy' })

interface Caja {
  slug: string
  codigo: string
  sucursal: string | null
  saldo_actual: number
  ingresos: number
  egresos: number
  neto: number
  movimientos: number
}
interface Movimiento {
  id: string
  created_at: string | null
  referencia: string | null
  descripcion_tipo: string
  efecto: string
  total: number
  forma_pago: string
  pdf: string | null
}
interface Detalle {
  resumen: { total_ingresos: number; total_egresos: number; cantidad_movimientos: number }
  historial: Movimiento[]
}

const { $api2 } = useNuxtApp()
const ruta = '/contabilidad/cajas-generales/hoy'
const fecha = ref('')
const cajas = ref<Caja[]>([])
const buscar = ref('')
const cargando = ref(true)
const error = ref('')
const drawer = ref(false)
const seleccion = ref<Caja>()
const detalle = ref<Detalle>()
const cargandoDetalle = ref(false)
const errorDetalle = ref('')
const pdfActivo = ref('')
const errorPdf = ref('')
let consultaDetalle = 0

const moneda = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const hora = new Intl.DateTimeFormat('es-HN', { timeZone: 'America/Tegucigalpa', hour: '2-digit', minute: '2-digit' })
const fechaLocal = computed(() => fecha.value
  ? new Intl.DateTimeFormat('es-HN', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(fecha.value + 'T00:00:00Z'))
  : '')
const filtradas = computed(() => {
  const texto = buscar.value.trim().toLocaleLowerCase()
  return cajas.value.filter(caja => [caja.codigo, caja.sucursal].some(valor => valor?.toLocaleLowerCase().includes(texto)))
})
const totales = computed(() => cajas.value.reduce((suma, caja) => ({
  ingresos: suma.ingresos + caja.ingresos,
  egresos: suma.egresos + caja.egresos,
  saldo: suma.saldo + caja.saldo_actual,
}), { ingresos: 0, egresos: 0, saldo: 0 }))

function mensajeError(error: unknown, fallback: string) {
  const detalle = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message
  return typeof detalle === 'string' ? detalle : fallback
}

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<{ fecha: string; cajas: Caja[] }>(ruta)
    fecha.value = data.fecha
    cajas.value = data.cajas
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudo consultar el listado de cajas.')
  } finally {
    cargando.value = false
  }
}

async function abrir(caja: Caja) {
  const consulta = ++consultaDetalle
  seleccion.value = caja
  detalle.value = undefined
  errorDetalle.value = ''
  errorPdf.value = ''
  drawer.value = true
  cargandoDetalle.value = true
  try {
    const { data } = await $api2.get<Detalle>(ruta + '/' + encodeURIComponent(caja.slug), { params: { fecha: fecha.value } })
    if (consulta === consultaDetalle) detalle.value = data
  } catch (causa) {
    if (consulta === consultaDetalle) errorDetalle.value = mensajeError(causa, 'No se pudo consultar el historial de esta caja.')
  } finally {
    if (consulta === consultaDetalle) cargandoDetalle.value = false
  }
}

async function imprimir(movimiento: Movimiento) {
  if (!movimiento.pdf || pdfActivo.value) return
  errorPdf.value = ''
  const ventana = window.open('', '_blank')
  if (!ventana) {
    errorPdf.value = 'Permite las ventanas emergentes para abrir el PDF.'
    return
  }
  ventana.opener = null
  ventana.document.title = 'Generando comprobante'
  ventana.document.body.textContent = 'Generando PDF…'
  pdfActivo.value = movimiento.id
  try {
    const { data } = await $api2.get<Blob>(movimiento.pdf, { responseType: 'blob', timeout: 60_000 })
    if (await data.slice(0, 5).text() !== '%PDF-') throw new Error('Respuesta sin PDF')
    if (ventana.closed) return
    const temporal = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }))
    ventana.location.replace(temporal)
    const limpiar = window.setInterval(() => {
      if (!ventana.closed) return
      URL.revokeObjectURL(temporal)
      window.clearInterval(limpiar)
    }, 1_000)
  } catch {
    ventana.close()
    errorPdf.value = 'No se pudo generar el comprobante de este movimiento.'
  } finally {
    pdfActivo.value = ''
  }
}

onMounted(cargar)
</script>

<template>
  <section class="cajas-hoy pa-4 pa-md-6">
    <header class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
      <div>
        <h1 class="text-h5 font-weight-bold">Cajas de hoy</h1>
        <p v-if="fechaLocal" class="text-body-2 text-medium-emphasis mt-1">{{ fechaLocal }} · Hora de Honduras</p>
      </div>
      <v-btn prepend-icon="mdi-refresh" variant="outlined" :loading="cargando" @click="cargar">Actualizar</v-btn>
    </header>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-skeleton-loader v-if="cargando && !cajas.length" type="table" />
    <template v-else-if="cajas.length">
      <div class="resumen-cajas mb-5">
        <v-card variant="outlined" class="pa-4">
          <p class="text-body-2 text-medium-emphasis">Cajas</p>
          <p class="text-h6">{{ cajas.length }}</p>
        </v-card>
        <v-card variant="outlined" class="pa-4">
          <p class="text-body-2 text-medium-emphasis">Ingresos del día</p>
          <p class="text-h6 text-success">{{ moneda.format(totales.ingresos) }}</p>
        </v-card>
        <v-card variant="outlined" class="pa-4">
          <p class="text-body-2 text-medium-emphasis">Egresos del día</p>
          <p class="text-h6 text-error">{{ moneda.format(totales.egresos) }}</p>
        </v-card>
        <v-card variant="outlined" class="pa-4">
          <p class="text-body-2 text-medium-emphasis">Saldo actual en cajas</p>
          <p class="text-h6">{{ moneda.format(totales.saldo) }}</p>
        </v-card>
      </div>

      <v-text-field v-model="buscar" label="Buscar por caja o sucursal" prepend-inner-icon="mdi-magnify"
        density="compact" variant="outlined" hide-details class="busqueda-caja mb-4" />
      <v-alert v-if="!filtradas.length" type="info" variant="tonal">No hay cajas que coincidan con la búsqueda.</v-alert>
      <div v-else class="lista-cajas">
        <v-card v-for="caja in filtradas" :key="caja.slug" variant="outlined" class="h-100" @click="abrir(caja)">
          <v-card-title class="d-flex align-center justify-space-between ga-2">
            <span>{{ caja.codigo }}</span><v-icon icon="mdi-chevron-right" size="small" />
          </v-card-title>
          <v-card-subtitle class="text-wrap">{{ caja.sucursal || 'Sin sucursal' }}</v-card-subtitle>
          <v-card-text>
            <dl class="montos-caja">
              <div><dt>Ingresos</dt><dd class="text-success">{{ moneda.format(caja.ingresos) }}</dd></div>
              <div><dt>Egresos</dt><dd class="text-error">{{ moneda.format(caja.egresos) }}</dd></div>
              <div><dt>Neto del día</dt><dd>{{ moneda.format(caja.neto) }}</dd></div>
              <div><dt>Saldo actual</dt><dd>{{ moneda.format(caja.saldo_actual) }}</dd></div>
            </dl>
            <p class="mt-3 text-body-2 text-medium-emphasis">{{ caja.movimientos }} movimientos</p>
          </v-card-text>
        </v-card>
      </div>
    </template>
    <v-alert v-else-if="!error" type="info" variant="tonal">No hay cajas registradas.</v-alert>

    <v-dialog v-model="drawer" transition="slide-x-reverse-transition" width="min(100%, 760px)"
      content-class="cajas-hoy-drawer" scrollable aria-labelledby="cajas-hoy-drawer-titulo">
      <v-card rounded="0">
        <v-card-title class="d-flex align-start justify-space-between ga-2 py-4">
          <div class="text-wrap">
            <h2 id="cajas-hoy-drawer-titulo" class="text-h6">Historial de {{ seleccion?.codigo }}</h2>
            <p class="text-body-2 text-medium-emphasis">{{ seleccion?.sucursal || 'Sin sucursal' }} · {{ fechaLocal }}</p>
          </div>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar historial" @click="drawer = false" />
        </v-card-title>
        <v-divider />
        <v-card-text>
          <v-skeleton-loader v-if="cargandoDetalle" type="list-item-two-line@4" />
          <v-alert v-else-if="errorDetalle" type="error" variant="tonal">{{ errorDetalle }}</v-alert>
          <template v-else-if="detalle">
            <p class="text-body-2 mb-4">
              {{ detalle.resumen.cantidad_movimientos }} movimientos ·
              Ingresos {{ moneda.format(detalle.resumen.total_ingresos) }} ·
              Egresos {{ moneda.format(detalle.resumen.total_egresos) }}
            </p>
            <v-alert v-if="errorPdf" type="error" variant="tonal" class="mb-3">{{ errorPdf }}</v-alert>
            <v-alert v-if="!detalle.historial.length" type="info" variant="tonal">Esta caja no tiene movimientos hoy.</v-alert>
            <v-list v-else aria-label="Movimientos de caja" class="pa-0">
              <v-list-item v-for="mov in detalle.historial" :key="mov.id" class="px-0 py-3 border-b">
                <div class="d-flex flex-wrap justify-space-between align-start ga-2">
                  <div class="movimiento-texto">
                    <p class="font-weight-medium">{{ mov.descripcion_tipo }}</p>
                    <p v-if="mov.referencia" class="text-body-2">{{ mov.referencia }}</p>
                    <p class="text-caption text-medium-emphasis">
                      {{ mov.forma_pago }}<template v-if="mov.created_at"> · {{ hora.format(new Date(mov.created_at)) }}</template>
                    </p>
                  </div>
                  <div class="d-flex align-center ga-2">
                    <span class="font-weight-medium" :class="{ 'text-success': mov.efecto === 'INGRESO', 'text-error': mov.efecto === 'EGRESO' }">
                      {{ moneda.format(mov.total) }}
                    </span>
                    <v-btn v-if="mov.pdf" icon="mdi-printer-outline" variant="text" size="small"
                      :aria-label="'Abrir PDF de ' + (mov.referencia || mov.descripcion_tipo)"
                      title="Abrir PDF para imprimir" :loading="pdfActivo === mov.id" :disabled="!!pdfActivo"
                      @click="imprimir(mov)" />
                  </div>
                </div>
              </v-list-item>
            </v-list>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>
  </section>
</template>

<style scoped>
.resumen-cajas, .lista-cajas {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
}
.busqueda-caja { max-width: 420px; }
.montos-caja { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; }
.montos-caja dt { opacity: .72; font-size: .8125rem; }
.montos-caja dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
.movimiento-texto { min-width: 0; overflow-wrap: anywhere; }
:global(.v-dialog > .v-overlay__content.cajas-hoy-drawer) {
  margin: 0;
  margin-inline-start: auto;
  max-width: 100%;
  height: 100dvh;
  max-height: 100dvh;
}
</style>
