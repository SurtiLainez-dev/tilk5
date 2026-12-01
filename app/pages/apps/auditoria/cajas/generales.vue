<template>
  <section class="revision-cajas">
    <NuxtLink to="/apps/auditoria" class="text-primary text-decoration-none">‹ Auditoría</NuxtLink>
    <header class="d-flex flex-wrap align-center justify-space-between ga-3 my-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Revisión de cierres de caja general</h1>
        <p class="text-medium-emphasis">Cierres pendientes de revisión</p>
      </div>
      <v-btn variant="tonal" prepend-icon="mdi-refresh" :loading="cargando" @click="listar">Actualizar</v-btn>
    </header>
    <v-alert v-if="errorLista" type="error" variant="tonal" class="mb-3">{{ errorLista }}</v-alert>
    <v-alert v-if="aviso" type="success" variant="tonal" class="mb-3" closable @click:close="aviso = ''">{{ aviso }}</v-alert>
    <v-card variant="outlined" rounded="lg">
      <v-text-field v-model="buscar" label="Buscar por caja, fecha, sucursal o usuario"
        prepend-inner-icon="mdi-magnify" clearable hide-details density="compact" variant="outlined" class="ma-4" />
      <v-progress-linear v-if="cargando" indeterminate color="primary" />
      <v-list v-if="pendientes.length" class="lista-cierres" aria-label="Cierres pendientes">
        <template v-for="(cierre, indice) in visibles" :key="cierre.id">
          <v-divider v-if="indice" />
          <v-list-item class="cierre-item" link @click="abrir(cierre.id)">
            <div class="cierre-fila">
              <div class="cierre-identidad">
                <div class="cierre-codigo">
                  <v-icon icon="mdi-cash-register" size="small" color="primary" />
                  <strong>{{ cierre.caja_codigo }}</strong>
                </div>
                <p>{{ cierre.sucursal || 'Sin sucursal' }}</p>
                <p class="text-body-2 text-medium-emphasis">
                  <time :datetime="cierre.fecha">{{ cierre.fecha }}</time> · {{ cierre.usuario || 'Usuario no disponible' }}
                </p>
              </div>
              <dl class="cierre-importes">
                <div v-for="dato in importesLista" :key="dato.key">
                  <dt>{{ dato.label }}</dt>
                  <dd>{{ moneda(cierre[dato.key]) }}</dd>
                </div>
              </dl>
              <div class="cierre-estado">
                <v-chip :color="cierre.liquidado ? 'success' : 'warning'" size="small" variant="tonal">
                  {{ cierre.liquidado ? 'Liquidado' : 'Por liquidar' }}
                </v-chip>
                <span class="cierre-revisar text-primary">Revisar <v-icon icon="mdi-chevron-right" size="small" /></span>
              </div>
            </div>
          </v-list-item>
        </template>
      </v-list>
      <p v-else-if="!cargando && !errorLista" class="pa-4 text-medium-emphasis">
        {{ buscar ? 'No hay cierres que coincidan con la búsqueda.' : 'No hay cierres pendientes para mostrar.' }}
      </p>
      <div v-if="pendientes.length" class="paginacion-cierres">
        <span class="text-body-2 text-medium-emphasis">{{ pendientes.length }} cierres</span>
        <v-pagination v-if="paginas > 1" v-model="pagina" :length="paginas" :total-visible="3" density="compact"
          aria-label="Páginas de cierres" />
      </div>
    </v-card>

    <v-dialog v-model="drawer" scrollable :persistent="!!guardando" transition="slide-x-reverse-transition"
      content-class="auditoria-caja-drawer" aria-label="Detalle del cierre">
      <v-card rounded="0" class="h-100">
        <v-card-title class="d-flex align-center justify-space-between ga-3 py-3">
          <div class="drawer-titulo">
            <h2 class="text-h6">Cierre de caja {{ detalle?.caja_codigo || '' }}</h2>
            <p v-if="detalle" class="text-body-2 text-medium-emphasis">{{ detalle.fecha }} · {{ detalle.sucursal || 'Sin sucursal' }} · {{ detalle.usuario || 'Usuario no disponible' }}</p>
          </div>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar detalle" :disabled="!!guardando" @click="drawer = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="drawer-cuerpo">
          <v-progress-linear v-if="cargandoDetalle" indeterminate color="primary" />
          <v-alert v-if="errorDetalle" type="error" variant="tonal" class="mb-4">{{ errorDetalle }}</v-alert>
          <template v-if="detalle">
            <div class="d-flex align-center flex-wrap ga-2 mb-4">
              <v-chip :color="detalle.liquidado ? 'success' : 'warning'" variant="tonal">
                {{ detalle.liquidado ? 'Liquidado' : 'Pendiente de liquidar' }}
              </v-chip>
              <v-chip v-if="detalle.revisado" color="success" variant="tonal">Revisado</v-chip>
              <v-btn v-if="detalle.tiene_documento" prepend-icon="mdi-file-pdf-box" variant="tonal"
                size="small" @click="verArchivo('Cierre firmado')">Cierre firmado</v-btn>
            </div>
            <dl class="totales">
              <div v-for="dato in totales" :key="dato.key">
                <dt>{{ dato.label }}</dt>
                <dd>{{ moneda(detalle[dato.key]) }}</dd>
              </div>
            </dl>
            <p v-if="detalle.observacion" class="mt-3"><strong>Observación de Caja</strong> · {{ detalle.observacion }}</p>
            <p v-if="detalle.comentario_revision" class="mt-3"><strong>Comentario de cierre</strong> · {{ detalle.comentario_revision }}</p>
            <v-expansion-panels v-if="detalle.resumen || detalle.resumen_fp" variant="accordion" class="mt-4">
              <v-expansion-panel title="Resúmenes registrados">
                <v-expansion-panel-text>
                  <pre v-if="detalle.resumen">{{ mostrarResumen(detalle.resumen) }}</pre>
                  <pre v-if="detalle.resumen_fp">{{ mostrarResumen(detalle.resumen_fp) }}</pre>
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>

            <section class="mt-6" aria-labelledby="movimientos-titulo">
              <div class="d-flex align-center flex-wrap justify-space-between ga-2 mb-3">
                <div>
                  <h3 id="movimientos-titulo" class="text-subtitle-1 font-weight-bold">Historial de movimientos</h3>
                  <p class="text-body-2 text-medium-emphasis">{{ revisados }} de {{ detalle.movimientos.length }} revisados</p>
                </div>
                <v-btn v-if="!detalle.revisado" variant="tonal" color="primary" :disabled="!puedeGuardar || !!guardando"
                  :loading="guardando === 'movimientos'" @click="guardarMovimientos">Guardar selección</v-btn>
              </div>
              <p v-if="!detalle.movimientos.length" class="text-medium-emphasis">No hay movimientos asociados.</p>
              <article v-for="movimiento in detalle.movimientos" :key="movimiento.id" class="movimiento mb-2">
                <div class="movimiento-fila">
                  <v-checkbox-btn :model-value="!!movimiento.referencia_revision || Object.hasOwn(seleccion, movimiento.id)"
                    :disabled="!!movimiento.referencia_revision || !!detalle.revisado || !!guardando"
                    :aria-label="'Revisar movimiento ' + movimiento.id" density="compact"
                    @update:model-value="marcar(movimiento, $event)" />
                  <div class="flex-grow-1 movimiento-info">
                    <strong>{{ nombreMovimiento(movimiento) }}</strong>
                    <div class="text-body-2 text-medium-emphasis">{{ movimiento.fecha }} · #{{ movimiento.id }}{{ movimiento.forma_pago ? ' · ' + movimiento.forma_pago : '' }}</div>
                    <div v-if="referencia(movimiento)" class="text-body-2">{{ referencia(movimiento) }}</div>
                    <div v-if="movimiento.observacion" class="text-body-2">{{ movimiento.observacion }}</div>
                  </div>
                  <strong class="movimiento-monto">{{ moneda(movimiento.monto) }}</strong>
                </div>
                <div class="d-flex flex-wrap ga-1">
                  <v-btn v-if="movimiento.recibo" variant="text" size="small" color="primary"
                    prepend-icon="mdi-receipt-text-outline" @click="verPdf('recibo', movimiento.recibo)">Ver recibo</v-btn>
                  <v-btn v-if="movimiento.factura" variant="text" size="small" color="primary"
                    prepend-icon="mdi-file-pdf-box" @click="verPdf('factura', movimiento.factura)">Ver factura</v-btn>
                  <v-btn v-if="movimiento.tiene_factura_archivo" variant="text" size="small" color="primary"
                    @click="verArchivo('Archivo de factura', movimiento.id, 'factura')">Archivo de factura</v-btn>
                  <v-btn v-if="movimiento.tiene_archivo" variant="text" size="small" color="primary"
                    prepend-icon="mdi-paperclip" @click="verArchivo('Comprobante de egreso', movimiento.id)">Ver comprobante</v-btn>
                </div>
                <v-text-field v-if="Object.hasOwn(seleccion, movimiento.id) && !movimiento.referencia_revision"
                  v-model="seleccion[movimiento.id]" label="Referencia u observación de revisión"
                  maxlength="200" counter density="compact" variant="outlined" class="mt-2" :disabled="!!guardando" />
                <p v-if="movimiento.referencia_revision" class="text-body-2 mt-2">
                  <v-icon icon="mdi-check-circle-outline" color="success" size="small" />
                  {{ movimiento.referencia_revision }}
                </p>
              </article>
            </section>

            <section class="mt-6" aria-labelledby="comentarios-titulo">
              <h3 id="comentarios-titulo" class="text-subtitle-1 font-weight-bold mb-3">Comentarios</h3>
              <v-form v-if="!detalle.revisado" @submit.prevent="guardarComentario">
                <v-textarea v-model="comentario" label="Comentario visible para Caja" maxlength="255" counter
                  rows="2" variant="outlined" :disabled="!!guardando" />
                <v-btn type="submit" variant="tonal" color="primary" :disabled="!comentario.trim() || !!guardando"
                  :loading="guardando === 'comentarios'">Agregar comentario</v-btn>
              </v-form>
              <p v-if="!detalle.comentarios.length" class="text-medium-emphasis mt-3">No hay comentarios registrados.</p>
              <article v-for="nota in detalle.comentarios" :key="nota.id" class="movimiento mt-3">
                <div class="d-flex flex-wrap align-center ga-2 text-body-2">
                  <strong>{{ nota.usuario || 'Usuario no disponible' }}</strong>
                  <span class="text-medium-emphasis">{{ fechaHora(nota.created_at) }}</span>
                  <v-chip v-if="!Number(nota.visible)" size="x-small">Interno</v-chip>
                  <v-chip v-if="Number(nota.falta_grave)" size="x-small" color="error">Falta grave</v-chip>
                </div>
                <p class="mt-1">{{ nota.comentario }}</p>
              </article>
            </section>

            <v-form v-if="!detalle.revisado && todosRevisados" class="mt-6" @submit.prevent="finalizar">
              <h3 class="text-subtitle-1 font-weight-bold mb-3">Finalizar revisión</h3>
              <v-textarea v-model="comentarioFinal" label="Comentario de cierre" maxlength="255" counter
                rows="2" variant="outlined" :disabled="!!guardando" />
              <v-btn type="submit" color="success" :disabled="!comentarioFinal.trim() || !!guardando"
                :loading="guardando === 'finalizar'">Marcar cierre como revisado</v-btn>
            </v-form>
            <v-alert v-if="errorAccion" type="error" variant="tonal" class="mt-4">{{ errorAccion }}</v-alert>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>
    <v-dialog v-model="visorAbierto" max-width="1060" aria-label="Visor de comprobantes">
      <v-card>
        <v-card-title class="d-flex align-center justify-space-between ga-2">
          <span>{{ tituloDocumento }}</span>
          <div class="d-flex align-center ga-2">
            <v-btn v-if="urlDocumento" :href="urlDocumento" target="_blank" rel="noopener noreferrer"
              icon="mdi-open-in-new" variant="text" aria-label="Abrir en otra pestaña" />
            <v-btn icon="mdi-close" variant="text" aria-label="Cerrar comprobante" @click="visorAbierto = false" />
          </div>
        </v-card-title>
        <v-progress-linear v-if="cargandoDocumento" indeterminate color="primary" />
        <v-alert v-if="errorDocumento" type="error" variant="tonal" class="ma-4">{{ errorDocumento }}</v-alert>
        <iframe v-if="urlDocumento" :src="urlDocumento" :title="tituloDocumento"
          class="visor-documento" referrerpolicy="no-referrer" />
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import axios from 'axios'

type Importe = number | string
interface Cierre {
  id: string
  fecha: string
  caja_codigo: string
  sucursal: string | null
  usuario: string | null
  total: Importe
  ingreso: Importe
  egreso: Importe
  total_acumulado: Importe
  total_acumulado_h: Importe
  liquidado: boolean
}
interface Movimiento {
  id: string
  fecha: string
  tipo_documento: number
  egreso: boolean
  deposito_historico: boolean
  monto: Importe
  forma_pago: string | null
  referencia: string
  observacion: string | null
  recibo: string | null
  factura: string | null
  referencia_revision: string | null
  tiene_archivo: boolean
  tiene_factura_archivo: boolean
}
interface Detalle extends Cierre {
  efectivo: Importe
  efectivo_declarado: Importe
  descuadre: Importe
  revisado: number | null
  observacion: string | null
  comentario_revision: string | null
  tiene_documento: boolean
  resumen: unknown
  resumen_fp: unknown
  comentarios: { id: string; usuario: string | null; comentario: string; created_at: string | null; visible: number; falta_grave: number }[]
  movimientos: Movimiento[]
}

const { $api2 } = useNuxtApp()
const ruta = '/auditoria/cajas/generales'
const cierres = ref<Cierre[]>([])
const detalle = ref<Detalle | null>(null)
const drawer = ref(false)
const cargando = ref(false)
const cargandoDetalle = ref(false)
const errorLista = ref('')
const errorDetalle = ref('')
const errorAccion = ref('')
const aviso = ref('')
const buscar = ref<string | null>('')
const comentario = ref('')
const comentarioFinal = ref('')
const guardando = ref('')
const seleccion = ref<Record<string, string>>({})
let versionDetalle = 0
const visorAbierto = ref(false)
const tituloDocumento = ref('')
const urlDocumento = ref('')
const errorDocumento = ref('')
const cargandoDocumento = ref(false)
let versionDocumento = 0

watch(visorAbierto, abierto => {
  if (!abierto) {
    ++versionDocumento
    limpiarDocumento()
  }
})

function limpiarDocumento() {

  const urlGuardada = urlDocumento.value
  if (urlGuardada.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(urlGuardada), 60000)
  urlDocumento.value = ''
}
onBeforeUnmount(() => {
  ++versionDocumento
  limpiarDocumento()
})

const importesLista = [
  { key: 'ingreso', label: 'Ingresos' }, { key: 'egreso', label: 'Egresos' },
  { key: 'total', label: 'Total' }, { key: 'total_acumulado', label: 'Saldo' },
] as const
const pagina = ref(1)
const porPagina = 10
const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const pendientes = computed(() => {
  const termino = normalizar(buscar.value?.trim() || '')
  return cierres.value.filter(cierre => normalizar(
    [cierre.fecha, cierre.caja_codigo, cierre.sucursal, cierre.usuario].join(' '),
  ).includes(termino))
})
const paginas = computed(() => Math.ceil(pendientes.value.length / porPagina))
const visibles = computed(() => pendientes.value.slice((pagina.value - 1) * porPagina, pagina.value * porPagina))
watch(buscar, () => { pagina.value = 1 })
watch(paginas, total => { pagina.value = Math.min(pagina.value, Math.max(total, 1)) })

const totales = [
  { key: 'ingreso', label: 'Ingresos' }, { key: 'egreso', label: 'Egresos' },
  { key: 'total', label: 'Total del cierre' }, { key: 'efectivo', label: 'Efectivo registrado' },
  { key: 'efectivo_declarado', label: 'Efectivo declarado' }, { key: 'descuadre', label: 'Descuadre' },
  { key: 'total_acumulado_h', label: 'Acumulado original' }, { key: 'total_acumulado', label: 'Saldo pendiente' },
] as const

const formatoMoneda = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const moneda = (valor: Importe) => formatoMoneda.format(Number(valor))
const formatoFecha = new Intl.DateTimeFormat('es-HN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Tegucigalpa' })
const fechaHora = (valor: string | null) => valor && Number.isFinite(Date.parse(valor)) ? formatoFecha.format(new Date(valor)) : ''
const mostrarResumen = (valor: unknown) => typeof valor === 'string' ? valor : JSON.stringify(valor, null, 2)
const revisados = computed(() => detalle.value?.movimientos.filter(item => item.referencia_revision).length ?? 0)
const todosRevisados = computed(() => !!detalle.value && revisados.value === detalle.value.movimientos.length)
const puedeGuardar = computed(() => Object.values(seleccion.value).length > 0 && Object.values(seleccion.value).every(texto => texto.trim()))

function nombreMovimiento(item: Movimiento) {
  if (item.deposito_historico) return 'Depósito de otro día'
  if (item.factura) return 'Factura'
  if (item.recibo) return item.tipo_documento === 5 ? 'Recibo de anticipo' : 'Recibo de abono'
  if (item.tipo_documento === 7) return 'Registro de cierre'
  if (item.tipo_documento === 6) return 'Movimiento de caja chica'
  return item.egreso ? 'Egreso' : 'Movimiento de caja'
}

function referencia(item: Movimiento) {
  if (item.factura) return 'Factura ' + item.factura
  if (item.recibo) return 'Recibo ' + item.recibo
  return item.referencia
}

function marcar(item: Movimiento, valor: boolean | null) {
  if (valor) seleccion.value[item.id] = referencia(item).slice(0, 200)
  else delete seleccion.value[item.id]
}

async function mensaje(error: unknown, alternativa: string) {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : alternativa
  let data = error.response?.data
  if (data instanceof Blob) {
    try { data = JSON.parse(await data.text()) } catch { return alternativa }
  }
  return Array.isArray(data?.message) ? data.message.join(' ') : data?.message || alternativa
}

async function listar() {
  cargando.value = true
  errorLista.value = ''
  try {
    cierres.value = (await $api2.get<Cierre[]>(ruta)).data
  } catch (error) {
    errorLista.value = await mensaje(error, 'No se pudieron cargar los cierres.')
  } finally {
    cargando.value = false
  }
}

async function abrir(id: string) {
  const version = ++versionDetalle
  detalle.value = null
  comentario.value = ''
  comentarioFinal.value = ''
  errorDetalle.value = ''
  errorAccion.value = ''
  seleccion.value = {}
  drawer.value = true
  cargandoDetalle.value = true
  try {
    const { data } = await $api2.get<Detalle>(ruta + '/' + id)
    if (version === versionDetalle) detalle.value = data
  } catch (error) {
    const texto = await mensaje(error, 'No se pudo cargar el cierre.')
    if (version === versionDetalle) errorDetalle.value = texto
  } finally {
    if (version === versionDetalle) cargandoDetalle.value = false
  }
}

async function guardar(accion: string, payload: object, aplicado: () => void) {
  const id = detalle.value?.id
  if (!id || guardando.value) return
  guardando.value = accion
  errorAccion.value = ''
  let guardado = false
  try {
    await $api2.post(ruta + '/' + id + '/' + accion, payload)
    guardado = true
    aplicado()
    if (accion === 'finalizar') {
      cierres.value = cierres.value.filter(cierre => cierre.id !== id)
      drawer.value = false
      aviso.value = 'Cierre marcado como revisado.'
    } else {
      detalle.value = (await $api2.get<Detalle>(ruta + '/' + id)).data
    }
  } catch (error) {
    errorAccion.value = guardado
      ? 'Se guardó el cambio. Vuelve a abrir el cierre para actualizar el detalle.'
      : await mensaje(error, 'No se pudo guardar la revisión.')
  } finally {
    guardando.value = ''
  }
}

function guardarMovimientos() {
  if (!puedeGuardar.value) return
  const movimientos = Object.entries(seleccion.value).map(([id, referencia]) => ({ id, referencia: referencia.trim() }))
  return guardar('movimientos', { movimientos }, () => {
    for (const item of detalle.value?.movimientos ?? []) {
      if (Object.hasOwn(seleccion.value, item.id)) item.referencia_revision = seleccion.value[item.id]!
    }
    seleccion.value = {}
  })
}
function guardarComentario() {
  if (!comentario.value.trim()) return
  return guardar('comentarios', { comentario: comentario.value.trim() }, () => { comentario.value = '' })
}
function finalizar() {
  if (!todosRevisados.value || !comentarioFinal.value.trim()) return
  return guardar('finalizar', { comentario: comentarioFinal.value.trim() }, () => { comentarioFinal.value = '' })
}

async function abrirDocumento(titulo: string, obtenerUrl: () => Promise<string>) {
  const version = ++versionDocumento
  limpiarDocumento()
  tituloDocumento.value = titulo
  errorDocumento.value = ''
  cargandoDocumento.value = true
  visorAbierto.value = true
  try {
    const url = await obtenerUrl()
    if (!url) throw new Error('No se recibió la URL del comprobante.')
    if (version === versionDocumento) urlDocumento.value = url
    else if (url.startsWith('blob:')) URL.revokeObjectURL(url)
  } catch (error) {
    const texto = await mensaje(error, 'No se pudo abrir el documento.')
    if (version === versionDocumento) errorDocumento.value = texto
  } finally {
    if (version === versionDocumento) cargandoDocumento.value = false
  }
}

function verArchivo(titulo: string, movimiento?: string, tipo?: 'factura') {
  if (!detalle.value) return
  const base = ruta + '/' + detalle.value.id
  const url = movimiento ? base + '/movimientos/' + movimiento + '/documento' : base + '/documento'
  return abrirDocumento(titulo, async () => {
    return (await $api2.get<{ url: string }>(url, { params: { tipo } })).data.url
  })
}

function verPdf(tipo: 'recibo' | 'factura', codigo: string) {
  return abrirDocumento(codigo, async () => {
    const { data } = await $api2.get<Blob>('/documentos/' + tipo + '/' + encodeURIComponent(codigo) + '/pdf',
      { responseType: 'blob', timeout: 60000 })
    if (await data.slice(0, 5).text() !== '%PDF-') throw new Error('El servidor no devolvió un PDF válido.')
    return URL.createObjectURL(new Blob([data], { type: 'application/pdf' }))
  })
}

onMounted(listar)
</script>

<style scoped>
.revision-cajas { padding: 12px 0; }
.visor-documento { width: 100%; height: min(76dvh, 900px); border: 0; }
.drawer-titulo { min-width: 0; white-space: normal; }
.totales { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; }
.totales div, .movimiento { border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); border-radius: 10px; padding: 10px 12px; }

.totales dd { font-size: 1rem; font-weight: 700; margin: 3px 0 0; }
.movimiento-info { min-width: 0; overflow-wrap: anywhere; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; }
.lista-cierres { padding-block: 0; }
.cierre-item { padding: 14px 16px; }
.cierre-fila { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.45fr) auto; align-items: center; gap: 16px; }
.cierre-identidad, .cierre-importes > div { min-width: 0; overflow-wrap: anywhere; }
.cierre-codigo, .cierre-estado, .paginacion-cierres { display: flex; align-items: center; gap: 8px; }
.cierre-codigo { margin-bottom: 3px; }
.cierre-estado { justify-content: space-between; flex-wrap: wrap; }
.cierre-revisar { white-space: nowrap; font-size: .875rem; }
.cierre-importes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.cierre-importes dt, .totales dt { color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity)); font-size: .8rem; }
.cierre-importes dd { margin: 0; font-weight: 600; }
.paginacion-cierres { justify-content: space-between; flex-wrap: wrap; padding: 10px 16px; border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.movimiento-fila { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: 8px; }
.movimiento-fila :deep(.v-selection-control) { flex: 0 0 auto; }
.drawer-cuerpo { overflow-wrap: anywhere; }
.visor-documento { display: block; }
@media (max-width: 1040px) {
  .cierre-fila { grid-template-columns: minmax(0, 1fr) auto; gap: 10px; }
  .cierre-importes { grid-column: 1 / -1; grid-row: 2; }
}
@media (max-width: 600px) {
  .cierre-item { padding: 12px; }
  .cierre-fila { grid-template-columns: minmax(0, 1fr); }
  .cierre-importes { grid-column: auto; grid-row: auto; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .paginacion-cierres { justify-content: center; padding-inline: 6px; }
  .paginacion-cierres > span { flex-basis: 100%; text-align: center; }
  .drawer-cuerpo { padding-inline: 12px !important; }
  .totales { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .movimiento-fila { grid-template-columns: auto minmax(0, 1fr); }
  .movimiento-monto { grid-column: 2; }
}
</style>

<style>
.v-overlay__content.auditoria-caja-drawer { position: fixed; inset: 0 0 0 auto; width: min(1120px, 86vw); max-width: 100vw; max-height: 100dvh; height: 100dvh; margin: 0; }
@media (max-width: 959px) { .v-overlay__content.auditoria-caja-drawer { width: 100%; } }
</style>
