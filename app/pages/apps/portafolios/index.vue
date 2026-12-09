<template>
  <main class="pa-5">
    <header class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <h1 class="text-h5">Cobros</h1>
      <v-btn v-if="catalogo.admin" color="primary" prepend-icon="mdi-plus" @click="editarPortafolio()">Nuevo portafolio</v-btn>
    </header>
    <v-alert v-if="error" type="error" closable class="mb-3" @click:close="error = ''">{{ error }}</v-alert>
    <v-alert v-if="aviso" type="success" closable class="mb-3" @click:close="aviso = ''">{{ aviso }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate />
    <v-tabs v-model="pestana" class="mb-4">
      <v-tab value="portafolios">Portafolios</v-tab>
      <v-tab value="segmentos">Segmentos</v-tab>
    </v-tabs>
    <template v-if="pestana === 'portafolios'">
      <v-row v-if="!tablero">
        <v-col v-for="p in catalogo.portafolios" :key="p.id" cols="12" sm="6" lg="4">
          <v-card variant="outlined" :title="p.nombre" :subtitle="p.codigo + ' · ' + (p.sucursal || '')">
            <v-card-text>Responsable: {{ p.responsable }}</v-card-text>
            <v-card-actions>
              <v-btn color="primary" @click="abrirTablero(p.id)">Ver cuentas</v-btn>
              <v-btn v-if="catalogo.admin" variant="text" @click="editarPortafolio(p)">Cambiar responsable</v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
        <v-col v-if="!cargando && !catalogo.portafolios.length" cols="12">No tienes portafolios disponibles.</v-col>
      </v-row>
      <template v-else>
        <div class="d-flex flex-wrap align-center ga-3 mb-4">
          <v-btn variant="text" prepend-icon="mdi-arrow-left" @click="tablero = null">Portafolios</v-btn>
          <h2 class="text-h6">{{ tablero.portafolio.nombre }}</h2>
          <v-chip>{{ fecha(tablero.hoy) }} · Honduras</v-chip>
          <v-btn variant="tonal" icon="mdi-refresh" aria-label="Actualizar tablero" @click="abrirTablero(tablero.portafolio.id)" />
        </div>
        <div class="tablero">
          <section v-for="col in tablero.columnas" :key="col.id" class="columna" :class="{ hoy: col.id === 'hoy' }">
            <div class="d-flex align-center justify-space-between ga-2 mb-3">
              <h3 class="text-subtitle-1 font-weight-bold">{{ col.nombre }}</h3>
              <v-chip size="small">{{ col.cantidad }}</v-chip>
            </div>
            <p v-if="col.id === 'hoy'" class="text-caption mb-3">Programadas para hoy o vencidas</p>
            <v-card v-for="cuenta in columnas[col.id]?.items" :key="cuenta.id" class="mb-2" variant="flat"
                    :title="cuenta.cod" :subtitle="cuenta.cliente" @click="abrirCuenta(cuenta.id)">
              <v-card-text class="py-2">
                {{ dinero(cuenta.saldo_actual) }} · {{ cuenta.dias_mora }} días de mora
                <div class="text-caption">{{ cuenta.proxima_gestion ? fecha(cuenta.proxima_gestion) : 'Sin gestión programada' }}</div>
              </v-card-text>
            </v-card>
            <v-btn v-if="col.cantidad && (!columnas[col.id] || columnas[col.id]?.mas)" block variant="tonal"
                   :loading="columnas[col.id]?.cargando" @click="cargarColumna(col.id)">
              {{ columnas[col.id]?.pagina ? 'Cargar más' : 'Ver cuentas' }}
            </v-btn>
            <p v-if="!col.cantidad" class="text-caption">Sin cuentas</p>
          </section>
        </div>
      </template>
    </template>

    <v-table v-else>
      <thead><tr><th>Segmento</th><th>Días de mora</th><th>WhatsApp</th><th>Guion de llamada</th><th /></tr></thead>
      <tbody>
        <tr v-for="s in catalogo.segmentos" :key="s.id">
          <td>{{ s.nombre }}</td><td>{{ s.inicio < 0 ? 'Cancelada' : s.inicio + ' a ' + s.final }}</td>
          <td>{{ s.mensaje_whatsapp ? 'Configurado' : 'Sin configurar' }}</td>
          <td>{{ s.guion_llamada ? 'Configurado' : 'Sin configurar' }}</td>
          <td><v-btn v-if="catalogo.admin" variant="text" @click="editarSegmento(s)">Editar</v-btn></td>
        </tr>
      </tbody>
    </v-table>

    <v-dialog :model-value="!!segmento" max-width="780" :persistent="guardando"
              @update:model-value="!$event && (segmento = null)">
      <v-card v-if="segmento" title="Editar segmento">
        <v-card-text>
          <v-alert v-if="errorDialogo" type="error" class="mb-3">{{ errorDialogo }}</v-alert>
          <v-row dense>
            <v-col cols="12" sm="8"><v-text-field v-model="segmento.nombre" label="Nombre" maxlength="50" /></v-col>
            <v-col cols="6" sm="4"><v-text-field v-model="segmento.alias" label="Alias" maxlength="25" /></v-col>
            <v-col cols="4"><v-text-field v-model.number="segmento.inicio" type="number" label="Desde" :disabled="segmento.inicio_original < 0" /></v-col>
            <v-col cols="4"><v-text-field v-model.number="segmento.final" type="number" label="Hasta" :disabled="segmento.inicio_original < 0" /></v-col>
            <v-col cols="4"><v-text-field v-model="segmento.color" label="Color" maxlength="10" /></v-col>
          </v-row>
          <v-textarea v-model="segmento.explicacion" label="Descripción" rows="2" maxlength="3000" />
          <EditorPlantilla v-model="segmento.mensaje_whatsapp" label="Mensaje de WhatsApp" :variables="catalogo.variables" :limite="1024" class="mb-3" />
          <EditorPlantilla v-model="segmento.guion_llamada" label="Guion de llamada" :variables="catalogo.variables" :limite="4000" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="guardando" @click="segmento = null">Cancelar</v-btn>
          <v-btn color="primary" :loading="guardando" @click="guardarSegmento">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog :model-value="!!portafolio" max-width="550" :persistent="guardando"
              @update:model-value="!$event && (portafolio = null)">
      <v-card v-if="portafolio" :title="portafolio.id ? 'Cambiar responsable' : 'Nuevo portafolio'">
        <v-card-text>
          <v-alert v-if="errorDialogo" type="error" class="mb-3">{{ errorDialogo }}</v-alert>
          <template v-if="!portafolio.id">
            <v-text-field v-model="portafolio.nombre" label="Nombre" maxlength="50" />
            <v-text-field v-model="portafolio.codigo" label="Código" maxlength="10" />
            <v-autocomplete v-model="portafolio.sucursal_id" :items="catalogo.sucursales" item-title="nombre" item-value="id" label="Sucursal" />
          </template>
          <v-autocomplete v-model="portafolio.user_id" :items="catalogo.usuarios" item-title="nombre" item-value="id" label="Responsable" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="guardando" @click="portafolio = null">Cancelar</v-btn>
          <v-btn color="primary" :loading="guardando" @click="guardarPortafolio">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog :model-value="!!detalle" max-width="770" :persistent="guardando || enviando"
              @update:model-value="!$event && (detalle = null)">
      <v-card v-if="detalle" :title="'Cuenta ' + detalle.cuenta.cod" :subtitle="detalle.cuenta.cliente">
        <v-card-text>
          <v-alert v-if="errorDialogo" type="error" class="mb-3">{{ errorDialogo }}</v-alert>
          <v-alert v-if="mensajeEnviado" type="success" class="mb-3">Chatwoot aceptó el mensaje.</v-alert>
          <p class="mb-4">{{ dinero(detalle.cuenta.saldo_actual) }} · {{ detalle.cuenta.dias_mora }} días de mora</p>
          <template v-if="activa">
            <v-select v-model="gestion.canal" :items="canales" label="Forma de contacto" />
            <template v-if="gestion.canal === 'WHATSAPP'">
              <v-select v-model="telefono" :items="detalle.telefonos.map(t => ({ ...t, titulo: t.detalle + ' · ' + t.numero }))"
                        item-title="titulo" item-value="id" label="Teléfono de WhatsApp" :disabled="enviando || mensajeEnviado" />
            </template>
            <v-alert v-if="gestion.canal === 'LLAMADA' && detalle.guion" type="info" variant="tonal" class="mb-3 guion">
              {{ detalle.guion }}
            </v-alert>
            <v-textarea v-model="gestion.comunicacion" :label="gestion.canal === 'WHATSAPP' ? 'Mensaje al cliente' : 'Qué se le comunicó al cliente'"
                        rows="3" :maxlength="gestion.canal === 'WHATSAPP' ? 1024 : 4000" :readonly="enviando || mensajeEnviado" />
            <v-btn v-if="gestion.canal === 'WHATSAPP'" class="mb-4" color="success" variant="tonal" prepend-icon="mdi-whatsapp"
                   :disabled="!telefono || !gestion.comunicacion.trim() || mensajeEnviado || guardando || envioIncierto"
                   :loading="enviando" @click="enviarWhatsapp">Enviar WhatsApp</v-btn>
            <v-textarea v-model="gestion.respuesta" label="Respuesta del cliente" rows="2" maxlength="4000" />
            <v-radio-group v-model="gestion.promesa" label="Resultado">
              <v-radio :value="true" label="El cliente dio una promesa de pago" />
              <v-radio :value="false" label="Sin promesa de pago. Programar seguimiento" />
            </v-radio-group>
            <v-text-field v-if="gestion.promesa" v-model="gestion.fecha" type="date" label="Fecha prometida" />
            <v-text-field v-else v-model.number="gestion.dias" type="number" min="1" max="365" label="Volver a contactar en días" />
          </template>
          <h3 class="text-subtitle-1 mb-2">Gestiones registradas</h3>
          <p v-if="!detalle.gestiones.length" class="text-caption">Sin registros recientes en este módulo.</p>
          <v-list v-else density="compact">
            <v-list-item v-for="g in detalle.gestiones" :key="g.id">
              <v-list-item-title>{{ fecha(g.fecha) }} · {{ g.gestiones.canal }} · {{ g.gestiones.promesa ? 'Promesa' : 'Seguimiento' }}</v-list-item-title>
              <p class="guion">{{ g.gestiones.comunicacion }}</p>
              <p v-if="g.gestiones.respuesta">Respuesta: {{ g.gestiones.respuesta }}</p>
            </v-list-item>
          </v-list>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="guardando || enviando" @click="detalle = null">Cerrar</v-btn>
          <v-btn v-if="activa" color="primary" :disabled="enviando" :loading="guardando" @click="guardarGestion">Registrar gestión</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </main>
</template>

<script setup lang="ts">
import EditorPlantilla from '@/components/cobros/EditorPlantilla.vue'

type Opcion = { id: string; nombre: string }
type Segmento = Opcion & { alias: string; inicio: number; final: number; color: string; explicacion: string; mensaje_whatsapp: string; guion_llamada: string }
type Portafolio = Opcion & { codigo: string; user_id: string; sucursal_id: string; responsable?: string; sucursal?: string }
type Cuenta = { id: string; cod: string; cliente: string; dias_mora: number; saldo_actual: number; estado: number; segmento_id: string | null; proxima_gestion: string | null }
type Tablero = { hoy: string; portafolio: Portafolio; columnas: Array<Opcion & { cantidad: number }> }
type Columna = { items: Cuenta[]; pagina: number; mas: boolean; cargando: boolean }
type Gestion = { canal: string; comunicacion: string; respuesta: string; promesa: boolean; dias: number; fecha: string }
type Detalle = { cuenta: Cuenta; telefonos: Array<{ id: string; numero: string; detalle: string }>; guion: string; mensaje: string; gestiones: Array<{ id: string; fecha: string; gestiones: Gestion }> }

const { $api2 } = useNuxtApp()
const ruta = 'cobros'
const pestana = ref('portafolios')
const error = ref('')
const errorDialogo = ref('')
const aviso = ref('')
const cargando = ref(false)
const guardando = ref(false)
const enviando = ref(false)
const catalogo = ref({ admin: false, segmentos: [] as Segmento[], portafolios: [] as Portafolio[], usuarios: [] as Opcion[], sucursales: [] as Opcion[], variables: [] as string[] })
const tablero = ref<Tablero | null>(null)
const columnas = ref<Record<string, Columna>>({})
const detalle = ref<Detalle | null>(null)
const segmento = ref<(Segmento & { inicio_original: number }) | null>(null)
const portafolio = ref<Portafolio | null>(null)
const telefono = ref<string | null>(null)
const mensajeEnviado = ref(false)
const envioIncierto = ref(false)
const operacionGestion = ref('')
const operacionEnvio = ref('')
const gestion = ref<Gestion>({ canal: 'LLAMADA', comunicacion: '', respuesta: '', promesa: false, dias: 1, fecha: '' })
const activa = computed(() => !!detalle.value && [1, 2].includes(Number(detalle.value.cuenta.estado)) && Number(detalle.value.cuenta.saldo_actual) > 0 && !!detalle.value.cuenta.segmento_id)
const canales = [
  { title: 'WhatsApp', value: 'WHATSAPP' }, { title: 'Llamada', value: 'LLAMADA' },
  { title: 'Visita a domicilio', value: 'VISITA' }, { title: 'Piso de venta', value: 'PISO' },
  { title: 'Mensaje de texto', value: 'SMS' }, { title: 'Facebook', value: 'FACEBOOK' }, { title: 'Instagram', value: 'INSTAGRAM' },
]
const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const dinero = (valor: number) => formato.format(Number(valor))
const fecha = (valor: string) => valor.split('-').reverse().join('/')
const mensajeError = (causa: unknown, respaldo: string) => {
  const mensaje = (causa as { response?: { data?: { message?: unknown } } })?.response?.data?.message
  return typeof mensaje === 'string' ? mensaje : respaldo
}

async function cargarCatalogo() {
  cargando.value = true
  try {
    catalogo.value = (await $api2.get<typeof catalogo.value>(ruta)).data
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudo abrir Cobros.')
  } finally {
    cargando.value = false
  }
}

async function abrirTablero(id: string) {
  cargando.value = true
  try {
    tablero.value = (await $api2.get<Tablero>(ruta + '/portafolios/' + id)).data
    columnas.value = {}
    if (tablero.value.columnas[0]?.cantidad) await cargarColumna('hoy')
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudo consultar el portafolio.')
  } finally {
    cargando.value = false
  }
}

async function cargarColumna(id: string) {
  const portfolio = tablero.value?.portafolio.id
  if (!portfolio || columnas.value[id]?.cargando) return
  columnas.value[id] ??= { items: [], pagina: 0, mas: true, cargando: false }
  const columna = columnas.value[id]!
  columna.cargando = true
  try {
    const { data } = await $api2.get<{ items: Cuenta[]; mas: boolean }>(ruta + '/portafolios/' + portfolio + '/cuentas', {
      params: { columna: id, pagina: columna.pagina + 1 },
    })
    columna.items.push(...data.items)
    columna.pagina++
    columna.mas = data.mas
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudieron consultar las cuentas.')
  } finally {
    columna.cargando = false
  }
}

function editarSegmento(s: Segmento) {
  errorDialogo.value = ''
  segmento.value = { ...s, inicio_original: s.inicio, mensaje_whatsapp: s.mensaje_whatsapp || '', guion_llamada: s.guion_llamada || '' }
}

async function guardarSegmento() {
  if (!segmento.value) return
  guardando.value = true
  errorDialogo.value = ''
  try {
    await $api2.put(ruta + '/segmentos/' + segmento.value.id, segmento.value)
    segmento.value = null
    await cargarCatalogo()
  } catch (causa) {
    errorDialogo.value = mensajeError(causa, 'No se pudo guardar el segmento.')
  } finally {
    guardando.value = false
  }
}

function editarPortafolio(p?: Portafolio) {
  errorDialogo.value = ''
  portafolio.value = p ? { ...p } : { id: '', nombre: '', codigo: '', user_id: '', sucursal_id: '' }
}

async function guardarPortafolio() {
  if (!portafolio.value) return
  guardando.value = true
  errorDialogo.value = ''
  try {
    const p = portafolio.value
    if (p.id) await $api2.put(ruta + '/portafolios/' + p.id, p)
    else await $api2.post(ruta + '/portafolios', p)
    portafolio.value = null
    await cargarCatalogo()
  } catch (causa) {
    errorDialogo.value = mensajeError(causa, 'No se pudo guardar el portafolio.')
  } finally {
    guardando.value = false
  }
}

async function abrirCuenta(id: string) {
  cargando.value = true
  try {
    const { data } = await $api2.get<Detalle>(ruta + '/cuentas/' + id)
    detalle.value = data
    errorDialogo.value = ''
    mensajeEnviado.value = false
    envioIncierto.value = false
    operacionGestion.value = crypto.randomUUID()
    operacionEnvio.value = crypto.randomUUID()
    telefono.value = data.telefonos[0]?.id ?? null
    gestion.value = { canal: 'LLAMADA', comunicacion: '', respuesta: '', promesa: false, dias: 1, fecha: '' }
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudo abrir la cuenta.')
  } finally {
    cargando.value = false
  }
}

watch(() => gestion.value.canal, canal => {
  if (canal === 'WHATSAPP' && !gestion.value.comunicacion.trim()) gestion.value.comunicacion = detalle.value?.mensaje ?? ''
})

async function enviarWhatsapp() {
  if (!detalle.value || enviando.value || mensajeEnviado.value || envioIncierto.value) return
  enviando.value = true
  errorDialogo.value = ''
  try {
    await $api2.post(ruta + '/cuentas/' + detalle.value.cuenta.id + '/whatsapp', {
      telefono_id: telefono.value, mensaje: gestion.value.comunicacion, operacion_id: operacionEnvio.value,
    })
    mensajeEnviado.value = true
  } catch (causa) {
    errorDialogo.value = mensajeError(causa, 'Chatwoot no confirmó el envío. Revisa la conversación antes de volver a enviar.')
    const status = (causa as { response?: { status?: number } })?.response?.status
    envioIncierto.value = status !== 400
    if (!envioIncierto.value) operacionEnvio.value = crypto.randomUUID()
  } finally {
    enviando.value = false
  }
}

async function guardarGestion() {
  if (!detalle.value || guardando.value) return
  guardando.value = true
  errorDialogo.value = ''
  try {
    const cuenta = detalle.value.cuenta
    const { data } = await $api2.post<{ proxima_gestion: string }>(ruta + '/cuentas/' + cuenta.id + '/gestiones', {
      ...gestion.value, fecha_anterior: cuenta.proxima_gestion, operacion_id: operacionGestion.value,
    })
    detalle.value = null
    aviso.value = 'Gestión registrada. Próximo contacto: ' + fecha(data.proxima_gestion)
    if (tablero.value) await abrirTablero(tablero.value.portafolio.id)
  } catch (causa) {
    errorDialogo.value = mensajeError(causa, 'No se pudo registrar la gestión.')
  } finally {
    guardando.value = false
  }
}

onMounted(cargarCatalogo)
</script>

<style scoped>
.tablero { display: flex; align-items: start; gap: 1rem; overflow-x: auto; padding-bottom: 1rem; }
.columna { flex: 0 0 19rem; max-width: 85vw; border-radius: 12px; background: rgba(var(--v-theme-on-surface), .055); padding: 12px; }
.columna.hoy { border-top: 3px solid rgb(var(--v-theme-primary)); }
.guion { white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
