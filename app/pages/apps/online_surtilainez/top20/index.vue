<script setup lang="ts">
import {
  computed,
  onMounted,
  ref
} from 'vue'

import {
  Top20OnlineService
} from '~/services/online/top20.service'

interface Articulo {
  id: number
  top_id?: number
  slug: string
  nombre: string
  codigo: string | null
  familia: string | null
  subfamilia: string | null
  foto_principal: string | null
  is_online: boolean
  agregado_at?: string
}

const router = useRouter()

const service =
    Top20OnlineService()

const cargando = ref(true)

const procesando =
    ref<number | null>(null)

const search = ref('')

const top20 =
    ref<Articulo[]>([])

const disponibles =
    ref<Articulo[]>([])

const cantidad = ref(0)

const maximo = ref(20)

const error =
    ref<string | null>(null)

/*
|--------------------------------------------------------------------------
| COMPUTED
|--------------------------------------------------------------------------
*/

const lleno = computed(()=>{
  return cantidad.value >=
      maximo.value
})

const porcentaje = computed(()=>{
  return Math.min(
      100,
      (
          cantidad.value /
          maximo.value
      ) * 100
  )
})

/*
|--------------------------------------------------------------------------
| CARGAR
|--------------------------------------------------------------------------
*/

const aplicarRespuesta = (
    response: any
)=>{
  top20.value =
      response?.top20 || []

  disponibles.value =
      response?.disponibles || []

  cantidad.value =
      Number(
          response?.cantidad || 0
      )

  maximo.value =
      Number(
          response?.maximo || 20
      )
}

const cargar = async ()=>{
  cargando.value = true
  error.value = null

  try {

    const response =
        await service.index({
          search:
              search.value.trim() ||
              undefined
        })

    aplicarRespuesta(
        response
    )

  } catch (e: any) {

    console.error(
        'Error cargando Top 20:',
        e
    )

    error.value =
        e?.response?.data?.message ||
        'No fue posible cargar el Top 20.'

  } finally {
    cargando.value = false
  }
}

/*
|--------------------------------------------------------------------------
| BUSCAR
|--------------------------------------------------------------------------
*/

let timer:
    ReturnType<typeof setTimeout> |
    null = null

const buscar = ()=>{
  if (timer) {
    clearTimeout(timer)
  }

  timer = setTimeout(()=>{
    cargar()
  }, 350)
}

/*
|--------------------------------------------------------------------------
| AGREGAR
|--------------------------------------------------------------------------
*/

const agregar = async (
    articulo: Articulo
)=>{
  if (lleno.value) {
    return
  }

  procesando.value =
      articulo.id

  error.value = null

  try {

    const response =
        await service.agregar(
            articulo.id
        )

    aplicarRespuesta(
        response
    )

  } catch (e: any) {

    console.error(
        'Error agregando artículo:',
        e
    )

    const errors =
        e?.response?.data?.errors

    error.value =
        errors?.top20?.[0] ||
        errors?.articulo?.[0] ||
        e?.response?.data?.message ||
        'No fue posible agregar el artículo.'

  } finally {
    procesando.value = null
  }
}

/*
|--------------------------------------------------------------------------
| ELIMINAR
|--------------------------------------------------------------------------
*/

const eliminar = async (
    articulo: Articulo
)=>{
  procesando.value =
      articulo.id

  error.value = null

  try {

    const response =
        await service.eliminar(
            articulo.id
        )

    aplicarRespuesta(
        response
    )

  } catch (e: any) {

    console.error(
        'Error eliminando artículo:',
        e
    )

    error.value =
        e?.response?.data?.message ||
        'No fue posible quitar el artículo.'

  } finally {
    procesando.value = null
  }
}

/*
|--------------------------------------------------------------------------
| VOLVER
|--------------------------------------------------------------------------
*/

const volver = ()=>{
  router.push(
      '/apps/online_surtilainez'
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
  <div class="top-page pa-5">

    <!-- HEADER -->

    <div class="page-header mb-5">

      <div class="d-flex align-center ga-4">

        <v-btn
            variant="outlined"
            prepend-icon="mdi-arrow-left"
            @click="volver"
        >
          Volver
        </v-btn>

        <div>
          <div class="page-kicker">
            Web Surtidora Laínez
          </div>

          <h1 class="page-title">
            Top 20 artículos
          </h1>

          <div
              class="text-body-2 text-medium-emphasis"
          >
            Selecciona los artículos que se
            destacarán en el Top 20.
          </div>
        </div>

      </div>

      <v-btn
          variant="outlined"
          prepend-icon="mdi-refresh"
          :loading="cargando"
          @click="cargar"
      >
        Actualizar
      </v-btn>

    </div>

    <!-- ERROR -->

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        closable
        class="mb-4"
        @click:close="error = null"
    >
      {{ error }}
    </v-alert>

    <!-- RESUMEN -->

    <v-card
        variant="outlined"
        rounded="lg"
        class="mb-5"
    >
      <v-card-text class="pa-5">

        <div
            class="d-flex align-center justify-space-between mb-3"
        >
          <div>

            <div
                class="text-subtitle-1 font-weight-bold"
            >
              Artículos seleccionados
            </div>

            <div
                class="text-body-2 text-medium-emphasis"
            >
              Puedes seleccionar un máximo
              de 20 artículos.
            </div>

          </div>

          <div class="top-counter">
            <strong>
              {{ cantidad }}
            </strong>

            <span>
              / {{ maximo }}
            </span>
          </div>

        </div>

        <v-progress-linear
            :model-value="porcentaje"
            color="primary"
            height="8"
            rounded
        />

      </v-card-text>
    </v-card>

    <!-- LOADING -->

    <div
        v-if="cargando"
        class="loading-page"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          size="40"
      />

      <div class="mt-3 text-medium-emphasis">
        Cargando artículos...
      </div>
    </div>

    <v-row v-else>

      <!-- ================================================= -->
      <!-- TOP 20 -->
      <!-- ================================================= -->

      <v-col
          cols="12"
          lg="6"
      >

        <v-card
            variant="outlined"
            rounded="lg"
            class="h-100"
        >

          <div class="section-header">

            <div>

              <div class="section-title">
                Top 20 actual
              </div>

              <div class="section-description">
                Artículos que actualmente
                forman parte de la lista.
              </div>

            </div>

            <v-chip
                color="primary"
                variant="tonal"
            >
              {{ cantidad }} / 20
            </v-chip>

          </div>

          <v-divider />

          <!-- VACÍO -->

          <div
              v-if="!top20.length"
              class="empty-state"
          >
            <v-icon
                icon="mdi-trophy-outline"
                size="52"
            />

            <strong>
              No hay artículos seleccionados
            </strong>

            <span>
              Agrega artículos desde la lista
              de disponibles.
            </span>
          </div>

          <!-- LISTA -->

          <div
              v-else
              class="article-list"
          >

            <div
                v-for="(articulo, index) in top20"
                :key="articulo.id"
                class="article-row"
            >

              <div class="position-number">
                {{ index + 1 }}
              </div>

              <div class="article-image">

                <img
                    v-if="articulo.foto_principal"
                    :src="articulo.foto_principal"
                    :alt="articulo.nombre"
                >

                <v-icon
                    v-else
                    icon="mdi-image-outline"
                    size="28"
                />

              </div>

              <div class="article-info">

                <div class="article-name">
                  {{ articulo.nombre }}
                </div>

                <div class="article-meta">

                  <span
                      v-if="articulo.codigo"
                  >
                    {{ articulo.codigo }}
                  </span>

                  <span
                      v-if="articulo.familia"
                  >
                    {{ articulo.familia }}
                  </span>

                  <span
                      v-if="articulo.subfamilia"
                  >
                    {{ articulo.subfamilia }}
                  </span>

                </div>

              </div>

              <v-btn
                  icon="mdi-close"
                  variant="tonal"
                  color="error"
                  size="small"
                  title="Quitar del Top 20"
                  :loading="
                    procesando ===
                    articulo.id
                  "
                  @click="
                    eliminar(articulo)
                  "
              />

            </div>

          </div>

        </v-card>

      </v-col>

      <!-- ================================================= -->
      <!-- DISPONIBLES -->
      <!-- ================================================= -->

      <v-col
          cols="12"
          lg="6"
      >

        <v-card
            variant="outlined"
            rounded="lg"
            class="h-100"
        >

          <div class="section-header">

            <div>

              <div class="section-title">
                Artículos disponibles
              </div>

              <div class="section-description">
                Solo aparecen artículos que
                están publicados online.
              </div>

            </div>

          </div>

          <div class="search-container">

            <v-text-field
                v-model="search"
                label="Buscar artículo"
                placeholder="Nombre, modelo, familia..."
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="comfortable"
                clearable
                hide-details
                @update:model-value="buscar"
                @click:clear="buscar"
            />

          </div>

          <v-alert
              v-if="lleno"
              type="info"
              variant="tonal"
              density="compact"
              class="mx-4 mb-3"
          >
            Ya tienes 20 artículos.
            Debes quitar uno antes de
            agregar otro.
          </v-alert>

          <v-divider />

          <div
              v-if="!disponibles.length"
              class="empty-state"
          >

            <v-icon
                icon="mdi-package-variant"
                size="50"
            />

            <strong>
              No hay artículos disponibles
            </strong>

            <span>
              No encontramos más artículos
              online para agregar.
            </span>

          </div>

          <div
              v-else
              class="article-list"
          >

            <div
                v-for="articulo in disponibles"
                :key="articulo.id"
                class="article-row"
            >

              <div class="article-image">

                <img
                    v-if="articulo.foto_principal"
                    :src="articulo.foto_principal"
                    :alt="articulo.nombre"
                >

                <v-icon
                    v-else
                    icon="mdi-image-outline"
                    size="28"
                />

              </div>

              <div class="article-info">

                <div class="article-name">
                  {{ articulo.nombre }}
                </div>

                <div class="article-meta">

                  <span
                      v-if="articulo.codigo"
                  >
                    {{ articulo.codigo }}
                  </span>

                  <span
                      v-if="articulo.familia"
                  >
                    {{ articulo.familia }}
                  </span>

                  <span
                      v-if="articulo.subfamilia"
                  >
                    {{ articulo.subfamilia }}
                  </span>

                </div>

              </div>

              <v-btn
                  color="primary"
                  variant="tonal"
                  size="small"
                  prepend-icon="mdi-plus"
                  :disabled="lleno"
                  :loading="
                    procesando ===
                    articulo.id
                  "
                  @click="
                    agregar(articulo)
                  "
              >
                Agregar
              </v-btn>

            </div>

          </div>

        </v-card>

      </v-col>

    </v-row>

  </div>
</template>

<style scoped>
.top-page {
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
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .08em;
}

.page-title {
  margin: 2px 0;
  font-size: 26px;
}

.top-counter {
  display: flex;
  align-items: baseline;
}

.top-counter strong {
  color: rgb(var(--v-theme-primary));
  font-size: 30px;
}

.top-counter span {
  margin-left: 3px;
  color: #78909c;
  font-size: 16px;
}

.loading-page {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.section-header {
  min-height: 92px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-size: 17px;
  font-weight: 700;
}

.section-description {
  margin-top: 3px;
  color: #78909c;
  font-size: 12px;
}

.search-container {
  padding: 0 16px 16px;
}

.article-list {
  max-height: 700px;
  overflow-y: auto;
}

.article-row {
  min-height: 82px;
  padding: 10px 14px;

  display: flex;
  align-items: center;
  gap: 12px;

  border-bottom: 1px solid
  rgba(
      var(--v-border-color),
      .15
  );
}

.article-row:last-child {
  border-bottom: 0;
}

.article-row:hover {
  background: rgba(
      var(--v-theme-primary),
      .025
  );
}

.position-number {
  width: 28px;
  flex: 0 0 28px;

  color: rgb(
      var(--v-theme-primary)
  );

  font-size: 15px;
  font-weight: 800;
  text-align: center;
}

.article-image {
  width: 62px;
  height: 62px;
  flex: 0 0 62px;

  display: flex;
  align-items: center;
  justify-content: center;

  overflow: hidden;

  border: 1px solid #e5e7eb;
  border-radius: 8px;

  background: #f8fafc;
  color: #94a3b8;
}

.article-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.article-info {
  min-width: 0;
  flex: 1;
}

.article-name {
  overflow: hidden;

  font-size: 13px;
  font-weight: 700;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-meta {
  margin-top: 5px;

  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.article-meta span {
  padding: 2px 6px;

  border-radius: 4px;

  background: #f1f5f9;
  color: #64748b;

  font-size: 9px;
}

.empty-state {
  min-height: 300px;

  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;

  gap: 7px;

  padding: 30px;

  color: #94a3b8;
  text-align: center;
}

.empty-state strong {
  margin-top: 8px;
  color: #475569;
}

.empty-state span {
  max-width: 300px;
  font-size: 12px;
}

@media (max-width: 600px) {
  .top-page {
    padding: 12px !important;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .article-row {
    padding: 9px;
  }

  .article-image {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
  }
}
</style>
