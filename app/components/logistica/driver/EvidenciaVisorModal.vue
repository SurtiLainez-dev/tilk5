<template>

  <v-dialog
      v-model="dialog"
      fullscreen
      transition="dialog-bottom-transition"
  >

    <v-card>

      <v-toolbar
          color="surface"
          border="b"
      >

        <v-btn
            icon="mdi-close"
            @click="dialog = false"
        />

        <v-toolbar-title>

          <div class="text-subtitle-1 font-weight-bold">
            Evidencia cargada
          </div>

          <div class="text-caption text-medium-emphasis">
            {{ articulo?.nombre }}
          </div>

        </v-toolbar-title>

      </v-toolbar>


      <v-card-text class="viewer-body">

        <div class="viewer-content">

          <!-- CARGANDO -->

          <div
              v-if="cargandoEvidencias"
              class="loading"
          >

            <v-progress-circular
                indeterminate
                color="primary"
            />

            <div class="mt-3 text-body-2">
              Cargando evidencia...
            </div>

          </div>


          <!-- VACÍO -->

          <v-alert
              v-else-if="
                evidencias.length === 0
              "
              type="info"
              variant="tonal"
          >
            No hay evidencia guardada para esta etapa.
          </v-alert>


          <!-- GRID -->

          <div
              v-else
              class="evidence-grid"
          >

            <v-card
                v-for="evidencia in evidencias"
                :key="evidencia.id"
                variant="outlined"
                rounded="lg"
                overflow="hidden"
            >

              <!-- FOTO -->

              <v-img
                  v-if="
                    evidencia.tipo_archivo ===
                    'FOTO'
                  "
                  :src="
                    evidencia.url || ''
                  "
                  height="250"
                  cover
              >

                <template #placeholder>

                  <div class="image-loading">

                    <v-progress-circular
                        indeterminate
                        size="30"
                        color="primary"
                    />

                  </div>

                </template>

              </v-img>


              <!-- VIDEO -->

              <video
                  v-else-if="
                    evidencia.tipo_archivo ===
                    'VIDEO' &&
                    evidencia.url
                  "
                  :src="evidencia.url"
                  controls
                  playsinline
                  preload="metadata"
                  class="video"
              />


              <v-card-text>

                <div class="d-flex align-center ga-2">

                  <v-icon
                      :icon="
                        evidencia.tipo_archivo ===
                        'FOTO'
                          ? 'mdi-image-outline'
                          : 'mdi-video-outline'
                      "
                      size="18"
                  />

                  <div>

                    <div class="text-body-2 font-weight-medium">

                      {{
                        evidencia.tipo_archivo ===
                        'FOTO'
                            ? 'Fotografía'
                            : 'Video'
                      }}

                    </div>

                    <div
                        v-if="
                          evidencia.nombre
                        "
                        class="
                          text-caption
                          text-medium-emphasis
                        "
                    >
                      {{ evidencia.nombre }}
                    </div>

                  </div>

                </div>

              </v-card-text>

            </v-card>

          </div>

        </div>

      </v-card-text>

    </v-card>

  </v-dialog>

</template>

<script setup lang="ts">

import {
  ref,
  watch
} from 'vue'

import type {
  DriverArticulo,
  EtapaEvidencia
} from '~/composables/logistica/useLogisticaDriver'

import type {
  EvidenciaServidor
} from '~/composables/logistica/useEvidenciaDriver'

import {
  useEvidenciaDriver
} from '~/composables/logistica/useEvidenciaDriver'

const props = defineProps<{
  ordenId: number
  articulo: DriverArticulo | null
  etapa: EtapaEvidencia
}>()

const dialog =
    defineModel<boolean>({
      default: false
    })

const {
  cargandoEvidencias,
  cargarEvidencias
} = useEvidenciaDriver()

const evidencias =
    ref<EvidenciaServidor[]>([])

const cargar = async () => {

  const remisionId =
      props.articulo
          ?.remision_articulo_id

  if (!remisionId) {
    return
  }

  try {

    const response =
        await cargarEvidencias(
            props.ordenId,
            remisionId,
            props.etapa
        )

    evidencias.value =
        response.data || []

  } catch (e) {

    console.error(
        'Error cargando evidencias:',
        e
    )

    evidencias.value = []
  }
}

watch(
    dialog,
    value => {

      if (value) {

        cargar()

        return
      }

      evidencias.value = []
    }
)

</script>

<style scoped>

.viewer-body {
  background:
      rgb(var(--v-theme-background));
}

.viewer-content {
  max-width: 1000px;

  margin: 0 auto;

  padding:
      15px
      0
      50px;
}

.loading {
  min-height: 300px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.evidence-grid {
  display: grid;

  grid-template-columns:
      repeat(
          2,
          minmax(0, 1fr)
      );

  gap: 15px;
}

.image-loading {
  height: 100%;

  display: flex;
  align-items: center;
  justify-content: center;
}

.video {
  width: 100%;
  height: 250px;

  display: block;

  object-fit: contain;

  background: #000;
}

@media (max-width: 700px) {

  .evidence-grid {
    grid-template-columns: 1fr;
  }

}

</style>
