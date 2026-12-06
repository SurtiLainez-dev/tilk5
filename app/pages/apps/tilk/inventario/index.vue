
<script setup lang="ts">
import {
  computed,
  onMounted,
  onBeforeUnmount,
  ref,
  watch,
} from 'vue'

import { useRoute, useRouter } from 'vue-router'
import { useTabsStore } from '~/store/tabs.store'
import { useGoInOrNew } from '~/composables/useGoInOrNew'
import { useInventarioVendedor } from '~/composables/useInventarioVendedor'

import type {
  FiltrosInventario,
} from '@apptypes/response/inventario/inventario-vendedor'

import {
  formatoLempiras,
} from '@apptypes/response/inventario/inventario-vendedor'

import InventarioFiltros from '~/components/tilk/inventario/InventarioFiltros.vue'
import InventarioCard from '~/components/tilk/inventario/InventarioCard.vue'

// =====================================
// PESTAÑAS TILK
// =====================================

const tabs = useTabsStore()
const { goInOrNew } = useGoInOrNew()

const tabId = ref(String(tabs.activeId || ''))

const esTabActivo = computed(
    () => tabs.activeId === tabId.value
)

// =====================================
// ROUTER
// =====================================

const route = useRoute()
const router = useRouter()

// =====================================
// INVENTARIO
// =====================================

const {
  articulos,
  opciones,
  filtros,
  paginacion,
  cargando,
  cargandoFiltros,
  error,
  errorFiltros,
  filtrosActivos,
  cargarFiltros,
  cargarCatalogo,
  limpiarFiltros,
} = useInventarioVendedor()

// =====================================
// ESTADO LOCAL
// =====================================

const busqueda = ref('')
const mostrarFiltros = ref(true)
const vista = ref<'tarjetas' | 'lista'>('tarjetas')
const listo = ref(false)

let debounce: ReturnType<typeof setTimeout> | null = null
let temporizador: ReturnType<typeof setTimeout> | null = null

// =====================================
// FILTROS
// =====================================

const modeloFiltros = computed({
  get: () => ({ ...filtros }),
  set: (valor: FiltrosInventario) => {
    Object.assign(filtros, valor)
  },
})

function numeroQuery(valor: unknown): number | null {
  if (
      valor === null ||
      valor === undefined ||
      valor === ''
  ) return null

  const n = Number(valor)

  return Number.isFinite(n) && n >= 0
      ? n
      : null
}

function leerUrl() {
  const q = route.query

  filtros.buscar = String(q.buscar || '')
  filtros.marca_id = numeroQuery(q.marca_id)
  filtros.familia_id = numeroQuery(q.familia_id)
  filtros.sub_familia_id = numeroQuery(q.sub_familia_id)
  filtros.sucursal_id = numeroQuery(q.sucursal_id)

  filtros.disponibilidad = [
    'todos',
    'disponibles',
    'agotados',
  ].includes(String(q.disponibilidad))
      ? String(q.disponibilidad) as FiltrosInventario['disponibilidad']
      : 'todos'

  filtros.promocion = String(q.promocion || '') === '1'
  filtros.precio_min = numeroQuery(q.precio_min)
  filtros.precio_max = numeroQuery(q.precio_max)

  const ordenes = [
    'nombre_asc',
    'nombre_desc',
    'precio_asc',
    'precio_desc',
    'stock_desc',
    'stock_asc',
    'recientes',
  ]

  filtros.orden = ordenes.includes(String(q.orden))
      ? String(q.orden)
      : 'nombre_asc'

  filtros.page = Math.max(1, Number(q.page) || 1)

  filtros.per_page = [12, 24, 48].includes(
      Number(q.per_page)
  )
      ? Number(q.per_page)
      : 24

  busqueda.value = filtros.buscar
}

function generarQuery() {
  const q: Record<string, string> = {}

  if (filtros.buscar.trim()) {
    q.buscar = filtros.buscar.trim()
  }

  if (filtros.marca_id) {
    q.marca_id = String(filtros.marca_id)
  }

  if (filtros.familia_id) {
    q.familia_id = String(filtros.familia_id)
  }

  if (filtros.sub_familia_id) {
    q.sub_familia_id = String(filtros.sub_familia_id)
  }

  if (filtros.sucursal_id) {
    q.sucursal_id = String(filtros.sucursal_id)
  }

  if (filtros.disponibilidad !== 'todos') {
    q.disponibilidad = filtros.disponibilidad
  }

  if (filtros.promocion) {
    q.promocion = '1'
  }

  if (filtros.precio_min !== null) {
    q.precio_min = String(filtros.precio_min)
  }

  if (filtros.precio_max !== null) {
    q.precio_max = String(filtros.precio_max)
  }

  if (filtros.orden !== 'nombre_asc') {
    q.orden = filtros.orden
  }

  if (filtros.page > 1) {
    q.page = String(filtros.page)
  }

  if (filtros.per_page !== 24) {
    q.per_page = String(filtros.per_page)
  }

  return q
}

// =====================================
// CARGA EFICIENTE
// =====================================

function programarCarga() {
  if (!esTabActivo.value) return

  if (temporizador) {
    clearTimeout(temporizador)
  }

  temporizador = setTimeout(async () => {
    if (!esTabActivo.value) return

    await router.replace({
      path: route.path,
      query: generarQuery(),
    })

    if (esTabActivo.value) {
      await cargarCatalogo()
    }
  }, 250)
}

// =====================================
// WATCHERS
// =====================================

watch(busqueda, valor => {
  if (!listo.value || !esTabActivo.value) return

  if (debounce) {
    clearTimeout(debounce)
  }

  debounce = setTimeout(() => {
    if (!esTabActivo.value) return

    if (filtros.buscar !== (valor || '')) {
      filtros.buscar = valor || ''
      filtros.page = 1
    }
  }, 400)
})

watch(
    filtros,
    () => {
      if (!listo.value || !esTabActivo.value) return
      programarCarga()
    },
    { deep: true }
)

// =====================================
// ACCIONES
// =====================================

function limpiar() {
  if (debounce) clearTimeout(debounce)

  busqueda.value = ''
  limpiarFiltros()
}

async function abrirArticulo(slug: string) {
  if (!slug) return

  const path = `/apps/tilk/inventario/${encodeURIComponent(slug)}`

  await goInOrNew(null, {
    appKey: 'tilk',
    path,
    title: 'Detalle de artículo',
    icon: 'mdi-package-variant-closed',
    forceNew: true,
    focus: true,
  })
}

function cambiarPagina(page: number) {
  filtros.page = page
}

const paginasInventario = computed(() => Math.max(
  Number(paginacion.value.last_page) || 1,
  Math.ceil((Number(paginacion.value.total) || 0) / (Number(paginacion.value.per_page) || filtros.per_page)),
))

function cambiarCantidad(valor: number) {
  filtros.per_page = Number(valor)
  filtros.page = 1
}

async function actualizar() {
  if (!esTabActivo.value) return
  await cargarCatalogo()
}

// =====================================
// CICLO DE VIDA
// =====================================

onMounted(async () => {
  leerUrl()
  listo.value = true

  await Promise.all([
    cargarFiltros(),
    cargarCatalogo(),
  ])
})

onBeforeUnmount(() => {
  if (debounce) clearTimeout(debounce)
  if (temporizador) clearTimeout(temporizador)
})
</script>

<template>
  <v-container
      fluid
      class="inventario-page pa-3 pa-md-4"
  >
    <!-- ENCABEZADO -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
      <div class="d-flex align-center ga-3">
        <v-avatar
            color="primary"
            variant="tonal"
            rounded="lg"
            size="42"
        >
          <v-icon icon="mdi-package-variant-closed" />
        </v-avatar>

        <div>
          <h2 class="text-h6 font-weight-bold">
            Inventario general
          </h2>

          <div class="text-caption text-medium-emphasis">
            Consulta de artículos, precios y disponibilidad
          </div>
        </div>
      </div>

      <div class="d-flex align-center ga-2">
        <v-btn v-if="paginasInventario > 1" icon="mdi-chevron-left" variant="tonal" size="small"
          aria-label="Página anterior" :disabled="filtros.page <= 1" @click="cambiarPagina(filtros.page - 1)" />
        <span v-if="paginasInventario > 1" class="text-caption text-no-wrap">{{ filtros.page }} / {{ paginasInventario }}</span>
        <v-btn v-if="paginasInventario > 1" icon="mdi-chevron-right" variant="tonal" size="small"
          aria-label="Página siguiente" :disabled="filtros.page >= paginasInventario" @click="cambiarPagina(filtros.page + 1)" />
        <v-btn
            icon="mdi-refresh"
            variant="outlined"
            size="small"
            :loading="cargando"
            @click="actualizar"
        />

        <v-btn
            prepend-icon="mdi-filter-variant"
            color="primary"
            variant="tonal"
            size="small"
            @click="mostrarFiltros = !mostrarFiltros"
        >
          Filtros

          <v-badge
              v-if="filtrosActivos"
              :content="filtrosActivos"
              inline
              color="primary"
              class="ml-1"
          />
        </v-btn>
      </div>
    </div>

    <!-- BUSCADOR -->
    <v-card
        variant="outlined"
        rounded="lg"
        class="mb-3"
    >
      <v-card-text class="pa-3">
        <v-text-field
            v-model="busqueda"
            label="Buscar en todo el inventario"
            placeholder="Nombre, modelo, código, referencia..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
        />
      </v-card-text>
    </v-card>

    <!-- FILTROS -->
    <v-expand-transition>
      <div v-show="mostrarFiltros" class="mb-3">
        <InventarioFiltros
            v-model="modeloFiltros"
            :opciones="opciones"
            :cargando="cargandoFiltros"
            @limpiar="limpiar"
        />
      </div>
    </v-expand-transition>

    <v-alert
        v-if="errorFiltros"
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-3"
    >
      {{ errorFiltros }}

      <v-btn
          size="small"
          variant="text"
          @click="cargarFiltros"
      >
        Reintentar
      </v-btn>
    </v-alert>

    <!-- RESULTADOS -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
      <div>
        <strong class="text-subtitle-2">
          {{ paginacion.total.toLocaleString('es-HN') }}
          artículos
        </strong>

        <div class="text-caption text-medium-emphasis">
          Mostrando
          {{ paginacion.from || 0 }}
          -
          {{ paginacion.to || 0 }}
        </div>
      </div>

      <div class="d-flex align-center ga-2">
        <v-select
            :model-value="filtros.per_page"
            :items="[12, 24, 48]"
            label="Por página"
            variant="outlined"
            density="compact"
            hide-details
            style="width:115px"
            @update:model-value="cambiarCantidad(Number($event))"
        />

        <v-btn-toggle
            v-model="vista"
            mandatory
            divided
            density="compact"
            color="primary"
            variant="outlined"
        >
          <v-btn
              value="tarjetas"
              icon="mdi-view-grid-outline"
              size="small"
          />

          <v-btn
              value="lista"
              icon="mdi-format-list-bulleted"
              size="small"
          />
        </v-btn-toggle>
      </div>
    </div>

    <v-progress-linear
        v-if="cargando"
        indeterminate
        color="primary"
        class="mb-3"
    />

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="compact"
        class="mb-3"
    >
      {{ error }}

      <v-btn
          variant="text"
          size="small"
          @click="actualizar"
      >
        Reintentar
      </v-btn>
    </v-alert>

    <!-- TARJETAS -->
    <v-row v-if="vista === 'tarjetas'" dense>
      <v-col
          v-for="articulo in articulos"
          :key="articulo.slug"
          cols="12"
          sm="6"
          md="4"
          lg="3"
          xl="2"
          class="pa-2"
      >
        <InventarioCard
            :articulo="articulo"
            @abrir="abrirArticulo"
        />
      </v-col>
    </v-row>

    <!-- TABLA -->
    <v-card
        v-else
        variant="outlined"
        rounded="lg"
    >
      <v-table density="comfortable">
        <thead>
        <tr>
          <th>Artículo</th>
          <th>Marca / Modelo</th>
          <th>Código</th>
          <th class="text-end">Contado</th>
          <th class="text-end">Stock</th>
          <th class="text-end">Ver</th>
        </tr>
        </thead>

        <tbody>
        <tr
            v-for="articulo in articulos"
            :key="articulo.slug"
            class="cursor-pointer"
            @click="abrirArticulo(articulo.slug)"
        >
          <td>
            <div class="d-flex align-center ga-3 py-2">
              <v-avatar size="50" rounded="lg">
                <v-img
                    v-if="articulo.foto_principal"
                    :src="articulo.foto_principal"
                    cover
                />

                <v-icon
                    v-else
                    icon="mdi-image-outline"
                />
              </v-avatar>

              <span class="text-body-2 font-weight-medium">
                  {{ articulo.nombre_articulo }}
                </span>
            </div>
          </td>

          <td class="text-body-2">
            {{ articulo.marca?.nombre || '—' }}

            <div class="text-caption text-medium-emphasis">
              {{ articulo.modelo }}
            </div>
          </td>

          <td class="text-caption">
            {{ articulo.codigo_sistema }}
          </td>

          <td class="text-end font-weight-bold">
            {{ formatoLempiras(articulo.precio_contado) }}
          </td>

          <td class="text-end">
            <v-chip
                size="x-small"
                :color="articulo.stock_total > 0 ? 'success' : 'error'"
                variant="tonal"
            >
              {{ articulo.stock_total }}
            </v-chip>
          </td>

          <td class="text-end">
            <v-icon
                icon="mdi-chevron-right"
                color="primary"
            />
          </td>
        </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- SIN RESULTADOS -->
    <v-card
        v-if="!cargando && !error && articulos.length === 0"
        variant="outlined"
        rounded="lg"
        class="pa-8 text-center"
    >
      <v-icon
          icon="mdi-package-variant-remove"
          size="60"
          color="grey"
      />

      <div class="text-subtitle-1 font-weight-bold mt-3">
        No se encontraron artículos
      </div>

      <div class="text-body-2 text-medium-emphasis">
        Cambia los filtros o realiza otra búsqueda.
      </div>

      <v-btn
          color="primary"
          variant="tonal"
          class="mt-4"
          @click="limpiar"
      >
        Limpiar filtros
      </v-btn>
    </v-card>

    <!-- PAGINACIÓN -->
    <div
        v-if="paginasInventario > 1"
        class="d-flex justify-center mt-5"
    >
      <v-pagination
          :model-value="filtros.page"
          :length="paginasInventario"
          :total-visible="7"
          rounded="circle"
          density="comfortable"
          @update:model-value="cambiarPagina"
      />
    </div>
  </v-container>
</template>

<style scoped>
.inventario-page {
  max-width: 1800px;
  margin: 0 auto;
}

.cursor-pointer {
  cursor: pointer;
}
</style>
