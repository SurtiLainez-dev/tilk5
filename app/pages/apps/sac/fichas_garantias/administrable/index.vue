<template>
  <div class="admin-workspace">
    <!-- CABECERA COMPACTA -->
    <header class="admin-header">
      <div class="d-flex align-center ga-2 min-width-0">
        <v-btn
            icon="mdi-arrow-left"
            variant="text"
            size="small"
            density="compact"
            @click="volver"
        />
        <v-icon color="primary" size="24">mdi-table-cog</v-icon>
        <div class="min-width-0">
          <div class="header-title">Administrador de Fichas</div>
          <div class="header-subtitle">Consulta y configuración de garantías</div>
        </div>
      </div>

      <div class="d-flex align-center ga-1">
        <v-btn
            icon="mdi-refresh"
            variant="text"
            size="small"
            :loading="loading"
            @click="cargarTodo"
        />
        <v-btn
            color="primary"
            variant="tonal"
            size="small"
            prepend-icon="mdi-view-column-outline"
            @click="drawerColumnas = true"
        >
          Columnas
        </v-btn>
      </div>
    </header>

    <!-- FILTROS -->
    <div class="admin-toolbar">
      <v-text-field
          v-model="buscar"
          placeholder="Buscar ficha, venta, cliente, artículo..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          class="toolbar-search"
          @keyup.enter="aplicarFiltros"
          @click:clear="aplicarFiltros"
      />

      <v-select
          v-model="estado"
          :items="estados"
          placeholder="Todos los estados"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          class="toolbar-select"
          @update:model-value="aplicarFiltros"
      />

      <v-select
          v-model="ubicacion"
          :items="ubicaciones"
          placeholder="Todas las ubicaciones"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          class="toolbar-select"
          @update:model-value="aplicarFiltros"
      />

      <v-btn
          color="primary"
          size="small"
          prepend-icon="mdi-magnify"
          @click="aplicarFiltros"
      >
        Buscar
      </v-btn>

      <v-btn
          icon="mdi-filter-off-outline"
          variant="text"
          size="small"
          title="Limpiar filtros"
          @click="limpiarFiltros"
      />
    </div>

    <!-- TABLA -->
    <!-- TABLA -->
    <div class="admin-table-container">
      <v-table density="compact" class="admin-table">
        <thead>
        <tr>
          <th
              v-for="columna in columnasVisibles"
              :key="columna.key"
          >
            {{ columna.title }}
          </th>
        </tr>
        </thead>

        <tbody>
        <tr v-if="loading">
          <td :colspan="columnasVisibles.length" class="text-center py-6">
            <v-progress-circular indeterminate size="25" width="2" color="primary" />
          </td>
        </tr>

        <tr v-else-if="error">
          <td :colspan="columnasVisibles.length" class="text-center py-5">
            <v-alert type="error" density="compact" variant="tonal">
              {{ error }}
            </v-alert>
          </td>
        </tr>

        <tr v-else-if="!fichas.length">
          <td :colspan="columnasVisibles.length" class="text-center py-6 text-medium-emphasis">
            No se encontraron fichas.
          </td>
        </tr>

        <tr
            v-for="ficha in (loading || error ? [] : fichas)"
            :key="ficha.id"
            class="admin-row"
            @click="abrirFicha(ficha)"
        >
          <td
              v-for="columna in columnasVisibles"
              :key="columna.key"
              :title="textoCelda(ficha, columna.key)"
          >
            <template v-if="columna.key.startsWith('dinamico_')">
              <div class="dynamic-cell" @click.stop="editarCelda(ficha, columna.key)">
                <span>{{ textoCelda(ficha, columna.key) }}</span>
                <v-icon size="13" color="primary" class="edit-indicator">mdi-pencil-outline</v-icon>
              </div>
            </template>
            <template v-else-if="columna.key === 'cod'">
              <strong class="text-primary">{{ ficha.cod }}</strong>
            </template>

            <template v-else-if="columna.key === 'estado'">
              <v-chip
                  size="x-small"
                  variant="tonal"
                  :color="colorEstado(ficha)"
              >
                {{ ficha.is_rechazado ? 'Rechazada' : ficha.estado }}
              </v-chip>
            </template>

            <template v-else-if="columna.key === 'notificado_proveedor' || columna.key === 'is_nota_aplicada' || columna.key === 'is_rechazado'">
              <v-icon
                  size="17"
                  :color="valorBooleano(ficha, columna.key) ? 'success' : 'grey'"
              >
                {{ valorBooleano(ficha, columna.key) ? 'mdi-check-circle' : 'mdi-minus-circle-outline' }}
              </v-icon>
            </template>

            <template v-else>
              {{ textoCelda(ficha, columna.key) }}
            </template>
          </td>
        </tr>
        </tbody>
      </v-table>
    </div>

    <!-- PIE -->
    <footer class="admin-footer">
      <div class="footer-total">
        <strong>{{ total }}</strong> fichas
        <span class="text-medium-emphasis">
          · Página {{ pagina }} de {{ totalPaginas }}
        </span>
      </div>

      <div class="d-flex align-center ga-2">
        <span class="text-caption text-medium-emphasis">Filas:</span>
        <v-select
            v-model="perPage"
            :items="[10, 20, 50, 100]"
            density="compact"
            variant="outlined"
            hide-details
            class="per-page-select"
            @update:model-value="cambiarCantidad"
        />

        <v-pagination
            v-model="pagina"
            :length="totalPaginas"
            :total-visible="smAndDown ? 3 : 5"
            density="compact"
            size="small"
            @update:model-value="cargarFichas"
        />
      </div>
    </footer>

    <!-- PANEL DE COLUMNAS -->
    <v-navigation-drawer
        v-model="drawerColumnas"
        location="right"
        temporary
        :width="smAndDown ? 310 : 350"
    >
      <div class="drawer-header">
        <div>
          <div class="font-weight-bold text-body-2">Columnas de la tabla</div>
          <div class="text-caption text-medium-emphasis">
            Personaliza las columnas visibles
          </div>
        </div>
        <v-btn
            icon="mdi-close"
            variant="text"
            size="x-small"
            @click="drawerColumnas = false"
        />
      </div>

      <v-divider />

      <div class="drawer-content">
        <div class="text-caption font-weight-bold mb-1">
          GENERALES
        </div>

        <v-checkbox
            v-for="columna in columnasBase"
            :key="columna.key"
            v-model="columnasSeleccionadas"
            :label="columna.title"
            :value="columna.key"

            density="compact"
            hide-details
            color="primary"
            class="compact-checkbox"
        />

        <v-divider class="my-2" />

        <div class="d-flex align-center justify-space-between mb-1 ga-2">
          <div class="text-caption font-weight-bold">PERSONALIZADAS</div>
          <v-btn size="x-small" color="primary" variant="tonal" prepend-icon="mdi-plus"
                 @click="abrirCrearCampo">Nueva columna</v-btn>
        </div>

        <div
            v-if="!columnasDinamicas.length"
            class="text-caption text-medium-emphasis py-2"
        >
          No hay campos personalizados disponibles.
        </div>

        <div v-for="columna in columnasDinamicas" :key="columna.key" class="dynamic-option">
          <v-checkbox v-model="columnasSeleccionadas" :label="columna.title"
                      :value="columna.key" density="compact" hide-details
                      color="primary" class="compact-checkbox flex-grow-1" />
          <v-btn icon="mdi-pencil-outline" size="x-small" variant="text"
                 title="Editar columna" @click="abrirEditarCampo(columna.key)" />
        </div>
      </div>

      <template #append>
        <v-divider />
        <div class="drawer-footer">
          <v-btn
              color="primary"
              block
              size="small"
              prepend-icon="mdi-content-save-outline"
              @click="guardarColumnas"
          >
            Guardar columnas
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- CREAR / EDITAR COLUMNA PERSONALIZADA -->
    <v-dialog v-model="dialogCampo" max-width="540" persistent scrollable>
      <v-card>
        <v-card-title class="d-flex align-center justify-space-between text-subtitle-1 py-2">
          {{ campoEditandoId ? 'Editar columna' : 'Nueva columna personalizada' }}
          <v-btn icon="mdi-close" variant="text" size="small" :disabled="guardandoCampo"
                 @click="dialogCampo = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="py-3">
          <v-text-field v-model="formCampo.nombre" label="Nombre de columna" density="compact"
                        variant="outlined" hide-details="auto" class="mb-3" maxlength="150" />
          <v-select v-model="formCampo.tipo" label="Tipo de dato" :items="tiposCampo"
                    density="compact" variant="outlined" hide-details class="mb-3"
                    :disabled="!!campoEditandoId && !!campoEditandoTieneValores" />
          <template v-if="formCampo.tipo === 'select'">
            <div class="text-caption font-weight-bold mb-1">Opciones de selección</div>
            <div v-for="(opcion, i) in formCampo.opciones" :key="i"
                 class="d-flex align-center ga-2 mb-2">
              <v-text-field v-model="opcion.etiqueta" label="Etiqueta" density="compact"
                            variant="outlined" hide-details />
              <v-text-field v-model="opcion.valor" label="Valor" density="compact"
                            variant="outlined" hide-details />
              <v-btn icon="mdi-delete-outline" size="x-small" variant="text" color="error"
                     @click="formCampo.opciones.splice(i, 1)" />
            </div>
            <v-btn size="small" variant="tonal" prepend-icon="mdi-plus"
                   class="mb-3" @click="formCampo.opciones.push({ etiqueta: '', valor: '' })">
              Agregar opción
            </v-btn>
          </template>
          <div class="d-flex flex-wrap ga-3">
            <v-checkbox v-model="formCampo.visible_en_tabla" label="Mostrar inicialmente" density="compact" hide-details />
            <v-checkbox v-model="formCampo.editable" label="Editable" density="compact" hide-details />
            <v-checkbox v-model="formCampo.requerido" label="Obligatorio" density="compact" hide-details />
          </div>
          <v-alert v-if="errorCampo" type="error" variant="tonal" density="compact" class="mt-2">{{ errorCampo }}</v-alert>
        </v-card-text>
        <v-divider />
        <v-card-actions class="px-3 py-2">
          <v-btn v-if="campoEditandoId" color="error" variant="text" size="small"
                 :disabled="guardandoCampo" @click="desactivarCampo">Desactivar</v-btn>
          <v-spacer />
          <v-btn variant="text" size="small" :disabled="guardandoCampo" @click="dialogCampo = false">Cancelar</v-btn>
          <v-btn color="primary" size="small" :loading="guardandoCampo" @click="guardarCampo">Guardar columna</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- EDITAR VALOR DE UNA FICHA -->
    <v-dialog v-model="dialogValor" max-width="440" persistent>
      <v-card>
        <v-card-title class="text-subtitle-1 py-2">Editar dato de garantía</v-card-title>
        <v-divider />
        <v-card-text class="py-3" v-if="campoCelda">
          <div class="text-caption text-medium-emphasis mb-3">
            Ficha {{ fichaCelda?.cod }} · {{ campoCelda.nombre }}
          </div>
          <v-select v-if="campoCelda.tipo === 'select'" v-model="valorCelda"
                    :items="opcionesCelda" item-title="title" item-value="value"
                    label="Seleccionar valor" variant="outlined" density="compact" clearable hide-details />
          <v-select v-else-if="campoCelda.tipo === 'boolean'" v-model="valorCelda"
                    :items="[{ title: 'Sí', value: '1' }, { title: 'No', value: '0' }]"
                    label="Valor" variant="outlined" density="compact" clearable hide-details />
          <v-text-field v-else-if="campoCelda.tipo === 'fecha'" v-model="valorCelda"
                        type="date" label="Fecha" variant="outlined" density="compact" hide-details />
          <v-text-field v-else-if="campoCelda.tipo === 'numero'" v-model="valorCelda"
                        type="number" label="Número" variant="outlined" density="compact" hide-details />
          <v-textarea v-else v-model="valorCelda" label="Texto" variant="outlined"
                      density="compact" rows="3" maxlength="2000" hide-details />
          <v-alert v-if="errorValor" type="error" variant="tonal" density="compact" class="mt-3">{{ errorValor }}</v-alert>
        </v-card-text>
        <v-divider />
        <v-card-actions class="px-3 py-2">
          <v-spacer />
          <v-btn size="small" variant="text" :disabled="guardandoValor" @click="dialogValor = false">Cancelar</v-btn>
          <v-btn size="small" color="primary" :loading="guardandoValor" @click="guardarValorCelda">Guardar dato</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" color="success" timeout="2200">{{ mensajeSnackbar }}</v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
definePageMeta({
  layout: 'garantias-tabla'
})
import { FichasGarantiasService } from '@/services/sac/fichas_garantias.service'
import type {
  FichaGarantiaType,
  FichasGarantiasFiltrosType,
  FichaGarantiaCampoType,
  EstadoFichaGarantia,
  UbicacionFichaGarantia
} from '@apptypes/response/sac/FichasGarantiasResponse'


interface Columna {
  key: string
  title: string
}

const router = useRouter()
const { smAndDown } = useDisplay()
const fichasService = FichasGarantiasService()
const { $api } = useNuxtApp()

const STORAGE_KEY = 'tilk_garantias_columnas_v3'

const loading = ref(false)
const error = ref('')
type FichaListado = FichaGarantiaType & {
  venta_cod?: string | null
  cliente_nombres?: string | null
  cliente_apellidos?: string | null
  cliente_nombre?: string | null
  articulo_nombre?: string | null
  marca_nombre?: string | null
  proveedor_nombre?: string | null
  sucursal_nombre?: string | null
}

const fichas = ref<FichaListado[]>([])

const buscar = ref('')
const estado = ref<EstadoFichaGarantia | null>(null)
const ubicacion = ref<UbicacionFichaGarantia | null>(null)

const pagina = ref(1)
const perPage = ref(20)
const total = ref(0)
const totalPaginas = ref(1)

const drawerColumnas = ref(false)
const snackbar = ref(false)
const mensajeSnackbar = ref('Columnas guardadas correctamente.')

type OpcionCampo = { etiqueta: string; valor: string; orden?: number; activo?: boolean | number }
type CampoExtendido = FichaGarantiaCampoType & { opciones?: OpcionCampo[] }
type FormCampo = {
  nombre: string
  tipo: 'texto' | 'select' | 'numero' | 'fecha' | 'boolean'
  requerido: boolean
  visible_en_tabla: boolean
  editable: boolean
  opciones: OpcionCampo[]
}
const camposDinamicos = ref<CampoExtendido[]>([])
const dialogCampo = ref(false)
const guardandoCampo = ref(false)
const campoEditandoId = ref<number | null>(null)
const campoEditandoTieneValores = ref(false)
const errorCampo = ref('')
const tiposCampo = [
  { title: 'Texto', value: 'texto' },
  { title: 'Lista de opciones', value: 'select' },
  { title: 'Número', value: 'numero' },
  { title: 'Fecha', value: 'fecha' },
  { title: 'Sí / No', value: 'boolean' }
]
const nuevoFormulario = (): FormCampo => ({
  nombre: '', tipo: 'texto', requerido: false,
  visible_en_tabla: true, editable: true, opciones: []
})
const formCampo = ref<FormCampo>(nuevoFormulario())
const dialogValor = ref(false)
const guardandoValor = ref(false)
const errorValor = ref('')
const fichaCelda = ref<FichaListado | null>(null)
const campoCelda = ref<CampoExtendido | null>(null)
const valorCelda = ref<string | null>(null)
const opcionesCelda = computed(() => (campoCelda.value?.opciones || [])
    .filter(o => o.activo !== false && o.activo !== 0)
    .map(o => ({ title: o.etiqueta, value: o.valor })))

const estados = [
  { title: 'Pendiente', value: 'Pendiente' },
  { title: 'Recibido', value: 'Recibido' },
  { title: 'Procesando', value: 'Procesando' },
  { title: 'Cerrado', value: 'Cerrado' }
]

const ubicaciones = [
  { title: 'Casa del cliente', value: 'CASA_CLIENTE' },
  { title: 'Piso de venta', value: 'PISO_VENTA' },
  { title: 'Proveedor', value: 'PROVEEDOR' },
  { title: 'Bodega', value: 'BODEGA' },
  { title: 'Basura', value: 'BASURA' }
]

const columnasBase: Columna[] = [
  { key: 'cod', title: 'Ficha' },
  { key: 'venta_cod', title: 'Venta' },
  { key: 'cliente_nombre', title: 'Cliente' },
  { key: 'articulo_nombre', title: 'Artículo' },
  { key: 'marca_nombre', title: 'Marca' },
  { key: 'proveedor_nombre', title: 'Proveedor' },
  { key: 'sucursal_nombre', title: 'Sucursal' },
  { key: 'estado', title: 'Estado' },
  { key: 'ubicacion_articulo', title: 'Ubicación' },
  { key: 'created_at', title: 'Fecha creación' },
  { key: 'cliente_nombres', title: 'Nombres del cliente' },
  { key: 'cliente_apellidos', title: 'Apellidos del cliente' },
  { key: 'id', title: 'ID ficha' },
  { key: 'venta_id', title: 'ID venta' },
  { key: 'articulo_id', title: 'ID remisión' },
  { key: 'factura_proveedor_id', title: 'ID factura proveedor' },
  { key: 'comentario_cliente', title: 'Comentario cliente' },
  { key: 'comentario_inicial_usuario', title: 'Comentario inicial' },
  { key: 'num_nota_credito', title: 'Nota de crédito' },
  { key: 'notificado_proveedor', title: 'Proveedor notificado' },
  { key: 'is_nota_aplicada', title: 'Nota aplicada' },
  { key: 'is_rechazado', title: 'Rechazada' },
  { key: 'updated_at', title: 'Actualización' }
]

const columnasSeleccionadas = ref<string[]>([
  'venta_cod',
  'cliente_nombre',
  'articulo_nombre',
  'proveedor_nombre',
  'sucursal_nombre',
  'estado'
])

const columnasDinamicas = computed<Columna[]>(() =>
    camposDinamicos.value
        .filter(c => c.activo)
        .map(c => ({
          key: `dinamico_${c.id}`,
          title: c.nombre
        }))
)

const columnasVisibles = computed(() => {
  const disponibles = [...columnasBase, ...columnasDinamicas.value]
  return disponibles.filter(c => columnasSeleccionadas.value.includes(c.key))
})

const ubicacionMap: Record<string, string> = {
  CASA_CLIENTE: 'Casa del cliente',
  PISO_VENTA: 'Piso de venta',
  PROVEEDOR: 'Proveedor',
  BODEGA: 'Bodega',
  BASURA: 'Basura'
}

function colorEstado(ficha: FichaGarantiaType) {
  if (ficha.is_rechazado) return 'error'

  const colores: Record<string, string> = {
    Pendiente: 'warning',
    Recibido: 'secondary',
    Procesando: 'info',
    Cerrado: 'success'
  }

  return colores[ficha.estado] || 'grey'
}

function formatearFecha(valor: string | null | undefined) {
  if (!valor) return '—'
  const fecha = new Date(valor)
  if (isNaN(fecha.getTime())) return '—'

  return fecha.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}


function valorBooleano(ficha: FichaGarantiaType, key: string): boolean {
  return Boolean((ficha as unknown as Record<string, unknown>)[key])
}

function textoCelda(ficha: FichaGarantiaType, key: string): string {
  if (key.startsWith('dinamico_')) {
    const id = key.replace('dinamico_', '')
    const valor = ficha.campos_dinamicos?.[id]
    if (valor === null || valor === undefined || valor === '') return '—'
    const campo = camposDinamicos.value.find(c => String(c.id) === id)
    if (campo?.tipo === 'boolean') return String(valor) === '1' ? 'Sí' : 'No'
    if (campo?.tipo === 'select') {
      return campo.opciones?.find(o => o.valor === String(valor))?.etiqueta || String(valor)
    }
    return String(valor)
  }

  if (key === 'ubicacion_articulo') {
    return ficha.ubicacion_articulo
        ? (ubicacionMap[ficha.ubicacion_articulo] || ficha.ubicacion_articulo)
        : '—'
  }

  if (key === 'created_at' || key === 'updated_at') {
    return formatearFecha(ficha[key])
  }

  const valor = (ficha as unknown as Record<string, unknown>)[key]

  if (valor === null || valor === undefined || valor === '') {
    return '—'
  }

  if (typeof valor === 'boolean') {
    return valor ? 'Sí' : 'No'
  }

  return String(valor)
}

async function cargarFichas() {
  loading.value = true
  error.value = ''

  try {
    const params: FichasGarantiasFiltrosType = {
      page: pagina.value,
      per_page: perPage.value,
      ordenar_por: 'created_at',
      orden: 'desc'
    }

    if (buscar.value.trim()) params.buscar = buscar.value.trim()
    if (estado.value) params.estado = estado.value
    if (ubicacion.value) params.ubicacion_articulo = ubicacion.value

    const resultado = await fichasService.getDataFichasGarantias(params)

    if (!resultado.ok) {
      throw new Error(resultado.message || 'Error al cargar las fichas')
    }

    fichas.value = (resultado.data || []) as FichaListado[]
    total.value = resultado.pagination?.total || 0
    totalPaginas.value = Math.max(1, resultado.pagination?.last_page || 1)
  } catch (e: any) {
    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'No se pudieron cargar las garantías.'

    fichas.value = []
    total.value = 0
    totalPaginas.value = 1
  } finally {
    loading.value = false
  }
}

async function cargarConfiguracion() {
  try {
    // El endpoint de campos devuelve también las opciones de selección.
    const { data } = await $api.get('/sac/garantias/campos')
    if (data.ok) camposDinamicos.value = data.data || []
  } catch (e) {
    console.error('Error al cargar los campos dinámicos:', e)
  }
}

async function cargarTodo() {
  await Promise.all([cargarFichas(), cargarConfiguracion()])
}

function aplicarFiltros() {
  pagina.value = 1
  cargarFichas()
}

function limpiarFiltros() {
  buscar.value = ''
  estado.value = null
  ubicacion.value = null
  aplicarFiltros()
}

function cambiarCantidad() {
  pagina.value = 1
  cargarFichas()
}

function guardarColumnas() {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(columnasSeleccionadas.value)
    )
    mensajeSnackbar.value = 'Columnas guardadas correctamente.'
    snackbar.value = true
    drawerColumnas.value = false
  } catch (e) {
    console.error('No se pudieron guardar las columnas:', e)
  }
}

function cargarColumnasGuardadas() {
  if (typeof window === 'undefined') return

  try {
    const guardadas = localStorage.getItem(STORAGE_KEY)
    if (!guardadas) return

    const columnas = JSON.parse(guardadas)

    if (Array.isArray(columnas)) {
      columnasSeleccionadas.value = columnas.filter(
          (x: unknown): x is string => typeof x === 'string'
      )
    }
  } catch (e) {
    console.error('Error al recuperar las columnas:', e)
  }
}

function mensajeError(e: any, predeterminado: string): string {
  const errores = e?.response?.data?.errors
  if (errores && typeof errores === 'object') {
    const primero = Object.values(errores)[0]
    if (Array.isArray(primero) && primero.length) return String(primero[0])
  }
  return e?.response?.data?.message || e?.message || predeterminado
}

function notificar(texto: string) {
  mensajeSnackbar.value = texto
  snackbar.value = true
}

function abrirCrearCampo() {
  drawerColumnas.value = false
  campoEditandoId.value = null
  campoEditandoTieneValores.value = false
  formCampo.value = nuevoFormulario()
  errorCampo.value = ''
  dialogCampo.value = true
}

function abrirEditarCampo(key: string) {
  const id = Number(key.replace('dinamico_', ''))
  const campo = camposDinamicos.value.find(c => Number(c.id) === id)
  if (!campo) return
  campoEditandoId.value = id
  campoEditandoTieneValores.value = false
  formCampo.value = {
    nombre: campo.nombre,
    tipo: campo.tipo as FormCampo['tipo'],
    requerido: Boolean(campo.requerido),
    visible_en_tabla: Boolean(campo.visible_en_tabla),
    editable: Boolean(campo.editable),
    opciones: (campo.opciones || []).filter(o => o.activo !== false && o.activo !== 0)
        .map(o => ({ etiqueta: o.etiqueta, valor: o.valor, orden: o.orden }))
  }
  errorCampo.value = ''
  drawerColumnas.value = false
  dialogCampo.value = true
}

async function guardarCampo() {
  errorCampo.value = ''
  const payload = {
    ...formCampo.value,
    nombre: formCampo.value.nombre.trim(),
    opciones: formCampo.value.tipo === 'select'
        ? formCampo.value.opciones.map((o, i) => ({
          etiqueta: o.etiqueta.trim(), valor: o.valor.trim(), orden: i
        }))
        : []
  }
  if (!payload.nombre) { errorCampo.value = 'Ingresa el nombre de la columna.'; return }
  if (payload.tipo === 'select' && (!payload.opciones.length ||
      payload.opciones.some(o => !o.etiqueta || !o.valor) ||
      new Set(payload.opciones.map(o => o.valor)).size !== payload.opciones.length)) {
    errorCampo.value = 'Agrega opciones completas y con valores únicos.'
    return
  }
  guardandoCampo.value = true
  try {
    const url = campoEditandoId.value
        ? `/sac/garantias/campos/${campoEditandoId.value}`
        : '/sac/garantias/campos'
    const { data } = campoEditandoId.value
        ? await $api.put(url, payload)
        : await $api.post(url, payload)
    if (!data.ok) throw new Error(data.message || 'No se pudo guardar.')
    const nuevoId = Number(data.data?.id)
    if (!campoEditandoId.value && nuevoId && payload.visible_en_tabla) {
      const key = `dinamico_${nuevoId}`
      if (!columnasSeleccionadas.value.includes(key)) columnasSeleccionadas.value.push(key)
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(columnasSeleccionadas.value))
      }
    }
    dialogCampo.value = false
    await cargarConfiguracion()
    notificar('Columna guardada correctamente.')
  } catch (e: any) {
    errorCampo.value = mensajeError(e, 'No se pudo guardar la columna.')
  } finally {
    guardandoCampo.value = false
  }
}

async function desactivarCampo() {
  if (!campoEditandoId.value) return
  if (!window.confirm('¿Desactivar esta columna? Sus valores guardados se conservarán.')) return
  guardandoCampo.value = true
  try {
    const id = campoEditandoId.value
    const { data } = await $api.delete(`/sac/garantias/campos/${id}`)
    if (!data.ok) throw new Error(data.message || 'No se pudo desactivar.')
    columnasSeleccionadas.value = columnasSeleccionadas.value.filter(k => k !== `dinamico_${id}`)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(columnasSeleccionadas.value))
    dialogCampo.value = false
    await cargarConfiguracion()
    notificar('Columna desactivada sin borrar sus valores.')
  } catch (e: any) {
    errorCampo.value = mensajeError(e, 'No se pudo desactivar la columna.')
  } finally {
    guardandoCampo.value = false
  }
}

function editarCelda(ficha: FichaListado, key: string) {
  const id = Number(key.replace('dinamico_', ''))
  const campo = camposDinamicos.value.find(c => Number(c.id) === id)
  if (!campo || !campo.editable) return
  fichaCelda.value = ficha
  campoCelda.value = campo
  const valor = ficha.campos_dinamicos?.[String(id)]
  valorCelda.value = valor === null || valor === undefined ? null : String(valor)
  errorValor.value = ''
  dialogValor.value = true
}

async function guardarValorCelda() {
  if (!fichaCelda.value || !campoCelda.value) return
  errorValor.value = ''
  guardandoValor.value = true
  try {
    const valor = valorCelda.value === '' ? null : valorCelda.value
    const { data } = await $api.put(
        `/sac/garantias/${fichaCelda.value.id}/campos/${campoCelda.value.id}`,
        { valor }
    )
    if (!data.ok) throw new Error(data.message || 'No se pudo guardar el dato.')
    const valores = fichaCelda.value.campos_dinamicos || {}
    fichaCelda.value.campos_dinamicos = { ...valores, [String(campoCelda.value.id)]: data.data?.valor ?? valor }
    dialogValor.value = false
    notificar('Dato guardado en la ficha correctamente.')
  } catch (e: any) {
    errorValor.value = mensajeError(e, 'No se pudo guardar el dato.')
  } finally {
    guardandoValor.value = false
  }
}

function abrirFicha(ficha: FichaGarantiaType) {
  window.alert(`Ficha de garantía: ${ficha.cod}\nPróximamente se abrirá el detalle de esta ficha.`)
}

function volver() {
  router.push('/apps/sac/fichas_garantias')
}

onMounted(() => {
  cargarColumnasGuardadas()
  cargarTodo()
})
</script>

<style scoped>
.admin-workspace {
  width: 100% !important;
  max-width: none !important;
  height: 100% !important;
  min-width: 0;
  margin: 0 !important;
  padding: 0 !important;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgb(var(--v-theme-background));
}

.admin-header {
  min-height: 48px;
  padding: 5px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-border-color), .12);
}

.min-width-0 {
  min-width: 0;
}

.header-title {
  font-size: 14px;
  line-height: 18px;
  font-weight: 700;
}

.header-subtitle {
  font-size: 11px;
  line-height: 14px;
  color: rgba(var(--v-theme-on-surface), .55);
}

.admin-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px 10px;
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-border-color), .12);
}

.toolbar-search {
  flex: 1 1 240px;
  min-width: 180px;
}

.toolbar-select {
  flex: 0 1 170px;
  min-width: 135px;
}

.admin-table-container {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.admin-table {
  min-width: 100%;
  width: 100%;
  font-size: 12px;
}

.admin-table :deep(.v-table__wrapper) {
  overflow: visible;
}

.admin-table :deep(table) {
  border-collapse: separate;
  border-spacing: 0;
  min-width: max-content;
  width: 100%;
}

.admin-table :deep(thead th) {
  position: sticky;
  top: 0;
  z-index: 2;
  height: 34px !important;
  padding: 0 9px !important;
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-border-color), .18);
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.admin-table :deep(tbody td) {
  height: 35px !important;
  padding: 3px 9px !important;
  max-width: 270px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-row {
  cursor: pointer;
}

.admin-row:hover {
  background: rgba(var(--v-theme-primary), .055);
}

.admin-footer {
  min-height: 44px;
  padding: 4px 10px;
  background: rgb(var(--v-theme-surface));
  border-top: 1px solid rgba(var(--v-border-color), .12);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.footer-total {
  font-size: 12px;
  white-space: nowrap;
}

.per-page-select {
  width: 75px;
  flex: 0 0 75px;
}

.drawer-header {
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.drawer-content {
  padding: 8px 12px;
  overflow-y: auto;
}

.compact-checkbox {
  margin: 0 !important;
}

.compact-checkbox :deep(.v-selection-control) {
  min-height: 30px !important;
}

.compact-checkbox :deep(.v-label) {
  font-size: 12px;
}

.drawer-footer {
  padding: 8px 12px;
}

@media (max-width: 900px) {
  .admin-header {
    padding: 5px 8px;
  }

  .admin-toolbar {
    padding: 6px 8px;
  }

  .toolbar-search {
    flex: 1 1 200px;
  }

  .toolbar-select {
    flex: 1 1 140px;
  }
}

@media (max-width: 600px) {
  .header-subtitle {
    display: none;
  }

  .admin-header {
    min-height: 44px;
  }

  .admin-toolbar {
    gap: 5px;
  }

  .toolbar-search {
    flex: 1 1 100%;
  }

  .toolbar-select {
    flex: 1 1 120px;
    min-width: 0;
  }

  .admin-footer {
    flex-wrap: wrap;
    justify-content: center;
    padding: 5px;
  }

  .footer-total {
    width: 100%;
    text-align: center;
  }
}
.dynamic-option { display: flex; align-items: center; gap: 2px; }
.dynamic-cell { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 28px; cursor: pointer; }
.edit-indicator { opacity: 0; flex-shrink: 0; }
.dynamic-cell:hover .edit-indicator { opacity: 1; }
</style>
