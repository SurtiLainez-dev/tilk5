<template>
  <section class="notas-page">
    <header class="page-header">
      <div>
        <div class="eyebrow">CONTABILIDAD / PROVEEDORES</div>
        <h1>Notas de crédito pendientes</h1>
        <p>Selecciona una nota para vincularla a una factura de proveedor.</p>
      </div>
      <v-btn color="primary" variant="tonal" prepend-icon="mdi-refresh" :loading="cargandoNotas" @click="recargar">Recargar</v-btn>
    </header>

    <v-alert v-if="errorNotas" type="error" variant="tonal" class="mb-4">{{ errorNotas }}</v-alert>

    <v-card class="table-card" elevation="0">
      <div class="table-toolbar">
        <div><strong>Notas sin factura vinculada</strong> <span class="count">{{ notasFiltradas.length }}</span></div>
        <v-text-field v-model="filtro" density="compact" variant="outlined" hide-details clearable
                      prepend-inner-icon="mdi-magnify" placeholder="Buscar referencia, proveedor o concepto" class="filter-input" />
      </div>
      <v-data-table
          :headers="headers" :items="notasFiltradas" :loading="cargandoNotas"
          item-value="referencia" :items-per-page="15" hover
          no-data-text="No hay notas de crédito pendientes"
          loading-text="Cargando notas de crédito..."
      >
        <template #item.referencia="{ item }"><strong class="reference">{{ item.referencia }}</strong></template>
        <template #item.proveedor="{ item }">{{ item.proveedor || 'No identificado' }}</template>
        <template #item.total="{ item }"><strong>{{ moneda(item.total) }}</strong></template>
        <template #item.fecha_creado="{ item }">{{ fecha(item.fecha_creado) }}</template>
        <template #item.file="{ item }">
          <v-btn v-if="item.tiene_archivo" size="small" variant="text" color="primary" icon="mdi-file-pdf-box"
                 aria-label="Abrir PDF para imprimir" @click.stop="abrirArchivo(item)" />
          <span v-else class="muted">Sin archivo</span>
        </template>
        <template #item.acciones="{ item }">
          <v-btn size="small" color="primary" variant="tonal" append-icon="mdi-chevron-right" @click="seleccionarNota(item)">Vincular</v-btn>
        </template>
      </v-data-table>
    </v-card>

    <v-navigation-drawer v-model="panelAbierto" location="right" temporary :width="anchoPanel" class="link-drawer" scrim="rgba(12, 22, 38, 0.40)">
      <div class="drawer-body" v-if="notaSeleccionada">
        <div class="drawer-header">
          <div><div class="eyebrow">VINCULAR NOTA DE CRÉDITO</div><h2>{{ notaSeleccionada.referencia }}</h2></div>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar panel" @click="cerrarPanel" />
        </div>
        <div class="drawer-scroll">
          <v-card variant="outlined" class="info-card">
            <div class="section-title">Nota seleccionada</div>
            <div class="detail-row"><span>Proveedor original</span><strong>{{ notaSeleccionada.proveedor }}</strong></div>
            <div class="detail-row"><span>Concepto</span><strong>{{ notaSeleccionada.concepto }}</strong></div>
            <div class="detail-row"><span>Fecha</span><strong>{{ fecha(notaSeleccionada.fecha_creado) }}</strong></div>
            <div class="detail-row"><span>Total nota</span><strong class="amount">{{ moneda(notaSeleccionada.total) }}</strong></div>
            <v-btn v-if="notaSeleccionada.tiene_archivo" class="mt-3" variant="text" color="primary" prepend-icon="mdi-file-pdf-box"
                   @click="abrirArchivo(notaSeleccionada)">Abrir PDF para imprimir</v-btn>
          </v-card>

          <div class="section-title mt-6">Buscar factura de proveedor</div>
          <p class="helper">Escribe al menos 4 caracteres de la referencia o del proveedor.</p>
          <v-text-field v-model="busqueda" label="Buscar factura" placeholder="Ej. FAC-2026 o nombre del proveedor"
                        variant="outlined" density="comfortable" clearable prepend-inner-icon="mdi-magnify" hide-details="auto"
                        :loading="buscandoFacturas" />
          <div v-if="busqueda.trim().length > 0 && busqueda.trim().length < 4" class="helper mt-2">Faltan {{ 4 - busqueda.trim().length }} caracteres para buscar.</div>
          <v-alert v-if="errorFacturas" type="error" variant="tonal" density="compact" class="mt-3">{{ errorFacturas }}</v-alert>

          <div v-if="busqueda.trim().length >= 4 && !facturaSeleccionada" class="results">
            <div v-if="buscandoFacturas" class="helper pa-3">Buscando facturas...</div>
            <template v-else-if="facturas.length">
              <button v-for="factura in facturas" :key="factura.slug" type="button" class="result-item" @click="elegirFactura(factura)">
                <div><strong>{{ factura.referencia }}</strong><div class="helper">{{ factura.proveedor }}</div></div>
                <div class="result-right"><strong>{{ moneda(factura.total) }}</strong><v-icon size="18">mdi-chevron-right</v-icon></div>
              </button>
            </template>
            <div v-else-if="!errorFacturas" class="helper pa-3">No se encontraron facturas.</div>
          </div>

          <v-card v-if="facturaSeleccionada" variant="outlined" class="info-card selected-card mt-4">
            <div class="selected-heading"><strong>Factura seleccionada</strong><v-btn size="small" variant="text" color="primary" @click="quitarFactura">Cambiar</v-btn></div>
            <div class="detail-row"><span>Referencia</span><strong>{{ facturaSeleccionada.referencia }}</strong></div>
            <div class="detail-row"><span>Proveedor</span><strong>{{ facturaSeleccionada.proveedor }}</strong></div>
            <div class="detail-row"><span>Total factura</span><strong class="amount">{{ moneda(facturaSeleccionada.total) }}</strong></div>
            <v-alert v-if="proveedoresDiferentes" type="warning" variant="tonal" density="compact" class="mt-3">
              El proveedor de la factura es diferente al que aparece en la nota. Verifica antes de continuar.
            </v-alert>
          </v-card>

          <div class="section-title mt-6">Comentario de vinculación</div>
          <v-textarea v-model="comentario" variant="outlined" rows="4" auto-grow counter="1000"
                      maxlength="1000" placeholder="Escribe el motivo o una observación contable..." />
        </div>
        <div class="drawer-footer">
          <v-btn variant="outlined" @click="cerrarPanel">Cancelar</v-btn>
          <v-btn color="primary" :disabled="!facturaSeleccionada || !comentario.trim()" :loading="vinculando"
                 prepend-icon="mdi-link-variant" @click="confirmacionAbierta = true">Vincular nota</v-btn>
        </div>
      </div>
    </v-navigation-drawer>

    <v-dialog v-model="confirmacionAbierta" max-width="540" persistent>
      <v-card rounded="xl">
        <v-card-title class="pt-5 px-5">Confirmar vinculación</v-card-title>
        <v-card-text class="px-5">
          <p>¿Confirmas vincular la nota <strong>{{ notaSeleccionada?.referencia }}</strong> con la factura
            <strong>{{ facturaSeleccionada?.referencia }}</strong>?</p>
          <v-alert type="warning" variant="tonal" class="mt-4">
            Al confirmar, el servidor vinculará la nota con esta factura y actualizará las fichas de garantía relacionadas para indicar que la nota fue aplicada.
          </v-alert>
          <p class="mt-3 helper">Esta operación debe ejecutarse de forma transaccional en Laravel.</p>
        </v-card-text>
        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" :disabled="vinculando" @click="confirmacionAbierta = false">Volver</v-btn>
          <v-btn color="primary" :loading="vinculando" @click="confirmarVinculacion">Sí, vincular</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-snackbar v-model="snackbar" :color="snackbarColor" :timeout="5000">{{ snackbarTexto }}<template #actions><v-btn variant="text" @click="snackbar = false">Cerrar</v-btn></template></v-snackbar>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import {
  NotasCreditoProveedorService,
  type NotaCreditoProveedor,
  type FacturaProveedor
} from '~/services/contabilidad/notas_creditos_proveedor.service'

const service = NotasCreditoProveedorService()
const notas = ref<NotaCreditoProveedor[]>([])
const facturas = ref<FacturaProveedor[]>([])
const cargandoNotas = ref(false)
const buscandoFacturas = ref(false)
const vinculando = ref(false)
const errorNotas = ref('')
const errorFacturas = ref('')

const headers = [
  { title: 'Referencia', key: 'referencia' },
  { title: 'Proveedor', key: 'proveedor' },
  { title: 'Concepto', key: 'concepto' },
  { title: 'Total', key: 'total', align: 'end' as const },
  { title: 'Fecha', key: 'fecha_creado' },
  { title: 'Documento', key: 'file', sortable: false },
  { title: 'Acciones', key: 'acciones', sortable: false }
]

const filtro = ref('')
const panelAbierto = ref(false)
const notaSeleccionada = ref<NotaCreditoProveedor | null>(null)
const facturaSeleccionada = ref<FacturaProveedor | null>(null)
const busqueda = ref('')
const comentario = ref('')
const confirmacionAbierta = ref(false)
const snackbar = ref(false)
const snackbarTexto = ref('')
const snackbarColor = ref<'success' | 'error'>('success')
const pantalla = ref(1200)
let timerBusqueda: ReturnType<typeof setTimeout> | undefined
let secuenciaBusqueda = 0

const anchoPanel = computed(() => pantalla.value < 700 ? pantalla.value : Math.round(pantalla.value * 0.40))
const notasFiltradas = computed(() => {
  const q = filtro.value.trim().toLocaleLowerCase()
  return !q ? notas.value : notas.value.filter(n =>
      [n.referencia, n.proveedor, n.concepto].some(v => String(v || '').toLocaleLowerCase().includes(q))
  )
})
const proveedoresDiferentes = computed(() => {
  if (!notaSeleccionada.value || !facturaSeleccionada.value) return false
  const a = (notaSeleccionada.value.proveedor || '').trim().toLocaleLowerCase()
  const b = (facturaSeleccionada.value.proveedor || '').trim().toLocaleLowerCase()
  return !!a && a !== 'proveedor no identificado' && !!b && a !== b
})

function moneda(valor: number) {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(Number(valor || 0))
}
function fecha(valor: string) {
  if (!valor) return '—'
  const parte = valor.substring(0, 10).split('-')
  return parte.length === 3 ? `${parte[2]}/${parte[1]}/${parte[0]}` : valor
}
async function abrirArchivo(nota: NotaCreditoProveedor) {
  if (!nota.tiene_archivo || !import.meta.client) return
  const ventana = window.open('about:blank', '_blank')
  if (!ventana) {
    avisar('El navegador bloqueó la pestaña del PDF.', 'error')
    return
  }
  ventana.opener = null
  try {
    const destino = new URL(await service.obtenerDocumento(nota.id))
    if (!['http:', 'https:'].includes(destino.protocol)) throw new Error('URL de documento inválida')
    ventana.location.replace(destino.href)
  } catch {
    ventana.close()
    avisar('No se pudo abrir el documento de la nota.', 'error')
  }
}
function seleccionarNota(nota: NotaCreditoProveedor) {
  secuenciaBusqueda++
  if (timerBusqueda) clearTimeout(timerBusqueda)
  notaSeleccionada.value = nota
  facturaSeleccionada.value = null
  busqueda.value = ''
  comentario.value = ''
  facturas.value = []
  errorFacturas.value = ''
  panelAbierto.value = true
}
function cerrarPanel() {
  if (vinculando.value) return
  secuenciaBusqueda++
  if (timerBusqueda) clearTimeout(timerBusqueda)
  panelAbierto.value = false
  confirmacionAbierta.value = false
}
function elegirFactura(factura: FacturaProveedor) {
  facturaSeleccionada.value = factura
  secuenciaBusqueda++
  if (timerBusqueda) clearTimeout(timerBusqueda)
  facturas.value = []
}
function quitarFactura() {
  facturaSeleccionada.value = null
  busqueda.value = ''
  facturas.value = []
}
function avisar(mensaje: string, color: 'success' | 'error') {
  snackbarTexto.value = mensaje
  snackbarColor.value = color
  snackbar.value = true
}
async function recargar() {
  cargandoNotas.value = true
  errorNotas.value = ''
  try {
    const respuesta = await service.obtenerPendientes()
    if (!respuesta.success) throw new Error(respuesta.message || 'No se pudieron cargar las notas.')
    notas.value = Array.isArray(respuesta.data) ? respuesta.data : []
  } catch (e: any) {
    errorNotas.value = e?.response?.data?.message || e?.message || 'Error al cargar las notas.'
  } finally {
    cargandoNotas.value = false
  }
}
async function confirmarVinculacion() {
  if (!notaSeleccionada.value || !facturaSeleccionada.value || !comentario.value.trim() || vinculando.value) return
  vinculando.value = true
  try {
    const respuesta = await service.vincularNotaCredito(notaSeleccionada.value.referencia, {
      factura_slug: facturaSeleccionada.value.slug,
      comentario: comentario.value.trim()
    })
    if (!respuesta.success) throw new Error(respuesta.message || 'No se pudo vincular la nota.')
    confirmacionAbierta.value = false
    panelAbierto.value = false
    avisar(respuesta.message || 'Nota vinculada correctamente.', 'success')
    await recargar()
  } catch (e: any) {
    avisar(e?.response?.data?.message || e?.message || 'No se pudo vincular la nota.', 'error')
  } finally {
    vinculando.value = false
  }
}
watch(busqueda, q => {
  secuenciaBusqueda++
  const actual = secuenciaBusqueda
  if (timerBusqueda) clearTimeout(timerBusqueda)
  facturas.value = []
  errorFacturas.value = ''
  buscandoFacturas.value = false
  if (facturaSeleccionada.value || q.trim().length < 4) return
  timerBusqueda = setTimeout(async () => {
    if (actual !== secuenciaBusqueda) return
    buscandoFacturas.value = true
    try {
      const respuesta = await service.buscarFacturas(q)
      if (actual !== secuenciaBusqueda) return
      if (!respuesta.success) throw new Error(respuesta.message || 'Error al buscar facturas.')
      facturas.value = Array.isArray(respuesta.data) ? respuesta.data : []
    } catch (e: any) {
      if (actual !== secuenciaBusqueda) return
      errorFacturas.value = e?.response?.data?.message || e?.message || 'No se pudieron buscar las facturas.'
    } finally {
      if (actual === secuenciaBusqueda) buscandoFacturas.value = false
    }
  }, 400)
})
function actualizarPantalla() { pantalla.value = window.innerWidth }
onMounted(() => {
  actualizarPantalla()
  window.addEventListener('resize', actualizarPantalla)
  void recargar()
})
onBeforeUnmount(() => {
  secuenciaBusqueda++
  if (timerBusqueda) clearTimeout(timerBusqueda)
  if (import.meta.client) window.removeEventListener('resize', actualizarPantalla)
})
</script>

<style scoped>
.notas-page{padding:24px;min-height:100%;background:#f7f9fc;color:#263343}
.page-header{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:24px}
.eyebrow{font-size:12px;font-weight:800;letter-spacing:.08em;color:#155a9c;margin-bottom:5px}
h1{font-size:28px;line-height:1.25;margin:0;font-weight:800}h2{font-size:23px;margin:0}
.page-header p{color:#718093;margin:7px 0 0}
.table-card{border:1px solid #e4e9f0;border-radius:16px;overflow:hidden;background:#fff}
.table-toolbar{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:18px 20px;border-bottom:1px solid #edf0f4}
.count{background:#eef5fc;color:#155a9c;border-radius:20px;padding:4px 10px;font-size:12px;margin-left:8px}
.filter-input{max-width:360px}.reference{color:#155a9c}.muted,.helper{color:#778493;font-size:13px}
.link-drawer{border-left:1px solid #e1e7ee!important}.drawer-body{height:100%;display:flex;flex-direction:column;background:white}
.drawer-header{padding:22px 24px;border-bottom:1px solid #edf0f4;display:flex;justify-content:space-between;align-items:center}
.drawer-scroll{flex:1;min-height:0;overflow-y:auto;padding:24px}
.drawer-footer{padding:16px 24px;border-top:1px solid #edf0f4;display:flex;justify-content:flex-end;gap:12px;background:white}
.info-card{padding:18px;border-radius:14px!important;border-color:#e0e7ef!important}
.section-title{font-size:15px;font-weight:800;margin-bottom:12px}
.detail-row{display:flex;justify-content:space-between;align-items:start;gap:16px;padding:9px 0;border-bottom:1px solid #f0f2f5}
.detail-row:last-of-type{border-bottom:0}.detail-row span{color:#748091;font-size:13px;flex-shrink:0}.detail-row strong{text-align:right;font-size:14px;overflow-wrap:anywhere}
.amount{color:#155a9c;font-size:18px!important}
.results{margin-top:8px;border:1px solid #e1e7ee;border-radius:12px;overflow:hidden;max-height:280px;overflow-y:auto}
.result-item{width:100%;display:flex;justify-content:space-between;gap:12px;align-items:center;text-align:left;padding:13px 14px;border:0;border-bottom:1px solid #edf0f4;background:white;cursor:pointer;color:inherit}
.result-item:hover{background:#eef5fc}.result-right{display:flex;gap:10px;align-items:center;white-space:nowrap}
.selected-card{background:#f8fbff}.selected-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
@media(max-width:700px){.notas-page{padding:12px}.page-header,.table-toolbar{flex-direction:column;align-items:stretch}.filter-input{max-width:none}.drawer-header,.drawer-scroll{padding:16px}.drawer-footer{padding:12px}}
</style>
