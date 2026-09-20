<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BannerService } from '~/services/online/banner.service'

const router = useRouter()
const bannerService = BannerService()

const formRef = ref()
const guardando = ref(false)

const imagen = ref<File | null>(null)
const imagenFondo = ref<File | null>(null)

const imagenPreview = ref<string | null>(null)
const imagenFondoPreview = ref<string | null>(null)

const form = ref({
  pre_titulo: '',
  pre_precio: null as number | null,

  detalle: '',

  sub_title_1: '',
  sub_title_2: '',
  sub_precio: null as number | null,

  btn: true,
  btn_titulo: 'Conoce más',
  ruta: '',

  color: '#1A237E',

  estado: true
})

const colorPreview = computed(() => {
  return form.value.color || '#1A237E'
})

const seleccionarImagen = (value: File | File[] | null) => {
  const file = Array.isArray(value)
      ? value[0]
      : value

  if (imagenPreview.value) {
    URL.revokeObjectURL(imagenPreview.value)
    imagenPreview.value = null
  }

  imagen.value = file || null

  if (!file) return

  imagenPreview.value = URL.createObjectURL(file)
}

const seleccionarImagenFondo = (value: File | File[] | null) => {
  const file = Array.isArray(value)
      ? value[0]
      : value

  if (imagenFondoPreview.value) {
    URL.revokeObjectURL(imagenFondoPreview.value)
    imagenFondoPreview.value = null
  }

  imagenFondo.value = file || null

  if (!file) return

  imagenFondoPreview.value = URL.createObjectURL(file)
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

  if (form.value.btn) {
    data.append(
        'btn_titulo',
        form.value.btn_titulo || ''
    )

    data.append(
        'ruta',
        form.value.ruta || ''
    )
  }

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

    await bannerService.store(data)

    router.push(
        '/apps/online_surtilainez/banners'
    )
  } catch (error: any) {
    console.error(
        'Error guardando banner:',
        error
    )
  } finally {
    guardando.value = false
  }
}

const cancelar = () => {
  router.push(
      '/apps/online_surtilainez/banners'
  )
}

onBeforeUnmount(() => {
  if (imagenPreview.value) {
    URL.revokeObjectURL(
        imagenPreview.value
    )
  }

  if (imagenFondoPreview.value) {
    URL.revokeObjectURL(
        imagenFondoPreview.value
    )
  }
})
</script>

<template>
  <div class="pa-5">

    <!-- CABECERA -->
    <!-- CABECERA -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-5">
      <div class="d-flex align-center ga-3">
        <v-btn
            variant="tonal"
            prepend-icon="mdi-arrow-left"
            @click="cancelar"
        >
          Volver
        </v-btn>

        <div>
          <div class="text-h5 font-weight-bold">
            Nuevo banner
          </div>

          <div class="text-body-2 text-medium-emphasis mt-1">
            Crea un banner para la página principal de Surtidora Laínez.
          </div>
        </div>
      </div>
    </div>

    <v-form
        ref="formRef"
        @submit.prevent="guardar"
    >
      <v-row>

        <!-- COLUMNA IZQUIERDA -->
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

              <!-- PRE TITULO -->
              <div class="field-block">
                <div class="field-title">
                  Título pequeño
                </div>

                <div class="field-description">
                  Texto corto que aparece arriba
                  del título principal. Ejemplo:
                  “Aceptamos pago por Zelle”.
                </div>

                <v-text-field
                    v-model="form.pre_titulo"
                    placeholder="Ej. Aceptamos pago por Zelle"
                    variant="outlined"
                    density="comfortable"
                    hide-details="auto"
                    maxlength="100"
                    counter
                />
              </div>

              <!-- DETALLE -->
              <div class="field-block">
                <div class="field-title">
                  Título principal
                </div>

                <div class="field-description">
                  Es el mensaje más importante
                  y grande del banner.
                </div>

                <v-textarea
                    v-model="form.detalle"
                    placeholder="Ej. Ya puedes realizar tus pagos desde Estados Unidos por medio de Zelle"
                    variant="outlined"
                    rows="3"
                    auto-grow
                    hide-details="auto"
                    maxlength="220"
                    counter
                />
              </div>

              <!-- SUBTITLE 1 -->
              <div class="field-block">
                <div class="field-title">
                  Subtítulo
                </div>

                <div class="field-description">
                  Información adicional que
                  aparece debajo del título
                  principal.
                </div>

                <v-text-field
                    v-model="form.sub_title_1"
                    placeholder="Ej. Evita las comisiones de envío"
                    variant="outlined"
                    hide-details="auto"
                    maxlength="150"
                    counter
                />
              </div>

              <!-- SUBTITLE 2 -->
              <div class="field-block">
                <div class="field-title">
                  Segundo subtítulo
                </div>

                <div class="field-description">
                  Línea adicional opcional.
                  Déjalo vacío cuando no sea
                  necesario.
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

              <!-- PRECIOS -->
              <div class="field-block mb-0">
                <div class="field-title">
                  Precios
                </div>

                <div class="field-description">
                  Úsalos únicamente cuando el
                  banner anuncie un producto,
                  oferta o promoción con precio.
                </div>

                <v-row>
                  <v-col
                      cols="12"
                      sm="6"
                  >
                    <v-text-field
                        v-model.number="form.pre_precio"
                        label="Precio principal"
                        placeholder="0.00"
                        prefix="L"
                        type="number"
                        min="0"
                        step="0.01"
                        variant="outlined"
                        hide-details="auto"
                    />
                  </v-col>

                  <v-col
                      cols="12"
                      sm="6"
                  >
                    <v-text-field
                        v-model.number="form.sub_precio"
                        label="Precio secundario"
                        placeholder="0.00"
                        prefix="L"
                        type="number"
                        min="0"
                        step="0.01"
                        variant="outlined"
                        hide-details="auto"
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

                  <div class="field-description mb-0">
                    Permite mostrar un botón
                    como “Conoce más” dentro
                    del banner.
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
                    Texto que verá el cliente
                    dentro del botón.
                  </div>

                  <v-text-field
                      v-model="form.btn_titulo"
                      placeholder="Ej. Conoce más"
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

                <div class="field-block mb-0">
                  <div class="field-title">
                    Ruta del botón
                  </div>

                  <div class="field-description">
                    Página a la que será enviado
                    el cliente. Puede ser una
                    noticia, categoría, producto
                    u otra sección del sitio.
                  </div>

                  <v-text-field
                      v-model="form.ruta"
                      placeholder="/noticias/pagos-por-zelle"
                      prepend-inner-icon="mdi-link-variant"
                      variant="outlined"
                      hide-details="auto"
                  />

                  <div
                      class="text-caption text-medium-emphasis mt-2"
                  >
                    Ejemplo:
                    /noticias/pagos-por-zelle
                  </div>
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

                  <div class="field-description mb-0">
                    Si está activo podrá
                    mostrarse inmediatamente
                    en la página web. Si está
                    inactivo quedará guardado
                    pero no será visible.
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

        <!-- COLUMNA DERECHA -->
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
                  Color principal que ocupará
                  el fondo del banner cuando no
                  se utilice una imagen de fondo.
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
                      placeholder="#1A237E"
                  />
                </div>
              </div>

              <!-- IMAGEN PRINCIPAL -->
              <div class="field-block">
                <div class="field-title">
                  Imagen principal
                </div>

                <div class="field-description">
                  Es la fotografía o diseño que
                  aparece a un lado del texto.
                  Para productos recomendamos
                  PNG o WebP con fondo
                  transparente.
                </div>

                <v-file-input
                    accept="image/png,image/jpeg,image/webp"
                    label="Seleccionar imagen"
                    prepend-icon=""
                    prepend-inner-icon="mdi-image-outline"
                    variant="outlined"
                    show-size
                    hide-details="auto"
                    @update:model-value="seleccionarImagen"
                />

                <v-alert
                    type="info"
                    variant="tonal"
                    density="compact"
                    class="mt-3"
                >
                  Recomendado aproximadamente
                  900 × 700 px. Máximo 5 MB.
                </v-alert>
              </div>

              <!-- IMAGEN FONDO -->
              <div class="field-block mb-0">
                <div class="field-title">
                  Imagen de fondo
                </div>

                <div class="field-description">
                  Opcional. Se utiliza cuando
                  quieres que una fotografía o
                  diseño cubra completamente el
                  fondo del banner.
                </div>

                <v-file-input
                    accept="image/png,image/jpeg,image/webp"
                    label="Seleccionar fondo"
                    prepend-icon=""
                    prepend-inner-icon="mdi-image-area"
                    variant="outlined"
                    show-size
                    hide-details="auto"
                    @update:model-value="seleccionarImagenFondo"
                />

                <v-alert
                    type="warning"
                    variant="tonal"
                    density="compact"
                    class="mt-3"
                >
                  Normalmente no necesitas una
                  imagen de fondo. Para el diseño
                  actual recomendamos usar color
                  + imagen principal.
                </v-alert>
              </div>

            </v-card-text>
          </v-card>

          <!-- PREVIEW -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="preview-card"
          >
            <v-card-title
                class="d-flex align-center ga-2"
            >
              <v-icon
                  icon="mdi-monitor-eye"
                  size="21"
              />

              Vista previa
            </v-card-title>

            <v-divider />

            <v-card-text class="pa-4">

              <div
                  class="banner-preview"
                  :style="{
                                    backgroundColor: colorPreview,
                                    backgroundImage:
                                        imagenFondoPreview
                                            ? `url('${imagenFondoPreview}')`
                                            : 'none'
                                }"
              >

                <div
                    class="preview-overlay"
                />

                <!-- TEXTO -->
                <div
                    class="preview-content"
                >
                  <div
                      v-if="form.pre_titulo"
                      class="preview-pre-title"
                  >
                    {{ form.pre_titulo }}
                  </div>

                  <div
                      class="preview-title"
                  >
                    {{
                      form.detalle ||
                      'Título principal del banner'
                    }}
                  </div>

                  <div
                      v-if="form.sub_title_1"
                      class="preview-subtitle"
                  >
                    {{ form.sub_title_1 }}
                  </div>

                  <div
                      v-if="form.sub_title_2"
                      class="preview-subtitle secondary"
                  >
                    {{ form.sub_title_2 }}
                  </div>

                  <div
                      v-if="
                                            form.pre_precio !== null
                                        "
                      class="preview-price"
                  >
                    L
                    {{
                      Number(
                          form.pre_precio
                      ).toLocaleString(
                          'es-HN',
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          }
                      )
                    }}
                  </div>

                  <div
                      v-if="form.btn"
                      class="preview-button"
                  >
                    {{
                      form.btn_titulo ||
                      'Conoce más'
                    }}

                    <v-icon
                        icon="mdi-arrow-right"
                        size="14"
                    />
                  </div>
                </div>

                <!-- IMAGEN -->
                <div
                    class="preview-image-container"
                >
                  <img
                      v-if="imagenPreview"
                      :src="imagenPreview"
                      alt="Vista previa"
                      class="preview-image"
                  >

                  <div
                      v-else
                      class="preview-image-empty"
                  >
                    <v-icon
                        icon="mdi-image-outline"
                        size="36"
                    />

                    <span>
                                            Imagen
                                        </span>
                  </div>
                </div>

              </div>

              <div
                  class="text-caption text-medium-emphasis mt-3"
              >
                Esta vista es una aproximación.
                El banner final se adapta al
                tamaño de la pantalla del cliente.
              </div>

            </v-card-text>
          </v-card>

        </v-col>

      </v-row>

      <!-- ACCIONES -->
      <div
          class="actions-bar mt-5"
      >
        <v-btn
            variant="text"
            :disabled="guardando"
            @click="cancelar"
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
          Guardar banner
        </v-btn>
      </div>

    </v-form>

  </div>
</template>

<style scoped>
.field-block {
  margin-bottom: 26px;
}

.field-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.field-description {
  font-size: 12px;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), .62);
  margin-bottom: 10px;
}

.color-picker {
  width: 52px;
  height: 42px;
  padding: 2px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
}

.banner-preview {
  position: relative;
  width: 100%;
  min-height: 290px;
  overflow: hidden;
  border-radius: 12px;
  padding: 26px;
  display: grid;
  grid-template-columns: 1.1fr .9fr;
  align-items: center;
  gap: 12px;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  color: white;
}

.preview-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, .04);
  pointer-events: none;
}

.preview-content {
  position: relative;
  z-index: 2;
  min-width: 0;
}

.preview-pre-title {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  opacity: .85;
  margin-bottom: 10px;
}

.preview-title {
  font-size: clamp(20px, 2vw, 30px);
  line-height: 1.08;
  font-weight: 700;
  word-break: break-word;
}

.preview-subtitle {
  font-size: 12px;
  margin-top: 12px;
  opacity: .92;
}

.preview-subtitle.secondary {
  margin-top: 4px;
  opacity: .72;
}

.preview-price {
  font-size: 21px;
  font-weight: 700;
  margin-top: 13px;
}

.preview-button {
  width: fit-content;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  padding: 9px 15px;
  border-radius: 999px;
  background: white;
  color: #111827;
  font-size: 11px;
  font-weight: 600;
}

.preview-image-container {
  position: relative;
  z-index: 2;
  height: 235px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.preview-image-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  opacity: .35;
  font-size: 11px;
}

.actions-bar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  padding-bottom: 20px;
}

@media (max-width: 700px) {
  .banner-preview {
    min-height: 430px;
    grid-template-columns: 1fr;
  }

  .preview-image-container {
    height: 180px;
  }
}
</style>
