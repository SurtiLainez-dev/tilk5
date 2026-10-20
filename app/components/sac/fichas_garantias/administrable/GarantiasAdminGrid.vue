
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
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
const configuracionColumnasAdmin = ref<ColumnaAdmin[]>([])
let restaurando = false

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
  ['num_nota_credito', 'Nota de crédito'],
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
  'cod', 'estado', 'articulo_nombre', 'modelo',
  'marca_nombre', 'proveedor_nombre', 'sucursal_nombre',
  'cliente_nombre', 'venta_cod', 'ubicacion_articulo', 'created_at'
])

const booleanos = new Set([
  'notificado_proveedor', 'is_nota_aplicada', 'is_rechazado'
])

const fechas = new Set([
  'created_at', 'updated_at', 'notificado_proveedor_at',
  'rechazado_at', 'nota_aplicada_at'
])

function textoBooleano(valor: any) {
  return valor === true || valor === 1 || valor === '1' ? 'Sí' : 'No'
}

function textoFecha(valor: any) {
  if (!valor) return '—'
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime())
      ? String(valor)
      : fecha.toLocaleDateString('es-HN')
}

function textoDinamico(valor: any, campo: Campo) {
  if (valor === null || valor === undefined || valor === '') return '—'

  if (campo.tipo === 'boolean') return textoBooleano(valor)

  if (campo.tipo === 'select') {
    return campo.opciones?.find(o =>
        String(o.valor) === String(valor)
    )?.etiqueta || String(valor)
  }

  return String(valor)
}

const columnasBase = computed<ColDef[]>(() =>
    nombresBase.map(([id, nombre]) => ({
      colId: id,
      field: id,
      headerName: nombre,
      width: id === 'articulo_nombre' ? 260 : 175,
      minWidth: 120,
      pinned: id === 'cod' ? 'left' : undefined,
      hide: !columnasIniciales.has(id),
      valueFormatter: (params: any) => {
        const valor = params.value

        if (id === 'estado' && params.data?.is_rechazado) {
          return 'Rechazada'
        }

        if (id === 'ubicacion_articulo') {
          return ubicaciones[String(valor)] || String(valor ?? '—')
        }

        if (booleanos.has(id)) return textoBooleano(valor)
        if (fechas.has(id)) return textoFecha(valor)

        return valor === null || valor === undefined || valor === ''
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
          hide: !Boolean(campo.visible_en_tabla),
          cellClass: Boolean(campo.editable) ? 'celda-dinamica' : '',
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
        nombre: String(definiciones.get(e.colId)?.headerName || e.colId),
        visible: !e.hide
      }))
}

function guardarEstado() {
  if (!gridApi.value || restaurando || !import.meta.client) return

  localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(gridApi.value.getColumnState())
  )

  sincronizarColumnas()
}

async function restaurarEstado() {
  if (!gridApi.value) return

  restaurando = true

  try {
    const guardado = import.meta.client
        ? localStorage.getItem(STORAGE_KEY)
        : null

    if (guardado) {
      const estado = JSON.parse(guardado)

      if (Array.isArray(estado)) {
        gridApi.value.applyColumnState({
          state: estado,
          applyOrder: true
        })
      }
    }
  } catch (e) {
    console.warn('No se pudieron restaurar las columnas', e)
  }

  await nextTick()
  restaurando = false
  sincronizarColumnas()
}

function actualizarColumnasAdmin(nuevas: ColumnaAdmin[]) {
  if (!gridApi.value || !nuevas.some(c => c.visible)) return

  const actuales = gridApi.value.getColumnState()
  const mapa = new Map(actuales.map(c => [c.colId, c]))

  gridApi.value.applyColumnState({
    state: nuevas
        .filter(c => mapa.has(c.id))
        .map(c => ({
          ...mapa.get(c.id)!,
          hide: !c.visible
        })),
    applyOrder: true
  })

  guardarEstado()
}

function onGridReady(event: GridReadyEvent) {
  gridApi.value = event.api
  restaurarEstado()
}

function onCellDoubleClicked(event: any) {
  const idColumna = event.column?.getColId?.() || ''

  if (!idColumna.startsWith('dinamico_')) return

  const idCampo = Number(idColumna.replace('dinamico_', ''))
  const campo = props.campos.find(c => Number(c.id) === idCampo)

  if (!campo || !Boolean(campo.editable) || !event.data) return

  emit('editarValor', event.data, campo)
}

function exportarCSV() {
  gridApi.value?.exportDataAsCsv({
    fileName: 'fichas-garantia.csv'
  })
}

watch(
    () => props.campos,
    async () => {
      await nextTick()
      if (gridApi.value) await restaurarEstado()
    },
    { deep: true }
)

defineExpose({
  configuracionColumnasAdmin,
  actualizarColumnasAdmin,
  exportarCSV
})
</script>

<template>
  <div class="garantias-grid-wrapper">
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
          style="width: 100%; height: 100%"
          @grid-ready="onGridReady"
          @cell-double-clicked="onCellDoubleClicked"
          @column-moved="guardarEstado"
          @column-visible="guardarEstado"
          @column-pinned="guardarEstado"
          @column-resized="(e: any) => {
          if (e.finished) guardarEstado()
        }"
      />
    </ClientOnly>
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
}

.garantias-grid-wrapper :deep(.celda-dinamica) {
  cursor: pointer;
}

.garantias-grid-wrapper :deep(.celda-dinamica:hover) {
  background: rgba(25, 118, 210, 0.08);
}
</style>
