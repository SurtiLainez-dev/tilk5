<template>
  <main class="coleccion">
    <header class="encabezado">
      <div class="d-flex align-center ga-3">
        <span class="encabezado-icono"><v-icon icon="mdi-account-cash-outline" /></span>
        <div>
          <h1>{{ tablero?.portafolio.nombre || (modoAdmin ? 'Colección Admin' : 'Colección') }}</h1>
          <p v-if="!modoAdmin && !tablero && catalogo.perfil">{{ catalogo.perfil.colaborador || catalogo.perfil.usuario }}</p>
        </div>
      </div>
      <v-btn v-if="catalogo.admin" color="primary" prepend-icon="mdi-plus" @click="editarPortafolio()">Nuevo portafolio</v-btn>
    </header>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
      <template v-if="!catalogoCargado" #append>
        <v-btn variant="text" :loading="cargando" @click="cargarCatalogo">Reintentar</v-btn>
      </template>
    </v-alert>
    <v-alert v-if="aviso" type="success" closable class="mb-3" @click:close="aviso = ''">{{ aviso }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate />
    <v-tabs v-if="catalogo.admin" v-model="pestana" class="mb-4">
      <v-tab value="portafolios">Portafolios</v-tab>
      <v-tab value="segmentos">Segmentos</v-tab>
    </v-tabs>
    <template v-if="catalogoCargado && pestana === 'portafolios'">
      <template v-if="!modoAdmin && !tablero && catalogo.perfil">
        <p class="perfil mb-4">
            Usuario {{ catalogo.perfil.usuario }}
            <template v-if="catalogo.perfil.codigo_colaborador"> · Colaborador {{ catalogo.perfil.codigo_colaborador }}</template>
            <template v-if="catalogo.perfil.sucursal"> · {{ catalogo.perfil.sucursal }}</template>
            <template v-if="catalogo.hoy"> · {{ fecha(catalogo.hoy) }}</template>
        </p>
        <div class="indicadores mb-6">
          <article v-for="dato in resumen" :key="dato.titulo" class="indicador">
            <strong>{{ dato.valor }}</strong>
            <span>{{ dato.titulo }}</span>
          </article>
        </div>
        <h2 class="text-h6 mb-2">Mis portafolios</h2>
      </template>
      <template v-if="!tablero">
        <v-list v-if="catalogo.portafolios.length" class="portafolios-lista pa-0" tag="ul" aria-label="Portafolios">
          <v-list-item v-for="p in catalogo.portafolios" :key="p.id" tag="li" class="portafolio-fila">
            <div class="portafolio-contenido">
              <div class="portafolio-identidad">
                <span class="portafolio-icono"><v-icon icon="mdi-briefcase-outline" size="20" /></span>
                <div>
                  <h3>{{ p.nombre }}</h3>
                  <p>{{ [p.codigo, p.sucursal].filter(Boolean).join(' · ') }}</p>
                  <p v-if="modoAdmin">{{ p.responsable ? 'Responsable ' + p.responsable : 'Sin responsable' }}</p>
                </div>
              </div>
              <div class="d-flex flex-wrap ga-2">
                <v-chip size="small" color="primary" variant="tonal">{{ p.pendientes || 0 }} pendientes para hoy</v-chip>
                <v-chip size="small" variant="tonal">{{ p.total_gestiones || 0 }} registradas</v-chip>
              </div>
              <div class="d-flex flex-wrap ga-1">
                <v-btn color="primary" variant="tonal" class="text-none" append-icon="mdi-chevron-right" @click="abrirTablero(p.id)">Ver cuentas</v-btn>
                <v-btn v-if="catalogo.admin" variant="text" class="text-none" prepend-icon="mdi-pencil-outline" @click="editarPortafolio(p)">Editar</v-btn>
              </div>
            </div>
          </v-list-item>
        </v-list>
        <template v-else-if="!cargando">
          <div class="estado-vacio">
            <v-icon icon="mdi-briefcase-outline" size="28" />
            <span>No tienes portafolios disponibles.</span>
          </div>
        </template>
      </template>
      <template v-else>
        <div class="d-flex flex-wrap align-center ga-3 mb-4">
          <v-btn variant="text" prepend-icon="mdi-arrow-left" @click="tablero = null">Portafolios</v-btn>
          <v-chip>{{ fecha(tablero.hoy) }} · Honduras</v-chip>
          <v-btn variant="tonal" icon="mdi-refresh" aria-label="Actualizar tablero" @click="abrirTablero(tablero.portafolio.id)" />
          <v-btn variant="tonal" prepend-icon="mdi-calendar-range" @click="abrirPestanaCiclos">Ciclos</v-btn>
          <v-btn variant="text" prepend-icon="mdi-clipboard-alert-outline" @click="panelCartera = true">Diagnóstico</v-btn>
        </div>
        <v-alert v-if="!tablero.ciclo_activo && !modoAdmin" type="info" variant="tonal" class="mb-4">
          El portafolio necesita un ciclo activo para registrar gestiones.
        </v-alert>
        <PanelCicloCobros v-if="panelCartera" :id="tablero.portafolio.id" modo="diagnostico" :admin="modoAdmin"
                          @cerrar="panelCartera = false" />
        <div class="tablero">
          <section v-for="col in tablero.columnas" :key="col.id" class="columna" :class="{ hoy: col.id === 'hoy' }">
            <div class="d-flex align-center justify-space-between ga-2 mb-3">
              <h3 class="text-subtitle-1 font-weight-bold">{{ col.nombre }}</h3>
              <v-chip size="small">{{ col.cantidad }}</v-chip>
            </div>
            <p v-if="col.id === 'hoy'" class="text-caption mb-3">Programadas para hoy o vencidas</p>
            <v-card v-for="cuenta in columnas[col.id]?.items" :key="cuenta.id" class="mb-2" variant="flat"
                    :title="cuenta.cod" :subtitle="cuenta.cliente" @click="abrirCuenta(cuenta.id, col.id)">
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

    <v-list v-else-if="catalogoCargado" class="portafolios-lista pa-0" tag="ul" aria-label="Segmentos">
      <v-list-item v-for="s in catalogo.segmentos" :key="s.id" class="portafolio-fila" tag="li">
        <div class="segmento-fila">
          <div class="segmento-identidad">
            <span class="segmento-color" :style="{ backgroundColor: s.color }" :title="s.color" aria-hidden="true" />
            <div>
              <div class="font-weight-bold">{{ s.nombre }}</div>
              <div class="text-caption segmento-mora">
                {{ s.inicio < 0 ? 'Canceladas' : (s.inicio === s.final ? s.inicio : s.inicio + ' a ' + s.final) + ' días de mora' }}
              </div>
            </div>
          </div>
          <div class="d-flex flex-wrap ga-2">
            <v-chip
              v-for="canal in [{ label: 'WhatsApp', texto: s.mensaje_whatsapp }, { label: 'Guion de llamada', texto: s.guion_llamada }]"
              :key="canal.label"
              :color="canal.texto?.trim() ? 'success' : undefined"
              :prepend-icon="canal.texto?.trim() ? 'mdi-check-circle-outline' : 'mdi-minus-circle-outline'"
              :aria-label="canal.label + (canal.texto?.trim() ? ', configurado' : ', sin configurar')"
              :title="canal.texto?.trim() ? 'Configurado' : 'Sin configurar'"
              variant="tonal"
              size="small"
            >{{ canal.label }}</v-chip>
          </div>
          <v-btn v-if="catalogo.admin" variant="text" class="text-none segmento-editar"
                 prepend-icon="mdi-pencil-outline" :aria-label="'Editar ' + s.nombre" @click="editarSegmento(s)">Editar</v-btn>
        </div>
      </v-list-item>
    </v-list>

    <v-dialog :model-value="!!segmento" max-width="960" scrollable :persistent="guardando"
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
          <v-textarea v-model="segmento.explicacion" label="Descripción" rows="3" maxlength="3000" />
          <v-tabs v-model="vistaPlantilla" color="primary" class="mb-4">
            <v-tab value="whatsapp" prepend-icon="mdi-whatsapp">WhatsApp</v-tab>
            <v-tab value="llamada" prepend-icon="mdi-phone-outline">Guion de llamada</v-tab>
          </v-tabs>
          <EditorPlantilla v-if="vistaPlantilla === 'whatsapp'" key="whatsapp" v-model="segmento.mensaje_whatsapp"
                           label="Mensaje de WhatsApp" :fuentes="catalogo.fuentesVariables ?? {}" :limite="1024" />
          <EditorPlantilla v-else key="llamada" v-model="segmento.guion_llamada"
                           label="Guion de llamada" :fuentes="catalogo.fuentesVariables ?? {}" :limite="4000" />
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
      <v-card v-if="portafolio" :title="portafolio.id ? 'Editar portafolio' : 'Nuevo portafolio'">
        <v-card-text>
          <v-alert v-if="errorDialogo" type="error" class="mb-3">{{ errorDialogo }}</v-alert>
          <v-text-field v-model="portafolio.nombre" label="Nombre" maxlength="50" />
          <v-text-field v-model="portafolio.codigo" label="Código" maxlength="10" />
          <v-autocomplete v-model="portafolio.sucursal_id" :items="catalogo.sucursales" item-title="nombre" item-value="id"
                          label="Sucursal" :disabled="!!portafolio.id" />
          <v-autocomplete v-model="portafolio.user_id" :items="catalogo.usuarios" item-title="nombre" item-value="id"
                          label="Responsable" placeholder="Busca por nombres o apellidos"
                          :item-props="(item) => ({ subtitle: item.usuario })"
                          :hint="!portafolio.user_id && portafolio.responsable ? 'Responsable anterior: ' + portafolio.responsable : undefined"
                          persistent-hint no-data-text="No hay colaboradores activos con usuario activo que coincidan" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="guardando" @click="portafolio = null">Cancelar</v-btn>
          <v-btn color="primary" :loading="guardando" :disabled="!portafolio.user_id" @click="guardarPortafolio">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-navigation-drawer :model-value="!!detalle" location="right" temporary :width="anchoDrawer"
                         :persistent="guardando || enviando" @update:model-value="!$event && cerrarDetalle()">
      <v-card v-if="detalle" flat class="panel-cuenta">
        <header class="cuenta-cabecera">
          <div>
            <p>Cuenta {{ detalle.cuenta.cod }}</p>
            <h2>{{ detalle.cuenta.cliente }}</h2>
          </div>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar cuenta" :disabled="guardando || enviando" @click="cerrarDetalle" />
        </header>
        <v-tabs v-model="vistaCuenta" color="primary">
          <v-tab v-if="activa" value="gestion">Realizar cobro</v-tab>
          <v-tab value="historial">Gestiones</v-tab>
          <v-tab value="general">Información general</v-tab>
        </v-tabs>
        <v-card-text>
          <v-alert v-if="errorDialogo" type="error" class="mb-3">{{ errorDialogo }}</v-alert>
          <v-alert v-if="mensajeEnviado" type="success" class="mb-3">Chatwoot aceptó el mensaje.</v-alert>
          <template v-if="vistaCuenta === 'gestion' && activa">
            <p class="mb-4">{{ dinero(detalle.cuenta.saldo_actual) }} · {{ detalle.cuenta.dias_mora }} días de mora</p>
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
          <template v-if="vistaCuenta === 'historial'">
            <v-progress-linear v-if="cargandoHistorial" indeterminate />
            <p v-if="!historial.length && !cargandoHistorial" class="text-caption">Sin gestiones registradas.</p>
            <v-list density="compact">
              <v-list-item v-for="g in historial" :key="g.id">
                <v-list-item-title>{{ g.fecha ? fecha(g.fecha) : 'Sin fecha' }} · {{ g.titulo }}</v-list-item-title>
                <p v-if="g.datos?.canal" class="text-caption">{{ nombreCanal(g.datos.canal) }}</p>
                <p v-if="g.datos?.comunicacion" class="guion">{{ g.datos.comunicacion }}</p>
                <p v-if="g.datos?.respuesta">Respuesta: {{ g.datos.respuesta }}</p>
                <p v-if="g.datos?.proxima_gestion">Próxima gestión {{ fecha(g.datos.proxima_gestion) }}</p>
                <details v-if="!g.datos?.canal && (g.gestiones || g.comentarios)">
                  <summary>Ver detalles registrados</summary>
                  <p class="guion">{{ textoHistorico(g.gestiones) }}</p>
                  <p class="guion">{{ textoHistorico(g.comentarios) }}</p>
                </details>
              </v-list-item>
            </v-list>
            <v-btn v-if="siguienteHistorial" variant="tonal" :loading="cargandoHistorial" @click="cargarHistorial(siguienteHistorial)">Cargar más</v-btn>
          </template>
          <template v-if="vistaCuenta === 'general'">
            <dl class="cuenta-resumen">
              <div><dt>Saldo actual</dt><dd>{{ dinero(detalle.cuenta.saldo_actual) }}</dd></div>
              <div><dt>Mora</dt><dd>{{ dinero(detalle.cuenta.mora) }}</dd><small>{{ detalle.cuenta.dias_mora }} días de mora</small></div>
            </dl>
            <v-list class="cuenta-datos" lines="two">
              <v-list-item prepend-icon="mdi-information-outline" title="Estado" :subtitle="estadosCuenta[detalle.cuenta.estado] || String(detalle.cuenta.estado)" />
              <v-list-item prepend-icon="mdi-tag-outline" title="Segmento" :subtitle="detalle.cuenta.segmento || 'Sin segmento'" />
              <v-list-item prepend-icon="mdi-calendar-clock" title="Próxima gestión" :subtitle="detalle.cuenta.proxima_gestion ? fecha(detalle.cuenta.proxima_gestion) : 'Sin programar'" />
            </v-list>
          </template>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn v-if="vistaCuenta === 'gestion' && activa" color="primary" :disabled="enviando" :loading="guardando" @click="guardarGestion">Registrar gestión</v-btn>
        </v-card-actions>
      </v-card>
    </v-navigation-drawer>
  </main>
</template>

<script setup lang="ts">
import EditorPlantilla from '@/components/cobros/EditorPlantilla.vue'
import PanelCicloCobros from '@/components/cobros/PanelCicloCobros.vue'
import { useTabsStore } from '@/store/tabs.store'
import { useDisplay } from 'vuetify'

const props = defineProps<{ modoAdmin?: boolean }>()
const { width } = useDisplay()
const anchoDrawer = computed(() => Math.min(width.value, 710))

type Opcion = { id: string; nombre: string }
type Segmento = Opcion & { alias: string; inicio: number; final: number; color: string; explicacion: string; mensaje_whatsapp: string; guion_llamada: string }
type Portafolio = Opcion & { codigo: string; user_id: string; sucursal_id: string; responsable?: string; sucursal?: string; pendientes?: number; total_gestiones?: number }
type Cuenta = { id: string; cod: string; cliente: string; dias_mora: number; saldo_actual: number; mora: number; estado: number; segmento: string | null; segmento_id: string | null; proxima_gestion: string | null }
type Tablero = { hoy: string; portafolio: Portafolio; ciclo_activo: boolean; columnas: Array<Opcion & { cantidad: number }> }
type Columna = { items: Cuenta[]; pagina: number; mas: boolean; cargando: boolean }
type Gestion = { canal: string; comunicacion: string; respuesta: string; promesa: boolean; dias: number; fecha: string }
type Detalle = { cuenta: Cuenta; telefonos: Array<{ id: string; numero: string; detalle: string }>; guion: string; mensaje: string }
type Registro = { id: string; fecha: string | null; titulo: string; gestiones: unknown; comentarios: unknown; datos?: Partial<Gestion> & { proxima_gestion?: string } }
type Catalogo = {
  admin: boolean; segmentos: Segmento[]; portafolios: Portafolio[]; usuarios: (Opcion & { usuario?: string })[]; sucursales: Opcion[]
  fuentesVariables?: Record<string, string>
  hoy?: string
  perfil?: { usuario: string; colaborador: string | null; codigo_colaborador: string | null; sucursal: string | null }
  actividad?: { gestiones: number; promesas: number }
}

const { $api2 } = useNuxtApp()
const ruta = 'cobros'
const pestana = ref('portafolios')
const error = ref('')
const catalogoCargado = ref(false)
const errorDialogo = ref('')
const aviso = ref('')
const cargando = ref(false)
const guardando = ref(false)
const enviando = ref(false)
const catalogo = ref<Catalogo>({ admin: false, segmentos: [], portafolios: [], usuarios: [], sucursales: [] })
const vistaApi = computed(() => props.modoAdmin ? { vista: 'admin' } : {})
const resumen = computed(() => [
  { titulo: 'Portafolios asignados', valor: catalogo.value.portafolios.length },
  { titulo: 'Gestiones pendientes para hoy', valor: catalogo.value.portafolios.reduce((total, p) => total + Number(p.pendientes ?? 0), 0) },
  { titulo: 'Gestiones registradas en mis portafolios', valor: catalogo.value.portafolios.reduce((total, p) => total + Number(p.total_gestiones ?? 0), 0) },
  { titulo: 'Gestiones que hice hoy', valor: catalogo.value.actividad?.gestiones ?? 0 },
  { titulo: 'Promesas que registré hoy', valor: catalogo.value.actividad?.promesas ?? 0 },
])
const tablero = ref<Tablero | null>(null)
const panelCartera = ref(false)
const tabs = useTabsStore()
let actualizarAlVolver = false

function abrirPestanaCiclos() {
  const portafolio = tablero.value?.portafolio
  if (!portafolio) return
  const origen = tabs.activeTab
  if (origen) origen.params = { ...origen.params, volverAlPortafolio: portafolio.id }
  actualizarAlVolver = true
  tabs.openTab({
    id: `coleccion-ciclo-${props.modoAdmin ? 'admin' : 'operativo'}-${portafolio.id}`,
    appKey: 'coleccion_ciclo',
    title: 'Ciclo · ' + portafolio.nombre,
    icon: 'mdi-chart-box-outline',
    params: { id: portafolio.id, admin: props.modoAdmin, origen: origen?.id,
      path: props.modoAdmin ? '/apps/coleccion_admin' : '/apps/coleccion' },
  })
}

onActivated(() => {
  if (!actualizarAlVolver) return
  actualizarAlVolver = false
  if (tablero.value) void abrirTablero(tablero.value.portafolio.id)
})
const columnas = ref<Record<string, Columna>>({})
const detalle = ref<Detalle | null>(null)
const vistaCuenta = ref('historial')
const desdePendientes = ref(false)
const historial = ref<Registro[]>([])
const siguienteHistorial = ref<string | null>(null)
const cargandoHistorial = ref(false)
const segmento = ref<(Segmento & { inicio_original: number }) | null>(null)
const vistaPlantilla = ref('whatsapp')
const portafolio = ref<Portafolio | null>(null)
const telefono = ref<string | null>(null)
const mensajeEnviado = ref(false)
const envioIncierto = ref(false)
const operacionGestion = ref('')
const operacionEnvio = ref('')
const gestion = ref<Gestion>({ canal: 'LLAMADA', comunicacion: '', respuesta: '', promesa: false, dias: 1, fecha: '' })
const activa = computed(() => !props.modoAdmin && tablero.value?.ciclo_activo && desdePendientes.value && !!detalle.value &&
  [1, 2].includes(Number(detalle.value.cuenta.estado)) && Number(detalle.value.cuenta.saldo_actual) > 0 &&
  !!detalle.value.cuenta.segmento_id)
const canales = [
  { title: 'WhatsApp', value: 'WHATSAPP' }, { title: 'Llamada', value: 'LLAMADA' },
  { title: 'Visita a domicilio', value: 'VISITA' }, { title: 'Piso de venta', value: 'PISO' },
  { title: 'Mensaje de texto', value: 'SMS' }, { title: 'Facebook', value: 'FACEBOOK' }, { title: 'Instagram', value: 'INSTAGRAM' },
]
const estadosCuenta: Record<number, string> = { 1: 'Al día', 2: 'En mora', 3: 'Cancelada' }
const nombreCanal = (valor: string) => canales.find(canal => canal.value === valor)?.title ?? valor
const textoHistorico = (valor: unknown): string => {
  if (valor == null) return ''
  if (typeof valor === 'string') return valor
  if (typeof valor !== 'object') return String(valor)
  return Object.values(valor as Record<string, unknown>).map(textoHistorico).filter(Boolean).join('\n')
}
const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const dinero = (valor: number) => formato.format(Number(valor))
const fecha = (valor: string) => valor.split('-').reverse().join('/')
const mensajeError = (causa: unknown, respaldo: string) => {
  const mensaje = (causa as { response?: { data?: { message?: unknown } } })?.response?.data?.message
  return typeof mensaje === 'string' ? mensaje : respaldo
}

async function cargarCatalogo() {
  cargando.value = true
  error.value = ''
  try {
    catalogo.value = (await $api2.get<Catalogo>(ruta, { params: vistaApi.value })).data
    catalogoCargado.value = true
  } catch (causa) {
    const estado = (causa as { response?: { status?: number } })?.response?.status
    error.value = estado === 404
      ? 'La API configurada todavía no ofrece el módulo de Colección.'
      : mensajeError(causa, 'No se pudo cargar Colección. Inténtalo de nuevo.')
  } finally {
    cargando.value = false
  }
}

async function abrirTablero(id: string) {
  cargando.value = true
  try {
    tablero.value = (await $api2.get<Tablero>(ruta + '/portafolios/' + id, { params: vistaApi.value })).data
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
      params: { ...vistaApi.value, columna: id, pagina: columna.pagina + 1 },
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
  vistaPlantilla.value = 'whatsapp'
  segmento.value = { ...s, inicio_original: s.inicio, mensaje_whatsapp: s.mensaje_whatsapp ?? '', guion_llamada: s.guion_llamada ?? '' }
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
  const user_id = catalogo.value.usuarios.find(usuario => usuario.id === p?.user_id)?.id ?? ''
  portafolio.value = p ? { ...p, user_id } : { id: '', nombre: '', codigo: '', user_id, sucursal_id: '' }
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

async function abrirCuenta(id: string, columna: string) {
  if (cargando.value) return
  cargando.value = true
  try {
    const { data } = await $api2.get<Detalle>(ruta + '/cuentas/' + id, { params: vistaApi.value })
    desdePendientes.value = columna === 'hoy'
    detalle.value = data
    vistaCuenta.value = activa.value ? 'gestion' : 'historial'
    historial.value = []
    siguienteHistorial.value = null
    errorDialogo.value = ''
    mensajeEnviado.value = false
    envioIncierto.value = false
    operacionGestion.value = crypto.randomUUID()
    operacionEnvio.value = crypto.randomUUID()
    telefono.value = data.telefonos[0]?.id ?? null
    gestion.value = { canal: 'LLAMADA', comunicacion: '', respuesta: '', promesa: false, dias: 1, fecha: '' }
    await cargarHistorial()
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudo abrir la cuenta.')
  } finally {
    cargando.value = false
  }
}

function cerrarDetalle() {
  if (!guardando.value && !enviando.value) detalle.value = null
}

async function cargarHistorial(antes?: string | null) {
  const id = detalle.value?.cuenta.id
  if (!id || cargandoHistorial.value) return
  cargandoHistorial.value = true
  try {
    const { data } = await $api2.get<{ items: Registro[]; siguiente: string | null }>(
      ruta + '/cuentas/' + id + '/gestiones', { params: { ...vistaApi.value, antes: antes || undefined } },
    )
    if (detalle.value?.cuenta.id !== id) return
    const items = data.items.map(fila => {
      let datos = fila.gestiones
      if (typeof datos === 'string') {
        try { datos = JSON.parse(datos) } catch { datos = null }
      }
      return { ...fila, datos: datos && typeof datos === 'object' && !Array.isArray(datos) ? datos as Registro['datos'] : undefined }
    })
    historial.value = antes ? [...historial.value, ...items] : items
    siguienteHistorial.value = data.siguiente
  } catch (causa) {
    if (detalle.value?.cuenta.id === id) errorDialogo.value = mensajeError(causa, 'No se pudo consultar el historial.')
  } finally {
    cargandoHistorial.value = false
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
    const id = tablero.value?.portafolio.id
    if (id) await abrirTablero(id)
    await cargarCatalogo()
  } catch (causa) {
    errorDialogo.value = mensajeError(causa, 'No se pudo registrar la gestión.')
  } finally {
    guardando.value = false
  }
}

onMounted(async () => {
  const origen = tabs.activeTab
  const id = origen?.params?.volverAlPortafolio
  if (origen && typeof id === 'string') delete origen.params?.volverAlPortafolio
  await cargarCatalogo()
  if (typeof id === 'string') await abrirTablero(id)
})
</script>

<style scoped>
.coleccion { min-width: 0; padding: clamp(.75rem, 2.2vw, 1.75rem); }
.encabezado { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; padding: clamp(1rem, 3vw, 1.75rem); margin-bottom: 1rem; border-radius: 18px; color: #f3faff; background: linear-gradient(120deg, #123452, #124f68); }
.encabezado h1 { font-size: clamp(1.45rem, 3vw, 2.2rem); line-height: 1.15; overflow-wrap: anywhere; }
.encabezado p { margin-top: .3rem; color: #d5eaf2; }
.encabezado-icono { display: grid; place-items: center; width: 2.9rem; height: 2.9rem; flex-shrink: 0; border-radius: 12px; background: #ffffff20; }
.perfil { color: rgba(var(--v-theme-on-surface), .72); font-size: .875rem; }
.indicadores { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: .65rem; }
.indicador { display: grid; align-content: start; gap: .35rem; padding: .9rem; border: 1px solid rgba(var(--v-theme-on-surface), .13); border-radius: 13px; background: rgb(var(--v-theme-surface)); }
.indicador strong { color: rgb(var(--v-theme-primary)); font-size: 1.55rem; line-height: 1.1; }
.indicador span { font-size: .83rem; line-height: 1.3; }
.portafolios-lista { border: 1px solid rgba(var(--v-theme-on-surface), .13); border-radius: 13px; }
.portafolio-fila { padding: .85rem 1rem; }
.portafolio-fila + .portafolio-fila { border-top: 1px solid rgba(var(--v-theme-on-surface), .10); }
.portafolio-fila:focus-within { background: rgba(var(--v-theme-primary), .045); }
.portafolio-contenido { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.25rem; }
.portafolio-identidad { display: flex; align-items: center; flex: 1 0 min(100%, 17rem); gap: .75rem; min-width: 0; overflow-wrap: anywhere; }
.portafolio-identidad h3 { font-size: 1rem; line-height: 1.35; font-weight: 650; }
.portafolio-identidad p { margin-top: .2rem; font-size: .8125rem; color: rgba(var(--v-theme-on-surface), .72); }
.portafolio-icono { display: grid; place-items: center; flex: 0 0 2.5rem; height: 2.5rem; border-radius: 10px; color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), .10); }
@media (max-width: 600px) { .portafolio-contenido { align-items: flex-start; flex-direction: column; } .portafolio-identidad { flex-basis: auto; width: 100%; } }
.estado-vacio { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: .75rem; padding: 2rem 1rem; border: 1px dashed rgba(var(--v-theme-on-surface), .25); border-radius: 13px; }
.tablero { display: flex; align-items: start; gap: .85rem; max-width: 100%; overflow-x: auto; padding: .2rem .1rem 1rem; scroll-snap-type: x proximity; }
.columna { flex: 0 0 min(18rem, 85vw); min-width: 0; scroll-snap-align: start; border: 1px solid rgba(var(--v-theme-on-surface), .12); border-radius: 13px; background: rgba(var(--v-theme-on-surface), .045); padding: .8rem; }
.columna.hoy { border-top: 3px solid rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), .08); }
.segmento-fila { display: flex; flex-wrap: wrap; align-items: center; gap: .65rem 1rem; }
.segmento-identidad { display: flex; align-items: center; flex: 1 0 min(100%, 15rem); min-width: 0; gap: .75rem; overflow-wrap: anywhere; }
.segmento-color { flex: 0 0 1rem; height: 1rem; border-radius: 50%; border: 1px solid rgba(var(--v-theme-on-surface), .24); background: rgba(var(--v-theme-on-surface), .12); }
.segmento-mora { color: rgba(var(--v-theme-on-surface), .72); }
.segmento-editar { margin-inline-start: auto; }
.cuenta-cabecera { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; padding: 1.4rem; background: linear-gradient(120deg, #123452, #124f68); color: #f3faff; }
.cuenta-cabecera p { font-size: .875rem; color: #cbe6f0; margin-bottom: .35rem; }
.cuenta-cabecera h2 { font-size: clamp(1.1rem, 3vw, 1.55rem); line-height: 1.25; overflow-wrap: anywhere; }
.cuenta-resumen { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr)); gap: .75rem; margin-bottom: 1rem; }
.cuenta-resumen > div { padding: 1rem; border-radius: 12px; background: rgba(var(--v-theme-primary), .08); }
.cuenta-resumen dd { font-size: 1.35rem; font-weight: 700; line-height: 1.3; }
.cuenta-resumen dt, .cuenta-resumen small { color: rgba(var(--v-theme-on-surface), .72); }
.cuenta-datos { border: 1px solid rgba(var(--v-theme-on-surface), .13); border-radius: 12px; }
@media (max-width: 900px) { .indicadores { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 560px) {
  .indicadores { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .indicador { padding: .7rem; }
  .encabezado > .v-btn { width: 100%; }
}
.guion { white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
