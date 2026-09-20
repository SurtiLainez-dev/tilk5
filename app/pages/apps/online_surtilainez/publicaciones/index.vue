<script setup lang="ts">
import {
  computed,
  onMounted,
  ref,
  watch
} from 'vue'

import {
  useRouter
} from 'vue-router'

import {
  PublicacionOnlineService
} from '~/services/online/publicacion.service'

interface Publicacion {
  id: number
  titulo: string
  slug: string
  resumen: string | null
  imagen_portada: string | null
  autor_id: number | null
  tipo:
      | 'NOTICIA'
      | 'PROMOCION'
      | 'INFORMATIVO'
      | 'EVENTO'
  estado:
      | 'BORRADOR'
      | 'PUBLICADO'
      | 'OCULTO'
  destacado: boolean
  lecturas: number
  likes: number
  dislikes: number
  fecha_publicacion: string | null
  created_at: string
  updated_at: string
}

const router = useRouter()

const service =
    PublicacionOnlineService()

const publicaciones =
    ref<Publicacion[]>([])

const search = ref('')

const estado = ref<string | null>(
    null
)

const tipo = ref<string | null>(
    null
)

const page = ref(1)

const perPage = ref(20)

const total = ref(0)

const lastPage = ref(1)

let searchTimer:
    ReturnType<typeof setTimeout> |
    null = null

/*
|--------------------------------------------------------------------------
| OPCIONES
|--------------------------------------------------------------------------
*/

const estados = [
  {
    title: 'Todos los estados',
    value: null
  },
  {
    title: 'Publicado',
    value: 'PUBLICADO'
  },
  {
    title: 'Borrador',
    value: 'BORRADOR'
  },
  {
    title: 'Oculto',
    value: 'OCULTO'
  }
]

const tipos = [
  {
    title: 'Todos los tipos',
    value: null
  },
  {
    title: 'Noticia',
    value: 'NOTICIA'
  },
  {
    title: 'Promoción',
    value: 'PROMOCION'
  },
  {
    title: 'Informativo',
    value: 'INFORMATIVO'
  },
  {
    title: 'Evento',
    value: 'EVENTO'
  }
]

/*
|--------------------------------------------------------------------------
| ESTADÍSTICAS DE LA PÁGINA
|--------------------------------------------------------------------------
*/

const publicadosPagina =
    computed(()=>{
      return publicaciones.value.filter(
          item =>
              item.estado ===
              'PUBLICADO'
      ).length
    })

const borradoresPagina =
    computed(()=>{
      return publicaciones.value.filter(
          item =>
              item.estado ===
              'BORRADOR'
      ).length
    })

const destacadosPagina =
    computed(()=>{
      return publicaciones.value.filter(
          item =>
              item.destacado
      ).length
    })

/*
|--------------------------------------------------------------------------
| CARGAR
|--------------------------------------------------------------------------
*/

const cargar = async ()=>{
  try {

    const response =
        await service.index({
          search:
              search.value ||
              undefined,

          estado:
              estado.value ||
              undefined,

          tipo:
              tipo.value ||
              undefined,

          page:
          page.value,

          per_page:
          perPage.value
        })

    publicaciones.value =
        response?.data || []

    total.value =
        response?.total || 0

    lastPage.value =
        response?.last_page || 1

  } catch (error) {

    console.error(
        'Error cargando publicaciones:',
        error
    )
  }
}

/*
|--------------------------------------------------------------------------
| BUSCADOR
|--------------------------------------------------------------------------
*/

watch(
    search,
    ()=>{
      if (searchTimer) {
        clearTimeout(
            searchTimer
        )
      }

      searchTimer =
          setTimeout(
              ()=>{
                page.value = 1
                cargar()
              },
              450
          )
    }
)

watch(
    [estado, tipo],
    ()=>{
      page.value = 1
      cargar()
    }
)

/*
|--------------------------------------------------------------------------
| PAGINACIÓN
|--------------------------------------------------------------------------
*/

const cambiarPagina = (
    nuevaPagina: number
)=>{
  if (
      nuevaPagina < 1 ||
      nuevaPagina > lastPage.value
  ) {
    return
  }

  page.value =
      nuevaPagina

  cargar()
}

/*
|--------------------------------------------------------------------------
| NAVEGACIÓN
|--------------------------------------------------------------------------
*/

const nuevaPublicacion = ()=>{
  router.push(
      '/apps/online_surtilainez/publicaciones/nuevo'
  )
}

const editar = (
    publicacion: Publicacion
)=>{
  /*
   * Preparado para cuando hagamos
   * [slug].vue.
   */
  router.push(
      `/apps/online_surtilainez/publicaciones/${publicacion.slug}`
  )
}

/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

const colorEstado = (
    valor: string
)=>{
  if (
      valor === 'PUBLICADO'
  ) {
    return 'success'
  }

  if (
      valor === 'BORRADOR'
  ) {
    return 'warning'
  }

  return 'grey'
}

const colorTipo = (
    valor: string
)=>{
  if (
      valor === 'PROMOCION'
  ) {
    return 'deep-purple'
  }

  if (
      valor === 'EVENTO'
  ) {
    return 'orange'
  }

  if (
      valor === 'INFORMATIVO'
  ) {
    return 'info'
  }

  return 'primary'
}

const formatearFecha = (
    fecha: string | null
)=>{
  if (!fecha) {
    return 'Sin publicar'
  }

  return new Intl.DateTimeFormat(
      'es-HN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
  ).format(
      new Date(fecha)
  )
}

/*
|--------------------------------------------------------------------------
| INIT
|--------------------------------------------------------------------------
*/

onMounted(()=>{
  cargar()
})
</script>

<template>
  <div class="publicaciones-page pa-5">

    <!-- HEADER -->
    <div class="page-header mb-5">

      <div>

        <div class="page-kicker">
          Surti Lainez
        </div>

        <h1 class="page-title">
          Publicaciones
        </h1>

        <div class="page-subtitle">
          Administra noticias, promociones,
          eventos y contenido informativo
          del sitio web.
        </div>

      </div>

      <div class="header-actions">

        <v-btn
            variant="outlined"
            prepend-icon="mdi-refresh"
            :loading="
              service.loading.value
            "
            @click="cargar"
        >
          Actualizar
        </v-btn>

        <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="
              nuevaPublicacion
            "
        >
          Nueva publicación
        </v-btn>

      </div>

    </div>

    <!-- RESUMEN -->
    <v-row class="mb-2">

      <v-col
          cols="12"
          sm="6"
          lg="3"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text>

            <div class="stat-label">
              Encontradas
            </div>

            <div class="stat-number">
              {{ total }}
            </div>

          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="12"
          sm="6"
          lg="3"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text>

            <div class="stat-label">
              Publicadas en esta página
            </div>

            <div class="stat-number">
              {{ publicadosPagina }}
            </div>

          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="12"
          sm="6"
          lg="3"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text>

            <div class="stat-label">
              Borradores en esta página
            </div>

            <div class="stat-number">
              {{ borradoresPagina }}
            </div>

          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="12"
          sm="6"
          lg="3"
      >
        <v-card
            variant="outlined"
            rounded="lg"
        >
          <v-card-text>

            <div class="stat-label">
              Destacadas en esta página
            </div>

            <div class="stat-number">
              {{ destacadosPagina }}
            </div>

          </v-card-text>
        </v-card>
      </v-col>

    </v-row>

    <!-- FILTROS -->
    <v-card
        variant="outlined"
        rounded="lg"
        class="mb-5"
    >
      <v-card-text>

        <v-row>

          <v-col
              cols="12"
              md="6"
          >
            <v-text-field
                v-model="search"
                label="Buscar publicación"
                placeholder="Título, resumen o slug..."
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="comfortable"
                clearable
                hide-details
            />
          </v-col>

          <v-col
              cols="12"
              sm="6"
              md="3"
          >
            <v-select
                v-model="estado"
                :items="estados"
                label="Estado"
                variant="outlined"
                density="comfortable"
                hide-details
            />
          </v-col>

          <v-col
              cols="12"
              sm="6"
              md="3"
          >
            <v-select
                v-model="tipo"
                :items="tipos"
                label="Tipo"
                variant="outlined"
                density="comfortable"
                hide-details
            />
          </v-col>

        </v-row>

      </v-card-text>
    </v-card>

    <!-- CARGANDO -->
    <div
        v-if="
          service.loading.value &&
          !publicaciones.length
        "
        class="loading-container"
    >
      <v-progress-circular
          indeterminate
          color="primary"
      />
    </div>

    <!-- VACÍO -->
    <v-card
        v-else-if="
          !publicaciones.length
        "
        variant="outlined"
        rounded="lg"
    >
      <div class="empty-state">

        <v-icon
            icon="mdi-newspaper-variant-outline"
            size="60"
        />

        <div
            class="text-h6 font-weight-bold mt-3"
        >
          No hay publicaciones
        </div>

        <div
            class="text-body-2 text-medium-emphasis mt-1"
        >
          Crea la primera publicación
          para el sitio web.
        </div>

        <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            class="mt-4"
            @click="
              nuevaPublicacion
            "
        >
          Nueva publicación
        </v-btn>

      </div>
    </v-card>

    <!-- LISTADO -->
    <div
        v-else
        class="publicaciones-list"
    >

      <v-card
          v-for="
            publicacion in publicaciones
          "
          :key="publicacion.id"
          variant="outlined"
          rounded="lg"
          class="publicacion-card"
          @click="
            editar(publicacion)
          "
      >

        <!-- PORTADA -->
        <div class="cover">

          <img
              v-if="
                publicacion.imagen_portada
              "
              :src="
                publicacion.imagen_portada
              "
              :alt="
                publicacion.titulo
              "
          >

          <div
              v-else
              class="cover-placeholder"
          >
            <v-icon
                icon="mdi-image-outline"
                size="38"
            />
          </div>

          <v-chip
              v-if="
                publicacion.destacado
              "
              class="featured-chip"
              color="amber-darken-2"
              variant="flat"
              size="small"
              prepend-icon="mdi-star"
          >
            Destacada
          </v-chip>

        </div>

        <!-- CONTENIDO -->
        <div class="publication-content">

          <div
              class="d-flex align-center flex-wrap ga-2 mb-2"
          >

            <v-chip
                size="small"
                :color="
                  colorTipo(
                    publicacion.tipo
                  )
                "
                variant="tonal"
            >
              {{ publicacion.tipo }}
            </v-chip>

            <v-chip
                size="small"
                :color="
                  colorEstado(
                    publicacion.estado
                  )
                "
                variant="tonal"
            >
              {{ publicacion.estado }}
            </v-chip>

          </div>

          <div class="publication-title">
            {{ publicacion.titulo }}
          </div>

          <div
              v-if="
                publicacion.resumen
              "
              class="publication-summary"
          >
            {{ publicacion.resumen }}
          </div>

          <div class="publication-date">
            {{
              formatearFecha(
                  publicacion
                      .fecha_publicacion
              )
            }}
          </div>

        </div>

        <!-- MÉTRICAS -->
        <div class="metrics">

          <div class="metric">
            <v-icon
                icon="mdi-eye-outline"
                size="18"
            />
            <span>
              {{ publicacion.lecturas }}
            </span>
          </div>

          <div class="metric">
            <v-icon
                icon="mdi-thumb-up-outline"
                size="18"
            />
            <span>
              {{ publicacion.likes }}
            </span>
          </div>

          <div class="metric">
            <v-icon
                icon="mdi-thumb-down-outline"
                size="18"
            />
            <span>
              {{ publicacion.dislikes }}
            </span>
          </div>

        </div>

        <!-- ACCIÓN -->
        <div class="publication-action">

          <v-btn
              icon="mdi-pencil-outline"
              variant="tonal"
              color="primary"
              @click.stop="
                editar(publicacion)
              "
          />

        </div>

      </v-card>

    </div>

    <!-- PAGINACIÓN -->
    <div
        v-if="lastPage > 1"
        class="pagination-container mt-5"
    >

      <v-btn
          variant="outlined"
          prepend-icon="mdi-chevron-left"
          :disabled="page <= 1"
          @click="
            cambiarPagina(
              page - 1
            )
          "
      >
        Anterior
      </v-btn>

      <div class="page-number">
        Página {{ page }}
        de {{ lastPage }}
      </div>

      <v-btn
          variant="outlined"
          append-icon="mdi-chevron-right"
          :disabled="
            page >= lastPage
          "
          @click="
            cambiarPagina(
              page + 1
            )
          "
      >
        Siguiente
      </v-btn>

    </div>

  </div>
</template>

<style scoped>
.publicaciones-page {
  max-width: 1500px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.page-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
}

.page-title {
  margin: 2px 0;
  font-size: 28px;
  line-height: 1.2;
}

.page-subtitle,
.stat-label {
  color: rgba(
      var(--v-theme-on-surface),
      .62
  );
}

.header-actions {
  display: flex;
  gap: 10px;
}

.stat-label {
  font-size: 12px;
}

.stat-number {
  margin-top: 3px;
  font-size: 27px;
  font-weight: 700;
}

.publicaciones-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.publicacion-card {
  display: grid;
  grid-template-columns:
      180px minmax(0, 1fr)
      auto auto;
  min-height: 135px;
  overflow: hidden;
  cursor: pointer;
  transition:
      box-shadow .15s ease,
      transform .15s ease;
}

.publicacion-card:hover {
  transform: translateY(-1px);
  box-shadow:
      0 6px 20px rgba(0, 0, 0, .06);
}

.cover {
  position: relative;
  min-height: 135px;
  background: #f4f5f7;
}

.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  height: 100%;
  min-height: 135px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a1a1aa;
}

.featured-chip {
  position: absolute;
  top: 8px;
  left: 8px;
}

.publication-content {
  min-width: 0;
  padding: 18px;
}

.publication-title {
  overflow: hidden;
  font-size: 17px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.publication-summary {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 5px;
  color: rgba(
      var(--v-theme-on-surface),
      .64
  );
  font-size: 13px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.publication-date {
  margin-top: 10px;
  color: rgba(
      var(--v-theme-on-surface),
      .52
  );
  font-size: 11px;
}

.metrics {
  min-width: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 15px;
}

.metric {
  display: flex;
  align-items: center;
  gap: 5px;
  color: rgba(
      var(--v-theme-on-surface),
      .65
  );
  font-size: 12px;
}

.publication-action {
  display: flex;
  align-items: center;
  padding: 15px 20px 15px 5px;
}

.loading-container,
.empty-state {
  min-height: 350px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.empty-state {
  color: rgba(
      var(--v-theme-on-surface),
      .6
  );
}

.pagination-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.page-number {
  font-size: 13px;
  font-weight: 600;
}

@media (max-width: 900px) {
  .publicacion-card {
    grid-template-columns:
        130px minmax(0, 1fr)
        auto;
  }

  .metrics {
    display: none;
  }
}

@media (max-width: 600px) {
  .publicaciones-page {
    padding: 12px !important;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions .v-btn {
    flex: 1;
  }

  .publicacion-card {
    grid-template-columns: 100px 1fr;
  }

  .publication-action {
    display: none;
  }

  .publication-content {
    padding: 12px;
  }

  .cover {
    min-height: 125px;
  }

  .publication-title {
    white-space: normal;
  }
}
</style>
