<template>

  <v-dialog
      v-model="dialog"
      fullscreen
      transition="dialog-bottom-transition"
  >

    <v-card>

      <!-- HEADER -->

      <v-toolbar
          color="surface"
          border="b"
      >

        <v-btn
            icon="mdi-close"
            :disabled="subiendo"
            @click="cerrar"
        />

        <v-toolbar-title>

          <div class="text-subtitle-1 font-weight-bold">
            Capturar evidencia
          </div>

          <div class="text-caption text-medium-emphasis">
            {{ articulo?.nombre }}
          </div>

        </v-toolbar-title>

      </v-toolbar>


      <v-card-text class="modal-body">

        <div class="content">

          <v-alert
              type="info"
              variant="tonal"
              class="mb-5"
          >

            Puedes seleccionar varias fotografías
            y videos. Los archivos serán enviados
            uno por uno.

          </v-alert>


          <!-- INPUT -->

          <input
              ref="inputArchivo"
              type="file"
              accept="image/*,video/*"
              multiple
              hidden
              @change="seleccionarArchivos"
          >


          <v-btn
              block
              size="large"
              variant="tonal"
              color="primary"
              prepend-icon="mdi-camera-plus-outline"
              :disabled="subiendo"
              @click="abrirSelector"
          >
            Seleccionar fotos o videos
          </v-btn>


          <!-- ARCHIVOS -->

          <div
              v-if="archivos.length"
              class="files mt-5"
          >

            <div
                v-for="archivo in archivos"
                :key="archivo.id"
                class="file-item"
            >

              <div class="file-icon">

                <v-icon
                    :icon="
                      archivo.tipo === 'FOTO'
                        ? 'mdi-image-outline'
                        : 'mdi-video-outline'
                    "
                />

              </div>


              <div class="file-content">

                <div class="file-top">

                  <div class="file-name">
                    {{ archivo.nombre }}
                  </div>

                  <div
                      class="text-caption"
                      :class="
                        claseEstado(
                          archivo.estado
                        )
                      "
                  >
                    {{
                      textoEstado(
                          archivo.estado
                      )
                    }}
                  </div>

                </div>


                <v-progress-linear
                    v-if="
                      archivo.estado ===
                      'SUBIENDO'
                    "
                    :model-value="
                      archivo.progreso
                    "
                    height="7"
                    rounded
                    color="primary"
                    class="mt-2"
                />


                <div
                    v-if="
                      archivo.estado ===
                      'SUBIENDO'
                    "
                    class="
                      text-caption
                      text-medium-emphasis
                      mt-1
                    "
                >
                  {{ archivo.progreso }}%
                </div>


                <div
                    v-if="archivo.error"
                    class="
                      text-caption
                      text-error
                      mt-1
                    "
                >
                  {{ archivo.error }}
                </div>

              </div>


              <!-- REINTENTAR -->

              <v-btn
                  v-if="
                    archivo.estado ===
                    'ERROR'
                  "
                  icon="mdi-refresh"
                  size="small"
                  variant="text"
                  color="error"
                  @click="
                    reintentar(
                      archivo
                    )
                  "
              />


              <!-- ELIMINAR -->

              <v-btn
                  v-else-if="
                    archivo.estado ===
                    'PENDIENTE'
                  "
                  icon="mdi-close"
                  size="small"
                  variant="text"
                  @click="
                    eliminarArchivo(
                      archivo.id
                    )
                  "
              />


              <!-- GUARDADO -->

              <v-icon
                  v-else-if="
                    archivo.estado ===
                    'GUARDADO'
                  "
                  icon="mdi-check-circle"
                  color="success"
              />

            </div>

          </div>


          <!-- RESUMEN -->

          <v-card
              v-if="archivos.length"
              variant="tonal"
              class="mt-5"
          >

            <v-card-text>

              <div class="summary-row">

                <span>
                  Archivos seleccionados
                </span>

                <strong>
                  {{ archivos.length }}
                </strong>

              </div>


              <div class="summary-row">

                <span>
                  Guardados
                </span>

                <strong class="text-success">
                  {{ totalGuardados }}
                </strong>

              </div>


              <div class="summary-row">

                <span>
                  Pendientes
                </span>

                <strong>
                  {{ totalPendientes }}
                </strong>

              </div>

            </v-card-text>

          </v-card>


          <!-- SUBIR -->

          <v-btn
              v-if="hayPendientes"
              block
              size="large"
              color="primary"
              prepend-icon="mdi-cloud-upload-outline"
              :loading="subiendo"
              class="mt-5"
              @click="iniciarCarga"
          >
            Subir evidencia
          </v-btn>


          <!-- FINALIZAR -->

          <v-btn
              v-if="puedeFinalizar"
              block
              size="large"
              color="success"
              prepend-icon="mdi-check-circle-outline"
              class="mt-5"
              @click="finalizar"
          >
            Finalizar carga
          </v-btn>

        </div>

      </v-card-text>

    </v-card>

  </v-dialog>

</template>

<script setup lang="ts">

import {
  computed,
  ref
} from 'vue'

import type {
  DriverArticulo,
  EtapaEvidencia
} from '~/composables/logistica/useLogisticaDriver'

import type {
  ArchivoUpload,
  EstadoArchivoUpload
} from '~/composables/logistica/useEvidenciaDriver'

import {
  useEvidenciaDriver
} from '~/composables/logistica/useEvidenciaDriver'

const props = defineProps<{
  ordenId: number
  articulo: DriverArticulo | null
  etapa: EtapaEvidencia
}>()

const emit = defineEmits<{
  (
      e: 'finalizado'
  ): void
}>()

const dialog =
    defineModel<boolean>({
      default: false
    })

const {
  subiendo,

  crearArchivos,
  subirCola,
  reintentarArchivo
} = useEvidenciaDriver()

const inputArchivo =
    ref<HTMLInputElement | null>(
        null
    )

const archivos =
    ref<ArchivoUpload[]>([])

/*
|--------------------------------------------------------------------------
| COMPUTED
|--------------------------------------------------------------------------
*/

const totalGuardados =
    computed(() => {

      return archivos.value.filter(
          item =>
              item.estado ===
              'GUARDADO'
      ).length
    })

const totalPendientes =
    computed(() => {

      return archivos.value.filter(
          item =>
              item.estado !==
              'GUARDADO'
      ).length
    })

const hayPendientes =
    computed(() => {

      return archivos.value.some(
          item =>
              item.estado ===
              'PENDIENTE' ||
              item.estado ===
              'ERROR'
      )
    })

const puedeFinalizar =
    computed(() => {

      return (
          archivos.value.length > 0 &&
          totalGuardados.value ===
          archivos.value.length &&
          !subiendo.value
      )
    })

/*
|--------------------------------------------------------------------------
| SELECTOR
|--------------------------------------------------------------------------
*/

const abrirSelector = () => {

  inputArchivo.value?.click()
}

const seleccionarArchivos = (
    event: Event
) => {

  const input =
      event.target as HTMLInputElement

  if (!input.files) {
    return
  }

  const nuevos =
      crearArchivos(
          input.files
      )

  archivos.value.push(
      ...nuevos
  )

  /*
   * Permite volver a seleccionar
   * el mismo archivo.
   */
  input.value = ''
}

/*
|--------------------------------------------------------------------------
| ELIMINAR
|--------------------------------------------------------------------------
*/

const eliminarArchivo = (
    id: string
) => {

  archivos.value =
      archivos.value.filter(
          item =>
              item.id !== id
      )
}

/*
|--------------------------------------------------------------------------
| SUBIR
|--------------------------------------------------------------------------
*/

const iniciarCarga = async () => {

  const remisionId =
      props.articulo
          ?.remision_articulo_id

  if (!remisionId) {
    return
  }

  await subirCola(
      props.ordenId,
      remisionId,
      props.etapa,
      archivos.value
  )
}

/*
|--------------------------------------------------------------------------
| REINTENTAR
|--------------------------------------------------------------------------
*/

const reintentar = async (
    archivo: ArchivoUpload
) => {

  const remisionId =
      props.articulo
          ?.remision_articulo_id

  if (!remisionId) {
    return
  }

  await reintentarArchivo(
      props.ordenId,
      remisionId,
      props.etapa,
      archivo
  )
}

/*
|--------------------------------------------------------------------------
| FINALIZAR
|--------------------------------------------------------------------------
*/

const finalizar = () => {

  archivos.value = []

  dialog.value = false

  emit('finalizado')
}

/*
|--------------------------------------------------------------------------
| CERRAR
|--------------------------------------------------------------------------
*/

const cerrar = () => {

  if (subiendo.value) {
    return
  }

  archivos.value = []

  dialog.value = false
}

/*
|--------------------------------------------------------------------------
| ESTADOS
|--------------------------------------------------------------------------
*/

const textoEstado = (
    estado: EstadoArchivoUpload
) => {

  switch (estado) {

    case 'PENDIENTE':
      return 'Pendiente'

    case 'SUBIENDO':
      return 'Subiendo'

    case 'GUARDADO':
      return 'Guardado'

    case 'ERROR':
      return 'Error'

    default:
      return estado
  }
}

const claseEstado = (
    estado: EstadoArchivoUpload
) => {

  switch (estado) {

    case 'GUARDADO':
      return 'text-success'

    case 'ERROR':
      return 'text-error'

    case 'SUBIENDO':
      return 'text-primary'

    default:
      return 'text-medium-emphasis'
  }
}

</script>

<style scoped>

.modal-body {
  background:
      rgb(var(--v-theme-background));
}

.content {
  max-width: 700px;
  margin: 0 auto;
  padding: 12px 0 60px;
}

.files {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.file-item {
  display: flex;
  align-items: center;

  gap: 12px;

  padding: 13px;

  border: 1px solid
  rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );

  border-radius: 12px;

  background:
      rgb(var(--v-theme-surface));
}

.file-icon {
  width: 40px;
  height: 40px;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 10px;

  background:
      rgba(
          var(--v-theme-primary),
          0.08
      );

  color:
      rgb(var(--v-theme-primary));
}

.file-content {
  flex: 1;
  min-width: 0;
}

.file-top {
  display: flex;
  justify-content: space-between;

  gap: 10px;
}

.file-name {
  min-width: 0;

  overflow: hidden;

  font-size: 12px;
  font-weight: 600;

  white-space: nowrap;
  text-overflow: ellipsis;
}

.summary-row {
  display: flex;
  justify-content: space-between;

  gap: 15px;

  padding: 4px 0;

  font-size: 13px;
}

</style>
