
<script setup lang="ts">
import { computed, nextTick, ref, watch, onBeforeUnmount } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import {
  ModuleRegistry,
  AllCommunityModule,
  themeQuartz,
  type ColDef,
  type GridApi,
  type GridReadyEvent
} from 'ag-grid-community'

ModuleRegistry.registerModules([AllCommunityModule])

type Campo = {
  id: number
  nombre: string
  tipo: string
  activo?: boolean | number
  editable?: boolean | number
  visible_en_tabla?: boolean | number
  opciones?: Array<{
    etiqueta: string
    valor: string
    activo?: boolean | number
  }>
}

type Ficha = {
  id: number
  cod?: string
  estado?: string
  is_rechazado?: boolean | number
  campos_dinamicos?: Record<string, any>
  [key: string]: any
}

type ColumnaAdmin = {
  id: string
  nombre: string
  visible: boolean
}

const props = withDefaults(defineProps<{
  fichas: Ficha[]
  campos: Campo[]
  cargando?: boolean
  modoOscuro?: boolean
}>(), {
  cargando: false,
  modoOscuro: false
})

const emit = defineEmits<{
  editarValor: [ficha: Ficha, campo: Campo]
}>()

const STORAGE_KEY = 'tilk_garantias_aggrid_columnas_v2'

const gridApi = ref<GridApi | null>(null)
const gridWrapper = ref<HTMLElement | null>(null)
const configuracionColumnasAdmin = ref<ColumnaAdmin[]>([])

let restaurando = false
let estadoInicialRestaurado = false

// Conserva las preferencias de columnas aunque los campos personalizados
// lleguen después de que AG Grid haya iniciado.
function leerEstadoGuardado(): any[] {
  if (!import.meta.client) return []
  try {
    const valor = localStorage.getItem(STORAGE_KEY)
    const estado = valor ? JSON.parse(valor) : []
    return Array.isArray(estado) ? estado.filter(e => e && typeof e.colId === 'string') : []
  } catch (e) {
    console.warn('No se pudo leer la configuración de columnas', e)
    return []
  }
}

function visibilidadGuardada(colId: string, porDefecto: boolean): boolean {
  const estado = leerEstadoGuardado().find(e => e.colId === colId)
  return estado && typeof estado.hide === 'boolean'
      ? !estado.hide
      : porDefecto
}

/*
|--------------------------------------------------------------------------
| MENÚ CONTEXTUAL Y COPIADO
|--------------------------------------------------------------------------
*/

const menuContextual = ref(false)
const menuX = ref(0)
const menuY = ref(0)

const celdaSeleccionada = ref<{
  ficha: Ficha
  columnaId: string
} | null>(null)

const snackbar = ref(false)
const mensajeSnackbar = ref('')
const errorSnackbar = ref(false)

function notificar(mensaje: string, error = false) {
  mensajeSnackbar.value = mensaje
  errorSnackbar.value = error
  snackbar.value = true
}

function cerrarMenu() {
  menuContextual.value = false
}

function seleccionarCelda(event: any) {
  if (!event.data || !event.column) return

  celdaSeleccionada.value = {
    ficha: event.data,
    columnaId: event.column.getColId()
  }
}

function abrirMenuContextual(event: any) {
  const mouseEvent = event.event as MouseEvent | undefined

  if (!mouseEvent || !event.data || !event.column) return

  mouseEvent.preventDefault()
  mouseEvent.stopPropagation()

  seleccionarCelda(event)

  const anchoMenu = 230
  const altoMenu = 115

  menuX.value = Math.max(
      8,
      Math.min(mouseEvent.clientX, window.innerWidth - anchoMenu - 8)
  )

  menuY.value = Math.max(
      8,
      Math.min(mouseEvent.clientY, window.innerHeight - altoMenu - 8)
  )

  menuContextual.value = true
}

function columnasVisibles() {
  if (!gridApi.value) return []

  return gridApi.value
      .getAllDisplayedColumns()
      .map(columna => columna.getColId())
}

function obtenerValorFormateado(
    ficha: Ficha,
    columnaId: string
): string {
  let valor: any

  if (columnaId.startsWith('dinamico_')) {
    const campoId = Number(
        columnaId.replace('dinamico_', '')
    )

    const campo = props.campos.find(
        c => Number(c.id) === campoId
    )

    if (!campo) return ''

    valor = ficha.campos_dinamicos?.[String(campoId)]

    return valor === null || valor === undefined || valor === ''
        ? ''
        : textoDinamico(valor, campo)
  }

  valor = ficha[columnaId]

  if (columnaId === 'estado' && ficha.is_rechazado) {
    return 'Rechazada'
  }

  if (columnaId === 'ubicacion_articulo') {
    return valor === null || valor === undefined || valor === ''
        ? ''
        : ubicaciones[String(valor)] || String(valor)
  }

  if (booleanos.has(columnaId)) {
    return textoBooleano(valor)
  }

  if (fechas.has(columnaId)) {
    return valor === null || valor === undefined || valor === ''
        ? ''
        : textoFecha(valor)
  }

  return valor === null || valor === undefined
      ? ''
      : String(valor)
}

async function copiarTexto(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto)
      return true
    }

    // Compatibilidad con navegadores sin Clipboard API.
    const textarea = document.createElement('textarea')

    textarea.value = texto
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    textarea.style.top = '0'

    document.body.appendChild(textarea)

    textarea.focus()
    textarea.select()

    const copiado = document.execCommand('copy')

    document.body.removeChild(textarea)

    return copiado
  } catch (error) {
    console.error('Error copiando al portapapeles:', error)
    return false
  }
}

async function copiarCelda() {
  if (!celdaSeleccionada.value) return

  const { ficha, columnaId } = celdaSeleccionada.value

  const texto = obtenerValorFormateado(ficha, columnaId)

  const copiado = await copiarTexto(texto)

  cerrarMenu()

  if (copiado) {
    notificar('Celda copiada correctamente')
  } else {
    notificar('No se pudo copiar la celda', true)
  }
}

async function copiarFila() {
  if (!celdaSeleccionada.value) return

  const ficha = celdaSeleccionada.value.ficha
  const columnas = columnasVisibles()

  if (!columnas.length) return

  const valores = columnas.map(columnaId => {
    return obtenerValorFormateado(ficha, columnaId)
        .replace(/\t/g, ' ')
        .replace(/\r?\n/g, ' ')
  })

  const texto = valores.join('\t')

  const copiado = await copiarTexto(texto)

  cerrarMenu()

  if (copiado) {
    notificar('Fila completa copiada correctamente')
  } else {
    notificar('No se pudo copiar la fila', true)
  }
}

function manejarTeclado(event: KeyboardEvent) {
  if (!gridWrapper.value) return

  const target = event.target as HTMLElement | null

  if (!target || !gridWrapper.value.contains(target)) return

  if (
      target.closest('input, textarea, [contenteditable="true"]')
  ) {
    return
  }

  if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'c'
  ) {
    if (!celdaSeleccionada.value) return

    event.preventDefault()
    copiarCelda()
  }

  if (event.key === 'Escape') {
    cerrarMenu()
  }
}

function cerrarMenuExterior(event: MouseEvent) {
  const target = event.target as HTMLElement | null

  if (target?.closest('.garantias-menu-contextual')) return

  cerrarMenu()
}

/*
|--------------------------------------------------------------------------
| FORMATO DE DATOS
|--------------------------------------------------------------------------
*/

const ubicaciones: Record<string, string> = {
  CASA_CLIENTE: 'Casa del cliente',
  PISO_VENTA: 'Piso de venta',
  PROVEEDOR: 'Proveedor',
  BODEGA: 'Bodega',
  BASURA: 'Basura',
  casa_cliente: 'Casa del cliente',
  piso_venta: 'Piso de venta',
  proveedor: 'Proveedor',
  bodega: 'Bodega',
  basura: 'Basura'
}

const nombresBase: Array<[string, string]> = [
  ['cod', 'Ficha'],
  ['venta_cod', 'Venta'],
  ['cliente_nombre', 'Cliente'],
  ['articulo_nombre', 'Artículo'],
  ['modelo', 'Modelo'],
  ['marca_nombre', 'Marca'],
  ['proveedor_nombre', 'Proveedor'],
  ['sucursal_nombre', 'Sucursal'],
  ['estado', 'Estado'],
  ['ubicacion_articulo', 'Ubicación'],
  ['created_at', 'Fecha creación'],
  ['cliente_nombres', 'Nombres del cliente'],
  ['cliente_apellidos', 'Apellidos del cliente'],
  ['id', 'ID ficha'],
  ['venta_id', 'ID venta'],
  ['articulo_id', 'ID remisión'],
  ['factura_proveedor_id', 'ID factura proveedor'],
  ['comentario_cliente', 'Comentario cliente'],
  ['comentario_inicial_usuario', 'Comentario inicial'],
  ['num_nota_credito', 'Número nota (legacy)'],
  ['nota_credito', 'Nota de crédito'],
  ['notificado_proveedor', 'Proveedor notificado'],
  ['is_nota_aplicada', 'Nota aplicada'],
  ['is_rechazado', 'Rechazada'],
  ['updated_at', 'Actualización'],
  ['notificado_proveedor_at', 'Fecha notificación'],
  ['motivo_rechazo', 'Motivo rechazo'],
  ['rechazado_por', 'Rechazado por'],
  ['rechazado_at', 'Fecha rechazo'],
  ['factura_aplica_nota_id', 'Factura aplica nota'],
  ['nota_aplicada_at', 'Fecha aplicación nota'],
  ['nota_aplicada_por', 'Nota aplicada por']
]

const columnasIniciales = new Set([
  'cod',
  'estado',
  'articulo_nombre',
  'modelo',
  'marca_nombre',
  'proveedor_nombre',
  'sucursal_nombre',
  'cliente_nombre',
  'venta_cod',
  'ubicacion_articulo',
  'created_at'
])

const booleanos = new Set([
  'notificado_proveedor',
  'is_nota_aplicada',
  'is_rechazado'
])

const fechas = new Set([
  'created_at',
  'updated_at',
  'notificado_proveedor_at',
  'rechazado_at',
  'nota_aplicada_at'
])

function textoBooleano(valor: any) {
  return valor === true || valor === 1 || valor === '1'
      ? 'Sí'
      : 'No'
}

function textoFecha(valor: any) {
  if (!valor) return '—'

  const fecha = new Date(valor)

  return Number.isNaN(fecha.getTime())
      ? String(valor)
      : fecha.toLocaleDateString('es-HN')
}

function textoDinamico(valor: any, campo: Campo) {
  if (
      valor === null ||
      valor === undefined ||
      valor === ''
  ) {
    return '—'
  }

  if (campo.tipo === 'boolean') {
    return textoBooleano(valor)
  }

  if (campo.tipo === 'select') {
    return campo.opciones?.find(
        o => String(o.valor) === String(valor)
    )?.etiqueta || String(valor)
  }

  return String(valor)
}

/*
|--------------------------------------------------------------------------
| DEFINICIONES DE COLUMNAS
|--------------------------------------------------------------------------
*/

const columnasBase = computed<ColDef[]>(() =>
    nombresBase.map(([id, nombre]) => ({
      colId: id,
      field: id,
      headerName: nombre,
      width: id === 'articulo_nombre' ? 260 : 175,
      minWidth: 120,
      pinned: id === 'cod' ? 'left' : undefined,
      hide: !visibilidadGuardada(id, columnasIniciales.has(id)),

      valueFormatter: (params: any) => {
        const valor = params.value

        if (id === 'estado' && params.data?.is_rechazado) {
          return 'Rechazada'
        }

        if (id === 'ubicacion_articulo') {
          return ubicaciones[String(valor)] || String(valor ?? '—')
        }

        if (booleanos.has(id)) {
          return textoBooleano(valor)
        }

        if (fechas.has(id)) {
          return textoFecha(valor)
        }

        return valor === null ||
        valor === undefined ||
        valor === ''
            ? '—'
            : String(valor)
      }
    }))
)

const columnasDinamicas = computed<ColDef[]>(() =>
    props.campos
        .filter(c => c.activo !== false && c.activo !== 0)
        .map(campo => ({
          colId: `dinamico_${campo.id}`,
          headerName: campo.nombre,
          width: 200,
          minWidth: 140,
          hide: !visibilidadGuardada(`dinamico_${campo.id}`, Boolean(campo.visible_en_tabla)),

          cellClass: Boolean(campo.editable)
              ? 'celda-dinamica'
              : '',

          valueGetter: (params: any) =>
              params.data?.campos_dinamicos?.[String(campo.id)] ?? null,

          valueFormatter: (params: any) =>
              textoDinamico(params.value, campo),

          tooltipValueGetter: (params: any) =>
              textoDinamico(params.value, campo)
        }))
)

const todasLasColumnas = computed<ColDef[]>(() => [
  ...columnasBase.value,
  ...columnasDinamicas.value
])

const defaultColDef: ColDef = {
  sortable: true,
  filter: false,
  resizable: true,
  editable: false,
  suppressMovable: false
}

/*
|--------------------------------------------------------------------------
| TEMAS
|--------------------------------------------------------------------------
*/

const temaClaro = themeQuartz.withParams({
  spacing: 8,
  fontSize: 13,
  headerHeight: 44,
  rowHeight: 42
})

const temaOscuro = themeQuartz.withParams({
  spacing: 8,
  fontSize: 13,
  headerHeight: 44,
  rowHeight: 42,
  backgroundColor: '#171b24',
  foregroundColor: '#e5e7eb',
  headerBackgroundColor: '#242a36'
})

const temaActual = computed(() =>
    props.modoOscuro ? temaOscuro : temaClaro
)

/*
|--------------------------------------------------------------------------
| ADMINISTRACIÓN DE COLUMNAS
|--------------------------------------------------------------------------
*/

function sincronizarColumnas() {
  const definiciones = new Map(
      todasLasColumnas.value.map(c => [
        String(c.colId ?? c.field),
        c
      ])
  )

  const estados = gridApi.value?.getColumnState() || []

  configuracionColumnasAdmin.value = estados
      .filter(e => definiciones.has(e.colId))
      .map(e => ({
        id: e.colId,
        nombre: String(
            definiciones.get(e.colId)?.headerName || e.colId
        ),
        visible: !e.hide
      }))
}

function guardarEstado() {
  if (
      !gridApi.value ||
      restaurando ||
      !estadoInicialRestaurado ||
      !import.meta.client
  ) return

  // No eliminar estados de columnas dinámicas que temporalmente
  // desaparezcan al actualizar la lista de campos desde Laravel.
  const anteriores = leerEstadoGuardado()
  const actuales = gridApi.value.getColumnState()
  const idsActuales = new Set(actuales.map(c => c.colId))
  const combinados = [
    ...actuales,
    ...anteriores.filter(c => !idsActuales.has(c.colId))
  ]

  localStorage.setItem(STORAGE_KEY, JSON.stringify(combinados))
  sincronizarColumnas()
}

async function restaurarEstado() {
  if (!gridApi.value) return

  restaurando = true
  try {
    const estado = leerEstadoGuardado()
    if (estado.length) {
      gridApi.value.applyColumnState({
        state: estado,
        applyOrder: true
      })
    }
    await nextTick()
    sincronizarColumnas()
    estadoInicialRestaurado = true
  } finally {
    restaurando = false
  }
}

function actualizarColumnasAdmin(nuevas: ColumnaAdmin[]) {
  if (
      !gridApi.value ||
      !nuevas.some(c => c.visible)
  ) {
    return
  }

  const actuales = gridApi.value.getColumnState()

  const mapa = new Map(
      actuales.map(c => [c.colId, c])
  )

  restaurando = true
  gridApi.value.applyColumnState({
    state: nuevas
        .filter(c => mapa.has(c.id))
        .map(c => ({
          ...mapa.get(c.id)!,
          hide: !c.visible
        })),
    applyOrder: true
  })

  restaurando = false
  guardarEstado()
}

/*
|--------------------------------------------------------------------------
| EVENTOS AG GRID
|--------------------------------------------------------------------------
*/

function onGridReady(event: GridReadyEvent) {
  gridApi.value = event.api
  restaurarEstado()
}

function onCellDoubleClicked(event: any) {
  const idColumna =
      event.column?.getColId?.() || ''

  if (!idColumna.startsWith('dinamico_')) return

  const idCampo = Number(
      idColumna.replace('dinamico_', '')
  )

  const campo = props.campos.find(
      c => Number(c.id) === idCampo
  )

  if (
      !campo ||
      !Boolean(campo.editable) ||
      !event.data
  ) {
    return
  }

  emit('editarValor', event.data, campo)
}

function exportarCSV() {
  gridApi.value?.exportDataAsCsv({
    fileName: 'fichas-garantia.csv'
  })
}

/*
|--------------------------------------------------------------------------
| OBSERVADORES
|--------------------------------------------------------------------------
*/

watch(
    () => props.campos,
    async () => {
      await nextTick()

      if (gridApi.value) {
        await restaurarEstado()
      }
    },
    { deep: true }
)

watch(
    () => props.fichas,
    () => {
      cerrarMenu()
      celdaSeleccionada.value = null
    }
)

onBeforeUnmount(() => {
  cerrarMenu()
})

defineExpose({
  configuracionColumnasAdmin,
  actualizarColumnasAdmin,
  exportarCSV
})
</script>

<template>
  <div
      ref="gridWrapper"
      class="garantias-grid-wrapper"
      tabindex="0"
      @keydown="manejarTeclado"
      @click="cerrarMenuExterior"
  >
    <ClientOnly>
      <AgGridVue
          :theme="temaActual"
          :column-defs="todasLasColumnas"
          :row-data="fichas"
          :default-col-def="defaultColDef"
          :loading="cargando"
          :animate-rows="true"
          :pagination="false"
          :get-row-id="(params: any) => String(params.data.id)"
          :tooltip-show-delay="400"
          :suppress-context-menu="true"
          style="width: 100%; height: 100%"
          @grid-ready="onGridReady"
          @cell-clicked="seleccionarCelda"
          @cell-context-menu="abrirMenuContextual"
          @cell-double-clicked="onCellDoubleClicked"
          @column-moved="guardarEstado"
          @column-visible="guardarEstado"
          @column-pinned="guardarEstado"
          @column-resized="(e: any) => {
          if (e.finished) guardarEstado()
        }"
      />
    </ClientOnly>

    <!-- MENÚ CONTEXTUAL -->
    <Teleport to="body">
      <div
          v-if="menuContextual"
          class="garantias-menu-overlay"
          @mousedown="cerrarMenu"
          @contextmenu.prevent="cerrarMenu"
      >
        <div
            class="garantias-menu-contextual"
            :class="{ 'menu-oscuro': modoOscuro }"
            :style="{
            left: `${menuX}px`,
            top: `${menuY}px`
          }"
            @mousedown.stop
            @click.stop
        >
          <div class="menu-contextual-titulo">
            <v-icon
                icon="mdi-content-copy"
                size="15"
                class="mr-2"
            />
            Opciones de copia
          </div>

          <button
              type="button"
              class="menu-contextual-item"
              @click="copiarCelda"
          >
            <v-icon
                icon="mdi-content-copy"
                size="17"
            />
            <span>Copiar celda</span>
            <small>Ctrl+C</small>
          </button>

          <button
              type="button"
              class="menu-contextual-item"
              @click="copiarFila"
          >
            <v-icon
                icon="mdi-table-row"
                size="17"
            />
            <span>Copiar fila completa</span>
          </button>
        </div>
      </div>
    </Teleport>

    <!-- NOTIFICACIÓN -->
    <v-snackbar
        v-model="snackbar"
        :color="errorSnackbar ? 'error' : 'success'"
        :timeout="1800"
        location="bottom"
    >
      <v-icon
          :icon="errorSnackbar ? 'mdi-alert-circle' : 'mdi-check-circle'"
          class="mr-2"
      />
      {{ mensajeSnackbar }}
    </v-snackbar>
  </div>
</template>

<style scoped>
.garantias-grid-wrapper {
  flex: 1 1 auto;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  outline: none;
}

.garantias-grid-wrapper :deep(.celda-dinamica) {
  cursor: pointer;
}

.garantias-grid-wrapper :deep(.celda-dinamica:hover) {
  background: rgba(25, 118, 210, 0.08);
}

.garantias-menu-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: transparent;
}

.garantias-menu-contextual {
  position: fixed;
  width: 230px;
  padding: 5px;
  border-radius: 9px;
  background: #ffffff;
  color: #263238;
  border: 1px solid #e5e7eb;
  box-shadow:
      0 8px 24px rgba(0, 0, 0, 0.13),
      0 2px 6px rgba(0, 0, 0, 0.06);
  font-family: inherit;
}

.menu-contextual-titulo {
  display: flex;
  align-items: center;
  padding: 9px 10px;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 4px;
}

.menu-contextual-item {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 37px;
  padding: 8px 10px;
  gap: 10px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-family: inherit;
  font-size: 12px;
  text-align: left;
}

.menu-contextual-item:hover {
  background: #eff6ff;
  color: #1565c0;
}

.menu-contextual-item span {
  flex: 1;
}

.menu-contextual-item small {
  font-size: 10px;
  color: #94a3b8;
}

.menu-oscuro {
  background: #242a36;
  color: #e5e7eb;
  border-color: #374151;
}

.menu-oscuro .menu-contextual-titulo {
  color: #9ca3af;
  border-color: #374151;
}

.menu-oscuro .menu-contextual-item:hover {
  background: #334155;
  color: #93c5fd;
}
</style>

