
<template>
  <div class="garantias-workspace">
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

    <main class="workspace-content">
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
            @pagina="cambiarPagina"
            @actualizar="cargarFichas"
            @abrir-ficha="abrirFicha"
        />
      </section>

      <aside class="workspace-dashboard">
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

type VistaGarantias =
    | 'activas'
    | 'pendientes'
    | 'procesando'
    | 'cerradas'

type FichaListado = FichaGarantiaType & {
  venta_cod?: string | null
  cliente_nombre?: string | null
  cliente_nombres?: string | null
  cliente_apellidos?: string | null
  articulo_nombre?: string | null
  proveedor_nombre?: string | null
  sucursal_nombre?: string | null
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
}

const router = useRouter()
const { smAndDown } = useDisplay()
const fichasService = FichasGarantiasService()

const loading = ref(false)
const loadingIndicadores = ref(false)

const error = ref('')
const errorIndicadores = ref('')

const fichas = ref<FichaListado[]>([])

const vista = ref<VistaGarantias>('activas')
const buscar = ref('')

const pagina = ref(1)
const total = ref(0)
const totalPaginas = ref(1)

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
  proveedor_sin_notificar: 0
})

function mensajeError(e: any): string {
  return (
      e?.response?.data?.message ||
      e?.message ||
      'Ocurrió un error inesperado.'
  )
}

async function cargarFichas() {
  loading.value = true
  error.value = ''

  try {
    const params: FichasGarantiasFiltrosType = {
      page: pagina.value,
      per_page: 20,
      ordenar_por: 'created_at',
      orden: 'desc'
    }

    if (buscar.value.trim()) {
      params.buscar = buscar.value.trim()
    }

    if (vista.value === 'pendientes') {
      params.estado = 'Pendiente'
    } else if (vista.value === 'procesando') {
      params.estado = 'Procesando'
    } else if (vista.value === 'cerradas') {
      params.estado = 'Cerrado'
    } else {
      params.solo_activas = 1
    }

    const resultado =
        await fichasService.getDataFichasGarantias(params)

    if (!resultado.ok) {
      throw new Error(
          resultado.message || 'Error al cargar las fichas.'
      )
    }

    fichas.value = (resultado.data || []) as FichaListado[]

    total.value = Number(
        resultado.pagination?.total || 0
    )

    totalPaginas.value = Math.max(
        1,
        Number(resultado.pagination?.last_page || 1)
    )
  } catch (e: any) {
    error.value = mensajeError(e)
    fichas.value = []
    total.value = 0
    totalPaginas.value = 1
  } finally {
    loading.value = false
  }
}

async function cargarIndicadores() {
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
      )
    }
  } catch (e: any) {
    errorIndicadores.value = mensajeError(e)
  } finally {
    loadingIndicadores.value = false
  }
}

async function cargarTodo() {
  await Promise.all([
    cargarFichas(),
    cargarIndicadores()
  ])
}

function cambiarVista(nuevaVista: VistaGarantias) {
  vista.value = nuevaVista
  pagina.value = 1
  cargarFichas()
}

function aplicarFiltros() {
  pagina.value = 1
  cargarFichas()
}

function cambiarPagina(nuevaPagina: number) {
  pagina.value = nuevaPagina
  cargarFichas()
}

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

onMounted(() => {
  cargarTodo()
})
</script>

<style scoped>
.garantias-workspace {
  width: 100%;
  height: calc(100dvh - 16px);
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgb(var(--v-theme-background));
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
  color: rgba(var(--v-theme-on-surface), .55);
}

.workspace-content {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 65fr) minmax(0, 35fr);
  gap: 10px;
  padding: 10px;
  overflow: hidden;
}

.workspace-table,
.workspace-dashboard {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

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
