<template>
  <div>
    <ResumenAplicacion
        :anticipo="anticipo"
        :cuenta="cuenta"
        :tipo="null"
    />

    <v-card
        class="step-card mt-4"
        rounded="xl"
        elevation="0"
        border
    >
      <div class="section-header">
        <div>
          <h2>
            ¿Dónde desea aplicar el anticipo?
          </h2>

          <p class="description">
            Seleccione el tipo de obligación que desea pagar.
          </p>
        </div>
      </div>

      <div class="types-list">
        <button
            type="button"
            class="type-card"
            :disabled="cantidadPagos === 0"
            @click="seleccionarTipo('pago')"
        >
          <div class="type-icon">
            <v-icon size="27">
              mdi-calendar-cash
            </v-icon>
          </div>

          <div class="type-content">
            <strong>
              Pago normal
            </strong>

            <p>
              Aplicar el anticipo a cuotas normales, incluyendo mora e interés pendiente.
            </p>

            <small
                :class="{
                unavailable: cantidadPagos === 0
              }"
            >
              {{
                cantidadPagos === 0
                    ? 'No hay pagos pendientes'
                    : `${cantidadPagos} ${
                        cantidadPagos === 1
                            ? 'pago disponible'
                            : 'pagos disponibles'
                    }`
              }}
            </small>
          </div>

          <v-icon>
            mdi-chevron-right
          </v-icon>
        </button>

        <button
            type="button"
            class="type-card"
            :disabled="cantidadDxc === 0"
            @click="seleccionarTipo('dxc')"
        >
          <div class="type-icon dxc">
            <v-icon size="27">
              mdi-file-document-outline
            </v-icon>
          </div>

          <div class="type-content">
            <strong>
              Documentos por cobrar
            </strong>

            <p>
              Aplicar el anticipo a cargos o documentos adicionales de la cuenta.
            </p>

            <small
                :class="{
                unavailable: cantidadDxc === 0
              }"
            >
              {{
                cantidadDxc === 0
                    ? 'No hay DXC pendientes'
                    : `${cantidadDxc} ${
                        cantidadDxc === 1
                            ? 'DXC disponible'
                            : 'DXC disponibles'
                    }`
              }}
            </small>
          </div>

          <v-icon>
            mdi-chevron-right
          </v-icon>
        </button>
      </div>

      <div class="actions-container mt-5">
        <v-btn
            size="large"
            color="orange"
            variant="tonal"
            rounded="lg"
            prepend-icon="mdi-arrow-left"
            @click="emit('volver')"
        >
          Volver a cuentas
        </v-btn>

        <v-btn
            size="large"
            color="primary"
            variant="tonal"
            rounded="lg"
            prepend-icon="mdi-information-outline"
            disabled
        >
          Seleccione una opción
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import ResumenAplicacion from '~/components/contabilidad/anticipos/aplicar/ResumenAplicacion.vue'

import type {
  AnticipoDisponible,
  TipoAplicacionAnticipo
} from '~/types/api/AnticiposType'

import type {
  VentaType
} from '@apptypes/api/venta/VentaType'

defineProps<{
  anticipo: AnticipoDisponible | null
  cuenta: VentaType | null
  cantidadPagos: number
  cantidadDxc: number
}>()

const emit = defineEmits<{
  (
      event: 'seleccionar',
      tipo: TipoAplicacionAnticipo
  ): void

  (
      event: 'volver'
  ): void
}>()

const seleccionarTipo = (
    tipo: TipoAplicacionAnticipo
) => {
  emit(
      'seleccionar',
      tipo
  )
}
</script>

<style scoped>
.step-card {
  padding: 24px;
}

.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.section-header h2 {
  margin: 0;
  font-size: 1.15rem;
}

.description {
  margin: 5px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.62);
  font-size: 0.86rem;
}

.types-list {
  display: grid;
  gap: 13px;
  margin-top: 20px;
}

.type-card {
  width: 100%;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
  padding: 17px;
  border: 1px solid rgba(var(--v-border-color), 0.9);
  border-radius: 17px;
  color: inherit;
  background: rgb(var(--v-theme-surface));
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
      border-color 0.2s ease,
      background 0.2s ease,
      transform 0.2s ease,
      box-shadow 0.2s ease;
}

.type-card:hover:not(:disabled) {
  border-color: rgba(var(--v-theme-primary), 0.55);
  transform: translateY(-1px);
  box-shadow:
      0 7px 20px
      rgba(0, 0, 0, 0.05);
}

.type-card:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.type-content {
  min-width: 0;
}

.type-content strong {
  display: block;
  font-size: 0.95rem;
}

.type-icon {
  width: 50px;
  height: 50px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.type-icon.dxc {
  color: rgb(var(--v-theme-warning));
  background: rgba(var(--v-theme-warning), 0.12);
}

.type-card p {
  margin: 4px 0;
  color: rgba(var(--v-theme-on-surface), 0.62);
  font-size: 0.82rem;
}

.type-card small {
  color: rgb(var(--v-theme-primary));
  font-size: 0.75rem;
  font-weight: 700;
}

.type-card small.unavailable {
  color: rgba(var(--v-theme-on-surface), 0.48);
}

.actions-container {
  display: grid;
  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, 1fr);
  gap: 12px;
  width: 100%;
}

.actions-container :deep(.v-btn) {
  width: 100%;
  min-height: 54px;
  font-weight: 700;
}

@media (max-width: 600px) {
  .step-card {
    padding: 17px;
  }

  .type-card {
    grid-template-columns: auto minmax(0, 1fr);
    padding: 14px;
  }

  .type-card > .v-icon:last-child {
    display: none;
  }

  .type-icon {
    width: 44px;
    height: 44px;
  }

  .actions-container {
    grid-template-columns: 1fr;
  }

  .actions-container :deep(.v-btn) {
    min-height: 52px;
  }
}
</style>
