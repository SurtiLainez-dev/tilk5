<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArticuloOnlineService } from '~/services/online/articulo.service'

interface Articulo {
  id: number
  nombre: string
  codigo: string | number | null
  is_online: boolean | number
  colores: string[]
  foto_principal: string | null
  cantidad_fotos: number
  tiene_principal: boolean
  familia: string | null
  subfamilia: string | null
}

interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

const router = useRouter()
const articuloService = ArticuloOnlineService()

const articulos = ref<Articulo[]>([])

const search = ref('')
const estado = ref('TODOS')

const pagina = ref(1)
const porPagina = ref(24)

const pagination = ref<Pagination>({
  current_page: 1,
  last_page: 1,
  per_page: 24,
  total: 0
})

let searchTimer: ReturnType<typeof setTimeout> | null = null

const filtrosEstado = [
  {
    title: 'Todos',
    value: 'TODOS'
  },
  {
    title: 'En web',
    value: 'ONLINE'
  },
  {
    title: 'Ocultos',
    value: 'OCULTOS'
  },
  {
    title: 'Sin foto principal',
    value: 'SIN_FOTO'
  }
]

const totalOnlinePagina = computed(()=>{
  return articulos.value.filter(
      item => estaOnline(item.is_online)
  ).length
})

const totalSinPrincipalPagina = computed(()=>{
  return articulos.value.filter(
      item => !item.tiene_principal
  ).length
})

const hayPaginaAnterior = computed(()=>{
  return pagination.value.current_page > 1
})

const hayPaginaSiguiente = computed(()=>{
  return (
      pagination.value.current_page <
      pagination.value.last_page
  )
})

const desde = computed(()=>{
  if (!pagination.value.total) return 0

  return (
      (
          pagination.value.current_page - 1
      ) * pagination.value.per_page
  ) + 1
})

const hasta = computed(()=>{
  return Math.min(
      pagination.value.current_page *
      pagination.value.per_page,
      pagination.value.total
  )
})

const estaOnline = (
    value: boolean | number
)=>{
  return Boolean(Number(value))
}

const cargar = async ()=>{
  try {
    const response =
        await articuloService.index({
          search: search.value || undefined,
          estado: estado.value,
          page: pagina.value,
          per_page: porPagina.value
        })

    articulos.value =
        response?.data || []

    pagination.value = {
      current_page:
          response?.current_page || 1,

      last_page:
          response?.last_page || 1,

      per_page:
          response?.per_page ||
          porPagina.value,

      total:
          response?.total || 0
    }

  } catch (error) {
    console.error(
        'Error cargando artículos:',
        error
    )

    articulos.value = []
  }
}

const buscar = ()=>{
  pagina.value = 1
  cargar()
}

const cambiarEstadoFiltro = ()=>{
  pagina.value = 1
  cargar()
}

const paginaAnterior = ()=>{
  if (!hayPaginaAnterior.value) return

  pagina.value--

  cargar()

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

const paginaSiguiente = ()=>{
  if (!hayPaginaSiguiente.value) return

  pagina.value++

  cargar()

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

const abrirArticulo = (articulo: Articulo)=>{
  router.push(
      `/apps/online_surtilainez/articulos/${articulo.slug}`
  )
}

const volver = ()=>{
  router.push(
      '/apps/online_surtilainez'
  )
}

const inicialesColor = (
    color: string
)=>{
  if (!color) return ''

  return color
      .trim()
      .substring(0, 2)
      .toUpperCase()
}

watch(search, ()=>{
  if (searchTimer) {
    clearTimeout(searchTimer)
  }

  searchTimer = setTimeout(()=>{
    buscar()
  }, 500)
})

onMounted(()=>{
  cargar()
})
</script>

<template>
  <div class="articulos-page pa-5">

    <!-- CABECERA -->
    <div class="page-header mb-5">
      <div class="d-flex align-center ga-3">
        <v-avatar
            color="primary"
            variant="tonal"
            size="46"
        >
          <v-icon
              icon="mdi-package-variant-closed"
              size="25"
          />
        </v-avatar>

        <div>
          <div class="text-h5 font-weight-bold">
            Artículos
          </div>

          <div class="text-body-2 text-medium-emphasis">
            Administra los productos disponibles
            en Surtidora Laínez Online.
          </div>
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn
            variant="outlined"
            prepend-icon="mdi-arrow-left"
            @click="volver"
        >
          Volver
        </v-btn>

        <v-btn
            variant="outlined"
            prepend-icon="mdi-refresh"
            :loading="articuloService.loading.value"
            @click="cargar"
        >
          Actualizar
        </v-btn>
      </div>
    </div>

    <!-- RESUMEN -->
    <v-row class="mb-3">

      <v-col
          cols="12"
          sm="4"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text class="stat-card">
            <v-avatar
                color="primary"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-package-variant-closed"
              />
            </v-avatar>

            <div>
              <div class="stat-label">
                Artículos encontrados
              </div>

              <div class="stat-number">
                {{
                  pagination.total
                      .toLocaleString()
                }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="6"
          sm="4"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text class="stat-card">
            <v-avatar
                color="success"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-eye-outline"
              />
            </v-avatar>

            <div>
              <div class="stat-label">
                Online en esta página
              </div>

              <div class="stat-number">
                {{ totalOnlinePagina }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="6"
          sm="4"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text class="stat-card">
            <v-avatar
                color="warning"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-image-off-outline"
              />
            </v-avatar>

            <div>
              <div class="stat-label">
                Sin portada en esta página
              </div>

              <div class="stat-number">
                {{ totalSinPrincipalPagina }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

    </v-row>

    <!-- BUSCADOR Y FILTROS -->
    <v-card
        variant="outlined"
        rounded="lg"
        class="mb-4"
    >
      <div class="filters-container">

        <v-text-field
            v-model="search"
            prepend-inner-icon="mdi-magnify"
            placeholder="Buscar por nombre o código..."
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
            class="search-field"
        />

        <v-select
            v-model="estado"
            :items="filtrosEstado"
            item-title="title"
            item-value="value"
            label="Estado"
            variant="outlined"
            density="comfortable"
            hide-details
            class="estado-field"
            @update:model-value="
                        cambiarEstadoFiltro
                    "
        />

        <div class="results-info">
          <template
              v-if="pagination.total"
          >
            Mostrando
            <strong>{{ desde }}</strong>
            -
            <strong>{{ hasta }}</strong>
            de
            <strong>
              {{
                pagination.total
                    .toLocaleString()
              }}
            </strong>
          </template>

          <template v-else>
            Sin resultados
          </template>
        </div>

      </div>
    </v-card>

    <!-- LOADING -->
    <v-progress-linear
        v-if="articuloService.loading.value"
        indeterminate
        color="primary"
        rounded
        class="mb-4"
    />

    <!-- SIN RESULTADOS -->
    <v-card
        v-if="
                !articuloService.loading.value &&
                articulos.length === 0
            "
        variant="outlined"
        rounded="lg"
    >
      <div class="empty-state">
        <v-icon
            icon="mdi-package-variant"
            size="60"
            color="grey-lighten-1"
        />

        <div
            class="text-h6 font-weight-bold mt-3"
        >
          No se encontraron artículos
        </div>

        <div
            class="text-body-2 text-medium-emphasis mt-1"
        >
          Prueba cambiando la búsqueda
          o los filtros.
        </div>
      </div>
    </v-card>

    <!-- GRID -->
    <div
        v-else
        class="products-grid"
    >
      <div
          v-for="articulo in articulos"
          :key="articulo.id"
          class="product-card"
          role="button"
          tabindex="0"
          @click="abrirArticulo(articulo)"
          @keydown.enter="
                    abrirArticulo(articulo)
                "
      >

        <!-- FOTO -->
        <div class="product-image">

          <img
              v-if="articulo.foto_principal"
              :src="articulo.foto_principal"
              :alt="articulo.nombre"
              loading="lazy"
          >

          <div
              v-else
              class="no-image"
          >
            <v-icon
                icon="mdi-image-off-outline"
                size="42"
            />

            <span>
                            Sin foto principal
                        </span>
          </div>

          <!-- ESTADO -->
          <div class="status-badge">
            <v-chip
                :color="
                                estaOnline(
                                    articulo.is_online
                                )
                                    ? 'success'
                                    : 'grey'
                            "
                variant="flat"
                size="small"
            >
              <v-icon
                  :icon="
                                    estaOnline(
                                        articulo.is_online
                                    )
                                        ? 'mdi-eye-outline'
                                        : 'mdi-eye-off-outline'
                                "
                  start
                  size="15"
              />

              {{
                estaOnline(
                    articulo.is_online
                )
                    ? 'En web'
                    : 'Oculto'
              }}
            </v-chip>
          </div>

          <!-- ALERTA SIN PRINCIPAL -->
          <div
              v-if="
                            !articulo.tiene_principal
                        "
              class="image-warning"
          >
            <v-tooltip
                text="Este artículo no tiene una foto principal"
                location="top"
            >
              <template
                  #activator="{ props }"
              >
                <v-avatar
                    v-bind="props"
                    color="warning"
                    size="30"
                >
                  <v-icon
                      icon="mdi-alert-outline"
                      size="17"
                  />
                </v-avatar>
              </template>
            </v-tooltip>
          </div>

        </div>

        <!-- INFO -->
        <div class="product-body">

          <!-- CATEGORÍA -->
          <div
              v-if="
                            articulo.familia ||
                            articulo.subfamilia
                        "
              class="product-category"
          >
                        <span
                            v-if="articulo.familia"
                        >
                            {{ articulo.familia }}
                        </span>

            <v-icon
                v-if="
                                articulo.familia &&
                                articulo.subfamilia
                            "
                icon="mdi-chevron-right"
                size="13"
            />

            <span
                v-if="articulo.subfamilia"
            >
                            {{ articulo.subfamilia }}
                        </span>
          </div>

          <!-- NOMBRE -->
          <div class="product-name">
            {{ articulo.nombre }}
          </div>

          <!-- CODIGO -->
          <div
              class="product-code"
          >
            Código:
            <strong>
              {{
                articulo.codigo ||
                articulo.id
              }}
            </strong>
          </div>

          <v-divider class="my-3" />

          <!-- COLORES -->
          <div class="info-section">

            <div class="info-title">
              Colores
            </div>

            <div
                v-if="
                                articulo.colores?.length
                            "
                class="colors-list"
            >
              <v-tooltip
                  v-for="(
                                    color,
                                    index
                                ) in articulo.colores"
                  :key="
                                    `${articulo.id}-${color}-${index}`
                                "
                  :text="color"
                  location="top"
              >
                <template
                    #activator="{ props }"
                >
                  <div
                      v-bind="props"
                      class="color-pill"
                  >
                    {{
                      inicialesColor(
                          color
                      )
                    }}
                  </div>
                </template>
              </v-tooltip>
            </div>

            <div
                v-else
                class="text-caption text-medium-emphasis"
            >
              Sin colores registrados
            </div>

          </div>

          <!-- FOTOS -->
          <div class="photos-info">

            <div
                class="d-flex align-center ga-2"
            >
              <v-icon
                  icon="mdi-image-multiple-outline"
                  size="18"
              />

              <span>
                                {{
                  articulo.cantidad_fotos
                }}
                                {{
                  articulo.cantidad_fotos === 1
                      ? 'foto'
                      : 'fotos'
                }}
                            </span>
            </div>

            <div
                class="d-flex align-center ga-1"
                :class="
                                articulo.tiene_principal
                                    ? 'text-success'
                                    : 'text-warning'
                            "
            >
              <v-icon
                  :icon="
                                    articulo.tiene_principal
                                        ? 'mdi-check-circle-outline'
                                        : 'mdi-alert-circle-outline'
                                "
                  size="17"
              />

              <span>
                                {{
                  articulo.tiene_principal
                      ? 'Portada'
                      : 'Sin portada'
                }}
                            </span>
            </div>

          </div>

        </div>

        <!-- FOOTER -->
        <div class="product-footer">

                    <span>
                        Administrar producto
                    </span>

          <v-icon
              icon="mdi-chevron-right"
              size="20"
          />

        </div>

      </div>
    </div>

    <!-- PAGINACIÓN -->
    <div
        v-if="
                pagination.total > 0 &&
                pagination.last_page > 1
            "
        class="pagination-container"
    >
      <v-btn
          variant="outlined"
          prepend-icon="mdi-chevron-left"
          :disabled="!hayPaginaAnterior"
          @click="paginaAnterior"
      >
        Anterior
      </v-btn>

      <div class="page-info">
        Página
        <strong>
          {{ pagination.current_page }}
        </strong>
        de
        <strong>
          {{ pagination.last_page }}
        </strong>
      </div>

      <v-btn
          variant="outlined"
          append-icon="mdi-chevron-right"
          :disabled="!hayPaginaSiguiente"
          @click="paginaSiguiente"
      >
        Siguiente
      </v-btn>
    </div>

  </div>
</template>

<style scoped>
.articulos-page {
  max-width: 1500px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
}

.stat-label {
  color: rgba(var(--v-theme-on-surface), .58);
  font-size: 12px;
}

.stat-number {
  margin-top: 2px;
  font-size: 22px;
  font-weight: 700;
}

.filters-container {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
}

.search-field {
  max-width: 500px;
}

.estado-field {
  max-width: 220px;
}

.results-info {
  margin-left: auto;
  color: rgba(var(--v-theme-on-surface), .58);
  font-size: 12px;
  white-space: nowrap;
}

.products-grid {
  display: grid;
  grid-template-columns:
        repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.product-card {
  display: flex;
  min-width: 0;
  overflow: hidden;
  flex-direction: column;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  cursor: pointer;
  transition:
      transform .18s ease,
      box-shadow .18s ease,
      border-color .18s ease;
}

.product-card:hover {
  border-color: rgba(
      var(--v-theme-primary),
      .45
  );
  box-shadow:
      0 8px 25px rgba(0, 0, 0, .07);
  transform: translateY(-2px);
}

.product-card:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.product-image {
  position: relative;
  width: 100%;
  height: 210px;
  overflow: hidden;
  background: #f6f7f8;
}

.product-image > img {
  width: 100%;
  height: 100%;
  padding: 12px;
  object-fit: contain;
}

.no-image {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  color: #a3a7ad;
  font-size: 12px;
}

.status-badge {
  position: absolute;
  top: 10px;
  left: 10px;
}

.image-warning {
  position: absolute;
  top: 10px;
  right: 10px;
}

.product-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 15px;
}

.product-category {
  display: flex;
  align-items: center;
  gap: 2px;
  overflow: hidden;
  margin-bottom: 6px;
  color: rgb(var(--v-theme-primary));
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
}

.product-name {
  display: -webkit-box;
  min-height: 44px;
  overflow: hidden;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.45;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.product-code {
  margin-top: 5px;
  color: rgba(var(--v-theme-on-surface), .58);
  font-size: 11px;
}

.info-section {
  min-height: 65px;
}

.info-title {
  margin-bottom: 7px;
  color: rgba(var(--v-theme-on-surface), .65);
  font-size: 11px;
  font-weight: 600;
}

.colors-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.color-pill {
  display: flex;
  width: 30px;
  height: 30px;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 50%;
  background: #f5f5f5;
  font-size: 9px;
  font-weight: 700;
}

.photos-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
  color: rgba(var(--v-theme-on-surface), .65);
  font-size: 11px;
}

.product-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 15px;
  border-top: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  color: rgb(var(--v-theme-primary));
  font-size: 11px;
  font-weight: 600;
}

.pagination-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-top: 28px;
  padding-bottom: 30px;
}

.page-info {
  color: rgba(var(--v-theme-on-surface), .7);
  font-size: 12px;
}

.empty-state {
  padding: 70px 20px;
  text-align: center;
}

@media (max-width: 1250px) {
  .products-grid {
    grid-template-columns:
            repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .products-grid {
    grid-template-columns:
            repeat(2, minmax(0, 1fr));
  }

  .filters-container {
    align-items: stretch;
    flex-direction: column;
  }

  .search-field,
  .estado-field {
    max-width: none;
  }

  .results-info {
    margin-left: 0;
  }
}

@media (max-width: 600px) {
  .articulos-page {
    padding: 12px !important;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .products-grid {
    grid-template-columns: 1fr;
  }

  .product-image {
    height: 240px;
  }

  .pagination-container {
    gap: 10px;
  }

  .pagination-container :deep(.v-btn) {
    min-width: 0;
  }
}
</style>
