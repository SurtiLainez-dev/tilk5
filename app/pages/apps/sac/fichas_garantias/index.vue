
<template>
  <v-theme-provider
      :theme="modoNoche ? 'dark' : 'light'"
      with-background
      class="theme-workspace"
  >
    <div
        class="garantias-workspace"
        :class="{ 'modo-noche': modoNoche }"
    >
      <header class="workspace-header">
        <div class="d-flex align-center ga-2 min-width-0">
          <v-avatar
              color="primary"
              variant="tonal"
              rounded="lg"
              size="36"
          >
            <v-icon
                icon="mdi-shield-check-outline"
                size="22"
            />
          </v-avatar>

          <div class="min-width-0">
            <div class="header-title">
              Fichas de Garantía
            </div>
            <div class="header-subtitle">
              Centro de gestión y seguimiento
            </div>
          </div>
        </div>

        <div class="d-flex align-center ga-1">
          <v-btn
              icon="mdi-refresh"
              variant="text"
              size="small"
              :loading="loading || loadingIndicadores"
              title="Actualizar"
              @click="cargarTodo"
          />

          <v-btn
              :color="mostrarIndicadores ? 'primary' : 'default'"
              variant="tonal"
              size="small"
              :prepend-icon="
              mostrarIndicadores
                ? 'mdi-chart-box-outline'
                : 'mdi-chart-box-plus-outline'
            "
              @click="mostrarIndicadores = !mostrarIndicadores"
          >
            <span v-if="!smAndDown">
              {{ mostrarIndicadores ? 'Ocultar indicadores' : 'Mostrar indicadores' }}
            </span>
            <span v-else>
              {{ mostrarIndicadores ? 'Ocultar' : 'Mostrar' }}
            </span>
          </v-btn>

          <v-btn
              :icon="modoNoche ? 'mdi-weather-sunny' : 'mdi-weather-night'"
              :color="modoNoche ? 'warning' : 'primary'"
              variant="tonal"
              size="small"
              :title="modoNoche ? 'Desactivar modo noche' : 'Activar modo noche'"
              @click="modoNoche = !modoNoche"
          />

          <v-btn
              color="primary"
              size="small"
              prepend-icon="mdi-table-cog"
              @click="abrirNuevaPestana('/apps/sac/fichas_garantias/administrable')"
          >
            <span v-if="!smAndDown">
              Administrar fichas
            </span>
            <span v-else>
              Administrar
            </span>
          </v-btn>
        </div>
      </header>

      <main
          class="workspace-content"
          :class="{ 'dashboard-hidden': !mostrarIndicadores }"
      >
        <section class="workspace-table">
          <GarantiasTabla
              :fichas="fichas"
              :loading="loading"
              :error="error"
              :total="total"
              :pagina="pagina"
              :total-paginas="totalPaginas"
              :vista="vista"
              :buscar="buscar"
              @update:vista="cambiarVista"
              @update:buscar="buscar = $event"
              @buscar="aplicarFiltros"
              @cargar-mas="cargarMas"
              @actualizar="cargarFichas"
              @abrir-ficha="abrirFicha"
          />
        </section>

        <aside
            v-if="mostrarIndicadores"
            class="workspace-dashboard"
        >
          <GarantiaIndicadores
              :indicadores="indicadores"
              :loading="loadingIndicadores"
              :error="errorIndicadores"
              @actualizar="cargarIndicadores"
              @administrar="abrirNuevaPestana('/apps/sac/fichas_garantias/administrable')"
          />
        </aside>
      </main>
    </div>
  </v-theme-provider>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

import GarantiasTabla from '@/components/sac/ficha_garantias/GarantiasTabla.vue'
import GarantiaIndicadores from '@/components/sac/ficha_garantias/GarantiaIndicadores.vue'

import { FichasGarantiasService } from '@/services/sac/fichas_garantias.service'

import type {
  FichaGarantiaType,
  FichasGarantiasFiltrosType
} from '@apptypes/response/sac/FichasGarantiasResponse'

definePageMeta({
  layout: 'garantias'
})

/*
|--------------------------------------------------------------------------
| TIPOS
|--------------------------------------------------------------------------
*/

type VistaGarantias =
    | 'pendientes'
    | 'recibidas'
    | 'procesando'
    | 'cerradas'
    | 'todas'

type FichaListado = FichaGarantiaType & {
  venta_cod?: string | null
  cliente_nombre?: string | null
  cliente_nombres?: string | null
  cliente_apellidos?: string | null
  articulo_nombre?: string | null
  proveedor_nombre?: string | null
  sucursal_nombre?: string | null
}

interface ProveedorGarantias {
  id: number
  nombre: string
  total: number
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

  top_proveedores: {
    id: number
    nombre: string
    total: number
  }[]

  top_sucursales: {
    id: number
    nombre: string
    total: number
  }[]
}

/*
|--------------------------------------------------------------------------
| CONFIGURACIÓN
|--------------------------------------------------------------------------
*/

const router = useRouter()
const { smAndDown } = useDisplay()
const fichasService = FichasGarantiasService()

/*
|--------------------------------------------------------------------------
| ESTADOS
|--------------------------------------------------------------------------
*/

const loading = ref(false)
const loadingIndicadores = ref(false)

const error = ref('')
const errorIndicadores = ref('')

const fichas = ref<FichaListado[]>([])

const vista = ref<VistaGarantias>('pendientes')
const buscar = ref('')
const busquedaAplicada = ref('')

const pagina = ref(1)
const total = ref(0)
const totalPaginas = ref(1)

const mostrarIndicadores = ref(true)
const modoNoche = ref(false)

/*
|--------------------------------------------------------------------------
| INDICADORES
|--------------------------------------------------------------------------
*/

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
  top_proveedores: []
})

/*
|--------------------------------------------------------------------------
| ERRORES
|--------------------------------------------------------------------------
*/

function mensajeError(e: any): string {
  return (
      e?.response?.data?.message ||
      e?.message ||
      'Ocurrió un error inesperado.'
  )
}

/*
|--------------------------------------------------------------------------
| CARGAR FICHAS
|--------------------------------------------------------------------------
*/

async function cargarFichas(agregar = false) {
  if (loading.value) return

  loading.value = true
  error.value = ''

  try {
    const params: FichasGarantiasFiltrosType = {
      page: pagina.value,
      per_page: 20,
      ordenar_por: 'created_at',
      orden: 'desc'
    }

    /*
    |--------------------------------------------------------------------------
    | BÚSQUEDA GLOBAL
    |--------------------------------------------------------------------------
    */

    if (busquedaAplicada.value) {
      params.buscar = busquedaAplicada.value
    }

    /*
    |--------------------------------------------------------------------------
    | FILTROS POR PESTAÑA
    |--------------------------------------------------------------------------
    */

    if (vista.value === 'pendientes') {
      params.estado = 'Pendiente'
    } else if (vista.value === 'recibidas') {
      params.estado = 'Recibido'
    } else if (vista.value === 'procesando') {
      params.estado = 'Procesando'
    } else if (vista.value === 'cerradas') {
      params.estado = 'Cerrado'
    }

    /*
    |--------------------------------------------------------------------------
    | TODAS: SIN FILTROS DE ESTADO
    |--------------------------------------------------------------------------
    |
    | No enviamos estado ni solo_activas.
    | Esto permite consultar fichas abiertas y cerradas.
    |
    */

    const resultado =
        await fichasService.getDataFichasGarantias(params)

    if (!resultado.ok) {
      throw new Error(
          resultado.message || 'Error al cargar las fichas.'
      )
    }

    const nuevas = (resultado.data || []) as FichaListado[]

    if (agregar) {
      const ids = new Set(
          fichas.value.map(ficha => ficha.id)
      )

      fichas.value = [
        ...fichas.value,
        ...nuevas.filter(ficha => !ids.has(ficha.id))
      ]
    } else {
      fichas.value = nuevas
    }

    total.value = Number(
        resultado.pagination?.total ?? 0
    )

    totalPaginas.value = Math.max(
        1,
        Number(resultado.pagination?.last_page ?? 1)
    )

  } catch (e: any) {
    error.value = mensajeError(e)

    if (!agregar) {
      fichas.value = []
      total.value = 0
      totalPaginas.value = 1
    }

  } finally {
    loading.value = false
  }
}

/*
|--------------------------------------------------------------------------
| CARGAR INDICADORES
|--------------------------------------------------------------------------
*/

async function cargarIndicadores() {
  if (loadingIndicadores.value) return

  loadingIndicadores.value = true
  errorIndicadores.value = ''

  try {
    const resultado =
        await fichasService.getIndicadoresFichasGarantias()

    if (!resultado.ok) {
      throw new Error(
          resultado.message || 'Error al cargar indicadores.'
      )
    }

    const datos = resultado.data || {}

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

      top_proveedores: Array.isArray(datos.top_proveedores)
          ? datos.top_proveedores.map((proveedor: any) => ({
            id: Number(proveedor.id),
            nombre: String(proveedor.nombre || 'Sin nombre'),
            total: Number(proveedor.total ?? 0)
          }))
          : [],
      /*
|--------------------------------------------------------------------------
| TOP 5 SUCURSALES
|--------------------------------------------------------------------------
*/

      top_sucursales: Array.isArray(datos.top_sucursales)
          ? datos.top_sucursales.map((sucursal: any) => ({
            id: Number(sucursal.id),
            nombre: String(sucursal.nombre || 'Sin nombre'),
            total: Number(sucursal.total ?? 0)
          }))
          : []
    }

  } catch (e: any) {
    errorIndicadores.value = mensajeError(e)
  } finally {
    loadingIndicadores.value = false
  }
}

/*
|--------------------------------------------------------------------------
| ACTUALIZAR TODO
|--------------------------------------------------------------------------
*/

async function cargarTodo() {
  await Promise.all([
    cargarFichas(),
    cargarIndicadores()
  ])
}

/*
|--------------------------------------------------------------------------
| CAMBIAR PESTAÑA
|--------------------------------------------------------------------------
*/

function cambiarVista(nuevaVista: VistaGarantias) {
  vista.value = nuevaVista
  pagina.value = 1

  // Al cambiar manualmente de pestaña,
  // se conserva la búsqueda aplicada.
  cargarFichas()
}

/*
|--------------------------------------------------------------------------
| BUSCAR
|--------------------------------------------------------------------------
*/

function aplicarFiltros() {
  busquedaAplicada.value = buscar.value.trim()
  pagina.value = 1

  // Toda búsqueda se muestra en la pestaña Todas.
  if (busquedaAplicada.value) {
    vista.value = 'todas'
  }

  cargarFichas()
}

/*
|--------------------------------------------------------------------------
| CARGAR MÁS
|--------------------------------------------------------------------------
*/

async function cargarMas() {
  if (loading.value) return
  if (pagina.value >= totalPaginas.value) return

  pagina.value += 1

  await cargarFichas(true)

  if (error.value) {
    pagina.value -= 1
  }
}

/*
|--------------------------------------------------------------------------
| NAVEGACIÓN
|--------------------------------------------------------------------------
*/

function abrirNuevaPestana(path: string) {
  if (!import.meta.client) return

  const ruta = router.resolve({ path })

  window.open(
      ruta.href,
      '_blank',
      'noopener,noreferrer'
  )
}

function abrirFicha(ficha: FichaListado) {
  abrirNuevaPestana(
      `/apps/sac/fichas_garantias/${encodeURIComponent(ficha.cod)}`
  )
}

/*
|--------------------------------------------------------------------------
| INICIALIZACIÓN
|--------------------------------------------------------------------------
*/

onMounted(() => {
  cargarTodo()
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
  min-height: 56px;
  flex: 0 0 56px;
  padding: 7px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-border-color), .12);
}

.min-width-0 {
  min-width: 0;
}

.header-title {
  font-size: 15px;
  line-height: 19px;
  font-weight: 700;
}

.header-subtitle {
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), .65);
}

/*
|--------------------------------------------------------------------------
| CONTENIDO
|--------------------------------------------------------------------------
*/

.workspace-content {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 65fr) minmax(0, 35fr);
  gap: 10px;
  padding: 10px;
  overflow: hidden;
  transition: grid-template-columns .2s ease;
}

.workspace-table,
.workspace-dashboard {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.workspace-content.dashboard-hidden {
  grid-template-columns: minmax(0, 1fr);
}

.workspace-content.dashboard-hidden .workspace-table {
  width: 100%;
}

/*
|--------------------------------------------------------------------------
| MODO NOCHE
|--------------------------------------------------------------------------
*/

.modo-noche {
  background: #080b10;
  color: #ffffff;
}

.modo-noche .workspace-header {
  background: #11161e;
  border-bottom-color: #303a48;
}

.modo-noche .workspace-content {
  background: #080b10;
}

/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 960px) {
  .garantias-workspace {
    height: auto;
    min-height: calc(100dvh - 16px);
    overflow: visible;
  }

  .workspace-content {
    display: flex;
    flex-direction: column;
    overflow: visible;
  }

  .workspace-table {
    height: 620px;
    min-height: 420px;
    flex: none;
  }

  .workspace-dashboard {
    overflow: visible;
  }
}

@media (max-width: 600px) {
  .workspace-header {
    padding: 7px 9px;
  }

  .workspace-content {
    gap: 7px;
    padding: 7px;
  }

  .workspace-table {
    height: 580px;
  }
}
</style>
