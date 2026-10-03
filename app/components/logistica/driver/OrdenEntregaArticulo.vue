<template>

  <v-card
      variant="outlined"
      rounded="lg"
      class="article-card"
  >

    <v-card-text>

      <div class="article-header">

        <div class="article-number">
          {{ numero }}
        </div>

        <div class="article-info">

          <div class="text-subtitle-2 font-weight-bold">
            {{ articulo.nombre }}
          </div>

          <div
              v-if="articulo.marca"
              class="text-caption text-medium-emphasis"
          >
            {{ articulo.marca }}
          </div>

        </div>

      </div>


      <div class="article-data">

        <div v-if="articulo.codigo">

          <span>
            Código
          </span>

          <strong>
            {{ articulo.codigo }}
          </strong>

        </div>


        <div v-if="articulo.modelo">

          <span>
            Modelo
          </span>

          <strong>
            {{ articulo.modelo }}
          </strong>

        </div>


        <div v-if="articulo.serie">

          <span>
            Serie
          </span>

          <strong>
            {{ articulo.serie }}
          </strong>

        </div>


        <div>

          <span>
            Cantidad
          </span>

          <strong>
            {{ articulo.cantidad }}
          </strong>

        </div>

      </div>


      <!-- SIN REMISIÓN -->

      <v-alert
          v-if="!articulo.remision_articulo_id"
          type="warning"
          variant="tonal"
          density="compact"
          class="mt-4"
      >
        Este artículo no tiene una remisión asociada.
      </v-alert>


      <template v-else>

        <!-- EVIDENCIA EXISTENTE -->

        <div
            v-if="resumen.total > 0"
            class="evidence-summary"
        >

          <v-icon
              :icon="
                resumen.completa
                    ? 'mdi-check-circle'
                    : 'mdi-alert-circle-outline'
              "
              :color="
                resumen.completa
                    ? 'success'
                    : 'warning'
              "
              size="22"
          />


          <div>

            <div class="text-body-2 font-weight-medium">

              {{
                resumen.completa
                    ? 'Evidencia completa'
                    : 'Evidencia incompleta'
              }}

            </div>

            <div class="text-caption text-medium-emphasis">

              {{ resumen.fotos }}

              {{
                resumen.fotos === 1
                    ? 'foto'
                    : 'fotos'
              }}

              ·

              {{ resumen.videos }}

              {{
                resumen.videos === 1
                    ? 'video'
                    : 'videos'
              }}

            </div>

          </div>

        </div>


        <!-- ACCIONES -->

        <div class="article-actions">

          <v-btn
              color="primary"
              variant="tonal"
              prepend-icon="mdi-camera-plus-outline"
              @click="
                emit(
                  'evidencia',
                  articulo
                )
              "
          >

            {{
              resumen.total > 0
                  ? 'Agregar evidencia'
                  : 'Capturar evidencia'
            }}

          </v-btn>


          <v-btn
              v-if="resumen.total > 0"
              variant="text"
              prepend-icon="mdi-image-multiple-outline"
              @click="
                emit(
                  'ver',
                  articulo
                )
              "
          >
            Ver evidencia
          </v-btn>

        </div>

      </template>

    </v-card-text>

  </v-card>

</template>

<script setup lang="ts">

import { computed } from 'vue'

import type {
  DriverArticulo,
  DriverResumenEvidencia,
  EtapaEvidencia
} from '~/composables/logistica/useLogisticaDriver'

const props = defineProps<{
  articulo: DriverArticulo
  numero: number
  etapa: EtapaEvidencia
}>()

const emit = defineEmits<{
  (
      e: 'evidencia',
      articulo: DriverArticulo
  ): void

  (
      e: 'ver',
      articulo: DriverArticulo
  ): void
}>()

const resumenVacio:
    DriverResumenEvidencia = {

  fotos: 0,
  videos: 0,
  total: 0,
  completa: false
}

const resumen = computed(() => {

  if (!props.articulo.evidencia) {
    return resumenVacio
  }

  if (
      props.etapa ===
      'ANTES_CARGA'
  ) {

    return (
        props.articulo
            .evidencia
            .antes_carga ||
        resumenVacio
    )
  }

  return (
      props.articulo
          .evidencia
          .contra_entrega ||
      resumenVacio
  )
})

</script>

<style scoped>

.article-card {
  background:
      rgb(var(--v-theme-surface));
}

.article-header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.article-number {
  width: 42px;
  height: 42px;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 11px;

  background:
      rgba(
          var(--v-theme-primary),
          0.1
      );

  color:
      rgb(var(--v-theme-primary));

  font-weight: 800;
}

.article-info {
  min-width: 0;
  flex: 1;
}

.article-data {
  display: grid;

  grid-template-columns:
      repeat(
          2,
          minmax(0, 1fr)
      );

  gap: 12px;

  margin-top: 16px;
  margin-left: 56px;
}

.article-data > div {
  display: flex;
  flex-direction: column;
}

.article-data span {
  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.5
      );
}

.article-data strong {
  margin-top: 2px;

  font-size: 12px;

  word-break: break-word;
}

.evidence-summary {
  display: flex;
  align-items: center;

  gap: 10px;

  margin-top: 16px;
  margin-left: 56px;

  padding: 11px;

  border-radius: 10px;

  background:
      rgba(
          var(--v-theme-success),
          0.06
      );
}

.article-actions {
  display: flex;
  flex-wrap: wrap;

  gap: 8px;

  margin-top: 14px;
  margin-left: 56px;
}

@media (max-width: 600px) {

  .article-data,
  .evidence-summary,
  .article-actions {
    margin-left: 0;
  }

  .article-actions {
    flex-direction: column;
  }

  .article-actions :deep(.v-btn) {
    width: 100%;
  }

}

</style>
