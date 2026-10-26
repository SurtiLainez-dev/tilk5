
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import GarantiasAdminFiltros from
      '~/components/sac/fichas_garantias/administrable/GarantiasAdminFiltros.vue'

import GarantiasAdminGrid from
      '~/components/sac/fichas_garantias/administrable/GarantiasAdminGrid.vue'

import GarantiasAdminColumnas from
      '~/components/sac/fichas_garantias/administrable/GarantiasAdminColumnas.vue'

import GarantiasAdminCampoDialog from
      '~/components/sac/fichas_garantias/administrable/GarantiasAdminCampoDialog.vue'

import GarantiasAdminValorDialog from
      '~/components/sac/fichas_garantias/administrable/GarantiasAdminValorDialog.vue'

import { FichasGarantiasService } from
      '~/services/sac/fichas_garantias.service'

import { useGarantiasAdminData } from
      '~/composables/sac/fichas_garantias/useGarantiasAdminData'

definePageMeta({
  layout: 'garantias-tabla'
})

type Campo = {
  id: number
  nombre: string
  tipo: string
  activo?: boolean | number
  requerido?: boolean | number
  editable?: boolean | number
  visible_en_tabla?: boolean | number
  opciones?: Array<{
    etiqueta: string
    valor: string
    orden?: number
    activo?: boolean | number
  }>
}

type Ficha = {
  id: number
  cod?: string
  campos_dinamicos?: Record<string, any>
  [key: string]: any
}

type Filtros = {
  sucursales: number[]
  proveedores: number[]
  marcas: number[]
  modelos: string[]
  estados: string[]
}

type ColumnaAdmin = {
  id: string
  nombre: string
  visible: boolean
}

const router = useRouter()
const { $api } = useNuxtApp()
const service = FichasGarantiasService()

const {
  fichas,
  cargando,
  error,
  pagina,
  porPagina,
  total,
  totalPaginas,
  cargarFichas
} = useGarantiasAdminData()

// APARIENCIA
const modoOscuro = ref(false)

// FILTROS
const cargandoOpciones = ref(false)
const errorOpciones = ref('')

const opcionesFiltros = ref({
  sucursales: [] as any[],
  proveedores: [] as any[],
  marcas: [] as any[],
  modelos: [] as any[]
})

const filtrosActivos = ref<Filtros>({
  sucursales: [],
  proveedores: [],
  marcas: [],
  modelos: [],
  estados: []
})

// COLUMNAS
const mostrarColumnas = ref(false)
const gridRef = ref<InstanceType<typeof GarantiasAdminGrid> | null>(null)

const columnasAdministrables = computed<ColumnaAdmin[]>(() =>
    gridRef.value?.configuracionColumnasAdmin ?? []
)

function guardarConfiguracionColumnas(columnas: ColumnaAdmin[]) {
  gridRef.value?.actualizarColumnasAdmin(columnas)
}

// CAMPOS PERSONALIZADOS
const camposDinamicos = ref<Campo[]>([])
const errorCampos = ref('')
const dialogCampo = ref(false)
const campoEditando = ref<Campo | null>(null)

// EDICIÓN DE VALORES
const dialogValor = ref(false)
const fichaCelda = ref<Ficha | null>(null)
const campoCelda = ref<Campo | null>(null)

// NOTIFICACIONES
const snackbar = ref(false)
const mensajeSnackbar = ref('')

function notificar(mensaje: string) {
  mensajeSnackbar.value = mensaje
  snackbar.value = true
}

// PAGINACIÓN
const inicio = computed(() =>
    total.value === 0 ? 0 : (pagina.value - 1) * porPagina.value + 1
)

const fin = computed(() =>
    Math.min(pagina.value * porPagina.value, total.value)
)

const cantidadFiltrosActivos = computed(() =>
    filtrosActivos.value.sucursales.length +
    filtrosActivos.value.proveedores.length +
    filtrosActivos.value.marcas.length +
    filtrosActivos.value.modelos.length +
    filtrosActivos.value.estados.length
)

// CARGAR OPCIONES DE FILTROS
async function cargarOpcionesFiltros() {
  cargandoOpciones.value = true
  errorOpciones.value = ''

  try {
    const respuesta =
        await service.getOpcionesAdministradorFichasGarantias()

    const data = respuesta.data ?? {}

    opcionesFiltros.value = {
      sucursales: Array.isArray(data.sucursales) ? data.sucursales : [],
      proveedores: Array.isArray(data.proveedores) ? data.proveedores : [],
      marcas: Array.isArray(data.marcas) ? data.marcas : [],
      modelos: Array.isArray(data.modelos) ? data.modelos : []
    }
  } catch (e: any) {
    errorOpciones.value =
        e?.response?.data?.message ||
        e?.message ||
        'No se pudieron cargar los filtros.'
  } finally {
    cargandoOpciones.value = false
  }
}

// CARGAR CAMPOS PERSONALIZADOS
async function cargarCamposDinamicos() {
  errorCampos.value = ''

  try {
    const { data } = await $api.get('/sac/garantias/campos')

    if (!data.ok) {
      throw new Error(data.message || 'Error cargando campos.')
    }

    camposDinamicos.value = Array.isArray(data.data)
        ? data.data
        : []
  } catch (e: any) {
    errorCampos.value =
        e?.response?.data?.message ||
        e?.message ||
        'No se pudieron cargar los campos personalizados.'
  }
}

// CARGAR LISTADO CON FILTROS
async function cargarListadoFiltrado() {
  await cargarFichas({
    sucursales: filtrosActivos.value.sucursales,
    proveedores: filtrosActivos.value.proveedores,
    marcas: filtrosActivos.value.marcas,
    modelos: filtrosActivos.value.modelos,
    estados: filtrosActivos.value.estados
  } as any)
}

async function aplicarFiltros(filtros: Filtros) {
  filtrosActivos.value = {
    sucursales: [...filtros.sucursales],
    proveedores: [...filtros.proveedores],
    marcas: [...filtros.marcas],
    modelos: [...filtros.modelos],
    estados: [...filtros.estados]
  }

  pagina.value = 1
  await cargarListadoFiltrado()
}

async function cambiarPagina(nuevaPagina: number) {
  if (
      nuevaPagina < 1 ||
      nuevaPagina > totalPaginas.value ||
      cargando.value
  ) return

  pagina.value = nuevaPagina
  await cargarListadoFiltrado()
}

async function cambiarCantidad(cantidad: number) {
  if (cargando.value) return

  porPagina.value = cantidad
  pagina.value = 1

  await cargarListadoFiltrado()
}

async function actualizarTodo() {
  await Promise.all([
    cargarListadoFiltrado(),
    cargarOpcionesFiltros(),
    cargarCamposDinamicos()
  ])
}

// CREAR / EDITAR CAMPOS
function abrirCrearCampo() {
  mostrarColumnas.value = false
  campoEditando.value = null
  dialogCampo.value = true
}

function abrirEditarCampo(id: number) {
  const campo = camposDinamicos.value.find(c => Number(c.id) === id)
  if (!campo) return

  mostrarColumnas.value = false
  campoEditando.value = campo
  dialogCampo.value = true
}

async function campoGuardado() {
  await cargarCamposDinamicos()
  notificar('Configuración de columnas actualizada.')
}

// EDITAR VALORES
function abrirEditarValor(ficha: Ficha, campo: Campo) {
  fichaCelda.value = ficha
  campoCelda.value = campo
  dialogValor.value = true
}

function valorGuardado(
    fichaId: number,
    campoId: number,
    valor: any
) {
  const ficha = (fichas.value as Ficha[]).find(f => f.id === fichaId)

  if (ficha) {
    ficha.campos_dinamicos = {
      ...(ficha.campos_dinamicos || {}),
      [String(campoId)]: valor
    }
  }

  notificar('Dato guardado correctamente.')
}

function exportarCSV() {
  gridRef.value?.exportarCSV()
}

function volver() {
  router.push('/apps/sac/fichas_garantias')
}

onMounted(() => {
  actualizarTodo()
})
</script>

<template>
  <v-theme-provider
      :theme="modoOscuro ? 'dark' : 'light'"
      with-background
      class="admin-theme"
  >
    <div class="admin-workspace">

      <div class="admin-header">
        <div class="d-flex align-center ga-2">
          <v-btn
              icon="mdi-arrow-left"
              variant="text"
              size="small"
              @click="volver"
          />

          <div>
            <h2 class="text-h6 font-weight-bold">
              Administrador de garantías
            </h2>
            <div class="text-caption text-medium-emphasis">
              Gestión de fichas y campos personalizados
            </div>
          </div>
        </div>

        <div class="admin-header-actions">
          <v-btn
              variant="tonal"
              size="small"
              prepend-icon="mdi-table-column"
              @click="mostrarColumnas = true"
          >
            Columnas
          </v-btn>

          <v-btn
              variant="tonal"
              size="small"
              prepend-icon="mdi-file-delimited-outline"
              @click="exportarCSV"
          >
            CSV
          </v-btn>

          <v-btn
              variant="tonal"
              size="small"
              :prepend-icon="
              modoOscuro ? 'mdi-weather-sunny' : 'mdi-weather-night'
            "
              @click="modoOscuro = !modoOscuro"
          >
            {{ modoOscuro ? 'Modo claro' : 'Modo oscuro' }}
          </v-btn>

          <v-btn
              color="primary"
              variant="tonal"
              size="small"
              prepend-icon="mdi-refresh"
              :loading="cargando || cargandoOpciones"
              @click="actualizarTodo"
          >
            Actualizar
          </v-btn>
        </div>
      </div>

      <GarantiasAdminFiltros
          :sucursales="opcionesFiltros.sucursales"
          :proveedores="opcionesFiltros.proveedores"
          :marcas="opcionesFiltros.marcas"
          :modelos="opcionesFiltros.modelos"
          :cargando="cargando || cargandoOpciones"
          @aplicar="aplicarFiltros"
      />

      <div v-if="error || errorOpciones || errorCampos" class="px-3 pt-2">
        <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-2"
        >
          {{ error }}
        </v-alert>

        <v-alert
            v-if="errorOpciones"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-2"
        >
          {{ errorOpciones }}
        </v-alert>

        <v-alert
            v-if="errorCampos"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-2"
        >
          {{ errorCampos }}
        </v-alert>
      </div>

      <div class="admin-summary">
        <div class="d-flex align-center flex-wrap ga-2">
          <span><strong>{{ total }}</strong> fichas en total</span>

          <v-chip
              v-if="cantidadFiltrosActivos"
              size="x-small"
              color="primary"
              variant="tonal"
          >
            {{ cantidadFiltrosActivos }} filtros seleccionados
          </v-chip>

          <v-chip
              size="x-small"
              variant="tonal"
              prepend-icon="mdi-table-column-plus-after"
          >
            {{ camposDinamicos.filter(c => c.activo).length }}
            campos personalizados
          </v-chip>
        </div>

        <span class="text-medium-emphasis">
          Mostrando {{ inicio }}–{{ fin }}
        </span>
      </div>

      <div class="admin-grid-area">
        <GarantiasAdminGrid
            ref="gridRef"
            :fichas="fichas"
            :campos="camposDinamicos"
            :cargando="cargando"
            :modo-oscuro="modoOscuro"
            @editar-valor="abrirEditarValor"
        />
      </div>

      <div class="admin-footer">
        <div class="d-flex align-center ga-2">
          <span class="text-body-2">Registros por página</span>

          <v-select
              :model-value="porPagina"
              :items="[20, 50, 100]"
              density="compact"
              variant="outlined"
              hide-details
              style="width: 90px"
              :disabled="cargando"
              @update:model-value="cambiarCantidad(Number($event))"
          />
        </div>

        <div class="d-flex align-center ga-3">
          <span class="text-body-2">
            Página {{ pagina }} de {{ totalPaginas }}
          </span>

          <v-btn
              icon="mdi-chevron-left"
              variant="text"
              size="small"
              :disabled="pagina <= 1 || cargando"
              @click="cambiarPagina(pagina - 1)"
          />

          <v-btn
              icon="mdi-chevron-right"
              variant="text"
              size="small"
              :disabled="pagina >= totalPaginas || cargando"
              @click="cambiarPagina(pagina + 1)"
          />
        </div>
      </div>
    </div>

    <GarantiasAdminColumnas
        v-model="mostrarColumnas"
        :columnas="columnasAdministrables"
        @cambiar="guardarConfiguracionColumnas"
        @crear-campo="abrirCrearCampo"
        @editar-campo="abrirEditarCampo"
    />

    <GarantiasAdminCampoDialog
        v-model="dialogCampo"
        :campo="campoEditando"
        @guardado="campoGuardado"
    />

    <GarantiasAdminValorDialog
        v-model="dialogValor"
        :ficha="fichaCelda"
        :campo="campoCelda"
        @guardado="valorGuardado"
    />

    <v-snackbar
        v-model="snackbar"
        color="success"
        :timeout="2200"
    >
      {{ mensajeSnackbar }}
    </v-snackbar>
  </v-theme-provider>
</template>

<style scoped>
.admin-theme {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
}

.admin-workspace {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow: hidden;
}

.admin-header {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 12px 18px;
  border-bottom: 1px solid rgba(128, 128, 128, 0.2);
}

.admin-header-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.admin-summary {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 9px 18px;
  font-size: 13px;
  border-bottom: 1px solid rgba(128, 128, 128, 0.15);
}

.admin-grid-area {
  display: flex;
  flex: 1 1 auto;
  height: 0;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.admin-footer {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 9px 18px;
  border-top: 1px solid rgba(128, 128, 128, 0.2);
}

@media (max-width: 700px) {
  .admin-header,
  .admin-footer {
    flex-wrap: wrap;
    padding: 10px;
  }

  .admin-summary {
    padding: 8px 10px;
  }
}
</style>
