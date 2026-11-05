
<template>
  <v-theme-provider
      :theme="modoNoche ? 'dark' : 'light'"
      with-background
      class="theme-workspace"
  >
    <div class="garantias-workspace" :class="{ 'modo-noche': modoNoche }">
      <header class="workspace-header">
        <div class="workspace-identidad">
          <v-icon
              icon="mdi-shield-check-outline"
              size="21"
              color="primary"
          />

          <div class="workspace-titulo">
            <strong>TILK · Garantías</strong>
            <small v-if="!smAndDown">Centro de seguimiento</small>
          </div>

          <v-chip
              color="primary"
              variant="tonal"
              size="small"
              class="contador"
          >
            {{ pestanaActual.total }} registros
          </v-chip>
        </div>

        <div class="workspace-acciones">
          <v-btn
              icon="mdi-refresh"
              variant="text"
              size="small"
              :loading="pestanaActual.cargando"
              title="Actualizar pestaña"
              @click="actualizarPestana"
          />

          <v-btn
              color="primary"
              variant="tonal"
              size="small"
              prepend-icon="mdi-chart-box-outline"
              @click="mostrarIndicadores = true"
          >
            {{ smAndDown ? 'Indicadores' : 'Ver indicadores' }}
          </v-btn>

          <v-btn
              :icon="modoNoche ? 'mdi-weather-sunny' : 'mdi-weather-night'"
              variant="tonal"
              size="small"
              @click="modoNoche = !modoNoche"
          />

          <v-btn
              color="primary"
              size="small"
              prepend-icon="mdi-table-cog"
              @click="abrirNuevaPestana('/apps/sac/fichas_garantias/administrable')"
          >
            {{ smAndDown ? 'Admin' : 'Administrar fichas' }}
          </v-btn>
        </div>
      </header>

      <main class="workspace-content">
        <GarantiasTabla
            :fichas="fichasVisibles"
            :loading="pestanaActual.cargando"
            :error="pestanaActual.error"
            :total="pestanaActual.total"
            :pagina="pestanaActual.pagina"
            :total-paginas="pestanaActual.totalPaginas"
            :pestana-activa="activa.key"
            :buscar="pestanaActual.filtros.buscar"
            :estados="pestanaActual.filtros.estados"
            :fecha-desde="pestanaActual.filtros.fechaDesde"
            :fecha-hasta="pestanaActual.filtros.fechaHasta"
            :top-proveedores="topTresProveedores"
            :top-sucursales="topTresSucursales"
            :indicadores="indicadores"
            :registros-cargados="pestanaActual.fichas.length"
            @seleccionar-pestana="seleccionarPestana"
            @update:buscar="actualizarBusquedaActual"
            @update:estados="actualizarEstadosActual"
            @update:fecha-desde="actualizarFechaDesde"
            @update:fecha-hasta="actualizarFechaHasta"
            @buscar="aplicarBusquedaActual"
            @limpiar-filtros="limpiarFiltrosActual"
            @cargar-mas="cargarMas"
            @actualizar="actualizarPestana"
            @abrir-ficha="abrirFicha"
        />
      </main>

      <v-navigation-drawer
          v-model="mostrarIndicadores"
          location="right"
          temporary
          floating
          scrim
          :width="anchoPanel"
          class="drawer-indicadores"
      >
        <div class="drawer-contenido">
          <div class="drawer-header">
            <div class="d-flex align-center ga-2">
              <v-icon
                  icon="mdi-chart-box-outline"
                  color="primary"
              />

              <div>
                <strong>Indicadores de garantías</strong>
                <div class="drawer-subtitulo">
                  Resumen y estadísticas
                </div>
              </div>
            </div>

            <v-btn
                icon="mdi-close"
                variant="text"
                size="small"
                @click="mostrarIndicadores = false"
            />
          </div>

          <div class="drawer-body">
            <GarantiaIndicadores
                :indicadores="indicadores"
                :loading="loadingIndicadores"
                :error="errorIndicadores"
                @actualizar="cargarIndicadores"
                @administrar="abrirNuevaPestana('/apps/sac/fichas_garantias/administrable')"
            />
          </div>
        </div>
      </v-navigation-drawer>
    </div>
  </v-theme-provider>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

import GarantiasTabla from '@/components/sac/ficha_garantias/GarantiasTabla.vue'
import GarantiaIndicadores from '@/components/sac/ficha_garantias/GarantiaIndicadores.vue'
import { FichasGarantiasService } from '@/services/sac/fichas_garantias.service'

import {
  useGarantiasPestanas,
  type EstadoGarantia,
  type OpcionRanking
} from '@/composables/sac/useGarantiasPestanas'

definePageMeta({
  layout: 'garantias'
})

interface FichaListado {
  id: number
  cod: string
  estado?: string | null
  is_rechazado?: boolean
  created_at?: string | null
  articulo_nombre?: string | null
  cliente_nombre?: string | null
  cliente_nombres?: string | null
  cliente_apellidos?: string | null
  sucursal_nombre?: string | null
  venta_cod?: string | null
  ubicacion_articulo?: string | null
  [key: string]: any
}

interface Indicadores {
  total: number
  abiertas: number
  pendientes: number
  recibidas: number
  procesando: number
  cerradas: number
  rechazadas: number
  notas_pendientes: number
  notas_aplicadas: number
  proveedor_sin_notificar: number
  top_proveedores: OpcionRanking[]
  top_sucursales: OpcionRanking[]
}

const router = useRouter()
const { smAndDown, width } = useDisplay()
const service = FichasGarantiasService()

const {
  activa,
  actual: pestanaActual,
  registrarRanking,
  seleccionar,
  actualizarBusqueda,
  aplicarBusqueda,
  actualizarEstados,
  actualizarFechas,
  reiniciarPaginacion,
  limpiarFiltros,
  guardarResultado
} = useGarantiasPestanas<FichaListado>()

const mostrarIndicadores = ref(false)
const modoNoche = ref(false)
const loadingIndicadores = ref(false)
const errorIndicadores = ref('')

const indicadores = ref<Indicadores>({
  total: 0,
  abiertas: 0,
  pendientes: 0,
  recibidas: 0,
  procesando: 0,
  cerradas: 0,
  rechazadas: 0,
  notas_pendientes: 0,
  notas_aplicadas: 0,
  proveedor_sin_notificar: 0,
  top_proveedores: [],
  top_sucursales: []
})

const anchoPanel = computed(() => {
  if (width.value < 600) return width.value
  if (width.value < 960) return Math.min(480, width.value)
  return 490
})

const topTresProveedores = computed(() =>
    [...indicadores.value.top_proveedores]
        .sort((a, b) => b.total - a.total)
        .slice(0, 3)
)

const topTresSucursales = computed(() =>
    [...indicadores.value.top_sucursales]
        .sort((a, b) => b.total - a.total)
        .slice(0, 3)
)

function normalizarEstado(estado: string | null | undefined) {
  return String(estado || '').trim().toLowerCase()
}

function fechaLocal(valor: string | null | undefined): string {
  if (!valor) return ''
  // Las fechas ISO comienzan con YYYY-MM-DD.
  // Evita que la zona horaria cambie el día del filtro.
  return valor.slice(0, 10)
}

// Los filtros de estado y fecha actúan sobre los registros
// ya cargados en la pestaña, sin destruir el caché.
const fichasVisibles = computed(() => {
  const actual = pestanaActual.value
  const filtros = actual.filtros

  return actual.fichas.filter(ficha => {
    if (filtros.estados.length > 0) {
      const coincideEstado = filtros.estados.some(
          estado =>
              normalizarEstado(estado) ===
              normalizarEstado(ficha.estado)
      )

      if (!coincideEstado) return false
    }

    const fecha = fechaLocal(ficha.created_at)

    if (filtros.fechaDesde && fecha < filtros.fechaDesde) {
      return false
    }

    if (filtros.fechaHasta && fecha > filtros.fechaHasta) {
      return false
    }

    return true
  })
})

function obtenerMensajeError(error: any): string {
  return (
      error?.response?.data?.message ||
      error?.message ||
      'No se pudieron cargar los datos.'
  )
}

function construirParametros(key: string) {
  const actual = pestanaActual.value

  // Se llama únicamente con la pestaña activa.
  const params: Record<string, any> = {
    page: actual.pagina,
    per_page: 20,
    ordenar_por: 'created_at',
    orden: 'desc'
  }

  if (actual.filtros.busquedaAplicada) {
    params.buscar = actual.filtros.busquedaAplicada
  }

  if (actual.tipo === 'proveedor' && actual.id !== null) {
    params.proveedor_id = actual.id
  }

  if (actual.tipo === 'sucursal' && actual.id !== null) {
    params.sucursal_id = actual.id
  }

  if (actual.tipo === 'estado') {
    const estados: Record<string, string> = {
      'estado:pendientes': 'Pendiente',
      'estado:recibidas': 'Recibido',
      'estado:procesando': 'Procesando',
      'estado:cerradas': 'Cerrado'
    }

    if (estados[key]) {
      params.estado = estados[key]
    }
  }

  return params
}

// Cada pestaña tiene una secuencia de solicitudes propia.
// Una respuesta antigua no puede sobrescribir una más nueva.
const secuencias = new Map<string, number>()

async function cargarFichas(
    key = activa.key,
    agregar = false
) {
  // Capturamos la pestaña antes de iniciar la petición.
  const pestana = pestanaActual.value

  if (pestana.key !== key || pestana.cargando) return

  const numero = (secuencias.get(key) || 0) + 1
  secuencias.set(key, numero)

  pestana.cargando = true
  pestana.error = ''

  const paginaSolicitada = pestana.pagina
  const params = construirParametros(key)

  try {
    const respuesta = await service.getDataFichasGarantias(
        params as any
    )

    if (secuencias.get(key) !== numero) return

    if (!respuesta.ok) {
      throw new Error(
          respuesta.message || 'Error al consultar garantías.'
      )
    }

    const registros = Array.isArray(respuesta.data)
        ? respuesta.data as FichaListado[]
        : []

    const paginacion = respuesta.pagination

    guardarResultado(
        key,
        registros,
        Number(paginacion?.total ?? registros.length),
        Number(paginacion?.last_page ?? 1),
        agregar
    )
  } catch (error: any) {
    if (secuencias.get(key) !== numero) return

    pestana.error = obtenerMensajeError(error)

    if (agregar) {
      pestana.pagina = Math.max(1, paginaSolicitada - 1)
    }

    // No vaciamos fichas: conservamos el último resultado.
  } finally {
    if (secuencias.get(key) === numero) {
      pestana.cargando = false
    }
  }
}

async function seleccionarPestana(key: string) {
  if (key === activa.key) return

  seleccionar(key)

  // Los datos anteriores siguen visibles mientras se actualizan.
  await cargarFichas(key)
}

function actualizarBusquedaActual(valor: string) {
  actualizarBusqueda(activa.key, valor)
}

function actualizarEstadosActual(valores: EstadoGarantia[]) {
  actualizarEstados(activa.key, valores)
}

function actualizarFechaDesde(valor: string | null) {
  const filtros = pestanaActual.value.filtros
  actualizarFechas(
      activa.key,
      valor,
      filtros.fechaHasta
  )
}

function actualizarFechaHasta(valor: string | null) {
  const filtros = pestanaActual.value.filtros
  actualizarFechas(
      activa.key,
      filtros.fechaDesde,
      valor
  )
}

async function aplicarBusquedaActual() {
  if (pestanaActual.value.cargando) return

  aplicarBusqueda(activa.key)
  reiniciarPaginacion(activa.key)

  await cargarFichas(activa.key)
}

async function limpiarFiltrosActual() {
  if (pestanaActual.value.cargando) return

  limpiarFiltros(activa.key)
  await cargarFichas(activa.key)
}

async function actualizarPestana() {
  await cargarFichas(activa.key)
}

async function cargarMas() {
  const pestana = pestanaActual.value

  if (
      pestana.cargando ||
      pestana.pagina >= pestana.totalPaginas
  ) {
    return
  }

  pestana.pagina += 1
  await cargarFichas(activa.key, true)
}

function normalizarRanking(items: any): OpcionRanking[] {
  if (!Array.isArray(items)) return []

  return items.map(item => ({
    id: Number(item.id),
    nombre: String(item.nombre || 'Sin nombre'),
    total: Number(item.total ?? 0)
  }))
}

async function cargarIndicadores() {
  if (loadingIndicadores.value) return

  loadingIndicadores.value = true
  errorIndicadores.value = ''

  try {
    const respuesta =
        await service.getIndicadoresFichasGarantias()

    if (!respuesta.ok) {
      throw new Error(
          respuesta.message || 'Error al cargar indicadores.'
      )
    }

    const datos: any = respuesta.data || {}

    indicadores.value = {
      total: Number(datos.total ?? 0),
      abiertas: Number(datos.abiertas ?? 0),
      pendientes: Number(datos.pendientes ?? 0),
      recibidas: Number(datos.recibidas ?? 0),
      procesando: Number(datos.procesando ?? 0),
      cerradas: Number(datos.cerradas ?? 0),
      rechazadas: Number(datos.rechazadas ?? 0),
      notas_pendientes: Number(datos.notas_pendientes ?? 0),
      notas_aplicadas: Number(datos.notas_aplicadas ?? 0),
      proveedor_sin_notificar: Number(
          datos.proveedor_sin_notificar ?? 0
      ),
      top_proveedores: normalizarRanking(datos.top_proveedores),
      top_sucursales: normalizarRanking(datos.top_sucursales)
    }

    registrarRanking(
        'proveedor',
        topTresProveedores.value
    )

    registrarRanking(
        'sucursal',
        topTresSucursales.value
    )
  } catch (error: any) {
    errorIndicadores.value = obtenerMensajeError(error)
  } finally {
    loadingIndicadores.value = false
  }
}

function abrirNuevaPestana(path: string) {
  if (!import.meta.client) return

  const ruta = router.resolve({ path })
  window.open(ruta.href, '_blank', 'noopener,noreferrer')
}

function abrirFicha(ficha: FichaListado) {
  abrirNuevaPestana(
      `/apps/sac/fichas_garantias/${encodeURIComponent(ficha.cod)}`
  )
}

onMounted(() => {
  cargarFichas()
  cargarIndicadores()
})
</script>

<style scoped>
.theme-workspace {
  display: block;
  width: 100%;
  height: 100%;
}

.garantias-workspace {
  width: 100%;
  height: calc(100dvh - 16px);
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgb(var(--v-theme-background));
  color: rgb(var(--v-theme-on-background));
}

.workspace-header {
  min-height: 54px;
  flex: 0 0 auto;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-border-color), .22);
}

.workspace-identidad,
.workspace-acciones {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.workspace-acciones {
  flex-shrink: 0;
}

.workspace-titulo {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.2;
}

.workspace-titulo strong {
  font-size: 14px;
  white-space: nowrap;
}

.workspace-titulo small {
  font-size: 10px;
  opacity: .65;
}

.contador {
  font-weight: 700;
}

.workspace-content {
  flex: 1;
  min-height: 0;
  padding: 8px;
  overflow: hidden;
}

.drawer-indicadores {
  z-index: 2500 !important;
  background: rgba(var(--v-theme-surface), .96) !important;
  backdrop-filter: blur(12px);
  border-left: 1px solid rgba(var(--v-border-color), .22);
}

.drawer-contenido {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.drawer-header {
  flex: 0 0 auto;
  padding: 12px 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(var(--v-border-color), .2);
}

.drawer-header strong {
  font-size: 14px;
}

.drawer-subtitulo {
  font-size: 11px;
  opacity: .65;
}

.drawer-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px;
}

.modo-noche {
  background: #0d1117;
  color: #f4f7fb;
}

.modo-noche .workspace-header {
  background: #171d26;
  border-bottom-color: #354253;
}

@media (max-width: 960px) {
  .workspace-header {
    flex-wrap: wrap;
  }

  .workspace-content {
    padding: 5px;
  }
}

@media (max-width: 600px) {
  .workspace-header {
    padding: 7px;
    gap: 6px;
  }

  .workspace-identidad,
  .workspace-acciones {
    gap: 4px;
  }

  .workspace-acciones {
    width: 100%;
    justify-content: flex-end;
  }

  .workspace-titulo strong {
    font-size: 12px;
  }

  .contador {
    font-size: 11px;
  }

  .drawer-body {
    padding: 8px;
  }
}
</style>
