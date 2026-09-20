<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BannerService } from '~/services/online/banner.service'

interface Banner {
  id: number
  pre_titulo: string | null
  pre_precio: number | null
  detalle: string | null
  sub_title_1: string | null
  sub_title_2: string | null
  sub_precio: number | null
  btn: boolean | number
  btn_titulo: string | null
  img_back: string | null
  img: string | null
  ruta: string | null
  color: string | null
  estado: boolean | number
  created_at?: string | null
  updated_at?: string | null
}

const router = useRouter()
const bannerService = BannerService()

const banners = ref<Banner[]>([])
const busqueda = ref('')

const dialogEliminar = ref(false)
const bannerEliminar = ref<Banner | null>(null)
const eliminando = ref(false)
const cambiandoEstado = ref<number | null>(null)

const volver = ()=>{
  router.push('/apps/online_surtilainez')
}

const bannersFiltrados = computed(() => {
  const search = busqueda.value
      .trim()
      .toLowerCase()

  if (!search) return banners.value

  return banners.value.filter((banner) => {
    return [
      banner.pre_titulo,
      banner.detalle,
      banner.sub_title_1,
      banner.btn_titulo,
      banner.ruta
    ]
        .filter(Boolean)
        .some((value) =>
            String(value)
                .toLowerCase()
                .includes(search)
        )
  })
})

const totalActivos = computed(() => {
  return banners.value.filter(
      banner => Boolean(banner.estado)
  ).length
})

const totalInactivos = computed(() => {
  return banners.value.length - totalActivos.value
})

const cargar = async () => {
  try {
    const response = await bannerService.index()

    banners.value = response?.data || []
  } catch (error) {
    console.error(
        'Error cargando banners:',
        error
    )
  }
}

const nuevo = () => {
  router.push(
      '/apps/online_surtilainez/banners/nuevo'
  )
}

const editar = (banner: Banner)=>{
  router.push(
      `/apps/online_surtilainez/banners/${banner.id}`
  )
}

const cambiarEstado = async (banner: Banner) => {
  if (cambiandoEstado.value) return

  cambiandoEstado.value = banner.id

  try {
    const response =
        await bannerService.cambiarEstado(
            banner.id
        )

    if (response?.data) {
      banner.estado = response.data.estado
    } else {
      banner.estado = !Boolean(
          banner.estado
      )
    }
  } catch (error) {
    console.error(
        'Error cambiando estado del banner:',
        error
    )
  } finally {
    cambiandoEstado.value = null
  }
}

const confirmarEliminar = (banner: Banner) => {
  bannerEliminar.value = banner
  dialogEliminar.value = true
}

const cerrarEliminar = () => {
  if (eliminando.value) return

  dialogEliminar.value = false
  bannerEliminar.value = null
}

const eliminar = async () => {
  if (!bannerEliminar.value) return

  eliminando.value = true

  try {
    const id = bannerEliminar.value.id

    await bannerService.eliminar(id)

    banners.value = banners.value.filter(
        banner => banner.id !== id
    )

    dialogEliminar.value = false
    bannerEliminar.value = null
  } catch (error) {
    console.error(
        'Error eliminando banner:',
        error
    )
  } finally {
    eliminando.value = false
  }
}

const colorBanner = (
    color: string | null
) => {
  if (!color) return '#1A237E'

  return color.startsWith('#')
      ? color
      : `#${color}`
}

const tieneBoton = (banner: Banner) => {
  return Boolean(Number(banner.btn))
}

const estaActivo = (banner: Banner) => {
  return Boolean(Number(banner.estado))
}

onMounted(() => {
  cargar()
})
</script>

<template>
  <div class="pa-5">

    <!-- CABECERA -->
    <div
        class="d-flex flex-wrap align-center justify-space-between ga-4 mb-5"
    >
      <div>
        <div
            class="d-flex align-center ga-3"
        >
          <v-avatar
              color="primary"
              variant="tonal"
              size="44"
          >
            <v-icon
                icon="mdi-image-multiple-outline"
                size="24"
            />
          </v-avatar>

          <div>
            <div
                class="text-h5 font-weight-bold"
            >
              Banners
            </div>

            <div
                class="text-body-2 text-medium-emphasis"
            >
              Administra los banners de
              Surtidora Laínez.
            </div>
          </div>
        </div>
      </div>

      <div
          class="d-flex align-center ga-2"
      >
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
            :loading="bannerService.loading.value"
            @click="cargar"
        >
          Actualizar
        </v-btn>

        <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="nuevo"
        >
          Nuevo banner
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
          <v-card-text
              class="d-flex align-center ga-3"
          >
            <v-avatar
                color="primary"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-image-multiple-outline"
              />
            </v-avatar>

            <div>
              <div
                  class="text-caption text-medium-emphasis"
              >
                Total banners
              </div>

              <div
                  class="text-h6 font-weight-bold"
              >
                {{ banners.length }}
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
          <v-card-text
              class="d-flex align-center ga-3"
          >
            <v-avatar
                color="success"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-eye-outline"
              />
            </v-avatar>

            <div>
              <div
                  class="text-caption text-medium-emphasis"
              >
                Activos
              </div>

              <div
                  class="text-h6 font-weight-bold"
              >
                {{ totalActivos }}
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
          <v-card-text
              class="d-flex align-center ga-3"
          >
            <v-avatar
                color="grey"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-eye-off-outline"
              />
            </v-avatar>

            <div>
              <div
                  class="text-caption text-medium-emphasis"
              >
                Inactivos
              </div>

              <div
                  class="text-h6 font-weight-bold"
              >
                {{ totalInactivos }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- LISTADO -->
    <v-card
        variant="outlined"
        rounded="lg"
    >
      <!-- BUSCADOR -->
      <div
          class="pa-4 d-flex align-center ga-3"
      >
        <v-text-field
            v-model="busqueda"
            placeholder="Buscar banner..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
            max-width="450"
        />

        <v-spacer />

        <div
            class="text-caption text-medium-emphasis"
        >
          {{ bannersFiltrados.length }}
          resultado{{
            bannersFiltrados.length === 1
                ? ''
                : 's'
          }}
        </div>
      </div>

      <v-divider />

      <!-- LOADING -->
      <v-progress-linear
          v-if="bannerService.loading.value"
          indeterminate
          color="primary"
      />

      <!-- VACÍO -->
      <div
          v-if="
                    !bannerService.loading.value &&
                    bannersFiltrados.length === 0
                "
          class="pa-12 text-center"
      >
        <v-avatar
            size="64"
            color="grey-lighten-4"
        >
          <v-icon
              icon="mdi-image-off-outline"
              size="30"
              color="grey"
          />
        </v-avatar>

        <div
            class="text-subtitle-1 font-weight-bold mt-4"
        >
          {{
            busqueda
                ? 'No encontramos banners'
                : 'Todavía no hay banners'
          }}
        </div>

        <div
            class="text-body-2 text-medium-emphasis mt-1"
        >
          {{
            busqueda
                ? 'Prueba utilizando otra búsqueda.'
                : 'Crea el primer banner para la página web.'
          }}
        </div>

        <v-btn
            v-if="!busqueda"
            color="primary"
            prepend-icon="mdi-plus"
            class="mt-4"
            @click="nuevo"
        >
          Nuevo banner
        </v-btn>
      </div>

      <!-- BANNERS -->
      <template
          v-for="(banner, index) in bannersFiltrados"
          :key="banner.id"
      >
        <div
            class="banner-row"
            role="button"
            tabindex="0"
            @click="editar(banner)"
            @keydown.enter="editar(banner)"
        >

          <!-- PREVIEW -->
          <div
              class="banner-preview"
              :style="{
                            backgroundColor:
                                colorBanner(
                                    banner.color
                                )
                        }"
          >
            <div
                v-if="banner.img_back"
                class="banner-background"
                :style="{
                                backgroundImage:
                                    `url('${banner.img_back}')`
                            }"
            />

            <img
                v-if="banner.img"
                :src="banner.img"
                :alt="
                                banner.pre_titulo ||
                                'Banner'
                            "
                class="banner-image"
            >

            <div
                v-if="
                                !banner.img &&
                                !banner.img_back
                            "
                class="banner-no-image"
            >
              <v-icon
                  icon="mdi-image-outline"
                  size="28"
              />
            </div>
          </div>

          <!-- INFORMACIÓN -->
          <div class="banner-content">

            <div
                class="d-flex flex-wrap align-center ga-2"
            >
              <div
                  class="text-subtitle-1 font-weight-bold"
              >
                {{
                  banner.pre_titulo ||
                  'Banner sin título'
                }}
              </div>

              <v-chip
                  :color="
                                    estaActivo(banner)
                                        ? 'success'
                                        : 'grey'
                                "
                  size="small"
                  variant="tonal"
              >
                {{
                  estaActivo(banner)
                      ? 'Activo'
                      : 'Inactivo'
                }}
              </v-chip>
            </div>

            <div
                v-if="banner.detalle"
                class="banner-detail text-body-2 text-medium-emphasis mt-1"
            >
              {{ banner.detalle }}
            </div>

            <div
                v-if="banner.sub_title_1"
                class="text-caption text-medium-emphasis mt-1"
            >
              {{ banner.sub_title_1 }}
            </div>

            <div
                class="d-flex flex-wrap align-center ga-2 mt-3"
            >
              <v-chip
                  size="x-small"
                  variant="outlined"
              >
                ID {{ banner.id }}
              </v-chip>

              <v-chip
                  v-if="tieneBoton(banner)"
                  size="x-small"
                  variant="outlined"
                  prepend-icon="mdi-cursor-default-click-outline"
              >
                {{
                  banner.btn_titulo ||
                  'Botón'
                }}
              </v-chip>

              <v-chip
                  v-if="banner.ruta"
                  size="x-small"
                  variant="outlined"
                  prepend-icon="mdi-link-variant"
              >
                {{ banner.ruta }}
              </v-chip>
            </div>

          </div>

          <!-- ACCIONES -->
          <!-- ACCIONES -->
          <div
              class="banner-actions"
              @click.stop
          >
            <v-tooltip
                text="Editar banner"
                location="top"
            >
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    icon="mdi-pencil-outline"
                    color="primary"
                    variant="text"
                    size="small"
                    @click="editar(banner)"
                />
              </template>
            </v-tooltip>

            <v-tooltip
                :text="estaActivo(banner) ? 'Desactivar' : 'Activar'"
                location="top"
            >
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    :icon="
                    estaActivo(banner)
                        ? 'mdi-eye-off-outline'
                        : 'mdi-eye-outline'
                "
                    variant="text"
                    size="small"
                    :loading="cambiandoEstado === banner.id"
                    @click="cambiarEstado(banner)"
                />
              </template>
            </v-tooltip>

            <v-tooltip
                text="Eliminar banner"
                location="top"
            >
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    icon="mdi-delete-outline"
                    color="error"
                    variant="text"
                    size="small"
                    @click="confirmarEliminar(banner)"
                />
              </template>
            </v-tooltip>
          </div>

        </div>

        <v-divider
            v-if="
                        index <
                        bannersFiltrados.length - 1
                    "
        />
      </template>
    </v-card>

    <!-- CONFIRMAR ELIMINACIÓN -->
    <v-dialog
        v-model="dialogEliminar"
        max-width="460"
        persistent
    >
      <v-card rounded="lg">

        <v-card-text class="pa-6">

          <div
              class="d-flex align-start ga-4"
          >
            <v-avatar
                color="error"
                variant="tonal"
                size="48"
            >
              <v-icon
                  icon="mdi-delete-outline"
              />
            </v-avatar>

            <div>
              <div
                  class="text-h6 font-weight-bold"
              >
                Eliminar banner
              </div>

              <div
                  class="text-body-2 text-medium-emphasis mt-2"
              >
                ¿Seguro que deseas eliminar
                este banner?
              </div>

              <div
                  v-if="bannerEliminar"
                  class="text-body-2 font-weight-bold mt-2"
              >
                {{
                  bannerEliminar.pre_titulo ||
                  bannerEliminar.detalle ||
                  `Banner #${bannerEliminar.id}`
                }}
              </div>
            </div>
          </div>

        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="eliminando"
              @click="cerrarEliminar"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="error"
              disabled
              variant="flat"
              prepend-icon="mdi-delete-outline"
              :loading="eliminando"
              @click="eliminar"
          >
            Eliminar
          </v-btn>
        </v-card-actions>

      </v-card>
    </v-dialog>

  </div>
</template>

<style scoped>
.banner-row {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr) auto;
  gap: 20px;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  transition: background-color .15s ease;
}

.banner-row:hover {
  background: rgba(var(--v-theme-primary), .035);
}

.banner-row:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}
.banner-preview {
  position: relative;
  width: 230px;
  height: 105px;
  overflow: hidden;
  border-radius: 10px;
}

.banner-background {
  position: absolute;
  inset: 0;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}

.banner-image {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  padding: 6px;
  object-fit: contain;
}

.banner-no-image {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, .65);
}

.banner-content {
  min-width: 0;
}

.banner-detail {
  max-width: 800px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.banner-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

@media (max-width: 900px) {
  .banner-row {
    grid-template-columns: 150px minmax(0, 1fr);
  }

  .banner-preview {
    width: 150px;
    height: 90px;
  }

  .banner-actions {
    grid-column: 1 / -1;
    justify-content: flex-end;
  }
}

@media (max-width: 600px) {
  .banner-row {
    grid-template-columns: 1fr;
  }

  .banner-preview {
    width: 100%;
    height: 160px;
  }

  .banner-actions {
    grid-column: auto;
  }
}
</style>
