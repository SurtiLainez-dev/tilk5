<template>
  <main class="caja-auditoria">
    <header class="cabecera">
      <div><NuxtLink to="/apps/auditoria">← Auditoría</NuxtLink><h1>Cierre de cajas chicas</h1></div>
      <v-btn variant="tonal" prepend-icon="mdi-refresh" :loading="ocupado" @click="recargar">Actualizar</v-btn>
    </header>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable @click:close="error = ''">{{ error }}</v-alert>
    <v-tabs v-model="tab" color="primary">
      <v-tab value="listado">Cajas chicas</v-tab>
      <v-tab v-if="caja" value="revision">{{ caja.nombre }}</v-tab>
    </v-tabs>

    <section v-if="tab === 'listado'" class="cajas-grid">
      <v-card v-for="fondo in fondos" :key="fondo.slug" class="fondo" variant="outlined">
        <div class="fondo-titulo"><v-icon color="primary">mdi-cash-multiple</v-icon><v-chip size="small" :color="fondo.fecha_finalizacion ? 'success' : 'primary'">{{ estado(fondo) }}</v-chip></div>
        <h2>{{ fondo.nombre }}</h2>
        <p>{{ fondo.sucursal }}</p>
        <strong>{{ moneda(fondo.total_actual) }}</strong>
        <v-btn block class="mt-4" color="primary" variant="tonal" :disabled="ocupado" @click="abrirPestana(fondo)">Abrir revisión</v-btn>
      </v-card>
      <v-alert v-if="!fondos.length && !ocupado && !error" type="info" variant="tonal">No hay cajas chicas en tu empresa.</v-alert>
    </section>

    <template v-else-if="detalle">
      <section class="indicadores" aria-label="Resumen de la caja">
        <div><span>Total asignado inicialmente</span><strong>{{ moneda(detalle.fondo.total_inicial) }}</strong></div>
        <div><span>Fecha de cierre programada</span><strong>{{ detalle.asignacion?.fecha_cierre_programada || 'Sin programar' }}</strong></div>
        <div><span>Saldo actual</span><strong>{{ moneda(detalle.fondo.total_actual) }}</strong></div>
      </section>

      <section class="bloque">
        <div class="cabecera"><h2>Revisión de movimientos</h2><strong>{{ revisados }} de {{ movimientos.length }} revisados</strong></div>
        <v-progress-linear :model-value="progreso" color="primary" height="9" rounded aria-label="Avance de revisión" />
        <p class="ayuda">Verifica el comprobante, el tipo de gasto y la cuenta de la partida antes de marcar el movimiento.</p>
        <v-table v-if="movimientos.length" density="comfortable">
          <thead><tr><th scope="col">Revisión</th><th scope="col">Movimiento</th><th scope="col">Importe</th><th scope="col">Documentos y partida</th><th scope="col">Acción</th></tr></thead>
          <tbody>
            <tr v-for="mov in movimientos" :key="mov.id">
              <td>
                <v-checkbox-btn :model-value="Boolean(mov.revisado_at)" :disabled="ocupado || !abierta"
                  :aria-label="'Revisar partida ' + mov.partida" @update:model-value="revisar(mov, $event === true)" />
                <small v-if="mov.revisado_at">{{ mov.revisado_por }}<br>{{ mov.revisado_at }}</small>
              </td>
              <td><strong>{{ tipos[mov.tipo] || mov.tipo }}</strong><br>{{ mov.fecha }}<br>
                <span v-if="mov.detalle">{{ mov.detalle }}<br>{{ mov.tipo_gasto }} · {{ mov.cuenta_gasto }}<br>{{ mov.proveedor }}</span>
                <span v-if="mov.observacion">{{ mov.observacion }}</span>
                <v-chip v-if="mov.tipo === 'GASTO' && mov.estado_gasto === 'REVERTIDO'" color="warning" size="x-small">Revertido</v-chip>
              </td>
              <td>{{ moneda(mov.importe) }}</td>
              <td>
                <v-btn size="small" variant="text" color="primary" @click="verPartida(mov)">{{ mov.partida }}</v-btn>
                <div v-if="mov.partida_original"><small>Original {{ mov.partida_original }}</small></div>
                <v-btn v-if="mov.tiene_comprobante" size="small" variant="text" @click="verComprobante(mov)">Factura adjunta</v-btn>
                <v-btn v-if="mov.tiene_recibo" size="small" variant="text" @click="verComprobante(mov, true)">Recibo de pago</v-btn>
              </td>
              <td><v-btn v-if="abierta && mov.tipo === 'GASTO' && mov.estado_gasto === 'REGISTRADO'" size="small" color="error" variant="tonal"
                  :disabled="ocupado" @click="seleccionarReversion(mov)">Revertir gasto</v-btn></td>
            </tr>
          </tbody>
        </v-table>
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

    <v-dialog v-model="dialogoPartida" max-width="720">
      <v-card v-if="partida" :title="'Partida ' + partida.mov.partida">
        <v-card-text>
          <p v-if="partida.mov.partida_original" class="mb-3">Partida original {{ partida.mov.partida_original }}</p>
          <v-table><thead><tr><th>Cuenta</th><th>Debe</th><th>Haber</th></tr></thead>
            <tbody><tr v-for="(linea, indice) in partida.lineas" :key="indice">
              <td>{{ linea.codigo }} · {{ linea.nombre }}</td><td>{{ moneda(linea.debe) }}</td><td>{{ moneda(linea.haber) }}</td>
            </tr></tbody>
          </v-table>
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn @click="dialogoPartida = false">Cerrar</v-btn></v-card-actions>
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
type Fondo = { slug: string; nombre: string; sucursal: string; total_actual: string; total_inicial: string; fecha_asignacion: string | null; fecha_finalizacion: string | null }
type Movimiento = { id: string; tipo: string; fecha: string; importe: string; detalle?: string; tipo_gasto?: string; cuenta_gasto?: string; proveedor?: string; observacion?: string; estado_gasto?: string; partida: string; partida_original?: string; tiene_comprobante: boolean; tiene_recibo: boolean; revisado_at?: string; revisado_por?: string }
type Detalle = {
  fondo: Fondo
  asignacion?: { id: string; fecha_cierre_programada?: string }
  movimientos: Movimiento[]
  destinos: { slug: string; codigo: string; num_caja: number }[]
  cierre?: { comentario: string; sobrante: string; destino: string; cerrado_por: string; partida?: string }
  hoy: string
}
type Linea = { codigo: string; nombre: string; debe: string; haber: string }

import { useTabsStore } from '~/store/tabs.store'

const props = defineProps<{ tabId?: string; params?: { fondo?: Fondo } }>()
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
const dialogoReversion = ref(false)
const partida = ref<{ mov: Movimiento; lineas: Linea[] }>()
const reversion = ref<Movimiento>()
const motivo = ref('')
const tipos: Record<string, string> = { ASIGNACION_INICIAL: 'Asignación inicial', AUMENTO: 'Aumento', GASTO: 'Gasto', REVERSION: 'Reversión' }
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
const estado = (fondo: Fondo) => fondo.fecha_finalizacion ? 'Cerrada' : fondo.fecha_asignacion ? 'Asignada' : 'Sin asignar'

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
    const { data } = await $api2.get<Linea[]>(rutaCaja.value + '/movimientos/' + mov.id + '/partida')
    partida.value = { mov, lineas: data }
    dialogoPartida.value = true
  })
}

function verComprobante(mov: Movimiento, recibo = false) {
  if (ocupado.value) return
  const ventana = window.open('about:blank', '_blank')
  if (!ventana) { error.value = 'Permite las ventanas emergentes para abrir la factura.'; return }
  ventana.opener = null
  return ejecutar(async () => {
    try {
      const ruta = rutaCaja.value + '/movimientos/' + mov.id
      if (recibo) {
        const { data } = await $api2.get<Blob>(ruta + '/recibo', { responseType: 'blob' })
        const url = URL.createObjectURL(data)
        ventana.location.replace(url)
        setTimeout(() => URL.revokeObjectURL(url), 60000)
      } else {
        const { data } = await $api2.get<{ url: string }>(ruta + '/comprobante')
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

function abrirPestana(fondo: Fondo) {
  tabs.openTab({
    id: 'auditoria-caja-chica-' + fondo.slug,
    appKey: 'auditoria_caja_chica',
    title: 'Caja chica · ' + fondo.nombre,
    icon: 'mdi-cash-multiple',
    params: { fondo, path: '/apps/auditoria/cajas/chicas' },
  })
}

onMounted(() => props.params?.fondo ? abrir(props.params.fondo) : recargar())
</script>

<style scoped>
.caja-auditoria { max-width: 1520px; margin: auto; padding: clamp(16px, 3vw, 40px); }
.cabecera { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
.cabecera a { color: rgb(var(--v-theme-primary)); text-decoration: none; }
h1 { margin-top: 8px; font-size: clamp(1.75rem, 4vw, 2.55rem); letter-spacing: -.035em; }
h2 { font-size: 1.15rem; }
.cajas-grid, .indicadores { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 235px), 1fr)); gap: 16px; margin: 22px 0; }
.fondo, .indicadores > div, .bloque { border: 1px solid rgba(var(--v-theme-on-surface), .13); border-radius: 18px; padding: clamp(16px, 2vw, 26px); }
.fondo-titulo { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.fondo p, .ayuda, .indicadores span { color: rgba(var(--v-theme-on-surface), .72); }
.fondo strong, .indicadores strong { display: block; font-size: 1.4rem; margin-top: 8px; font-variant-numeric: tabular-nums; }
.indicadores > div { background: rgba(var(--v-theme-primary), .06); }
.bloque { margin: 20px 0; overflow-wrap: anywhere; }
.ayuda { margin: 14px 0; }
.cierre-form { margin-top: 16px; max-width: 650px; }
td { padding-block: 10px !important; }
</style>
