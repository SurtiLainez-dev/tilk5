
<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref
} from 'vue'

import {
  useRoute,
  useRouter
} from 'vue-router'

import {
  ArticuloOnlineService
} from '~/services/online/articulo.service'

interface Foto {
  id: number
  articulo_id: number
  detalle: string | null
  url: string
  color: string | null
  isPrincipal: boolean | number
}

interface Articulo {
  id: number
  nombre: string
  codigo: string | number | null
  slug: string
  is_online: boolean | number
  colores: string[]
  familia: string | null
  subfamilia: string | null
  fotos: Foto[]
}

const route = useRoute()
const router = useRouter()

const service = ArticuloOnlineService()

const slug = computed(
    ()=>String(route.params.slug)
)

const articulo = ref<Articulo | null>(
    null
)

const cargando = ref(true)
const guardando = ref(false)

const procesandoFoto = ref<number | null>(
    null
)

/*
|--------------------------------------------------------------------------
| FOTO PRINCIPAL
|--------------------------------------------------------------------------
|
| Esta variable contiene la fotografía seleccionada
| como principal.
|
| IMPORTANTE:
| Seleccionarla NO guarda inmediatamente.
| Se guarda al presionar "Guardar cambios".
|
*/

const fotoPrincipalId = ref<number | null>(
    null
)

const fotoPrincipal = computed(()=>{
  if (!fotoPrincipalId.value) {
    return null
  }

  return fotos.value.find(
      foto =>
          foto.id ===
          fotoPrincipalId.value
  ) || null
})

const seleccionarFotoPrincipal = (
    foto: Foto
)=>{
  fotoPrincipalId.value = foto.id
}

const esFotoPrincipal = (
    foto: Foto
)=>{
  return (
      fotoPrincipalId.value ===
      foto.id
  )
}

/*
|--------------------------------------------------------------------------
| COLORES
|--------------------------------------------------------------------------
*/

const colorSeleccionado = ref<string | null>(
    null
)

const nuevoColor = ref('#000000')

/*
|--------------------------------------------------------------------------
| SUBIR FOTOS
|--------------------------------------------------------------------------
*/

interface FotoNueva {
  id: string
  archivo: File
  preview: string
  detalle: string
  estado: 'pendiente' | 'subiendo' | 'guardada' | 'error'
  error: string | null
}

const dialogSubir = ref(false)
const fotosNuevas = ref<FotoNueva[]>([])
const colorNuevaFoto = ref<string | null>(null)
const subiendoFotos = ref(false)
const tiempoCargaFotos = ref<number | null>(null)
const resumenCargaFotos = ref<{ total: number; exitosas: number; errores: number } | null>(null)

const progresoFotos = computed(()=>{
  const total = fotosNuevas.value.length
  if (!total) return 0
  const procesadas = fotosNuevas.value.filter(f => f.estado === 'guardada' || f.estado === 'error').length
  return Math.round((procesadas / total) * 100)
})

const cantidadFotosGuardadas = computed(()=>
    fotosNuevas.value.filter(f => f.estado === 'guardada').length
)

const cantidadFotosError = computed(()=>
    fotosNuevas.value.filter(f => f.estado === 'error').length
)

/*
|--------------------------------------------------------------------------
| EDITAR FOTO
|--------------------------------------------------------------------------
*/

const dialogEditarFoto = ref(false)

const fotoEditando = ref<Foto | null>(
    null
)

const colorFotoEditando = ref<string | null>(
    null
)

const detalleFotoEditando = ref('')

/*
|--------------------------------------------------------------------------
| COMPUTED
|--------------------------------------------------------------------------
*/

const fotos = computed(()=>{
  return articulo.value?.fotos || []
})

const colores = computed(()=>{
  return articulo.value?.colores || []
})

const fotosFiltradas = computed(()=>{
  if (!colorSeleccionado.value) {
    return fotos.value
  }

  return fotos.value.filter(
      foto =>
          normalizarColor(
              foto.color
          ) ===
          normalizarColor(
              colorSeleccionado.value
          )
  )
})

/*
|--------------------------------------------------------------------------
| NORMALIZAR COLOR
|--------------------------------------------------------------------------
*/

const normalizarColor = (
    color: string | null | undefined
)=>{
  if (!color) return null

  let resultado =
      color
          .trim()
          .toUpperCase()

  if (!resultado) {
    return null
  }

  if (
      !resultado.startsWith('#')
  ) {
    resultado =
        `#${resultado}`
  }

  return resultado
}

/*
|--------------------------------------------------------------------------
| NORMALIZAR ARTÍCULO
|--------------------------------------------------------------------------
*/

const normalizarArticulo = (
    data: Articulo
)=>{
  data.colores =
      (
          data.colores || []
      )
          .map(
              color =>
                  normalizarColor(
                      color
                  )
          )
          .filter(
              (color): color is string =>
                  Boolean(color)
          )

  data.fotos =
      (
          data.fotos || []
      ).map(
          foto => ({
            ...foto,

            color:
                normalizarColor(
                    foto.color
                )
          })
      )

  return data
}

/*
|--------------------------------------------------------------------------
| CANTIDAD POR COLOR
|--------------------------------------------------------------------------
*/

const cantidadPorColor = (
    color: string
)=>{
  const colorNormalizado =
      normalizarColor(color)

  return fotos.value.filter(
      foto =>
          normalizarColor(
              foto.color
          ) ===
          colorNormalizado
  ).length
}

/*
|--------------------------------------------------------------------------
| CARGAR
|--------------------------------------------------------------------------
*/

const cargar = async ()=>{
  cargando.value = true

  try {
    const response =
        await service.show(
            slug.value
        )

    if (!response?.data) {
      articulo.value = null
      return
    }

    articulo.value =
        normalizarArticulo(
            response.data
        )

    /*
     * Obtenemos cuál es actualmente
     * la principal en base de datos.
     */
    const principalActual =
        articulo.value.fotos.find(
            foto =>
                Boolean(
                    Number(
                        foto.isPrincipal
                    )
                )
        )

    fotoPrincipalId.value =
        principalActual?.id || null

  } catch (error) {

    console.error(
        'Error cargando artículo:',
        error
    )

  } finally {
    cargando.value = false
  }
}

/*
|--------------------------------------------------------------------------
| GUARDAR TODOS LOS CAMBIOS
|--------------------------------------------------------------------------
|
| Guarda:
|
| - is_online
| - colores
| - foto principal
|
*/

const guardarConfiguracion = async ()=>{
  if (!articulo.value) {
    return
  }

  guardando.value = true

  try {

    const response =
        await service.update(
            slug.value,
            {
              is_online:
                  Boolean(
                      articulo.value
                          .is_online
                  ),

              colores:
              articulo.value
                  .colores,

              foto_principal_id:
              fotoPrincipalId.value
            }
        )

    if (response?.data) {
      articulo.value =
          normalizarArticulo(
              response.data
          )

      const principalActual =
          articulo.value.fotos.find(
              foto =>
                  Boolean(
                      Number(
                          foto.isPrincipal
                      )
                  )
          )

      fotoPrincipalId.value =
          principalActual?.id ||
          fotoPrincipalId.value
    }

  } catch (error) {

    console.error(
        'Error guardando artículo:',
        error
    )

  } finally {
    guardando.value = false
  }
}

/*
|--------------------------------------------------------------------------
| AGREGAR COLOR
|--------------------------------------------------------------------------
*/

const agregarColor = ()=>{
  if (!articulo.value) {
    return
  }

  const color =
      normalizarColor(
          nuevoColor.value
      )

  if (!color) {
    return
  }

  const existe =
      articulo.value.colores.some(
          item =>
              normalizarColor(
                  item
              ) === color
      )

  if (existe) {
    return
  }

  articulo.value.colores.push(
      color
  )
}

/*
|--------------------------------------------------------------------------
| QUITAR COLOR
|--------------------------------------------------------------------------
*/

const quitarColor = (
    color: string
)=>{
  if (!articulo.value) {
    return
  }

  articulo.value.colores =
      articulo.value.colores.filter(
          item =>
              normalizarColor(
                  item
              ) !==
              normalizarColor(
                  color
              )
      )

  if (
      normalizarColor(
          colorSeleccionado.value
      ) ===
      normalizarColor(color)
  ) {
    colorSeleccionado.value =
        null
  }

  if (
      normalizarColor(
          colorNuevaFoto.value
      ) ===
      normalizarColor(color)
  ) {
    colorNuevaFoto.value =
        null
  }
}

/*
|--------------------------------------------------------------------------
| ARCHIVOS / SUBIR FOTOS
|--------------------------------------------------------------------------
*/

const limpiarPreviews = ()=>{
  fotosNuevas.value.forEach(foto => {
    if (foto.preview) URL.revokeObjectURL(foto.preview)
  })
  fotosNuevas.value = []
}

const seleccionarFotos = (value: File | File[] | null)=>{
  limpiarPreviews()
  if (!value) return

  const archivos = Array.isArray(value) ? value : [value]
  fotosNuevas.value = archivos.map((archivo, index) => ({
    id: `${Date.now()}-${index}`,
    archivo,
    preview: URL.createObjectURL(archivo),
    detalle: '',
    estado: 'pendiente',
    error: null
  }))
  tiempoCargaFotos.value = null
  resumenCargaFotos.value = null
}

const abrirSubirFotos = ()=>{
  limpiarPreviews()
  colorNuevaFoto.value = colorSeleccionado.value
  tiempoCargaFotos.value = null
  resumenCargaFotos.value = null
  subiendoFotos.value = false
  dialogSubir.value = true
}


const cerrarSubirFotos = ()=>{
  if (subiendoFotos.value) return
  dialogSubir.value = false
  colorNuevaFoto.value = null
  tiempoCargaFotos.value = null
  resumenCargaFotos.value = null
  limpiarPreviews()
}

const formatearTiempo = (segundos: number)=>{
  if (segundos < 60) return `${segundos} segundos`
  const minutos = Math.floor(segundos / 60)
  const restantes = segundos % 60
  return restantes ? `${minutos} min ${restantes} s` : `${minutos} min`
}

const subirFotos = async ()=>{
  if (!fotosNuevas.value.length) return

  subiendoFotos.value = true
  guardando.value = true
  tiempoCargaFotos.value = null
  resumenCargaFotos.value = null

  const inicio = performance.now()
  let exitosas = 0
  let errores = 0

  for (const foto of fotosNuevas.value) {
    if (foto.estado === 'guardada') {
      exitosas++
      continue
    }

    foto.estado = 'subiendo'
    foto.error = null

    try {
      const data = new FormData()
      data.append('fotos[]', foto.archivo)

      if (colorNuevaFoto.value) data.append('color', colorNuevaFoto.value)
      if (foto.detalle.trim()) data.append('detalle', foto.detalle.trim())

      await service.subirFotos(slug.value, data)
      foto.estado = 'guardada'
      exitosas++
    } catch (error: any) {
      console.error(`Error subiendo ${foto.archivo.name}:`, error)
      foto.estado = 'error'
      foto.error = error?.response?.data?.message || error?.message || 'No se pudo guardar la fotografía.'
      errores++
    }
  }

  tiempoCargaFotos.value = Math.round((performance.now() - inicio) / 1000)
  resumenCargaFotos.value = { total: fotosNuevas.value.length, exitosas, errores }
  subiendoFotos.value = false
  guardando.value = false
  await cargar()
}
const eliminandoFotoId = ref<number | null>(
    null
)

const eliminarFoto = async (foto: any)=>{
  if (!foto?.id) {
    return
  }

  const confirmar = window.confirm(
      '¿Deseas eliminar esta fotografía? Esta acción no se puede deshacer.'
  )

  if (!confirmar) {
    return
  }

  eliminandoFotoId.value = foto.id

  try {

    await service.eliminarFoto(
        slug.value,
        foto.id
    )

    /*
     * Si esta era la principal,
     * limpiamos la selección local.
     */
    if (
        fotoPrincipal.value?.id ===
        foto.id
    ) {
      fotoPrincipalId.value = null
    }

    /*
     * Volvemos a obtener la información
     * actualizada del artículo.
     */
    await cargar()

  } catch (error: any) {

    console.error(
        'Error eliminando fotografía:',
        error
    )

    alert(
        error?.response?.data?.message ||
        'No se pudo eliminar la fotografía.'
    )

  } finally {

    eliminandoFotoId.value = null

  }
}
/*
|--------------------------------------------------------------------------
| EDITAR FOTO
|--------------------------------------------------------------------------
*/

const abrirEditarFoto = (
    foto: Foto
)=>{
  fotoEditando.value =
      foto

  colorFotoEditando.value =
      normalizarColor(
          foto.color
      )

  detalleFotoEditando.value =
      foto.detalle || ''

  dialogEditarFoto.value =
      true
}

const guardarFoto = async ()=>{
  if (!fotoEditando.value) {
    return
  }

  procesandoFoto.value =
      fotoEditando.value.id

  try {

    await service.actualizarFoto(
        slug.value,
        fotoEditando.value.id,
        {
          color:
          colorFotoEditando.value,

          detalle:
          detalleFotoEditando.value
        }
    )

    dialogEditarFoto.value =
        false

    fotoEditando.value =
        null

    await cargar()

  } catch (error) {

    console.error(
        'Error actualizando foto:',
        error
    )

  } finally {
    procesandoFoto.value = null
  }
}

/*
|--------------------------------------------------------------------------
| ELIMINAR FOTO
|--------------------------------------------------------------------------
*/



/*
|--------------------------------------------------------------------------
| VOLVER
|--------------------------------------------------------------------------
*/

const volver = ()=>{
  router.push(
      '/apps/online_surtilainez/articulos'
  )
}

/*
|--------------------------------------------------------------------------
| LIFECYCLE
|--------------------------------------------------------------------------
*/

onMounted(()=>{
  cargar()
})

onBeforeUnmount(()=>{
  limpiarPreviews()
})
</script>

<template>
  <div class="articulo-page pa-5">

    <!-- CARGANDO -->
    <div
        v-if="cargando"
        class="loading-container"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          size="45"
      />

      <div
          class="text-body-2 text-medium-emphasis mt-3"
      >
        Cargando artículo...
      </div>
    </div>

    <template v-else-if="articulo">

      <!-- HEADER -->
      <div class="page-header mb-5">

        <div class="d-flex align-center ga-3">

          <v-btn
              variant="outlined"
              prepend-icon="mdi-arrow-left"
              @click="volver"
          >
            Volver
          </v-btn>

          <div>

            <div
                class="d-flex align-center flex-wrap ga-2"
            >
              <div
                  class="text-h5 font-weight-bold"
              >
                {{ articulo.nombre }}
              </div>

              <v-chip
                  :color="
                    articulo.is_online
                      ? 'success'
                      : 'grey'
                  "
                  variant="tonal"
                  size="small"
              >
                {{
                  articulo.is_online
                      ? 'En web'
                      : 'Oculto'
                }}
              </v-chip>
            </div>

            <div
                class="text-body-2 text-medium-emphasis mt-1"
            >
              {{ articulo.familia }}

              <template
                  v-if="
                    articulo.subfamilia
                  "
              >
                · {{ articulo.subfamilia }}
              </template>

              · Código
              {{ articulo.codigo }}
            </div>

          </div>

        </div>

        <!-- ESTE GUARDA TODO -->
        <v-btn
            color="primary"
            prepend-icon="mdi-content-save-outline"
            :loading="guardando"
            @click="guardarConfiguracion"
        >
          Guardar cambios
        </v-btn>

      </div>

      <v-row>

        <!-- ================================================= -->
        <!-- COLUMNA IZQUIERDA -->
        <!-- ================================================= -->

        <v-col
            cols="12"
            lg="4"
        >

          <!-- CONFIGURACIÓN WEB -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="mb-4"
          >

            <v-card-title>
              Configuración web
            </v-card-title>

            <v-divider />

            <v-card-text class="pa-5">

              <div
                  class="d-flex align-center justify-space-between ga-4"
              >

                <div>

                  <div
                      class="text-subtitle-2 font-weight-bold"
                  >
                    Mostrar en la web
                  </div>

                  <div
                      class="text-caption text-medium-emphasis"
                  >
                    Permite que este producto
                    aparezca en surtilainez.com.
                  </div>

                </div>

                <v-switch
                    v-model="
                      articulo.is_online
                    "
                    color="success"
                    inset
                    hide-details
                />

              </div>

            </v-card-text>

          </v-card>

          <!-- FOTO PRINCIPAL -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="mb-4"
          >

            <v-card-title
                class="d-flex align-center"
            >
              Foto principal

              <v-spacer />

              <v-chip
                  v-if="fotoPrincipal"
                  size="small"
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-star"
              >
                Seleccionada
              </v-chip>
            </v-card-title>

            <v-divider />

            <div class="main-photo">

              <img
                  v-if="fotoPrincipal"
                  :src="
                    fotoPrincipal.url
                  "
                  :alt="
                    articulo.nombre
                  "
              >

              <div
                  v-else
                  class="no-main-photo"
              >
                <v-icon
                    icon="mdi-image-off-outline"
                    size="45"
                />

                <span>
                  Selecciona una fotografía
                </span>
              </div>

            </div>

            <v-card-text
                class="text-caption text-medium-emphasis"
            >
              Haz clic sobre una fotografía
              de la galería para seleccionarla
              como principal. El cambio se
              guardará al presionar
              <strong>Guardar cambios</strong>.
            </v-card-text>

          </v-card>

          <!-- COLORES -->
          <v-card
              variant="outlined"
              rounded="lg"
          >

            <v-card-title>
              Colores del artículo
            </v-card-title>

            <v-divider />

            <v-card-text class="pa-5">

              <div
                  class="text-caption text-medium-emphasis mb-4"
              >
                Selecciona los colores disponibles
                para este producto. Después podrás
                asociar cada fotografía a uno de
                estos colores.
              </div>

              <!-- COLORES EXISTENTES -->
              <div
                  v-if="colores.length"
                  class="colors-admin mb-5"
              >

                <div
                    v-for="color in colores"
                    :key="color"
                    class="color-item"
                >

                  <div
                      class="color-preview"
                      :style="{
                        backgroundColor:
                          color
                      }"
                  />

                  <span class="color-code">
                    {{ color }}
                  </span>

                  <v-btn
                      icon="mdi-close"
                      variant="text"
                      density="compact"
                      size="small"
                      color="error"
                      @click="
                        quitarColor(color)
                      "
                  />

                </div>

              </div>

              <div
                  v-else
                  class="text-caption text-medium-emphasis mb-5"
              >
                Este artículo todavía no
                tiene colores registrados.
              </div>

              <!-- SELECTOR -->
              <div
                  class="color-picker-container"
              >

                <div
                    class="text-subtitle-2 font-weight-bold"
                >
                  Agregar color
                </div>

                <div
                    class="text-caption text-medium-emphasis"
                >
                  Presiona el cuadro para
                  seleccionar el color.
                </div>

                <div
                    class="color-picker-actions"
                >

                  <input
                      v-model="nuevoColor"
                      type="color"
                      class="html-color-picker"
                  >

                  <div
                      class="selected-color"
                  >

                    <div
                        class="selected-color-preview"
                        :style="{
                          backgroundColor:
                            nuevoColor
                        }"
                    />

                    <span>
                      {{
                        nuevoColor
                            .toUpperCase()
                      }}
                    </span>

                  </div>

                  <v-btn
                      color="primary"
                      variant="tonal"
                      icon="mdi-plus"
                      @click="agregarColor"
                  />

                </div>

              </div>

              <div
                  class="text-caption text-medium-emphasis mt-3"
              >
                Los cambios de colores también
                se guardan con el botón
                <strong>Guardar cambios</strong>.
              </div>

            </v-card-text>

          </v-card>

        </v-col>

        <!-- ================================================= -->
        <!-- GALERÍA -->
        <!-- ================================================= -->

        <v-col
            cols="12"
            lg="8"
        >

          <v-card
              variant="outlined"
              rounded="lg"
          >

            <div class="gallery-header">

              <div>

                <div
                    class="text-h6 font-weight-bold"
                >
                  Fotografías
                </div>

                <div
                    class="text-caption text-medium-emphasis"
                >
                  {{ fotos.length }}
                  fotografías registradas
                </div>

              </div>

              <v-btn
                  color="primary"
                  prepend-icon="mdi-image-plus-outline"
                  @click="
                    abrirSubirFotos
                  "
              >
                Subir fotos
              </v-btn>

            </div>

            <v-divider />

            <!-- FILTROS -->
            <div class="color-filter">

              <v-chip
                  :color="
                    !colorSeleccionado
                      ? 'primary'
                      : undefined
                  "
                  :variant="
                    !colorSeleccionado
                      ? 'flat'
                      : 'outlined'
                  "
                  @click="
                    colorSeleccionado =
                      null
                  "
              >
                Todas
                ({{ fotos.length }})
              </v-chip>

              <v-chip
                  v-for="color in colores"
                  :key="color"
                  :color="
                    colorSeleccionado ===
                    color
                      ? 'primary'
                      : undefined
                  "
                  :variant="
                    colorSeleccionado ===
                    color
                      ? 'flat'
                      : 'outlined'
                  "
                  @click="
                    colorSeleccionado =
                      color
                  "
              >

                <span
                    class="filter-color-dot"
                    :style="{
                      backgroundColor:
                        color
                    }"
                />

                {{ color }}

                ({{
                  cantidadPorColor(
                      color
                  )
                }})

              </v-chip>

            </div>

            <v-divider />

            <!-- VACÍO -->
            <div
                v-if="
                  !fotosFiltradas.length
                "
                class="empty-gallery"
            >

              <v-icon
                  icon="mdi-image-multiple-outline"
                  size="55"
              />

              <div
                  class="text-subtitle-1 font-weight-bold mt-3"
              >
                No hay fotografías
              </div>

            </div>

            <!-- FOTOS -->
            <div
                v-else
                class="photos-grid"
            >

              <div
                  v-for="
                    foto in fotosFiltradas
                  "
                  :key="foto.id"
                  class="photo-card"
                  :class="{
                    'principal-photo':
                      esFotoPrincipal(foto)
                  }"
              >

                <!--
                ==================================================
                CLIC AQUÍ SELECCIONA LA FOTO PRINCIPAL
                ==================================================
                -->

                <div
                    class="photo-image"
                    @click="
                      seleccionarFotoPrincipal(
                        foto
                      )
                    "
                >

                  <img
                      :src="foto.url"
                      :alt="
                        foto.detalle ||
                        articulo.nombre
                      "
                      loading="lazy"
                  >

                  <!-- SELECCIONADA -->
                  <div
                      v-if="
                        esFotoPrincipal(
                          foto
                        )
                      "
                      class="principal-badge"
                  >

                    <v-icon
                        icon="mdi-star"
                        size="14"
                    />

                    Principal

                  </div>

                  <!-- HOVER -->
                  <div
                      v-else
                      class="select-principal-overlay"
                  >

                    <v-icon
                        icon="mdi-star-outline"
                        size="30"
                    />

                    <span>
                      Usar como principal
                    </span>

                  </div>

                </div>

                <div class="photo-body">

                  <div
                      class="d-flex align-center justify-space-between ga-2"
                  >

                    <div
                        v-if="foto.color"
                        class="photo-color"
                    >

                      <span
                          class="photo-color-dot"
                          :style="{
                            backgroundColor:
                              foto.color
                          }"
                      />

                      {{ foto.color }}

                    </div>

                    <span
                        v-else
                        class="text-caption text-medium-emphasis"
                    >
                      Sin color
                    </span>

                    <!--
                    IMPORTANTE:
                    STOP evita seleccionar principal
                    al abrir menú.
                    -->

                    <v-menu>

                      <template
                          #activator="{ props }"
                      >

                        <v-btn
                            v-bind="props"
                            icon="mdi-dots-vertical"
                            variant="text"
                            size="small"
                            color="grey-darken-2"
                            :loading="
                              procesandoFoto === foto.id ||
                              eliminandoFotoId === foto.id
                            "
                            @click.stop
                        />

                      </template>

                      <v-list density="compact">

                        <v-list-item
                            prepend-icon="mdi-pencil-outline"
                            title="Editar foto"
                            @click="
                              abrirEditarFoto(
                                foto
                              )
                            "
                        />

                        <v-list-item
                            prepend-icon="mdi-delete-outline"
                            title="Eliminar fotografía"
                            class="text-error"
                            :disabled="
                              procesandoFoto === foto.id ||
                              eliminandoFotoId === foto.id
                            "
                            @click="
                              eliminarFoto(
                                foto
                              )
                            "
                        />

                      </v-list>

                    </v-menu>

                  </div>

                  <div
                      v-if="
                        foto.detalle
                      "
                      class="photo-detail"
                  >
                    {{ foto.detalle }}
                  </div>

                </div>

              </div>

            </div>

          </v-card>

        </v-col>

      </v-row>

    </template>

    <!-- ===================================================== -->
    <!-- SUBIR FOTOS -->
    <!-- ===================================================== -->

    <v-dialog v-model="dialogSubir" max-width="850" persistent>
      <v-card rounded="lg">
        <v-card-title class="pa-5 d-flex align-center">
          <div>
            <div class="text-h6 font-weight-bold">Subir fotografías</div>
            <div class="text-caption text-medium-emphasis">Cada fotografía se guardará individualmente.</div>
          </div>
          <v-spacer />
          <v-btn icon="mdi-close" variant="text" :disabled="subiendoFotos" @click="cerrarSubirFotos" />
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">
          <v-select
              v-model="colorNuevaFoto"
              :items="colores"
              label="Color de estas fotografías"
              variant="outlined"
              clearable
              hint="Este color se aplicará a todas las fotografías"
              persistent-hint
              :disabled="subiendoFotos"
              class="mb-5"
          >
            <template #selection="{ item }">
              <div class="select-color-item">
                <span class="select-color-dot" :style="{ backgroundColor: item.value }" />
                {{ item.value }}
              </div>
            </template>
            <template #item="{ props, item }">
              <v-list-item v-bind="props">
                <template #prepend>
                  <span class="select-color-dot" :style="{ backgroundColor: item.value }" />
                </template>
              </v-list-item>
            </template>
          </v-select>

          <v-file-input
              accept="image/png,image/jpeg,image/webp"
              label="Seleccionar fotografías"
              prepend-icon=""
              prepend-inner-icon="mdi-image-multiple-outline"
              variant="outlined"
              multiple
              show-size
              :disabled="subiendoFotos"
              @update:model-value="seleccionarFotos"
          />

          <div v-if="subiendoFotos" class="mt-5">
            <div class="d-flex align-center justify-space-between mb-2">
              <span class="text-body-2 font-weight-medium">Procesando fotografías...</span>
              <span class="text-caption">{{ progresoFotos }}%</span>
            </div>
            <v-progress-linear :model-value="progresoFotos" height="8" rounded color="primary" />
            <div class="text-caption text-medium-emphasis mt-2">
              {{ cantidadFotosGuardadas }} de {{ fotosNuevas.length }} guardadas correctamente
            </div>
          </div>

          <v-alert
              v-if="resumenCargaFotos"
              :type="resumenCargaFotos.errores ? 'warning' : 'success'"
              variant="tonal"
              class="mt-5"
          >
            <div class="font-weight-bold">Proceso terminado</div>
            <div class="mt-1">
              {{ resumenCargaFotos.exitosas }} guardadas correctamente.
              <template v-if="resumenCargaFotos.errores">{{ resumenCargaFotos.errores }} con error.</template>
            </div>
            <div v-if="tiempoCargaFotos !== null" class="mt-1">
              Tiempo total: <strong>{{ formatearTiempo(tiempoCargaFotos) }}</strong>
            </div>
          </v-alert>

          <div v-if="fotosNuevas.length" class="upload-photo-list mt-5">
            <div v-for="(foto, index) in fotosNuevas" :key="foto.id" class="upload-photo-item">
              <div class="upload-preview">
                <img :src="foto.preview" :alt="foto.archivo.name">
                <div class="upload-number">{{ index + 1 }}</div>
              </div>

              <div class="upload-photo-content">
                <div class="d-flex align-center ga-2 mb-2">
                  <div class="text-body-2 font-weight-bold text-truncate">Foto {{ index + 1 }}</div>
                  <v-spacer />
                  <v-chip v-if="foto.estado === 'pendiente'" size="small" variant="tonal">Pendiente</v-chip>
                  <v-chip v-else-if="foto.estado === 'subiendo'" size="small" color="primary" variant="tonal">
                    <v-progress-circular indeterminate size="13" width="2" class="mr-2" /> Subiendo
                  </v-chip>
                  <v-chip v-else-if="foto.estado === 'guardada'" size="small" color="success" variant="tonal" prepend-icon="mdi-check-circle-outline">
                    Foto {{ index + 1 }} guardada
                  </v-chip>
                  <v-chip v-else size="small" color="error" variant="tonal" prepend-icon="mdi-alert-circle-outline">Error</v-chip>
                </div>

                <div class="text-caption text-medium-emphasis text-truncate mb-3">
                  {{ foto.archivo.name }} · {{ (foto.archivo.size / 1024 / 1024).toFixed(2) }} MB
                </div>

                <v-text-field
                    v-model="foto.detalle"
                    label="Detalle de esta fotografía"
                    placeholder="Ej. Vista frontal, lateral, interior..."
                    variant="outlined"
                    density="comfortable"
                    maxlength="255"
                    counter
                    hide-details="auto"
                    :disabled="subiendoFotos || foto.estado === 'guardada'"
                />

                <v-alert v-if="foto.estado === 'error'" type="error" variant="tonal" density="compact" class="mt-3">
                  {{ foto.error }}
                </v-alert>
              </div>
            </div>
          </div>
        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">
          <div v-if="fotosNuevas.length" class="text-caption text-medium-emphasis">
            {{ fotosNuevas.length }} fotografías
            <template v-if="cantidadFotosGuardadas"> · {{ cantidadFotosGuardadas }} guardadas</template>
            <template v-if="cantidadFotosError"> · {{ cantidadFotosError }} con error</template>
          </div>
          <v-spacer />
          <v-btn variant="text" :disabled="subiendoFotos" @click="cerrarSubirFotos">
            {{ resumenCargaFotos ? 'Cerrar' : 'Cancelar' }}
          </v-btn>
          <v-btn
              color="primary"
              prepend-icon="mdi-upload"
              :loading="subiendoFotos"
              :disabled="!fotosNuevas.length || subiendoFotos || fotosNuevas.every(foto => foto.estado === 'guardada')"
              @click="subirFotos"
          >
            {{ cantidadFotosError ? 'Reintentar errores' : `Subir (${fotosNuevas.length})` }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ===================================================== -->
    <!-- EDITAR FOTO -->
    <!-- ===================================================== -->

    <v-dialog
        v-model="dialogEditarFoto"
        max-width="520"
        persistent
    >

      <v-card
          v-if="fotoEditando"
          rounded="lg"
      >

        <v-card-title
            class="pa-5"
        >
          Editar fotografía
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">

          <div
              class="edit-photo-preview mb-4"
          >

            <img
                :src="
                  fotoEditando.url
                "
                alt="Fotografía"
            >

          </div>

          <v-select
              v-model="
                colorFotoEditando
              "
              :items="colores"
              label="Color"
              variant="outlined"
              clearable
          >

            <template
                #selection="{ item }"
            >

              <div
                  class="select-color-item"
              >

                <span
                    class="select-color-dot"
                    :style="{
                      backgroundColor:
                        item.value
                    }"
                />

                {{ item.value }}

              </div>

            </template>

            <template
                #item="{ props, item }"
            >

              <v-list-item
                  v-bind="props"
              >

                <template #prepend>

                  <span
                      class="select-color-dot"
                      :style="{
                        backgroundColor:
                          item.value
                      }"
                  />

                </template>

              </v-list-item>

            </template>

          </v-select>

          <v-text-field
              v-model="
                detalleFotoEditando
              "
              label="Detalle"
              variant="outlined"
              maxlength="255"
              counter
          />

        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">

          <v-spacer />

          <v-btn
              variant="text"
              @click="
                dialogEditarFoto =
                  false
              "
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              prepend-icon="mdi-content-save-outline"
              :loading="
                procesandoFoto ===
                fotoEditando.id
              "
              @click="
                guardarFoto
              "
          >
            Guardar
          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

  </div>
</template>

<style scoped>
.articulo-page {
  max-width: 1500px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.loading-container {
  min-height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

/*
|--------------------------------------------------------------------------
| FOTO PRINCIPAL
|--------------------------------------------------------------------------
*/

.main-photo {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7f7f7;
}

.main-photo img {
  width: 100%;
  height: 100%;
  padding: 15px;
  object-fit: contain;
}

.no-main-photo {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 8px;
  color: #9ca3af;
  font-size: 12px;
}

/*
|--------------------------------------------------------------------------
| COLORES
|--------------------------------------------------------------------------
*/

.colors-admin {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.color-item {
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 8px;
}

.color-preview {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border: 1px solid #d1d5db;
  border-radius: 7px;
}

.color-code {
  flex: 1;
  font-size: 13px;
  font-weight: 600;
}

.color-picker-container {
  padding: 14px;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 10px;
}

.color-picker-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
}

.html-color-picker {
  width: 58px;
  height: 46px;
  flex-shrink: 0;
  padding: 3px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}

.html-color-picker::-webkit-color-swatch-wrapper {
  padding: 2px;
}

.html-color-picker::-webkit-color-swatch {
  border: none;
  border-radius: 5px;
}

.selected-color {
  min-width: 0;
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}

.selected-color-preview {
  width: 23px;
  height: 23px;
  flex-shrink: 0;
  border: 1px solid #d1d5db;
  border-radius: 50%;
}

.filter-color-dot,
.photo-color-dot,
.select-color-dot {
  display: inline-block;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  margin-right: 6px;
  border: 1px solid #cbd5e1;
  border-radius: 50%;
}

.photo-color {
  display: flex;
  align-items: center;
  font-size: 11px;
  font-weight: 600;
}

.select-color-item {
  display: flex;
  align-items: center;
}

/*
|--------------------------------------------------------------------------
| GALERÍA
|--------------------------------------------------------------------------
*/

.gallery-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 18px 20px;
}

.color-filter {
  display: flex;
  overflow-x: auto;
  gap: 8px;
  padding: 14px 20px;
}

.photos-grid {
  display: grid;
  grid-template-columns:
      repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding: 18px;
}

.photo-card {
  overflow: hidden;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 10px;
  background:
      rgb(var(--v-theme-surface));

  transition:
      border-color .18s ease,
      box-shadow .18s ease,
      transform .18s ease;
}

.photo-card:hover {
  transform: translateY(-2px);
}

.principal-photo {
  border: 2px solid
  rgb(var(--v-theme-primary));

  box-shadow:
      0 0 0 2px
      rgba(var(--v-theme-primary), .10);
}

.photo-image {
  position: relative;
  height: 210px;
  overflow: hidden;
  background: #f6f7f8;
  cursor: pointer;
}

.photo-image img {
  width: 100%;
  height: 100%;
  padding: 8px;
  object-fit: contain;
}

.principal-badge {
  position: absolute;
  top: 8px;
  left: 8px;

  z-index: 2;

  display: flex;
  align-items: center;
  gap: 4px;

  padding: 5px 9px;

  border-radius: 20px;

  background:
      rgb(var(--v-theme-primary));

  color: white;

  font-size: 10px;
  font-weight: 600;
}

.select-principal-overlay {
  position: absolute;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;

  gap: 6px;

  background:
      rgba(0, 0, 0, .46);

  color: white;

  opacity: 0;

  transition:
      opacity .18s ease;
}

.photo-image:hover
.select-principal-overlay {
  opacity: 1;
}

.select-principal-overlay span {
  font-size: 12px;
  font-weight: 600;
}

.photo-body {
  padding: 9px 10px;
}

.photo-detail {
  margin-top: 6px;
  overflow: hidden;

  color: rgba(
      var(--v-theme-on-surface),
      .6
  );

  font-size: 11px;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-gallery {
  min-height: 400px;

  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;

  color: #9ca3af;
  text-align: center;
}

/*
|--------------------------------------------------------------------------
| PREVIEWS
|--------------------------------------------------------------------------
*/

.new-previews {
  display: grid;
  grid-template-columns:
      repeat(4, 1fr);
  gap: 8px;
}

.new-previews img {
  width: 100%;
  height: 110px;
  padding: 4px;
  border: 1px solid #ddd;
  border-radius: 7px;
  object-fit: contain;
}

.edit-photo-preview {
  height: 250px;
  overflow: hidden;
  border-radius: 9px;
  background: #f7f7f7;
}

.edit-photo-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.upload-photo-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.upload-photo-item {
  display: flex;
  gap: 16px;
  padding: 14px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 10px;
}

.upload-preview {
  position: relative;
  width: 130px;
  height: 130px;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f7f7f7;
}

.upload-preview img {
  width: 100%;
  height: 100%;
  padding: 5px;
  object-fit: contain;
}

.upload-number {
  position: absolute;
  top: 6px;
  left: 6px;
  min-width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  border-radius: 20px;
  background: rgba(0, 0, 0, .72);
  color: white;
  font-size: 11px;
  font-weight: 700;
}

.upload-photo-content {
  min-width: 0;
  flex: 1;
}

/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 1000px) {

  .photos-grid {
    grid-template-columns:
        repeat(2, minmax(0, 1fr));
  }

}

@media (max-width: 600px) {

  .articulo-page {
    padding: 12px !important;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .photos-grid {
    grid-template-columns: 1fr;
  }

  .gallery-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .new-previews {
    grid-template-columns:
        repeat(2, 1fr);
  }

  .color-picker-actions {
    flex-wrap: wrap;
  }

  .upload-photo-item {
    flex-direction: column;
  }

  .upload-preview {
    width: 100%;
    height: 190px;
  }

  /*
   * En móvil no existe hover,
   * por eso mostramos siempre
   * la opción.
   */
  .select-principal-overlay {
    top: auto;
    height: 55px;
    opacity: 1;
  }

}
</style>

