<template>
  <section class="depositos-pagina">
    <header class="depositos-hero">
      <div>
        <h1 class="text-h5">{{ porCliente ? 'Depósitos por cliente' : 'Validar depósitos' }}</h1>
        <p>{{ porCliente ? cliente?.nombre_completo || 'Selecciona un cliente' : 'Últimos 30 días, del más antiguo al más reciente' }}</p>
      </div>
      <v-btn v-if="porCliente" color="white" variant="flat" prepend-icon="mdi-account-search" @click="buscar = true">Buscar cliente</v-btn>
      <v-btn v-else color="white" variant="flat" prepend-icon="mdi-refresh" :loading="cargando" @click="listar">Actualizar</v-btn>
    </header>
    <v-alert v-if="errorLista" type="error" variant="tonal" class="mb-3">{{ errorLista }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate />
    <v-list v-if="depositos.length" class="depositos-lista" aria-label="Depósitos de clientes">
      <v-list-item v-for="deposito in depositos" :key="deposito.id" class="deposito-fila" rounded="xl" link @click="abrir(deposito.id)">
        <div class="deposito-fila-grid">
          <div class="deposito-persona">
            <v-avatar variant="tonal" color="primary" rounded="lg"><v-icon icon="mdi-bank-transfer-in" /></v-avatar>
            <div>
              <strong>{{ deposito.cliente || 'Cliente sin identificar' }}</strong>
              <p class="text-body-2 text-medium-emphasis">{{ deposito.fecha_deposito }} · {{ deposito.referencia }}</p>
            </div>
          </div>
          <dl class="deposito-importes">
            <div><dt>Total</dt><dd>{{ moneda(deposito.monto) }}</dd></div>
            <div><dt>Pendiente</dt><dd class="text-primary">{{ moneda(deposito.monto_actual) }}</dd></div>
          </dl>
          <div class="deposito-estado">
            <v-chip size="small" :color="Number(deposito.estado) === 2 ? 'error' : validado(deposito) ? 'success' : 'warning'" variant="tonal">
              {{ Number(deposito.estado) === 2 ? 'Rechazado' : validado(deposito) ? 'Validado' : 'Por validar' }}
            </v-chip>
            <v-icon icon="mdi-chevron-right" color="primary" />
          </div>
        </div>
      </v-list-item>
    </v-list>
    <div v-else-if="!cargando && !errorLista" class="depositos-vacio">
      <v-icon :icon="porCliente && !cliente ? 'mdi-account-search-outline' : 'mdi-bank-outline'" color="primary" size="40" />
      <p>{{ porCliente && !cliente ? 'Busca un cliente para consultar sus depósitos.' : 'No hay depósitos para mostrar.' }}</p>
    </div>
    <DrawerBuscarCliente v-if="porCliente" v-model="buscar" @seleccionar="seleccionar" />

    <v-dialog v-model="drawer" scrollable content-class="deposito-panel" :persistent="ocupado">
      <v-card rounded="0">
        <v-card-title class="deposito-panel-titulo d-flex align-center justify-space-between">
          <span>Detalle del depósito</span>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar" :disabled="ocupado" @click="drawer = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="deposito-detalle">
          <v-progress-linear v-if="cargandoDetalle" indeterminate />
          <v-alert v-if="errorDetalle" type="error" variant="tonal" class="mb-3">{{ errorDetalle }}</v-alert>
          <v-alert v-if="aviso" type="success" variant="tonal" class="mb-3">{{ aviso }}</v-alert>
          <template v-if="detalle">
            <h2 class="text-h6">{{ detalle.cliente }}</h2>
            <p>{{ detalle.fecha_deposito }} · {{ detalle.referencia }}</p>
            <p v-if="detalle.observacion">{{ detalle.observacion }}</p>
            <div v-if="'fecha_registro' in detalle && 'usuario_registro' in detalle && 'sucursal_registro' in detalle" class="deposito-metadatos my-4">
              <div><small>Registrado el</small><strong>{{ detalle.fecha_registro || 'Sin fecha' }}</strong></div>
              <div><small>Registrado por</small><strong>{{ detalle.usuario_registro || 'Sin usuario' }}</strong></div>
              <div><small>Sucursal</small><strong>{{ detalle.sucursal_registro || 'Sin sucursal' }}</strong></div>
            </div>
            <v-alert v-else type="info" variant="tonal" density="compact" class="my-4">
              La API no envió los datos de registro de este depósito.
            </v-alert>
            <dl class="deposito-importes deposito-resumen">
              <div><dt>Total depositado</dt><dd>{{ moneda(detalle.monto) }}</dd></div>
              <div><dt>Saldo pendiente</dt><dd class="text-primary">{{ moneda(detalle.monto_actual) }}</dd></div>
            </dl>
            <v-btn v-if="detalle.tiene_archivo" prepend-icon="mdi-file-pdf-box" variant="tonal" :loading="cargandoArchivo" @click="verArchivo">Ver comprobante</v-btn>
            <v-alert v-if="Number(detalle.estado) === 2" type="error" variant="tonal" class="mt-4" title="Depósito rechazado">
              {{ detalle.motivo_rechazo || detalle.observacion }}
            </v-alert>
            <v-form v-else-if="!validado(detalle)" class="mt-4" @submit.prevent="validar">
              <v-autocomplete v-model="banco" :items="cuentas" item-title="nombre" item-value="id" label="Cuenta bancaria receptora" variant="outlined" />
              <v-btn type="submit" color="primary" :disabled="!banco" :loading="ocupado">Validar depósito</v-btn>
              <v-btn class="ms-2" color="error" variant="tonal" :disabled="ocupado" @click="motivoRechazo = ''; confirmarRechazo = true">Rechazar depósito</v-btn>
            </v-form>
            <template v-else>
              <p class="my-3">Cuenta receptora · {{ detalle.cuenta }}</p>
              <v-btn v-if="Number(detalle.monto_actual) > 0" color="primary" prepend-icon="mdi-file-plus-outline" @click="formNota = true">Crear nota de crédito</v-btn>
            </template>
            <h3 class="mt-5 mb-2">Notas emitidas</h3>
            <p v-if="!detalle.notas.length" class="text-medium-emphasis">Aún no hay notas de crédito.</p>
            <v-list v-else>
              <v-list-item v-for="nota in detalle.notas" :key="nota.id" :title="nota.codigo" :subtitle="[nota.venta, moneda(nota.monto)].filter(Boolean).join(' · ')">
                <AplicarNotaCuenta v-if="nota.slug && Number(nota.estado) === 1 && Number(nota.saldo_disponible) > 0"
                  :slug="nota.slug" :abrir-al-montar="notaReciente === nota.slug" class="mt-2" @aplicada="actualizarNotasAplicadas" />
              </v-list-item>
            </v-list>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="confirmarRechazo" max-width="520" :persistent="ocupado">
      <v-card rounded="lg" title="Rechazar depósito">
        <v-card-text>
          <v-textarea v-model="motivoRechazo" label="Motivo del rechazo" variant="outlined" :maxlength="255" counter autofocus />
          <v-alert v-if="errorDetalle" type="error" variant="tonal">{{ errorDetalle }}</v-alert>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="ocupado" @click="confirmarRechazo = false">Cancelar</v-btn>
          <v-btn color="error" variant="flat" :loading="ocupado" :disabled="!motivoRechazo.trim()" @click="rechazar">Confirmar rechazo</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="formNota" content-class="deposito-panel" :persistent="ocupado" scrollable>
      <v-card>
        <v-card-title class="deposito-panel-titulo">Crear nota de crédito</v-card-title>
        <v-card-text v-if="detalle">
          <p class="deposito-resumen">Saldo pendiente <strong>{{ moneda(detalle.monto_actual) }}</strong></p>
          <v-form @submit.prevent="crearNota">
            <v-btn variant="tonal" color="primary" class="mb-3" prepend-icon="mdi-card-account-details-outline" @click="abrirCuentas">
              {{ cuentaElegida ? 'Cambiar cuenta · ' + cuentaElegida.cod : 'Seleccionar cuenta' }}
            </v-btn>
            <v-text-field v-model="monto" label="Monto de la nota" inputmode="decimal" variant="outlined" />
            <v-alert v-if="errorNota" type="error" variant="tonal" class="mb-3">{{ errorNota }}</v-alert>
            <div class="d-flex flex-wrap ga-2">
              <v-btn variant="text" :disabled="ocupado" @click="formNota = false">Cancelar</v-btn>
              <v-btn type="submit" color="primary" :disabled="!venta || !monto.trim()" :loading="ocupado">Emitir nota</v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="visorCuenta" max-width="760" scrollable aria-label="Datos de la cuenta">
      <v-card rounded="lg">
        <v-card-title class="deposito-panel-titulo d-flex justify-space-between align-center ga-2">
          Elegir cuenta del cliente
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar cuenta" @click="visorCuenta = false" />
        </v-card-title>
        <v-card-text>
          <v-text-field v-model="filtroCuenta" label="Buscar por cuenta, sucursal o vendedor" prepend-inner-icon="mdi-magnify" variant="outlined" clearable />
          <p v-if="!cuentasVisibles.length" class="text-medium-emphasis">No hay cuentas que coincidan.</p>
          <article v-for="cuenta in cuentasVisibles" :key="cuenta.id" class="cuenta-card mb-3">
            <div class="d-flex align-center justify-space-between flex-wrap ga-2">
              <div><strong>{{ cuenta.cod }}</strong><p class="text-body-2">{{ cuenta.sucursal || 'Sin sucursal' }} · {{ cuenta.vendedor || 'Sin vendedor' }}</p></div>
              <v-btn variant="tonal" color="primary" :aria-expanded="candidato === cuenta.id" @click="verCuenta(cuenta.id)">Ver artículos</v-btn>
            </div>
            <div class="deposito-metadatos my-3">
              <div><small>Total de la venta</small><strong>{{ moneda(cuenta.total) }}</strong></div>
              <div><small>Saldo actual</small><strong>{{ moneda(cuenta.saldo_actual) }}</strong></div>
            </div>
            <template v-if="candidato === cuenta.id">
          <v-progress-linear v-if="cargandoCuenta" indeterminate color="primary" />
          <v-alert v-if="errorCuenta" type="error" variant="tonal">{{ errorCuenta }}</v-alert>
          <template v-if="resumenCuenta">
            <div class="deposito-resumen d-flex flex-wrap justify-space-between ga-2">
              <strong>{{ resumenCuenta.cliente }}</strong>
            </div>
            <h3>Artículos de la venta</h3>
            <p v-if="!resumenCuenta.articulos.length" class="text-medium-emphasis mt-2">Esta cuenta no tiene artículos registrados en el detalle de factura.</p>
            <v-list v-else density="compact">
              <v-list-item v-for="articulo in resumenCuenta.articulos" :key="articulo.id" border rounded="lg" class="mt-2">
                <strong>{{ articulo.nombre }}</strong>
                <p class="text-body-2">{{ articulo.cantidad }} × {{ moneda(articulo.precio) }} · {{ moneda(articulo.total) }}</p>
              </v-list-item>
            </v-list>
            <v-btn class="mt-3" color="primary" variant="flat" prepend-icon="mdi-check" @click="seleccionarCuenta(cuenta.id)">Seleccionar cuenta</v-btn>
          </template>
            </template>
          </article>
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn color="primary" variant="tonal" @click="visorCuenta = false">Volver a la nota</v-btn></v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="visor" max-width="1000" aria-label="Visor del comprobante">
      <v-card>
        <v-card-title class="deposito-panel-titulo d-flex align-center justify-space-between">
          Comprobante
          <div>
            <v-btn :href="url" target="_blank" rel="noopener noreferrer" icon="mdi-open-in-new" variant="text" aria-label="Abrir en otra pestaña" />
            <v-btn icon="mdi-close" variant="text" aria-label="Cerrar comprobante" @click="visor = false" />
          </div>
        </v-card-title>
        <iframe v-if="visor" :src="url" title="Comprobante del depósito" class="comprobante-deposito" referrerpolicy="no-referrer" />
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import axios from 'axios'
import AplicarNotaCuenta from '~/components/contabilidad/notas-creditos/clientes/AplicarNotaCuenta.vue'
import DrawerBuscarCliente from '~/components/clientes/DrawerBuscarCliente.vue'
import type { ClienteBusqueda } from '~/services/cliente/clientes.service'

const props = defineProps<{ porCliente?: boolean }>()
interface Deposito {
  id: string; cliente: string; fecha_deposito: string; referencia: string; observacion: string | null
  monto: number; monto_actual: number; estado: number; banco_id: string | null; cuenta: string | null; tiene_archivo: boolean
  fecha_registro?: string | null; usuario_registro?: string | null; sucursal_registro?: string | null; motivo_rechazo?: string
}
interface ResumenVenta { id: string; cod: string; total: number; saldo_actual: number; sucursal: string | null; vendedor: string | null }
interface Detalle extends Deposito {
  ventas: ResumenVenta[]
  notas: { id: string; slug: string; estado: number; saldo_disponible: number; codigo: string; monto: number; venta: string }[]
}
const { $api2 } = useNuxtApp()
const ruta = '/contabilidad/depositos-clientes'
const depositos = ref<Deposito[]>([])
const detalle = ref<Detalle | null>(null)
const cliente = ref<ClienteBusqueda | null>(null)
const buscar = ref(false)
const drawer = ref(false)
const visor = ref(false)
const formNota = ref(false)
const confirmarRechazo = ref(false)
const motivoRechazo = ref('')
const cargando = ref(false)
const cargandoDetalle = ref(false)
const cargandoArchivo = ref(false)
const ocupado = ref(false)
const errorLista = ref('')
const errorDetalle = ref('')
const errorNota = ref('')
const aviso = ref('')
const url = ref('')
const monto = ref('')
const banco = ref<string | null>(null)
const venta = ref<string | null>(null)
const cuentas = ref<{ id: string; nombre: string }[]>([])
let operacion: string | undefined
let versionLista = 0
let versionDetalle = 0
const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const moneda = (valor: number) => formato.format(Number(valor))
const validado = (deposito: Deposito) => Number(deposito.estado) === 1 && Boolean(deposito.banco_id)
watch([venta, monto], () => { operacion = undefined })

interface CuentaDeposito {
  cod: string; cliente: string; saldo_actual: number
  articulos: { id: string; nombre: string; cantidad: number; precio: number; total: number }[]
}
const visorCuenta = ref(false)
const candidato = ref<string | null>(null)
const filtroCuenta = ref('')
const cuentaElegida = computed(() => detalle.value?.ventas.find(cuenta => cuenta.id === venta.value))
const cuentasVisibles = computed(() => {
  const filtro = (filtroCuenta.value || '').trim().toLowerCase()
  return detalle.value?.ventas.filter(cuenta =>
    [cuenta.cod, cuenta.sucursal, cuenta.vendedor].filter(Boolean).join(' ').toLowerCase().includes(filtro),
  ) ?? []
})
const cargandoCuenta = ref(false)
const errorCuenta = ref('')
const resumenCuenta = ref<CuentaDeposito | null>(null)
const notaReciente = ref('')
let versionCuenta = 0

function abrirCuentas() {
  ++versionCuenta
  candidato.value = null
  resumenCuenta.value = null
  filtroCuenta.value = ''
  visorCuenta.value = true
}

function seleccionarCuenta(id: string) {
  venta.value = id
  visorCuenta.value = false
}

async function verCuenta(id: string) {
  if (!detalle.value) return
  const version = ++versionCuenta
  candidato.value = id
  resumenCuenta.value = null
  cargandoCuenta.value = true
  errorCuenta.value = ''
  try {
    const { data } = await $api2.get<CuentaDeposito>(ruta + '/' + detalle.value.id + '/ventas/' + id)
    if (version === versionCuenta) resumenCuenta.value = data
  } catch (error) {
    if (version === versionCuenta) errorCuenta.value = mensaje(error, 'No se pudo consultar la cuenta.')
  } finally {
    if (version === versionCuenta) cargandoCuenta.value = false
  }
}
async function actualizarNotasAplicadas() {
  if (detalle.value) {
    try { await actualizar(detalle.value.id) }
    catch (error) { errorDetalle.value = mensaje(error, 'No se pudo actualizar el depósito.') }
  }
}

watch(drawer, abierto => { if (!abierto) ++versionDetalle })

function mensaje(e: unknown, fallback: string) {
  const texto = axios.isAxiosError(e) ? e.response?.data?.message : undefined
  return Array.isArray(texto) ? texto.join(' ') : texto || fallback
}
function seleccionar(item: ClienteBusqueda) {
  cliente.value = item
  void listar()
}
async function listar() {
  const version = ++versionLista
  cargando.value = true
  errorLista.value = ''
  try {
    const { data } = await $api2.get<Deposito[]>(ruta, { params: { cliente: cliente.value?.slug } })
    if (version === versionLista) depositos.value = data
  } catch (e) {
    if (version === versionLista) errorLista.value = mensaje(e, 'No se pudieron consultar los depósitos.')
  } finally {
    if (version === versionLista) cargando.value = false
  }
}
async function abrir(id: string) {
  const version = ++versionDetalle
  detalle.value = null
  banco.value = null
  venta.value = null
  monto.value = ''
  operacion = undefined
  errorNota.value = ''
  errorDetalle.value = ''
  aviso.value = ''
  notaReciente.value = ''
  drawer.value = true
  cargandoDetalle.value = true
  try {
    const [respuesta, catalogo] = await Promise.all([
      $api2.get<Detalle>(ruta + '/' + id), $api2.get<typeof cuentas.value>(ruta + '/cuentas'),
    ])
    if (version !== versionDetalle) return
    detalle.value = respuesta.data
    cuentas.value = catalogo.data
  } catch (e) {
    if (version === versionDetalle) errorDetalle.value = mensaje(e, 'No se pudo cargar el depósito.')
  } finally {
    if (version === versionDetalle) cargandoDetalle.value = false
  }
}
async function verArchivo() {
  if (!detalle.value || cargandoArchivo.value) return
  const version = versionDetalle
  cargandoArchivo.value = true
  errorDetalle.value = ''
  try {
    const { data } = await $api2.get<{ url: string }>(ruta + '/' + detalle.value.id + '/comprobante')
    if (version !== versionDetalle) return
    url.value = data.url
    visor.value = true
  } catch (e) {
    if (version === versionDetalle) errorDetalle.value = mensaje(e, 'No se pudo abrir el comprobante.')
  } finally {
    cargandoArchivo.value = false
  }
}
async function actualizar(id: string) {
  detalle.value = (await $api2.get<Detalle>(ruta + '/' + id)).data
  await listar()
}
async function rechazar() {
  if (!detalle.value || !motivoRechazo.value.trim() || ocupado.value) return
  const id = detalle.value.id
  ocupado.value = true
  errorDetalle.value = ''
  try {
    await $api2.post(ruta + '/' + id + '/rechazar', { motivo: motivoRechazo.value.trim() })
    confirmarRechazo.value = false
    await actualizar(id)
    aviso.value = 'Depósito rechazado.'
  } catch (error) {
    errorDetalle.value = mensaje(error, 'No se pudo rechazar el depósito.')
  } finally {
    ocupado.value = false
  }
}

async function validar() {
  if (!detalle.value || !banco.value || ocupado.value) return
  ocupado.value = true
  errorDetalle.value = ''
  const id = detalle.value.id
  try {
    await $api2.post(ruta + '/' + id + '/validar', { banco_id: banco.value })
    await actualizar(id)
    aviso.value = 'Depósito validado.'
  } catch (e) {
    errorDetalle.value = mensaje(e, 'No se pudo validar o actualizar el depósito.')
  } finally {
    ocupado.value = false
  }
}
async function crearNota() {
  if (!detalle.value || !venta.value || ocupado.value) return
  ocupado.value = true
  errorNota.value = ''
  const id = detalle.value.id
  try {
    const { data } = await $api2.post<{ codigo: string; slug: string }>(ruta + '/' + id + '/notas', {
      venta_id: venta.value, monto: monto.value.trim().replace(',', '.'), operacion_uuid: operacion ??= crypto.randomUUID(),
    })
    await actualizar(id)
    formNota.value = false
    notaReciente.value = data.slug
    aviso.value = 'Nota emitida ' + data.codigo
    venta.value = null
    monto.value = ''
    operacion = undefined
  } catch (e) {
    errorNota.value = mensaje(e, 'No se pudo emitir o actualizar la nota.')
  } finally {
    ocupado.value = false
  }
}
onMounted(() => { if (!props.porCliente) void listar() })
</script>

<style scoped>
.depositos-pagina { padding: clamp(8px, 2vw, 20px); }
.depositos-hero { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; padding: clamp(16px, 3vw, 28px); margin-bottom: 18px; border-radius: 20px; background: linear-gradient(112deg, #104c92, #067b8c); color: white; }
.depositos-hero h1 { font-size: clamp(1.25rem, 3vw, 1.75rem) !important; font-weight: 700; }
.depositos-hero p { color: #e4f6ff; overflow-wrap: anywhere; }
.depositos-lista { display: grid; gap: 10px; padding: 0; background: transparent; }
.deposito-fila { padding: 14px; border: 1px solid rgba(var(--v-theme-primary), .2); border-inline-start: 3px solid rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); }
.deposito-fila-grid { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) auto; align-items: center; gap: 14px; }
.deposito-persona, .deposito-estado { display: flex; align-items: center; gap: 10px; min-width: 0; }
.deposito-persona > div:last-child, .deposito-importes { overflow-wrap: anywhere; }
.deposito-importes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.deposito-importes dt { font-size: .8rem; opacity: .8; }
.deposito-importes dd { margin: 0; font-weight: 700; }
.depositos-vacio { border-radius: 18px; padding: 24px; text-align: center; background: rgba(var(--v-theme-primary), .08); }
.depositos-vacio p { margin-top: 8px; }
.deposito-panel-titulo { background: #104c92; color: white; white-space: normal; }
.deposito-resumen { background: rgba(var(--v-theme-primary), .09); padding: 14px; margin-block: 14px; border-radius: 14px; }
.deposito-detalle { overflow-wrap: anywhere; }
.deposito-metadatos { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; }
.deposito-metadatos > div { padding: 10px 12px; border-radius: 8px; background: rgba(var(--v-theme-primary), .07); }
.deposito-metadatos small, .deposito-metadatos strong { display: block; }
.cuenta-card { padding: 16px; border: 1px solid rgba(var(--v-border-color), .2); border-radius: 12px; }
@media (max-width: 880px) {
  .deposito-fila-grid { grid-template-columns: minmax(0, 1fr) auto; }
  .deposito-importes { grid-column: 1 / -1; grid-row: 2; }
}
@media (max-width: 480px) {
  .deposito-fila-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .deposito-importes { grid-column: auto; grid-row: auto; }
  .deposito-estado { justify-content: space-between; }
  .depositos-hero .v-btn { width: 100%; }
}
</style>

<style>
.v-overlay__content.deposito-panel { position: fixed; inset: 0 0 0 auto; width: min(760px, 100vw); max-height: 100dvh; height: 100dvh; margin: 0; max-width: 100vw; }
.comprobante-deposito { height: 75dvh; width: 100%; border: 0; }
</style>
