<template>
  <main class="caja-auditoria">
    <header class="cabecera">
      <div class="cabecera-titulo"><button type="button" class="volver-auditoria" @click="volver">← {{ props.params?.fondo ? 'Cajas chicas' : 'Auditoría' }}</button><h1>{{ tab === 'revision' && caja ? caja.nombre : 'Cierre de cajas chicas' }}</h1><p v-if="tab === 'revision' && caja">{{ caja.sucursal }}</p></div>
      <v-btn variant="tonal" prepend-icon="mdi-refresh" :loading="ocupado" @click="recargar">Actualizar</v-btn>
    </header>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable @click:close="error = ''">{{ error }}</v-alert>
    <v-tabs v-model="tab" color="primary">
      <v-tab value="listado">Cajas chicas</v-tab>
      <v-tab v-if="caja" value="revision">{{ caja.nombre }}</v-tab>
    </v-tabs>

    <section v-if="tab === 'listado'" class="cajas-listado">
      <v-list v-if="fondos.length" lines="two" class="lista-cajas" aria-label="Cajas chicas por fecha de cierre">
        <v-list-item v-for="fondo in fondos" :key="fondo.slug" :disabled="ocupado" class="fila-caja"
          @click="abrirPestana(fondo)">
          <template #prepend><v-icon color="primary">mdi-cash-multiple</v-icon></template>
          <v-list-item-title>{{ fondo.nombre }}</v-list-item-title>
          <v-list-item-subtitle>{{ fondo.sucursal }}</v-list-item-subtitle>
          <div class="fila-estado">
            <v-chip :color="estado(fondo).color" size="small" label>{{ estado(fondo).texto }}</v-chip>
            <span v-if="fondo.fecha_cierre_programada && Number(fondo.total_inicial)" class="fila-fecha">
              Cierre {{ fechaCorta(fondo.fecha_cierre_programada) }}
            </span>
          </div>
          <template #append>
            <div class="fila-saldo"><small>Saldo actual</small><strong>{{ moneda(fondo.total_actual) }}</strong></div>
            <v-icon class="ml-2" aria-hidden="true">mdi-chevron-right</v-icon>
          </template>
        </v-list-item>
      </v-list>
      <v-alert v-if="!fondos.length && !ocupado && !error" type="info" variant="tonal">No hay cajas chicas en tu empresa.</v-alert>
    </section>

    <template v-else-if="detalle">
      <section class="indicadores" aria-label="Resumen de la caja">
        <article class="indicador"><v-icon>mdi-wallet-outline</v-icon><span>Total asignado inicialmente</span><strong>{{ moneda(detalle.fondo.total_inicial) }}</strong></article>
        <article class="indicador saldo"><v-icon>mdi-cash-check</v-icon><span>Saldo actual</span><strong>{{ moneda(detalle.fondo.total_actual) }}</strong></article>
        <article class="indicador fecha"><v-icon>mdi-calendar-clock</v-icon><span>Cierre programado</span><strong>{{ fechaCorta(detalle.asignacion?.fecha_cierre_programada) }}</strong></article>
        <article class="indicador avance"><v-icon>mdi-clipboard-check-outline</v-icon><span>Movimientos revisados</span><strong>{{ revisados }} <small>de {{ movimientos.length }}</small></strong></article>
      </section>

      <section class="bloque">
        <div class="cabecera"><h2>Revisión de movimientos</h2><strong>{{ revisados }} de {{ movimientos.length }} revisados</strong></div>
        <v-progress-linear :model-value="progreso" color="primary" height="9" rounded aria-label="Avance de revisión" />
        <p class="ayuda">Verifica el comprobante, el tipo de gasto y la cuenta de la partida antes de marcar el movimiento.</p>
        <v-list v-if="movimientos.length" class="movimientos-lista" aria-label="Movimientos de caja chica">
          <v-list-item v-for="mov in movimientos" :key="mov.id" class="movimiento" :class="{ revisado: mov.revisado_at }">
            <header class="movimiento-cabecera">
              <span class="movimiento-icono" :data-tipo="mov.tipo"><v-icon>{{ iconos[mov.tipo] || 'mdi-swap-horizontal' }}</v-icon></span>
              <div class="movimiento-identidad"><span>{{ tipos[mov.tipo] || mov.tipo }}</span><time :datetime="mov.fecha">{{ fechaCorta(mov.fecha) }}</time></div>
              <strong class="movimiento-monto">{{ moneda(mov.importe) }}</strong>
            </header>
            <div class="movimiento-datos">
              <h3>{{ mov.detalle || mov.observacion || tipos[mov.tipo] || mov.tipo }}</h3>
              <span v-if="mov.proveedor" class="movimiento-proveedor">{{ mov.proveedor }}</span>
              <div v-if="mov.tipo_gasto || mov.cuenta_gasto" class="cuenta-gasto">
                <span v-if="mov.tipo_gasto">{{ mov.tipo_gasto }}</span>
                <code v-if="mov.cuenta_gasto">{{ mov.cuenta_gasto }}</code>
              </div>
              <p v-if="mov.observacion && mov.detalle">{{ mov.observacion }}</p>
              <p v-if="mov.partida_original" class="movimiento-proveedor">Partida original {{ mov.partida_original }}</p>
            </div>
            <div class="movimiento-documentos">
              <v-btn size="small" variant="tonal" color="primary" prepend-icon="mdi-book-open-variant" @click="verPartida(mov)">{{ mov.partida }}</v-btn>
              <v-btn v-if="mov.tiene_comprobante" size="small" variant="text" prepend-icon="mdi-file-document-outline" @click="verComprobante(mov)">Factura</v-btn>
              <v-btn v-if="mov.tiene_recibo" size="small" variant="text" prepend-icon="mdi-receipt-text-outline" @click="verComprobante(mov, true)">Recibo</v-btn>
              <v-btn size="small" variant="text" prepend-icon="mdi-comment-text-outline" @click="abrirComentarios(mov)">Comentarios</v-btn>
            </div>
            <footer class="movimiento-revision">
              <div>
                <v-checkbox :model-value="Boolean(mov.revisado_at)" :disabled="ocupado || !abierta" hide-details density="compact"
                  :label="mov.revisado_at ? 'Revisado' : 'Marcar revisado'" :aria-label="'Revisar partida ' + mov.partida"
                  @update:model-value="revisar(mov, $event === true)" />
                <small v-if="mov.revisado_at" class="revisor">{{ mov.revisado_por }} · {{ fechaCorta(mov.revisado_at) }}</small>
              </div>
              <v-chip v-if="mov.tipo === 'GASTO' && mov.estado_gasto === 'REVERTIDO'" color="warning" size="small">Revertido</v-chip>
              <v-btn v-else-if="abierta && mov.tipo === 'GASTO' && mov.estado_gasto === 'REGISTRADO' && !mov.revisado_at" size="small" color="error" variant="text"
                :disabled="ocupado" @click="seleccionarReversion(mov)">Revertir gasto</v-btn>
            </footer>
          </v-list-item>
        </v-list>
        <v-alert v-else type="info" variant="tonal">Esta caja no tiene una asignación TK2 para revisar.</v-alert>
      </section>

      <section class="bloque">
        <h2>Cierre de la asignación</h2>
        <template v-if="detalle.cierre">
          <p>{{ detalle.cierre.comentario }}</p>
          <p>Ingreso de {{ moneda(detalle.cierre.sobrante) }} a {{ detalle.cierre.destino }}. Registró {{ detalle.cierre.cerrado_por }}.</p>
          <p v-if="detalle.cierre.partida">Partida {{ detalle.cierre.partida }}</p>
        </template>
        <template v-else-if="abierta">
          <p v-if="!puedeCerrar" class="ayuda">El cierre se habilita al revisar todos los movimientos y pasar la fecha programada.</p>
          <form v-else class="cierre-form" @submit.prevent="confirmarCierre = true">
            <v-select v-model="destino" :items="detalle.destinos" :item-title="d => d.codigo || 'Caja ' + d.num_caja" item-value="slug" label="Caja general que recibe el ingreso" variant="outlined" />
            <v-textarea v-model="comentario" maxlength="500" counter rows="2" label="Comentario de cierre" variant="outlined" />
            <v-btn color="primary" type="submit" :disabled="ocupado || !destino || !comentario.trim()">Cerrar caja chica</v-btn>
          </form>
        </template>
        <p v-else class="ayuda">La caja no tiene un cierre pendiente.</p>
      </section>
    </template>

    <v-dialog v-model="dialogoComentarios" max-width="680" scrollable :persistent="guardandoComentario">
      <v-card :title="'Comentarios · ' + partidaComentario">
        <v-card-text>
          <v-alert v-if="errorComentario" type="error" variant="tonal" class="mb-3">{{ errorComentario }}</v-alert>
          <v-progress-linear v-if="cargandoComentarios" indeterminate />
          <p v-else-if="!comentarios.length && !errorComentario" class="mb-3">Todavía no hay comentarios.</p>
          <article v-for="item in comentarios" :key="item.id" class="mb-4">
            <strong>{{ item.autor || 'Usuario ' + item.usuario_id }}</strong>
            <time class="ml-2 text-caption">{{ item.fecha }}</time>
            <p class="texto-comentario">{{ item.comentario }}</p>
          </article>
          <v-textarea v-model="textoComentario" label="Agregar comentario de auditoría" :maxlength="2000"
            :disabled="guardandoComentario" counter rows="3" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="guardandoComentario" @click="dialogoComentarios = false">Cerrar</v-btn>
          <v-btn color="primary" :loading="guardandoComentario" :disabled="cargandoComentarios || !textoComentario.trim()"
            @click="guardarComentario">Guardar comentario</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogoPartida" max-width="980" scrollable>
      <v-card v-if="partida" class="partida-documento">
        <header class="partida-cabecera">
          <div>
            <p><v-icon size="18">mdi-book-open-page-variant-outline</v-icon> Libro diario</p>
            <h2>Partida contable</h2>
            <strong>{{ partida.documento.correlativo }}</strong>
          </div>
          <v-chip :color="partida.documento.estado === 'REVERTIDA' ? 'warning' : 'success'" variant="flat">
            {{ partida.documento.estado === 'REVERTIDA' ? 'Revertida' : 'Contabilizada' }}
          </v-chip>
        </header>
        <v-card-text class="partida-cuerpo">
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <dl class="partida-meta">
            <div><dt>Fecha contable</dt><dd>{{ fechaCorta(partida.documento.fecha) }}</dd></div>
            <div><dt>Sucursal</dt><dd>{{ partida.documento.sucursal || 'General' }}</dd></div>
            <div><dt>Registró</dt><dd>{{ partida.documento.usuario }}</dd></div>
            <div><dt>Operación</dt><dd>{{ partida.documento.tipo_operacion.replaceAll('_', ' ') }}</dd></div>
            <div v-if="partida.documento.original"><dt>Partida original</dt><dd>{{ partida.documento.original }}</dd></div>
          </dl>
          <div class="partida-concepto"><span>Concepto</span><p>{{ partida.documento.concepto }}</p></div>
          <v-table class="libro-diario">
            <thead><tr><th>Línea</th><th>Cuenta contable</th><th class="text-right">Debe</th><th class="text-right">Haber</th></tr></thead>
            <tbody>
              <tr v-for="linea in partida.documento.movimientos" :key="linea.linea">
                <td>{{ linea.linea }}</td><td><code>{{ linea.codigo }}</code><strong>{{ linea.cuenta }}</strong><small v-if="linea.descripcion">{{ linea.descripcion }}</small></td>
                <td class="text-right">{{ Number(linea.debe) ? moneda(linea.debe) : '—' }}</td>
                <td class="text-right">{{ Number(linea.haber) ? moneda(linea.haber) : '—' }}</td>
              </tr>
            </tbody>
            <tfoot><tr><th colspan="2" scope="row">Totales</th><td class="text-right">{{ moneda(partida.documento.total_debe) }}</td><td class="text-right">{{ moneda(partida.documento.total_haber) }}</td></tr></tfoot>
          </v-table>
        </v-card-text>
        <v-card-actions class="partida-acciones">
          <v-btn @click="dialogoPartida = false">Cerrar</v-btn>
          <v-btn color="primary" variant="flat" prepend-icon="mdi-file-pdf-box" :loading="ocupado" @click="verPdfPartida">Ver PDF de la partida</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogoReversion" max-width="520">
      <v-card title="Revertir gasto">
        <v-card-text v-if="reversion">
          <p class="mb-4">Se devolverán {{ moneda(reversion.importe) }} a la caja chica y se generará una contrapartida de {{ reversion.partida }}.</p>
          <v-textarea v-model="motivo" label="Motivo de reversión" maxlength="250" counter variant="outlined" />
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn :disabled="ocupado" @click="dialogoReversion = false">Cancelar</v-btn>
          <v-btn color="error" :loading="ocupado" :disabled="!motivo.trim()" @click="revertir">Confirmar reversión</v-btn></v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="confirmarCierre" max-width="520">
      <v-card title="Confirmar cierre">
        <v-card-text>Se registrará un ingreso de {{ moneda(detalle?.fondo.total_actual) }} en la caja general seleccionada.</v-card-text>
        <v-card-actions><v-spacer /><v-btn :disabled="ocupado" @click="confirmarCierre = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="ocupado" @click="cerrar">Confirmar cierre</v-btn></v-card-actions>
      </v-card>
    </v-dialog>
  </main>
</template>

<script setup lang="ts">
type Fondo = { slug: string; nombre: string; sucursal: string; total_actual: string; total_inicial: string; fecha_asignacion: string | null; fecha_finalizacion: string | null; fecha_cierre_programada?: string }
type Movimiento = { id: string; tipo: string; fecha: string; importe: string; detalle?: string; tipo_gasto?: string; cuenta_gasto?: string; proveedor?: string; observacion?: string; estado_gasto?: string; partida: string; partida_original?: string; tiene_comprobante: boolean; tiene_recibo: boolean; revisado_at?: string; revisado_por?: string }
type Detalle = {
  fondo: Fondo
  asignacion?: { id: string; fecha_cierre_programada?: string }
  movimientos: Movimiento[]
  destinos: { slug: string; codigo: string; num_caja: number }[]
  cierre?: { comentario: string; sobrante: string; destino: string; cerrado_por: string; partida?: string }
  hoy: string
}
type DocumentoPartida = {
  correlativo: string; fecha: string; concepto: string; sucursal?: string; usuario: string; estado: string
  tipo_operacion: string; original?: string; total_debe: string; total_haber: string
  movimientos: { linea: number; codigo: string; cuenta: string; descripcion?: string; debe: string; haber: string }[]
}

import { useTabsStore } from '~/store/tabs.store'

const props = defineProps<{ tabId?: string; params?: { fondo?: Fondo; origen?: string } }>()
const tabs = useTabsStore()
const { $api2 } = useNuxtApp()
const base = '/auditoria/cajas/chicas'
const tab = ref('listado')
const fondos = ref<Fondo[]>([])
const caja = ref<Fondo>()
const detalle = ref<Detalle>()
const ocupado = ref(false)
const error = ref('')
const destino = ref('')
const comentario = ref('')
const confirmarCierre = ref(false)
const dialogoPartida = ref(false)
const dialogoComentarios = ref(false)
const partidaComentario = ref('')
const rutaComentarios = ref('')
const comentarios = ref<{ id: string; usuario_id: string; autor: string | null; comentario: string; fecha: string }[]>([])
const textoComentario = ref('')
const cargandoComentarios = ref(false)
const guardandoComentario = ref(false)
const errorComentario = ref('')

async function cargarComentarios(ruta: string) {
  cargandoComentarios.value = true
  try {
    const { data } = await $api2.get<typeof comentarios.value>(ruta)
    if (rutaComentarios.value === ruta) comentarios.value = data
  } catch {
    if (rutaComentarios.value === ruta) errorComentario.value = 'No se pudieron cargar los comentarios.'
  } finally {
    if (rutaComentarios.value === ruta) cargandoComentarios.value = false
  }
}

function abrirComentarios(mov: Movimiento) {
  rutaComentarios.value = rutaCaja.value + '/movimientos/' + mov.id + '/comentarios'
  partidaComentario.value = mov.partida
  comentarios.value = []
  textoComentario.value = ''
  errorComentario.value = ''
  dialogoComentarios.value = true
  void cargarComentarios(rutaComentarios.value)
}

async function guardarComentario() {
  if (guardandoComentario.value || cargandoComentarios.value || !textoComentario.value.trim()) return
  const ruta = rutaComentarios.value
  guardandoComentario.value = true
  errorComentario.value = ''
  try {
    await $api2.post(ruta, { comentario: textoComentario.value.trim() })
    textoComentario.value = ''
    await cargarComentarios(ruta)
  } catch {
    errorComentario.value = 'No se pudo guardar el comentario.'
  } finally {
    guardandoComentario.value = false
  }
}
const dialogoReversion = ref(false)
const partida = ref<{ mov: Movimiento; documento: DocumentoPartida }>()
const reversion = ref<Movimiento>()
const motivo = ref('')
const tipos: Record<string, string> = { ASIGNACION_INICIAL: 'Asignación inicial', AUMENTO: 'Aumento', GASTO: 'Gasto', REVERSION: 'Reversión' }
const iconos: Record<string, string> = { ASIGNACION_INICIAL: 'mdi-wallet-plus-outline', AUMENTO: 'mdi-cash-plus', GASTO: 'mdi-receipt-text-outline', REVERSION: 'mdi-cash-refund' }
const formatoFecha = new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium', timeZone: 'UTC' })
function fechaCorta(valor?: string) {
  if (!valor) return 'Sin programar'
  const fecha = new Date(valor.slice(0, 10) + 'T00:00:00Z')
  return Number.isNaN(fecha.getTime()) ? valor : formatoFecha.format(fecha)
}
const movimientos = computed(() => detalle.value?.movimientos ?? [])
const revisados = computed(() => movimientos.value.filter(mov => mov.revisado_at).length)
const progreso = computed(() => movimientos.value.length ? revisados.value * 100 / movimientos.value.length : 0)
const abierta = computed(() => Boolean(detalle.value?.asignacion && !detalle.value?.fondo.fecha_finalizacion))
const puedeCerrar = computed(() => {
  const fecha = detalle.value?.asignacion?.fecha_cierre_programada
  return abierta.value && fecha && detalle.value!.hoy > fecha && movimientos.value.length > 0 && revisados.value === movimientos.value.length
})
const rutaCaja = computed(() => base + '/' + encodeURIComponent(caja.value?.slug ?? ''))
const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const moneda = (valor?: string) => formato.format(Number(valor ?? 0))
const formatoHoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Tegucigalpa', year: 'numeric', month: '2-digit', day: '2-digit' })
function estado(fondo: Fondo) {
  if (!Number(fondo.total_inicial)) return { texto: 'Sin uso', color: 'secondary' }
  if (fondo.fecha_finalizacion) return { texto: 'Cerrada', color: 'success' }
  const hoy = formatoHoy.format(new Date())
  if (fondo.fecha_cierre_programada && fondo.fecha_cierre_programada < hoy) return { texto: 'Cierre vencido', color: 'error' }
  if (fondo.fecha_cierre_programada === hoy) return { texto: 'Cierra hoy', color: 'warning' }
  if (fondo.fecha_cierre_programada) return { texto: 'Cierre programado', color: 'primary' }
  return { texto: 'Sin fecha de cierre', color: 'secondary' }
}

async function ejecutar(accion: () => Promise<void>) {
  if (ocupado.value) return
  ocupado.value = true
  error.value = ''
  try { await accion() }
  catch (causa: unknown) {
    const mensaje = (causa as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
    error.value = Array.isArray(mensaje) ? mensaje.join(' · ') : mensaje || 'No se pudo completar la operación.'
  } finally { ocupado.value = false }
}

async function cargarListado() {
  fondos.value = (await $api2.get<Fondo[]>(base)).data
}

async function cargarDetalle() {
  detalle.value = (await $api2.get<Detalle>(rutaCaja.value)).data
}

function recargar() {
  return ejecutar(async () => {
    await cargarListado()
    if (caja.value) {
      await cargarDetalle()
      tab.value = 'revision'
    }
  })
}

function abrir(fondo: Fondo) {
  return ejecutar(async () => {
    caja.value = fondo
    detalle.value = undefined
    destino.value = ''
    comentario.value = ''
    await cargarDetalle()
    tab.value = 'revision'
  })
}

function revisar(mov: Movimiento, revisado: boolean) {
  return ejecutar(async () => {
    await $api2.post(rutaCaja.value + '/movimientos/' + mov.id + '/revision', { revisado })
    await cargarDetalle()
  })
}

function verPartida(mov: Movimiento) {
  return ejecutar(async () => {
    const { data } = await $api2.get<DocumentoPartida>(rutaCaja.value + '/movimientos/' + mov.id + '/documento-partida')
    partida.value = { mov, documento: data }
    dialogoPartida.value = true
  })
}

function verPdfPartida() {
  if (!partida.value) return
  return abrirDocumento(partida.value.mov, '/partida/pdf')
}

function verComprobante(mov: Movimiento, recibo = false) {
  return abrirDocumento(mov, recibo ? '/recibo' : '/comprobante')
}

function abrirDocumento(mov: Movimiento, documento: '/partida/pdf' | '/recibo' | '/comprobante') {
  if (ocupado.value) return
  const ventana = window.open('about:blank', '_blank')
  if (!ventana) { error.value = 'Permite las ventanas emergentes para abrir el documento.'; return }
  ventana.opener = null
  return ejecutar(async () => {
    try {
      const ruta = rutaCaja.value + '/movimientos/' + mov.id
      if (documento !== '/comprobante') {
        const { data } = await $api2.get<Blob>(ruta + documento, { responseType: 'blob' })
        const url = URL.createObjectURL(data)
        ventana.location.replace(url)
        setTimeout(() => URL.revokeObjectURL(url), 60000)
      } else {
        const { data } = await $api2.get<{ url: string }>(ruta + documento)
        ventana.location.replace(data.url)
      }
    } catch (causa) { ventana.close(); throw causa }
  })
}

function seleccionarReversion(mov: Movimiento) {
  reversion.value = mov
  motivo.value = ''
  dialogoReversion.value = true
}

function revertir() {
  return ejecutar(async () => {
    if (!reversion.value) return
    await $api2.post(rutaCaja.value + '/movimientos/' + reversion.value.id + '/reversion', { motivo: motivo.value.trim() })
    dialogoReversion.value = false
    await cargarDetalle()
  })
}

function cerrar() {
  return ejecutar(async () => {
    if (!detalle.value?.asignacion) return
    await $api2.post(rutaCaja.value + '/cierre', {
      asignacion_id: detalle.value.asignacion.id, destino: destino.value, comentario: comentario.value.trim(),
    })
    confirmarCierre.value = false
    await cargarDetalle()
    await cargarListado()
  })
}

function volver() {
  const origen = props.params?.origen
  if (origen && tabs.tabs.some(pestana => pestana.id === origen)) {
    tabs.setActive(origen)
    return
  }
  if (props.params?.fondo) {
    tabs.openTab({
      id: 'auditoria-caja-chica-lista',
      appKey: 'auditoria_caja_chica',
      title: 'Cajas chicas',
      icon: 'mdi-cash-multiple',
      params: { path: '/apps/auditoria' },
    })
    return
  }
  tabs.openTab({
    appKey: 'auditoria',
    title: 'Auditoría',
    icon: 'mdi-clipboard-check-outline',
    params: { path: '/apps/auditoria' },
  })
}

function abrirPestana(fondo: Fondo) {
  tabs.openTab({
    id: 'auditoria-caja-chica-' + fondo.slug,
    appKey: 'auditoria_caja_chica',
    title: 'Caja chica · ' + fondo.nombre,
    icon: 'mdi-cash-multiple',
    params: { fondo, origen: tabs.activeId, path: '/apps/auditoria' },
  })
}

onMounted(() => props.params?.fondo ? abrir(props.params.fondo) : recargar())
</script>

<style scoped>
.caja-auditoria { --tinta: rgb(var(--v-theme-on-surface)); --borde: rgba(var(--v-theme-on-surface), .13); --azul: #146379; width: 100%; min-width: 0; max-width: 1200px; box-sizing: border-box; margin: auto; padding: clamp(14px, 3vw, 44px); }
.cabecera { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
main > .cabecera { padding: clamp(18px, 3vw, 36px); background: linear-gradient(115deg, #123144, #13566c); color: #fff; border-radius: 24px; }
.cabecera-titulo { min-width: 0; }
.volver-auditoria { color: #b4eaf2; text-align: left; }
.cabecera-titulo p { color: #d4eef2; margin-top: 6px; }
h1 { margin-top: 6px; font-size: clamp(1.55rem, 3vw, 2.45rem); line-height: 1.15; letter-spacing: -.035em; overflow-wrap: anywhere; }
h2 { font-size: 1.22rem; }
.indicadores { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 16px; margin: 22px 0; }
.indicador, .bloque { border: 1px solid var(--borde); border-radius: 20px; padding: clamp(16px, 2vw, 26px); }
.ayuda, .movimiento-proveedor, .movimiento-identidad time { color: rgba(var(--v-theme-on-surface), .72); }
.indicador strong { display: block; font-size: clamp(1.2rem, 2vw, 1.55rem); margin-top: 5px; font-variant-numeric: tabular-nums; }
.cajas-listado { margin-top: 20px; }
.lista-cajas { border: 1px solid var(--borde); border-radius: 16px; padding-block: 0; }
.fila-caja { min-height: 100px; padding: 12px clamp(10px, 2vw, 22px); }
.fila-caja + .fila-caja { border-top: 1px solid var(--borde); }
.fila-caja :deep(.v-list-item-title) { white-space: normal; overflow-wrap: anywhere; font-weight: 650; }
.fila-caja :deep(.v-list-item-subtitle) { white-space: normal; }
.fila-estado { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 10px; margin-top: 6px; }
.fila-fecha, .fila-saldo small { color: rgba(var(--v-theme-on-surface), .72); font-size: .8rem; }
.fila-saldo { display: grid; text-align: right; white-space: nowrap; padding-left: 8px; font-variant-numeric: tabular-nums; }
@media (max-width: 480px) {
  .fila-caja { grid-template-areas: "prepend content" "prepend append"; grid-template-columns: auto minmax(0, 1fr); }
  .fila-caja :deep(.v-list-item__append) { justify-self: stretch; justify-content: space-between; }
  .fila-saldo { display: flex; align-items: baseline; gap: 8px; padding-left: 0; }
}
.indicador { display: grid; gap: 5px; position: relative; overflow: hidden; background: rgb(var(--v-theme-surface)); box-shadow: 0 5px 20px #122a3d0d; }
.indicador .v-icon { color: var(--azul); background: #dff4f7; border-radius: 12px; width: 38px; height: 38px; margin-bottom: 5px; }
.indicador.saldo .v-icon { color: #17674d; background: #dbf7ec; }
.indicador.fecha .v-icon { color: #8a5019; background: #fff0dc; }
.indicador.avance .v-icon { color: #5652a1; background: #eceaff; }
.indicador small { font-size: .72em; font-weight: 500; }
.bloque { margin: 20px 0; overflow-wrap: anywhere; }
.ayuda { margin: 14px 0; }
.cierre-form { margin-top: 16px; max-width: 650px; }
.movimientos-lista { display: grid; gap: 12px; padding: 0; background: transparent; }
.movimiento { display: block; padding: 0; border: 1px solid var(--borde); border-radius: 17px; background: rgb(var(--v-theme-surface)); box-shadow: 0 4px 18px #11293b0a; min-width: 0; }
.movimiento :deep(.v-list-item__content) { display: grid; grid-template-columns: minmax(145px, .75fr) minmax(0, 1.5fr) minmax(155px, .85fr); align-items: stretch; overflow: visible; }
.movimiento-cabecera { grid-column: 1; grid-row: 1 / span 2; }
.movimiento-datos { grid-column: 2; grid-row: 1; }
.movimiento-documentos { grid-column: 2; grid-row: 2; }
.movimiento-revision { grid-column: 3; grid-row: 1 / span 2; }
@media (max-width: 780px) {
  .movimiento :deep(.v-list-item__content) { grid-template-columns: minmax(0, 1fr); }
  .movimiento-cabecera, .movimiento-datos, .movimiento-documentos, .movimiento-revision { grid-area: auto; }
}
.movimiento.revisado { border-color: #24836370; }
.texto-comentario { white-space: pre-wrap; overflow-wrap: anywhere; }
.movimiento-cabecera { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding: 14px 16px; }
.movimiento-identidad { display: flex; flex: 1; flex-direction: column; font-weight: 650; }
.movimiento-identidad time, .movimiento-proveedor { font-size: .83rem; font-weight: 400; }
.movimiento-icono { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; background: #dff4f7; color: #146379; }
.movimiento-icono[data-tipo="GASTO"] { background: #eeeafe; color: #573f91; }
.movimiento-icono[data-tipo="REVERSION"] { background: #fff0dc; color: #8a5019; }
.movimiento-monto { font-size: 1.15rem; font-variant-numeric: tabular-nums; }
.movimiento-datos { min-width: 0; padding: 14px 16px 4px; }
.movimiento-datos h3 { font-size: .98rem; line-height: 1.4; margin-bottom: 4px; }
.cuenta-gasto { display: flex; align-items: baseline; flex-wrap: wrap; gap: 5px 8px; margin-top: 8px; font-size: .83rem; }
code { color: inherit; font-size: .87em; background: rgba(var(--v-theme-primary), .09); border-radius: 5px; padding: 2px 5px; }
.movimiento-documentos, .movimiento-revision { display: flex; flex-wrap: wrap; gap: 5px; padding: 10px 16px; }
.movimiento-revision { justify-content: space-between; align-items: center; border-inline-start: 1px solid var(--borde); }
@media (max-width: 780px) { .movimiento-revision { border-inline-start: 0; border-top: 1px solid var(--borde); } }
.revisor { display: block; margin-left: 8px; }
.partida-cabecera { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; background: #103446; color: white; padding: clamp(18px, 3vw, 32px); }
.partida-cabecera p { color: #afe6ec; margin-bottom: 7px; }
.partida-cabecera h2 { font-size: clamp(1.4rem, 4vw, 2rem); }
.partida-cabecera strong { display: block; font-variant-numeric: tabular-nums; margin-top: 5px; }
.partida-meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 134px), 1fr)); gap: 14px; margin-bottom: 16px; }
.partida-meta dt, .partida-concepto span { font-size: .8rem; color: rgba(var(--v-theme-on-surface), .72); }
.partida-meta dd { font-weight: 700; overflow-wrap: anywhere; }
.partida-concepto { padding: 12px 14px; margin-bottom: 16px; border-left: 3px solid #26869b; background: rgba(var(--v-theme-primary), .07); }
.libro-diario { border: 1px solid rgba(var(--v-theme-on-surface), .14); border-radius: 12px; }
.libro-diario :is(thead, tfoot) { background: rgba(var(--v-theme-primary), .10); }
.libro-diario td { font-variant-numeric: tabular-nums; padding-block: 10px !important; }
.libro-diario td :is(strong, small) { display: block; min-width: 120px; }
.libro-diario tfoot { font-weight: 700; }
.libro-diario .text-right { white-space: nowrap; }
.partida-acciones { justify-content: flex-end; flex-wrap: wrap; padding: 10px 18px; }
.caja-auditoria :deep(.v-btn), .partida-documento :deep(.v-btn) { text-transform: none; letter-spacing: normal; }
</style>
