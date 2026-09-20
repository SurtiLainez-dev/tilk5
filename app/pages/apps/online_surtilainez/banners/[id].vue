<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BannerService } from '~/services/online/banner.service'

const route = useRoute()
const router = useRouter()
const bannerService = BannerService()

const id = computed(() => String(route.params.id))

const formRef = ref()
const cargando = ref(true)
const guardando = ref(false)

const imagen = ref<File | null>(null)
const imagenFondo = ref<File | null>(null)

const imagenActual = ref<string | null>(null)
const imagenFondoActual = ref<string | null>(null)

const imagenPreviewLocal = ref<string | null>(null)
const imagenFondoPreviewLocal = ref<string | null>(null)

const form = ref({
  pre_titulo: '',
  pre_precio: null as number | null,
  detalle: '',
  sub_title_1: '',
  sub_title_2: '',
  sub_precio: null as number | null,
  btn: false,
  btn_titulo: '',
  ruta: '',
  color: '#1A237E',
  estado: true
})

const imagenPreview = computed(() => {
  return imagenPreviewLocal.value || imagenActual.value
})

const imagenFondoPreview = computed(() => {
  return imagenFondoPreviewLocal.value || imagenFondoActual.value
})

const colorPreview = computed(() => {
  if (!form.value.color) return '#1A237E'

  return form.value.color.startsWith('#')
      ? form.value.color
      : `#${form.value.color}`
})

const tieneContenido = computed(() => {
  return Boolean(
      form.value.pre_titulo ||
      form.value.detalle ||
      form.value.sub_title_1 ||
      form.value.sub_title_2 ||
      form.value.pre_precio !== null ||
      form.value.sub_precio !== null
  )
})

const cargar = async () => {
  cargando.value = true

  try {
    const response = await bannerService.show(id.value)
    const banner = response?.data

    if (!banner) return

    form.value.pre_titulo = banner.pre_titulo || ''

    form.value.pre_precio =
        banner.pre_precio !== null &&
        banner.pre_precio !== undefined
            ? Number(banner.pre_precio)
            : null

    form.value.detalle = banner.detalle || ''
    form.value.sub_title_1 = banner.sub_title_1 || ''
    form.value.sub_title_2 = banner.sub_title_2 || ''

    form.value.sub_precio =
        banner.sub_precio !== null &&
        banner.sub_precio !== undefined
            ? Number(banner.sub_precio)
            : null

    form.value.btn = Boolean(Number(banner.btn))
    form.value.btn_titulo = banner.btn_titulo || ''

    form.value.ruta =
        banner.ruta &&
        banner.ruta !== 'null'
            ? banner.ruta
            : ''

    form.value.color = banner.color
        ? (
            String(banner.color).startsWith('#')
                ? String(banner.color)
                : `#${banner.color}`
        )
        : '#1A237E'

    form.value.estado = Boolean(Number(banner.estado))

    imagenActual.value = banner.img || null
    imagenFondoActual.value = banner.img_back || null

  } catch (error) {
    console.error(
        'Error cargando banner:',
        error
    )
  } finally {
    cargando.value = false
  }
}

const seleccionarImagen = (
    value: File | File[] | null
) => {
  const file = Array.isArray(value)
      ? value[0]
      : value

  if (imagenPreviewLocal.value) {
    URL.revokeObjectURL(
        imagenPreviewLocal.value
    )

    imagenPreviewLocal.value = null
  }

  imagen.value = file || null

  if (!file) return

  imagenPreviewLocal.value =
      URL.createObjectURL(file)
}

const seleccionarImagenFondo = (
    value: File | File[] | null
) => {
  const file = Array.isArray(value)
      ? value[0]
      : value

  if (imagenFondoPreviewLocal.value) {
    URL.revokeObjectURL(
        imagenFondoPreviewLocal.value
    )

    imagenFondoPreviewLocal.value = null
  }

  imagenFondo.value = file || null

  if (!file) return

  imagenFondoPreviewLocal.value =
      URL.createObjectURL(file)
}

const cancelarNuevaImagen = () => {
  imagen.value = null

  if (imagenPreviewLocal.value) {
    URL.revokeObjectURL(
        imagenPreviewLocal.value
    )
  }

  imagenPreviewLocal.value = null
}

const cancelarNuevoFondo = () => {
  imagenFondo.value = null

  if (imagenFondoPreviewLocal.value) {
    URL.revokeObjectURL(
        imagenFondoPreviewLocal.value
    )
  }

  imagenFondoPreviewLocal.value = null
}

const limpiarBoton = () => {
  if (form.value.btn) return

  form.value.btn_titulo = ''
  form.value.ruta = ''
}

const crearFormData = () => {
  const data = new FormData()

  data.append(
      'pre_titulo',
      form.value.pre_titulo || ''
  )

  if (form.value.pre_precio !== null) {
    data.append(
        'pre_precio',
        String(form.value.pre_precio)
    )
  }

  data.append(
      'detalle',
      form.value.detalle || ''
  )

  data.append(
      'sub_title_1',
      form.value.sub_title_1 || ''
  )

  data.append(
      'sub_title_2',
      form.value.sub_title_2 || ''
  )

  if (form.value.sub_precio !== null) {
    data.append(
        'sub_precio',
        String(form.value.sub_precio)
    )
  }

  data.append(
      'btn',
      form.value.btn ? '1' : '0'
  )

  data.append(
      'btn_titulo',
      form.value.btn
          ? form.value.btn_titulo || ''
          : ''
  )

  data.append(
      'ruta',
      form.value.btn
          ? form.value.ruta || ''
          : ''
  )

  data.append(
      'color',
      form.value.color.replace('#', '')
  )

  data.append(
      'estado',
      form.value.estado ? '1' : '0'
  )

  if (imagen.value) {
    data.append(
        'img',
        imagen.value
    )
  }

  if (imagenFondo.value) {
    data.append(
        'img_back',
        imagenFondo.value
    )
  }

  return data
}

const guardar = async () => {
  const resultado =
      await formRef.value?.validate()

  if (
      resultado &&
      !resultado.valid
  ) return

  guardando.value = true

  try {
    const data = crearFormData()

    const response =
        await bannerService.update(
            id.value,
            data
        )

    const banner = response?.data

    /*
     * Si Laravel devuelve el banner actualizado,
     * refrescamos las imágenes actuales.
     */
    if (banner) {
      imagenActual.value =
          banner.img || null

      imagenFondoActual.value =
          banner.img_back || null
    }

    cancelarNuevaImagen()
    cancelarNuevoFondo()

    /*
     * Volvemos a cargar para asegurarnos de que
     * la pantalla refleje exactamente lo guardado.
     */
    await cargar()

  } catch (error) {
    console.error(
        'Error actualizando banner:',
        error
    )
  } finally {
    guardando.value = false
  }
}

const volver = () => {
  router.push(
      '/apps/online_surtilainez/banners'
  )
}

const abrirDestino = () => {
  if (!form.value.ruta) return

  window.open(
      form.value.ruta,
      '_blank'
  )
}

const formatoPrecio = (
    precio: number | null
) => {
  if (precio === null) return ''

  return Number(precio)
      .toLocaleString(
          'es-HN',
          {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          }
      )
}

onMounted(() => {
  cargar()
})

onBeforeUnmount(() => {
  if (imagenPreviewLocal.value) {
    URL.revokeObjectURL(
        imagenPreviewLocal.value
    )
  }

  if (imagenFondoPreviewLocal.value) {
    URL.revokeObjectURL(
        imagenFondoPreviewLocal.value
    )
  }
})
</script>

<template>
  <div class="pa-5">

    <!-- CARGANDO -->
    <div
        v-if="cargando"
        class="d-flex align-center justify-center"
        style="min-height: 500px"
    >
      <div class="text-center">

        <v-progress-circular
            indeterminate
            color="primary"
            size="45"
        />

        <div
            class="text-body-2 text-medium-emphasis mt-4"
        >
          Cargando banner...
        </div>

      </div>
    </div>

    <template v-else>

      <!-- CABECERA -->
      <div
          class="d-flex flex-wrap align-center justify-space-between ga-4 mb-5"
      >
        <div
            class="d-flex align-center ga-3"
        >
          <v-btn
              variant="tonal"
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
                Editar banner
              </div>

              <v-chip
                  :color="
                                    form.estado
                                        ? 'success'
                                        : 'grey'
                                "
                  size="small"
                  variant="tonal"
              >
                {{
                  form.estado
                      ? 'Activo'
                      : 'Inactivo'
                }}
              </v-chip>
            </div>

            <div
                class="text-body-2 text-medium-emphasis mt-1"
            >
              Banner #{{ id }}
            </div>
          </div>
        </div>

        <v-btn
            color="primary"
            prepend-icon="mdi-content-save-outline"
            :loading="guardando"
            @click="guardar"
        >
          Guardar cambios
        </v-btn>
      </div>

      <!-- PREVIEW GRANDE -->
      <v-card
          variant="outlined"
          rounded="lg"
          class="mb-5 overflow-hidden"
      >
        <div
            class="preview-header px-5 py-3"
        >
          <div
              class="d-flex align-center ga-2"
          >
            <v-icon
                icon="mdi-monitor-eye"
                size="20"
            />

            <span
                class="text-subtitle-2 font-weight-bold"
            >
                            Vista previa del banner
                        </span>
          </div>

          <div
              class="text-caption text-medium-emphasis"
          >
            Aproximación de cómo se verá
            en surtilainez.com
          </div>
        </div>

        <v-divider />

        <!-- HERO PREVIEW -->
        <div
            class="hero-preview"
            :style="{
                        backgroundColor:
                            colorPreview,
                        backgroundImage:
                            imagenFondoPreview
                                ? `url('${imagenFondoPreview}')`
                                : 'none'
                    }"
        >
          <div
              v-if="imagenFondoPreview"
              class="hero-background-overlay"
          />

          <!-- DECORACIÓN -->
          <div
              class="hero-decoration hero-decoration-left"
          />

          <div
              class="hero-decoration hero-decoration-right"
          />

          <!-- CONTENIDO -->
          <div class="hero-inner">

            <!-- TEXTO -->
            <div class="hero-copy">

              <div
                  v-if="form.pre_titulo"
                  class="hero-kicker"
              >
                {{ form.pre_titulo }}
              </div>

              <div
                  v-if="form.detalle"
                  class="hero-title"
              >
                {{ form.detalle }}
              </div>

              <div
                  v-else
                  class="hero-title hero-placeholder"
              >
                Título principal
              </div>

              <div
                  v-if="form.sub_title_1"
                  class="hero-subtitle"
              >
                {{ form.sub_title_1 }}
              </div>

              <div
                  v-if="form.sub_title_2"
                  class="hero-subtitle second"
              >
                {{ form.sub_title_2 }}
              </div>

              <div
                  v-if="
                                    form.pre_precio !== null ||
                                    form.sub_precio !== null
                                "
                  class="hero-prices"
              >
                <div
                    v-if="
                                        form.pre_precio !== null
                                    "
                    class="hero-main-price"
                >
                  <span>L</span>

                  {{
                    formatoPrecio(
                        form.pre_precio
                    )
                  }}
                </div>

                <div
                    v-if="
                                        form.sub_precio !== null
                                    "
                    class="hero-secondary-price"
                >
                  L
                  {{
                    formatoPrecio(
                        form.sub_precio
                    )
                  }}
                </div>
              </div>

              <button
                  v-if="form.btn"
                  type="button"
                  class="hero-button"
                  @click="abrirDestino"
              >
                {{
                  form.btn_titulo ||
                  'Conoce más'
                }}

                <v-icon
                    icon="mdi-arrow-right"
                    size="17"
                />
              </button>

            </div>

            <!-- IMAGEN -->
            <div class="hero-image-area">

              <img
                  v-if="imagenPreview"
                  :src="imagenPreview"
                  alt="Imagen del banner"
                  class="hero-image"
              >

              <div
                  v-else
                  class="hero-image-placeholder"
              >
                <v-icon
                    icon="mdi-image-outline"
                    size="55"
                />

                <span>
                                    Sin imagen principal
                                </span>
              </div>

            </div>

          </div>
        </div>
      </v-card>

      <!-- FORMULARIO -->
      <v-form
          ref="formRef"
          @submit.prevent="guardar"
      >
        <v-row>

          <!-- IZQUIERDA -->
          <v-col
              cols="12"
              lg="7"
          >

            <!-- CONTENIDO -->
            <v-card
                variant="outlined"
                rounded="lg"
                class="mb-4"
            >
              <v-card-title
                  class="d-flex align-center ga-2"
              >
                <v-icon
                    icon="mdi-text-box-outline"
                    size="21"
                />

                Contenido
              </v-card-title>

              <v-divider />

              <v-card-text class="pa-5">

                <div class="field-block">

                  <div class="field-title">
                    Título pequeño
                  </div>

                  <div class="field-description">
                    Aparece sobre el título
                    principal. Ejemplo:
                    “Aceptamos pago por Zelle”.
                  </div>

                  <v-text-field
                      v-model="form.pre_titulo"
                      placeholder="Ej. Aceptamos pago por Zelle"
                      variant="outlined"
                      hide-details="auto"
                      maxlength="100"
                      counter
                  />

                </div>

                <div class="field-block">

                  <div class="field-title">
                    Título principal
                  </div>

                  <div class="field-description">
                    Es el mensaje principal
                    y más grande del banner.
                  </div>

                  <v-textarea
                      v-model="form.detalle"
                      placeholder="Mensaje principal del banner"
                      variant="outlined"
                      rows="3"
                      auto-grow
                      hide-details="auto"
                      maxlength="220"
                      counter
                  />

                </div>

                <div class="field-block">

                  <div class="field-title">
                    Subtítulo
                  </div>

                  <div class="field-description">
                    Texto adicional debajo
                    del título principal.
                  </div>

                  <v-text-field
                      v-model="form.sub_title_1"
                      placeholder="Información adicional"
                      variant="outlined"
                      hide-details="auto"
                      maxlength="150"
                      counter
                  />

                </div>

                <div class="field-block">

                  <div class="field-title">
                    Segundo subtítulo
                  </div>

                  <div class="field-description">
                    Línea adicional opcional.
                  </div>

                  <v-text-field
                      v-model="form.sub_title_2"
                      placeholder="Información adicional opcional"
                      variant="outlined"
                      hide-details="auto"
                      maxlength="150"
                      counter
                  />

                </div>

                <div class="field-block mb-0">

                  <div class="field-title">
                    Precios
                  </div>

                  <div class="field-description">
                    Solo son necesarios
                    cuando el banner anuncia
                    un producto u oferta.
                  </div>

                  <v-row>
                    <v-col
                        cols="12"
                        sm="6"
                    >
                      <v-text-field
                          v-model.number="form.pre_precio"
                          label="Precio principal"
                          prefix="L"
                          type="number"
                          min="0"
                          step="0.01"
                          variant="outlined"
                          hide-details="auto"
                          clearable
                      />
                    </v-col>

                    <v-col
                        cols="12"
                        sm="6"
                    >
                      <v-text-field
                          v-model.number="form.sub_precio"
                          label="Precio secundario"
                          prefix="L"
                          type="number"
                          min="0"
                          step="0.01"
                          variant="outlined"
                          hide-details="auto"
                          clearable
                      />
                    </v-col>
                  </v-row>

                </div>

              </v-card-text>
            </v-card>

            <!-- BOTÓN -->
            <v-card
                variant="outlined"
                rounded="lg"
                class="mb-4"
            >
              <v-card-title
                  class="d-flex align-center ga-2"
              >
                <v-icon
                    icon="mdi-cursor-default-click-outline"
                    size="21"
                />

                Botón y destino
              </v-card-title>

              <v-divider />

              <v-card-text class="pa-5">

                <div
                    class="d-flex align-start justify-space-between ga-4"
                >
                  <div>
                    <div class="field-title">
                      Mostrar botón
                    </div>

                    <div
                        class="field-description mb-0"
                    >
                      Activa el botón de
                      acción dentro del
                      banner.
                    </div>
                  </div>

                  <v-switch
                      v-model="form.btn"
                      color="primary"
                      hide-details
                      inset
                      @update:model-value="limpiarBoton"
                  />
                </div>

                <template v-if="form.btn">

                  <v-divider class="my-5" />

                  <div class="field-block">

                    <div class="field-title">
                      Texto del botón
                    </div>

                    <div class="field-description">
                      Ejemplo:
                      “Conoce más”.
                    </div>

                    <v-text-field
                        v-model="form.btn_titulo"
                        placeholder="Conoce más"
                        variant="outlined"
                        hide-details="auto"
                        maxlength="50"
                        :rules="[
                                                v =>
                                                    !form.btn ||
                                                    !!v ||
                                                    'Escribe el texto del botón'
                                            ]"
                    />

                  </div>

                  <div
                      class="field-block mb-0"
                  >
                    <div class="field-title">
                      Ruta
                    </div>

                    <div class="field-description">
                      Dirección interna a
                      la que será enviado
                      el cliente.
                    </div>

                    <v-text-field
                        v-model="form.ruta"
                        placeholder="/noticias/pagos-por-zelle"
                        prepend-inner-icon="mdi-link-variant"
                        variant="outlined"
                        hide-details="auto"
                    />

                  </div>

                </template>

              </v-card-text>
            </v-card>

            <!-- PUBLICACIÓN -->
            <v-card
                variant="outlined"
                rounded="lg"
            >
              <v-card-title
                  class="d-flex align-center ga-2"
              >
                <v-icon
                    icon="mdi-web"
                    size="21"
                />

                Publicación
              </v-card-title>

              <v-divider />

              <v-card-text class="pa-5">

                <div
                    class="d-flex align-start justify-space-between ga-4"
                >
                  <div>
                    <div class="field-title">
                      Banner activo
                    </div>

                    <div
                        class="field-description mb-0"
                    >
                      Los banners activos
                      pueden aparecer en
                      surtilainez.com.
                    </div>
                  </div>

                  <v-switch
                      v-model="form.estado"
                      color="success"
                      hide-details
                      inset
                  />
                </div>

              </v-card-text>
            </v-card>

          </v-col>

          <!-- DERECHA -->
          <v-col
              cols="12"
              lg="5"
          >

            <!-- DISEÑO -->
            <v-card
                variant="outlined"
                rounded="lg"
                class="mb-4"
            >
              <v-card-title
                  class="d-flex align-center ga-2"
              >
                <v-icon
                    icon="mdi-palette-outline"
                    size="21"
                />

                Diseño
              </v-card-title>

              <v-divider />

              <v-card-text class="pa-5">

                <!-- COLOR -->
                <div class="field-block">

                  <div class="field-title">
                    Color de fondo
                  </div>

                  <div class="field-description">
                    Color principal del
                    banner.
                  </div>

                  <div
                      class="d-flex align-center ga-3"
                  >
                    <input
                        v-model="form.color"
                        type="color"
                        class="color-picker"
                    >

                    <v-text-field
                        v-model="form.color"
                        variant="outlined"
                        density="compact"
                        hide-details
                    />
                  </div>

                </div>

                <!-- IMAGEN ACTUAL -->
                <div class="field-block">

                  <div class="field-title">
                    Imagen principal
                  </div>

                  <div class="field-description">
                    Imagen que aparece al
                    lado derecho del banner.
                    Selecciona otra para
                    reemplazarla.
                  </div>

                  <div
                      v-if="imagenActual"
                      class="current-image mb-3"
                  >
                    <img
                        :src="imagenActual"
                        alt="Imagen actual"
                    >

                    <div
                        class="current-image-label"
                    >
                      Imagen actual
                    </div>
                  </div>

                  <v-file-input
                      accept="image/png,image/jpeg,image/webp"
                      label="Reemplazar imagen"
                      prepend-icon=""
                      prepend-inner-icon="mdi-image-outline"
                      variant="outlined"
                      show-size
                      hide-details="auto"
                      @update:model-value="seleccionarImagen"
                  />

                  <div
                      v-if="imagen"
                      class="d-flex align-center justify-space-between mt-2"
                  >
                                        <span
                                            class="text-caption text-success"
                                        >
                                            Nueva imagen seleccionada
                                        </span>

                    <v-btn
                        size="x-small"
                        variant="text"
                        color="error"
                        @click="cancelarNuevaImagen"
                    >
                      Cancelar cambio
                    </v-btn>
                  </div>

                  <v-alert
                      type="info"
                      variant="tonal"
                      density="compact"
                      class="mt-3"
                  >
                    Recomendado:
                    aproximadamente
                    900 × 700 px,
                    PNG o WebP.
                  </v-alert>

                </div>

                <!-- FONDO -->
                <div
                    class="field-block mb-0"
                >

                  <div class="field-title">
                    Imagen de fondo
                  </div>

                  <div class="field-description">
                    Opcional. Si existe,
                    cubre el fondo completo
                    del banner.
                  </div>

                  <div
                      v-if="imagenFondoActual"
                      class="current-image mb-3"
                  >
                    <img
                        :src="imagenFondoActual"
                        alt="Fondo actual"
                    >

                    <div
                        class="current-image-label"
                    >
                      Fondo actual
                    </div>
                  </div>

                  <v-file-input
                      accept="image/png,image/jpeg,image/webp"
                      label="Reemplazar fondo"
                      prepend-icon=""
                      prepend-inner-icon="mdi-image-area"
                      variant="outlined"
                      show-size
                      hide-details="auto"
                      @update:model-value="seleccionarImagenFondo"
                  />

                  <div
                      v-if="imagenFondo"
                      class="d-flex align-center justify-space-between mt-2"
                  >
                                        <span
                                            class="text-caption text-success"
                                        >
                                            Nuevo fondo seleccionado
                                        </span>

                    <v-btn
                        size="x-small"
                        variant="text"
                        color="error"
                        @click="cancelarNuevoFondo"
                    >
                      Cancelar cambio
                    </v-btn>
                  </div>

                </div>

              </v-card-text>
            </v-card>

            <!-- RESUMEN -->
            <v-card
                variant="outlined"
                rounded="lg"
            >
              <v-card-title
                  class="d-flex align-center ga-2"
              >
                <v-icon
                    icon="mdi-information-outline"
                    size="21"
                />

                Estado del banner
              </v-card-title>

              <v-divider />

              <v-card-text class="pa-5">

                <div
                    class="summary-row"
                >
                  <span>Banner</span>

                  <strong>
                    #{{ id }}
                  </strong>
                </div>

                <div
                    class="summary-row"
                >
                  <span>Estado</span>

                  <v-chip
                      :color="
                                            form.estado
                                                ? 'success'
                                                : 'grey'
                                        "
                      size="x-small"
                      variant="tonal"
                  >
                    {{
                      form.estado
                          ? 'Activo'
                          : 'Inactivo'
                    }}
                  </v-chip>
                </div>

                <div
                    class="summary-row"
                >
                  <span>Botón</span>

                  <strong>
                    {{
                      form.btn
                          ? 'Sí'
                          : 'No'
                    }}
                  </strong>
                </div>

                <div
                    class="summary-row"
                >
                                    <span>
                                        Imagen principal
                                    </span>

                  <strong>
                    {{
                      imagenPreview
                          ? 'Sí'
                          : 'No'
                    }}
                  </strong>
                </div>

                <div
                    class="summary-row"
                >
                                    <span>
                                        Imagen de fondo
                                    </span>

                  <strong>
                    {{
                      imagenFondoPreview
                          ? 'Sí'
                          : 'No'
                    }}
                  </strong>
                </div>

              </v-card-text>
            </v-card>

          </v-col>

        </v-row>

        <!-- BOTONES INFERIORES -->
        <div
            class="actions-bar mt-5"
        >
          <v-btn
              variant="text"
              :disabled="guardando"
              @click="volver"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              type="submit"
              prepend-icon="mdi-content-save-outline"
              size="large"
              :loading="guardando"
          >
            Guardar cambios
          </v-btn>
        </div>

      </v-form>

    </template>

  </div>
</template>

<style scoped>
.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

/*
 * Aproximación al hero real de surtilainez.com
 */
.hero-preview {
  position: relative;
  width: 100%;
  min-height: 410px;
  overflow: hidden;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  color: #fff;
}

.hero-background-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, .12);
  z-index: 1;
}

.hero-decoration {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, .035);
  pointer-events: none;
}

.hero-decoration-left {
  width: 470px;
  height: 470px;
  left: -250px;
  top: -160px;
}

.hero-decoration-right {
  width: 650px;
  height: 650px;
  right: -220px;
  bottom: -430px;
}

.hero-inner {
  position: relative;
  z-index: 2;
  width: min(1180px, calc(100% - 80px));
  min-height: 410px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.05fr .95fr;
  align-items: center;
  gap: 40px;
}

.hero-copy {
  padding: 45px 0;
}

.hero-kicker {
  margin-bottom: 20px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  opacity: .8;
}

.hero-title {
  max-width: 620px;
  font-size: clamp(35px, 4vw, 56px);
  line-height: 1.02;
  font-weight: 700;
  letter-spacing: -1.8px;
  word-break: break-word;
}

.hero-placeholder {
  opacity: .3;
}

.hero-subtitle {
  max-width: 550px;
  margin-top: 24px;
  font-size: 16px;
  line-height: 1.5;
  opacity: .94;
}

.hero-subtitle.second {
  margin-top: 5px;
  opacity: .75;
}

.hero-prices {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-top: 18px;
}

.hero-main-price {
  font-size: 30px;
  line-height: 1;
  font-weight: 800;
}

.hero-main-price span {
  margin-right: 4px;
  font-size: 17px;
  font-weight: 600;
}

.hero-secondary-price {
  font-size: 16px;
  opacity: .75;
}

.hero-button {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  margin-top: 28px;
  padding: 13px 24px;
  border: none;
  border-radius: 999px;
  background: #fff;
  color: #111827;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.hero-button:hover {
  transform: translateY(-1px);
}

.hero-image-area {
  position: relative;
  height: 370px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.hero-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center bottom;
}

.hero-image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  opacity: .3;
  font-size: 12px;
}

.field-block {
  margin-bottom: 26px;
}

.field-title {
  margin-bottom: 4px;
  font-size: 14px;
  font-weight: 600;
}

.field-description {
  margin-bottom: 10px;
  font-size: 12px;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), .62);
}

.color-picker {
  width: 52px;
  height: 42px;
  flex: 0 0 52px;
  padding: 2px;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
}

.current-image {
  position: relative;
  height: 160px;
  overflow: hidden;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 10px;
  background: #f7f7f7;
}

.current-image img {
  width: 100%;
  height: 100%;
  padding: 8px;
  object-fit: contain;
}

.current-image-label {
  position: absolute;
  left: 8px;
  bottom: 8px;
  padding: 4px 8px;
  border-radius: 5px;
  background: rgba(0, 0, 0, .7);
  color: white;
  font-size: 10px;
}

.summary-row {
  min-height: 42px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  border-bottom: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  font-size: 13px;
}

.summary-row:last-child {
  border-bottom: none;
}

.actions-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding-bottom: 25px;
}

@media (max-width: 960px) {
  .hero-inner {
    width: calc(100% - 50px);
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }

  .hero-title {
    font-size: 38px;
  }
}

@media (max-width: 700px) {
  .preview-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .hero-preview {
    min-height: 650px;
  }

  .hero-inner {
    width: calc(100% - 40px);
    min-height: 650px;
    grid-template-columns: 1fr;
    gap: 0;
  }

  .hero-copy {
    padding: 35px 0 10px;
  }

  .hero-title {
    font-size: 34px;
  }

  .hero-image-area {
    height: 270px;
  }
}
</style>
