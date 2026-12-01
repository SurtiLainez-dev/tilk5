<template>
  <section class="anticipos-pendientes">
    <header class="pendientes-encabezado">
      <v-icon icon="mdi-cash-clock" size="34" />
      <div><h1>Anticipos pendientes de liquidar</h1><p>Notas de crédito con saldo disponible en esta sucursal.</p></div>
      <v-btn variant="outlined" prepend-icon="mdi-refresh" :loading="cargando" @click="listar">Actualizar</v-btn>
    </header>

    <v-text-field v-model="buscar" label="Buscar por cliente, nota o recibo" prepend-inner-icon="mdi-magnify"
      density="compact" variant="outlined" clearable hide-details class="mb-4" />
    <v-alert v-if="errorLista" type="error" variant="tonal" class="mb-4">{{ errorLista }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate color="primary" />
    <v-list v-if="filtrados.length" class="pendientes-lista" aria-label="Anticipos pendientes">
      <v-list-item v-for="nota in filtrados" :key="nota.slug" class="pendientes-fila" rounded="xl" link @click="abrir(nota.slug)">
        <div class="pendientes-grid">
          <v-avatar color="primary" variant="tonal" rounded="lg"><v-icon icon="mdi-file-clock-outline" /></v-avatar>
          <div class="pendientes-cliente">
            <strong>{{ nota.cliente }}</strong>
            <p class="text-body-2 text-medium-emphasis">{{ nota.codigo }} · {{ nota.fecha }} · {{ nota.caja_origen }}</p>
          </div>
          <div class="pendientes-saldo">
            <small>Saldo pendiente</small>
            <strong>{{ moneda(nota.saldo_disponible) }}</strong>
          </div>
          <v-icon class="pendientes-flecha" icon="mdi-chevron-right" color="primary" />
        </div>
      </v-list-item>
    </v-list>
    <v-alert v-else-if="!cargando && !errorLista" type="info" variant="tonal">
      {{ buscar?.trim() ? 'No hay anticipos que coincidan con la búsqueda.' : 'No hay anticipos pendientes en esta sucursal.' }}
    </v-alert>

    <v-dialog v-model="drawer" scrollable content-class="anticipos-pendientes-drawer" aria-label="Detalle del anticipo">
      <v-card rounded="0">
        <v-card-title class="pendientes-titulo d-flex align-center justify-space-between ga-2">
          <span>{{ detalle?.codigo || 'Detalle del anticipo' }}</span>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar detalle" @click="drawer = false" />
        </v-card-title>
        <v-card-text class="detalle-cuerpo">
          <v-progress-linear v-if="cargandoDetalle" indeterminate color="primary" />
          <v-alert v-if="errorDetalle" type="error" variant="tonal" class="mb-4">{{ errorDetalle }}</v-alert>
          <template v-if="detalle">
            <h2 class="text-h6">{{ detalle.cliente }}</h2>
            <p class="text-body-2">{{ detalle.fecha }} · {{ detalle.caja_origen }}</p>
            <dl class="detalle-importes">
              <div><dt>Saldo pendiente</dt><dd class="text-primary">{{ moneda(detalle.saldo_disponible) }}</dd></div>
              <div><dt>Monto de la nota</dt><dd>{{ moneda(detalle.monto_nota) }}</dd></div>
              <div><dt>Monto del anticipo</dt><dd>{{ moneda(detalle.monto_anticipo) }}</dd></div>
            </dl>
            <v-card border variant="flat" rounded="lg" class="mb-3">
              <v-card-title class="text-subtitle-1">Nota de crédito</v-card-title>
              <v-card-text>
                <p>{{ detalle.concepto }}</p>
                <p v-if="detalle.motivo_nota">{{ detalle.motivo_nota }}</p>
                <p v-if="detalle.uso">Uso · {{ detalle.uso }}</p>
                <p v-if="detalle.fecha_vencimiento">Vencimiento · {{ detalle.fecha_vencimiento }}</p>
              </v-card-text>
            </v-card>
            <v-card border variant="flat" rounded="lg">
              <v-card-title class="text-subtitle-1">Anticipo de origen</v-card-title>
              <v-card-text>
                <p v-if="detalle.motivo_anticipo" class="mb-3">{{ detalle.motivo_anticipo }}</p>
                <div class="d-flex flex-wrap ga-2">
                  <v-btn v-if="detalle.recibo" color="primary" variant="tonal" prepend-icon="mdi-receipt-text-outline"
                    @click="verDocumento('recibo')">Recibo {{ detalle.recibo }}</v-btn>
                  <v-btn v-if="Number(detalle.tiene_adjunto)" color="primary" variant="outlined" prepend-icon="mdi-paperclip"
                    @click="verDocumento('adjunto')">Ver comprobante</v-btn>
                </div>
              </v-card-text>
            </v-card>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="visor" max-width="1000" aria-label="Documento del anticipo">
      <v-card>
        <v-card-title class="d-flex justify-space-between align-center ga-2">
          {{ tituloDocumento }}
          <div>
            <v-btn v-if="url" :href="url" target="_blank" rel="noopener noreferrer" icon="mdi-open-in-new" variant="text" aria-label="Abrir documento en otra pestaña" />
            <v-btn icon="mdi-close" variant="text" aria-label="Cerrar documento" @click="visor = false" />
          </div>
        </v-card-title>
        <v-progress-linear v-if="cargandoDocumento" indeterminate color="primary" />
        <v-alert v-if="errorDocumento" type="error" variant="tonal" class="ma-4">{{ errorDocumento }}</v-alert>
        <iframe v-if="visor && url" :src="url" :title="tituloDocumento" class="pendientes-pdf" referrerpolicy="no-referrer" />
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import axios from 'axios'
import { CajaService } from '~/services/caja/caja.service'

type Importe = string | number
interface Pendiente {
  slug: string; codigo: string; cliente: string; fecha: string; recibo: string
  monto_nota: Importe; saldo_disponible: Importe; monto_anticipo: Importe
  caja_origen: string; tiene_adjunto: number
}
interface Detalle extends Pendiente {
  concepto: string; motivo_nota: string | null; motivo_anticipo: string | null
  uso: string | null; fecha_vencimiento: string | null
}

const { $api2 } = useNuxtApp()
const caja = CajaService()
const ruta = '/caja/anticipos/pendientes'
const pendientes = ref<Pendiente[]>([])
const detalle = ref<Detalle | null>(null)
const buscar = ref<string | null>('')
const drawer = ref(false)
const visor = ref(false)
const cargando = ref(false)
const cargandoDetalle = ref(false)
const cargandoDocumento = ref(false)
const errorLista = ref('')
const errorDetalle = ref('')
const errorDocumento = ref('')
const url = ref('')
const tituloDocumento = ref('')
let versionDetalle = 0
let versionDocumento = 0

const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const moneda = (valor: Importe) => formato.format(Number(valor))
const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const filtrados = computed(() => {
  const termino = normalizar(buscar.value?.trim() ?? '')
  return pendientes.value.filter(nota => normalizar([nota.cliente, nota.codigo, nota.recibo].join(' ')).includes(termino))
})

function mensaje(error: unknown, alternativa: string) {
  const texto = axios.isAxiosError(error) ? error.response?.data?.message : undefined
  return typeof texto === 'string' ? texto : alternativa
}

async function listar() {
  if (cargando.value) return
  cargando.value = true
  errorLista.value = ''
  try {
    pendientes.value = (await $api2.get<Pendiente[]>(ruta, { headers: caja.headersSesionCaja() })).data
  } catch (error) {
    errorLista.value = mensaje(error, 'No se pudieron cargar los anticipos pendientes.')
  } finally {
    cargando.value = false
  }
}

async function abrir(slug: string) {
  const version = ++versionDetalle
  drawer.value = true
  detalle.value = null
  errorDetalle.value = ''
  cargandoDetalle.value = true
  try {
    const { data } = await $api2.get<Detalle>(ruta + '/' + encodeURIComponent(slug), { headers: caja.headersSesionCaja() })
    if (version === versionDetalle) detalle.value = data
  } catch (error) {
    if (version === versionDetalle) errorDetalle.value = mensaje(error, 'No se pudo cargar el detalle.')
  } finally {
    if (version === versionDetalle) cargandoDetalle.value = false
  }
}

function limpiarDocumento() {
  ++versionDocumento
  if (url.value.startsWith('blob:')) {
    const anterior = url.value
    window.setTimeout(() => URL.revokeObjectURL(anterior), 60000)
  }
  url.value = ''
}
watch(visor, abierto => { if (!abierto) limpiarDocumento() })
watch(drawer, abierto => { if (!abierto) ++versionDetalle })
onBeforeUnmount(limpiarDocumento)

async function verDocumento(tipo: 'recibo' | 'adjunto') {
  if (!detalle.value) return
  limpiarDocumento()
  const version = versionDocumento
  const endpoint = ruta + '/' + encodeURIComponent(detalle.value.slug) + '/' + tipo
  tituloDocumento.value = tipo === 'recibo' ? 'Recibo ' + detalle.value.recibo : 'Comprobante del anticipo'
  errorDocumento.value = ''
  visor.value = true
  cargandoDocumento.value = true
  try {
    const headers = caja.headersSesionCaja()
    if (tipo === 'adjunto') {
      const { data } = await $api2.get<{ url: string }>(endpoint, { headers })
      if (version === versionDocumento) url.value = data.url
    } else {
      const { data } = await $api2.get<Blob>(endpoint, { headers, responseType: 'blob', timeout: 60000 })
      if (await data.slice(0, 5).text() !== '%PDF-') throw new Error('PDF inválido.')
      if (version === versionDocumento) url.value = URL.createObjectURL(data)
    }
  } catch (error) {
    if (version === versionDocumento) errorDocumento.value = mensaje(error, 'No se pudo abrir el documento.')
  } finally {
    if (version === versionDocumento) cargandoDocumento.value = false
  }
}
onMounted(listar)
</script>

<style scoped>
.anticipos-pendientes { max-width: 1160px; margin-inline: auto; }
.pendientes-encabezado { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding: clamp(16px, 3vw, 26px); border-radius: 20px; margin-bottom: 18px; color: white; background: linear-gradient(112deg, #104c92, #067b8c); }
.pendientes-encabezado > div { flex: 1 1 210px; }
.pendientes-encabezado h1 { font-size: clamp(1.2rem, 3vw, 1.8rem); }
.pendientes-lista { display: grid; gap: 10px; padding: 0; background: transparent; }
.pendientes-fila { padding: 12px; border: 1px solid rgba(var(--v-theme-primary), .25); border-inline-start: 3px solid rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); }
.pendientes-grid { display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; gap: 12px; align-items: center; }
.pendientes-cliente, .detalle-cuerpo { overflow-wrap: anywhere; }
.pendientes-saldo small, .pendientes-saldo strong { display: block; }
.pendientes-saldo strong { color: rgb(var(--v-theme-primary)); }
.pendientes-titulo { color: white; background: #104c92; }
.detalle-importes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr)); gap: 8px; margin-block: 16px; }
.detalle-importes > div { padding: 10px; border-radius: 10px; background: rgba(var(--v-theme-primary), .08); }
.detalle-importes dt { font-size: .85rem; }
.detalle-importes dd { margin: 0; font-weight: 700; }
.pendientes-pdf { display: block; width: 100%; height: 75dvh; border: 0; }
@media (max-width: 550px) {
  .pendientes-grid { grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; }
  .pendientes-saldo { grid-column: 2; grid-row: 2; }
  .pendientes-flecha { grid-column: 3; grid-row: 1; }
}
</style>

<style>
.v-overlay__content.anticipos-pendientes-drawer { position: fixed; inset: 0 0 0 auto; width: min(800px, 100vw); height: 100dvh; max-width: 100vw; max-height: 100dvh; margin: 0; }
</style>
