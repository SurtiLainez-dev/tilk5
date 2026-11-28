<script setup lang="ts">
import DocumentoEscaner from '~/components/documentos/DocumentoEscaner.vue'
import { useCaja } from '~/composables/caja/useCaja'

const props = defineProps<{ slug: string }>()
const { $api2 } = useNuxtApp()
const { obtenerTokenCaja } = useCaja()
const base = computed(() => '/caja/chica/' + encodeURIComponent(props.slug))
const config = () => ({ headers: { 'x-caja-token': obtenerTokenCaja() ?? '' } })
const datos = ref<any>(null)
const periodo = ref('')
const cargando = ref(false)
const guardando = ref(false)
const error = ref('')
const exito = ref('')
const modo = ref('')
const escaner = ref(false)
const archivo = ref<File | null>(null)
const proveedores = ref<{ id: string; nombre: string; rtn?: string }[]>([])
const busqueda = ref('')
const soporte = ref('pdf')
const operacion = ref('')
const form = reactive({ tipo_gasto_id: '', proveedor_id: '' as string | null, importe: '', detalle: '', referencia: '', recibo_id: '',
  beneficiario: '', pagado_por: '', concepto: '' })
const recibosLibres = computed(() => (datos.value?.recibos ?? []).filter((r: any) =>
    r.estado === 'APROBADO' && !r.gasto_id && r.tipo_gasto_id === form.tipo_gasto_id))
const mensaje = (e: any) => [e?.response?.data?.message ?? e?.message ?? 'No se pudo completar la operación.'].flat().join(' ')
const dinero = (m: string) => (Number(m) < 0 ? '− ' : '') + 'L ' + Math.abs(Number(m)).toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fecha = (f: string) => f?.split('-').reverse().join('/') || '—'

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    datos.value = (await $api2.get(base.value, { ...config(), params: { periodo: periodo.value || undefined } })).data
    periodo.value = datos.value.periodo?.id ?? ''
  } catch (e) { error.value = mensaje(e) }
  finally { cargando.value = false }
}

watch(busqueda, (q, _, cleanup) => {
  if (modo.value !== 'gasto') return
  const ctrl = new AbortController()
  const timer = window.setTimeout(async () => {
    try {
      const { data } = await $api2.get(base.value + '/proveedores', { ...config(), params: { q }, signal: ctrl.signal })
      if (!ctrl.signal.aborted) proveedores.value = data
    } catch (e) { if (!ctrl.signal.aborted) error.value = mensaje(e) }
  }, 250)
  cleanup(() => { clearTimeout(timer); ctrl.abort() })
})

function cargarProveedoresIniciales() {
  proveedores.value = []
  void $api2.get(base.value + '/proveedores', config()).then(({ data }) => {
    if (modo.value === 'gasto' && !busqueda.value) proveedores.value = data
  }).catch(e => { if (modo.value === 'gasto') error.value = mensaje(e) })
}

function abrir(tipo: string) {
  error.value = ''
  exito.value = ''
  for (const key of Object.keys(form) as (keyof typeof form)[]) form[key] = ''
  archivo.value = null
  soporte.value = 'pdf'
  operacion.value = crypto.randomUUID()
  modo.value = tipo
  busqueda.value = ''
  if (tipo === 'gasto') cargarProveedoresIniciales()
}

function seleccionarRecibo(id: string) {
  const recibo = recibosLibres.value.find((r: any) => r.id === id)
  if (recibo) form.importe = recibo.importe
}

async function guardar() {
  if (guardando.value) return
  const importe = form.importe.trim()
  if (!form.tipo_gasto_id || !/^\d{1,8}(\.\d{1,2})?$/.test(importe) || Number(importe) <= 0) {
    error.value = 'Selecciona el tipo de gasto e ingresa un importe mayor que cero.'
    return
  }
  const comun = { operacion: operacion.value, tipo_gasto_id: form.tipo_gasto_id, importe }
  guardando.value = true
  error.value = ''
  try {
    if (modo.value === 'recibo') {
      const { beneficiario, pagado_por, concepto } = form
      if (![beneficiario, pagado_por, concepto].every(texto => texto.trim())) throw new Error('Completa el beneficiario, quién pagó y el concepto.')
      const { data } = await $api2.post(base.value + '/recibos', { ...comun, beneficiario, pagado_por, concepto }, config())
      exito.value = 'Solicitud ' + data.correlativo + ' registrada.'
    } else {
      if (!form.detalle.trim() || (soporte.value === 'pdf' ? !archivo.value : !form.recibo_id)) {
        throw new Error('Completa el comentario y el comprobante.')
      }
      const cuerpo = new FormData()
      for (const [key, value] of Object.entries({ ...comun,
        detalle: form.detalle, referencia: form.referencia })) cuerpo.set(key, value)
      if (form.proveedor_id) cuerpo.set('proveedor_id', form.proveedor_id)
      if (soporte.value === 'pdf' && archivo.value) cuerpo.set('comprobante', archivo.value)
      else cuerpo.set('recibo_id', form.recibo_id)
      const { data } = await $api2.post(base.value + '/gastos', cuerpo, { headers: { ...config().headers, 'Content-Type': 'multipart/form-data' } })
      exito.value = 'Gasto registrado · Partida ' + data.partida
    }
    modo.value = ''
    await cargar()
  } catch (e) { error.value = mensaje(e) }
  finally { guardando.value = false }
}

async function ver(ruta: string, pdf = true) {
  const pestaña = window.open('about:blank', '_blank')
  if (!pestaña) { error.value = 'Permite las ventanas emergentes para abrir el documento.'; return }
  pestaña.opener = null
  try {
    const { data } = await $api2.get(base.value + ruta, { ...config(), ...(pdf ? { responseType: 'blob' as const } : {}) })
    if (!pdf) { pestaña.location.href = data.url; return }
    const url = URL.createObjectURL(data)
    pestaña.location.href = url
    setTimeout(() => URL.revokeObjectURL(url), 120000)
  } catch (e) { pestaña.close(); error.value = mensaje(e) }
}

onMounted(cargar)
</script>

<template>
  <section class="petty-cash">
    <header class="pc-header">
      <div class="pc-heading"><div class="pc-icon"><v-icon icon="mdi-wallet-outline" size="24" /></div><div><h2>Caja chica</h2><p><v-icon icon="mdi-map-marker-outline" size="14" /> {{ datos?.sucursal || 'Gestión de gastos' }}</p></div></div>
      <v-btn variant="text" prepend-icon="mdi-refresh" :loading="cargando" @click="cargar">Actualizar</v-btn>
    </header>
    <v-alert v-if="error && !modo" type="error" variant="tonal">{{ error }}</v-alert>
    <v-alert v-if="exito" type="success" variant="tonal">{{ exito }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate color="primary" rounded />
    <template v-if="datos">
      <div class="pc-overview">
        <div class="pc-stat pc-balance"><v-icon icon="mdi-wallet-outline" size="21" /><div><span class="pc-meta">Saldo disponible</span><strong>{{ dinero(datos.fondo.saldo) }}</strong></div></div>
        <div class="pc-stat"><v-icon icon="mdi-cash-minus" size="21" /><div><span class="pc-meta">Gasto neto</span><strong>{{ dinero(datos.gastado) }}</strong></div></div>
        <div class="pc-stat"><v-icon icon="mdi-format-list-numbered" size="21" /><div><span class="pc-meta">Movimientos</span><strong>{{ datos.cantidad }}</strong></div></div>
      </div>
      <div class="pc-filter"><span><v-icon icon="mdi-calendar-range-outline" size="19" /> Período de consulta</span><v-select v-model="periodo" :items="datos.periodos" item-title="nombre" item-value="id" aria-label="Período contable" density="compact" variant="outlined" hide-details :disabled="cargando" @update:model-value="cargar" /></div>
      <div class="pc-workspace">
        <v-card variant="outlined" rounded="lg" class="pc-section pc-history">
          <div class="pc-toolbar">
            <div><h3>Historial de gastos</h3><span class="pc-meta">{{ datos.cantidad }} movimientos del período</span></div>
            <v-btn color="primary" prepend-icon="mdi-plus" :disabled="!datos.tipos.length" @click="abrir('gasto')">Registrar gasto</v-btn>
          </div>
          <p v-if="!datos.gastos.length" class="pc-vacio">Sin movimientos de gastos en este período.</p>
          <v-list v-else class="pa-0" aria-label="Historial de gastos">
            <v-list-item v-for="g in datos.gastos" :key="g.id" class="pc-movimiento">
              <div class="pc-row">
                <div class="pc-movimiento-detalle">
                  <strong>{{ g.tipo }}</strong>
                  <v-chip v-if="g.movimiento === 'REVERSION' || g.estado === 'REVERTIDO'" size="x-small" variant="tonal" class="ml-2">
                    {{ g.movimiento === 'REVERSION' ? 'Reversión' : 'Revertido' }}
                  </v-chip>
                  <div>{{ g.detalle }}</div>
                  <small class="pc-meta">{{ fecha(g.fecha) }} · {{ g.partida }}<template v-if="g.proveedor"> · {{ g.proveedor }}</template></small>
                </div>
                <div class="pc-movimiento-importe">
                  <strong :class="g.movimiento === 'REVERSION' ? 'text-error' : ''">{{ g.movimiento === 'REVERSION' ? '− ' : '' }}{{ dinero(g.importe) }}</strong>
                  <v-btn v-if="g.tiene_pdf || g.recibo_id" size="small" variant="text"
                         @click="g.tiene_pdf ? ver('/gastos/' + g.gasto_id + '/comprobante', false) : ver('/recibos/' + g.recibo_id + '/pdf')">Ver comprobante</v-btn>
                </div>
              </div>
            </v-list-item>
          </v-list>
          <p v-if="Number(datos.cantidad) > datos.gastos.length" class="pc-vacio">Se muestran los {{ datos.gastos.length }} movimientos más recientes.</p>
        </v-card>
        <v-card variant="outlined" rounded="lg" class="pc-section">
          <div class="pc-toolbar"><h3>Resumen por cuenta</h3></div>
          <p v-if="!datos.cuentas?.length" class="pc-vacio">Sin movimientos por cuenta en este período.</p>
          <v-list v-else class="pa-0" aria-label="Resumen por cuenta">
            <v-list-item v-for="cuenta in datos.cuentas" :key="cuenta.id" class="pc-movimiento">
              <div class="pc-cuenta">
                <div><span class="pc-meta">{{ cuenta.codigo }}</span><div><strong>{{ cuenta.nombre }}</strong></div></div>
                <div class="pc-cuenta-importes">
                  <div class="pc-cifra"><span class="pc-meta">Gastos</span><strong>{{ dinero(cuenta.gastos) }}</strong></div>
                  <div class="pc-cifra"><span class="pc-meta">Reversiones</span><strong>{{ Number(cuenta.reversiones) ? '− ' : '' }}{{ dinero(cuenta.reversiones) }}</strong></div>
                  <div class="pc-cifra"><span class="pc-meta">Neto</span><strong>{{ dinero(cuenta.neto) }}</strong></div>
                </div>
              </div>
            </v-list-item>
          </v-list>
        </v-card>
        <v-card variant="outlined" rounded="lg" class="pc-section pc-receipts">
          <div class="pc-toolbar">
            <h3>Recibos de pago</h3>
            <v-btn variant="outlined" prepend-icon="mdi-receipt-text-plus-outline" :disabled="!datos.tipos.length"
                   @click="abrir('recibo')">Solicitar recibo</v-btn>
          </div>
          <v-alert v-if="!datos.tipos.length" type="info" variant="tonal" class="mt-3">
            Contabilidad debe asignar a esta sucursal un tipo de gasto TK2 vinculado a una cuenta activa para poder solicitar un recibo.
          </v-alert>
          <p v-if="!datos.recibos.length" class="pc-vacio">Todavía no hay solicitudes.</p>
          <v-list class="pa-0">
            <v-list-item class="pc-movimiento" v-for="r in datos.recibos" :key="r.id">
              <div class="pc-row">
                <div><strong>{{ r.correlativo }} · {{ r.beneficiario }}</strong>
                  <div>{{ r.tipo }} · {{ dinero(r.importe) }} · {{ fecha(r.fecha) }}</div>
                  <small v-if="r.comentario">{{ r.comentario }}</small>
                </div>
                <div class="pc-actions">
                  <v-chip size="small" variant="tonal" :color="r.estado === 'APROBADO' ? 'success' : r.estado === 'RECHAZADO' ? 'error' : 'warning'">
                    {{ r.gasto_id ? 'Vinculado' : r.estado }}
                  </v-chip>
                  <v-btn v-if="r.estado === 'APROBADO'" size="small" variant="text" @click="ver('/recibos/' + r.id + '/pdf')">Ver PDF</v-btn>
                </div>
              </div>
            </v-list-item>
          </v-list>
        </v-card>
      </div>
    </template>
    <v-dialog :model-value="!!modo" max-width="660" :persistent="guardando || escaner" scrollable @update:model-value="!$event && (modo = '')">
      <v-card v-if="modo" rounded="lg">
        <v-card-title class="pc-dialog-title"><v-icon :icon="modo === 'recibo' ? 'mdi-receipt-text-outline' : 'mdi-cash-minus'" class="mr-2" />{{ modo === 'recibo' ? 'Solicitar recibo de pago' : 'Registrar gasto' }}</v-card-title>
        <v-card-text class="pc-form">
          <v-form id="form-caja-chica" @submit.prevent="guardar">
            <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
            <v-select v-model="form.tipo_gasto_id" :items="datos.tipos" item-title="nombre" item-value="id"
                      label="Tipo de gasto" density="compact" variant="outlined" @update:model-value="form.recibo_id = ''" />
            <template v-if="modo === 'recibo'">
              <v-text-field v-model="form.beneficiario" maxlength="160" label="A nombre de quién o dónde se pagó" variant="outlined" />
              <v-text-field v-model="form.pagado_por" maxlength="160" label="Quién realizó el pago" variant="outlined" />
              <v-textarea v-model="form.concepto" maxlength="500" label="Por qué se hizo el pago" variant="outlined" rows="3" />
            </template>
            <template v-else>
              <v-autocomplete v-model="form.proveedor_id" v-model:search="busqueda" :items="proveedores"
                              item-title="nombre" item-value="id" no-filter clearable label="Proveedor (opcional)" placeholder="Busca por nombre o RTN" variant="outlined" />
              <v-textarea v-model="form.detalle" maxlength="500" label="Comentario" variant="outlined" rows="2" />
              <v-text-field v-model="form.referencia" maxlength="150" label="Referencia de factura o pago" variant="outlined" />
              <v-radio-group v-model="soporte" inline label="Comprobante">
                <v-radio label="Factura PDF" value="pdf" /><v-radio label="Recibo aprobado" value="recibo" />
              </v-radio-group>
              <template v-if="soporte === 'pdf'">
                <v-btn variant="tonal" prepend-icon="mdi-scanner" class="mb-3" @click="escaner = true">Escanear documento</v-btn>
                <v-file-input v-model="archivo" accept="application/pdf" label="Adjuntar PDF" variant="outlined" />
              </template>
              <v-select v-else v-model="form.recibo_id" :items="recibosLibres" item-title="correlativo"
                        item-value="id" label="Recibo aprobado disponible" variant="outlined"
                        no-data-text="No hay recibos libres de este tipo" @update:model-value="seleccionarRecibo" />
            </template>
            <v-text-field v-model="form.importe" label="Importe" density="comfortable" prefix="L" inputmode="decimal" variant="outlined"
                          :readonly="modo === 'gasto' && soporte === 'recibo' && !!form.recibo_id" />
          </v-form>
        </v-card-text>
        <v-card-actions class="pc-actions">
          <v-spacer /><v-btn :disabled="guardando" @click="modo = ''">Cancelar</v-btn>
          <v-btn form="form-caja-chica" type="submit" color="primary" variant="flat" :loading="guardando">
            {{ modo === 'recibo' ? 'Enviar solicitud' : 'Registrar gasto' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <DocumentoEscaner v-if="modo === 'gasto'" v-model="escaner" nombre-archivo="comprobante-caja-chica"
                      @documento-generado="archivo = $event" />
  </section>
</template>

<style scoped>
.petty-cash { display: grid; gap: 14px; min-width: 0; container-type: inline-size; color: rgb(var(--v-theme-on-surface)); }
.pc-header, .pc-heading, .pc-row, .pc-actions, .pc-toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 12px; }
.pc-heading { justify-content: flex-start; flex-wrap: nowrap; min-width: 0; }
.pc-heading h2 { font-size: 1.35rem; line-height: 1.3; font-weight: 700; }
.pc-heading p { font-size: .8rem; opacity: .7; margin-top: 3px; overflow-wrap: anywhere; }
.pc-icon { display: grid; place-items: center; width: 44px; height: 44px; flex: 0 0 44px; border-radius: 12px; background: rgba(var(--v-theme-primary), .1); color: rgb(var(--v-theme-primary)); }
.pc-overview { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.pc-stat { display: flex; align-items: center; gap: 12px; padding: 13px 15px; border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); border-radius: 10px; background: rgb(var(--v-theme-surface)); min-width: 0; }
.pc-stat > .v-icon { color: rgb(var(--v-theme-primary)); flex-shrink: 0; }
.pc-stat > div { display: grid; gap: 3px; min-width: 0; }
.pc-stat strong { font-size: clamp(1rem, 2.2cqi, 1.4rem); line-height: 1.3; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.pc-balance { border-color: rgba(var(--v-theme-success), .35); }
.pc-balance > .v-icon { color: rgb(var(--v-theme-success)); }
.pc-filter { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 12px; border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); border-radius: 9px; }
.pc-filter > span { display: flex; align-items: center; gap: 7px; font-size: .82rem; font-weight: 600; }
.pc-filter > .v-input { max-width: 300px; }
.pc-workspace { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 14px; align-items: start; }
.pc-history { grid-row: span 2; }
.pc-section { min-width: 0; border-color: rgba(var(--v-border-color), var(--v-border-opacity)); }
.pc-toolbar { padding: 13px 15px; }
.pc-toolbar h3 { font-size: .98rem; font-weight: 700; }
.pc-meta { color: rgba(var(--v-theme-on-surface), .65); font-size: .76rem; }
.pc-row > div { min-width: 0; overflow-wrap: anywhere; }
.pc-movimiento, .pc-vacio { padding: 10px 15px; border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); font-size: .85rem; }
.pc-movimiento:hover { background: rgba(var(--v-theme-on-surface), .025); }
.pc-vacio { color: rgba(var(--v-theme-on-surface), .65); padding-block: 20px; text-align: center; }
.pc-movimiento-detalle { flex: 1 1 180px; line-height: 1.55; }
.pc-movimiento-importe { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; margin-left: auto; }
.pc-movimiento-importe strong, .pc-cifra strong { font-variant-numeric: tabular-nums; }
.pc-cuenta { display: grid; gap: 9px; overflow-wrap: anywhere; }
.pc-cuenta-importes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding-top: 7px; border-top: 1px dashed rgba(var(--v-border-color), var(--v-border-opacity)); }
.pc-cifra { display: grid; gap: 3px; min-width: 0; }
.pc-cifra:last-child { text-align: right; }
.pc-receipts .v-alert { margin: 0 12px 12px; }
.pc-dialog-title { display: flex; align-items: center; white-space: normal; font-size: 1.1rem; padding: 16px; border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.pc-form { padding: 16px !important; }
.pc-form :deep(.v-field) { border-radius: 8px; }
.pc-form :deep(.v-input) { --v-input-control-height: 44px; }
.v-card-actions.pc-actions { padding: 12px 16px; border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
@container (max-width: 950px) { .pc-workspace { grid-template-columns: minmax(0, 1fr); } .pc-history { grid-row: auto; } .pc-cuenta { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); align-items: center; } .pc-cuenta-importes { border-top: 0; padding-top: 0; } }
@container (max-width: 560px) { .pc-overview { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } .pc-balance { grid-column: 1 / -1; } .pc-stat { padding: 10px; gap: 8px; } .pc-filter { flex-direction: column; align-items: stretch; } .pc-filter > .v-input { max-width: none; } .pc-toolbar, .pc-movimiento { padding-inline: 10px; } .pc-toolbar > .v-btn { width: 100%; } .pc-cuenta { grid-template-columns: 1fr; } .pc-cuenta-importes { border-top: 1px dashed rgba(var(--v-border-color), var(--v-border-opacity)); padding-top: 7px; } .pc-movimiento-importe { flex-direction: row; flex-wrap: wrap; justify-content: space-between; width: 100%; margin: 0; } }
@media (max-width: 480px) { .pc-dialog-title { font-size: 1rem; } .v-card-actions.pc-actions { gap: 6px; } .v-card-actions.pc-actions > .v-btn { flex: 1; } .v-card-actions.pc-actions > .v-spacer { display: none; } }
</style>
