<template>
  <div>
    <ResumenAplicacion
        :anticipo="anticipo"
        :cuenta="null"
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
          <h2>Seleccione la cuenta</h2>

          <p>
            Seleccione la cuenta a la que se aplicará el anticipo.
          </p>
        </div>

        <v-progress-circular
            v-if="cargandoCuenta"
            indeterminate
            color="primary"
            size="24"
        />
      </div>

      <div class="selection-list">
        <button
            v-for="cuenta in cuentas"
            :key="cuenta.id"
            type="button"
            class="account-card"
            :class="{
            selected:
              cuentaSeleccionada?.id === cuenta.id
          }"
            :disabled="cargandoCuenta"
            @click="seleccionarCuenta(cuenta)"
        >
          <div class="account-header">
            <strong>
              {{ cuenta.codigo }}
            </strong>

            <v-chip
                size="x-small"
                variant="tonal"
                :color="
                obtenerEstadoCuenta(
                  cuenta.estado
                ).color
              "
            >
              {{
                obtenerEstadoCuenta(
                    cuenta.estado
                ).texto
              }}
            </v-chip>
          </div>

          <p>
            {{ cuenta.descripcion }}
          </p>

          <div class="account-values">
            <div>
              <span>Total</span>

              <strong>
                {{ formatearDinero(cuenta.total) }}
              </strong>
            </div>

            <div>
              <span>Saldo actual</span>

              <strong>
                {{
                  formatearDinero(
                      cuenta.saldoActual
                  )
                }}
              </strong>
            </div>
          </div>
        </button>
      </div>

      <div class="actions-container mt-5">
        <v-btn
            size="large"
            color="orange"
            variant="tonal"
            rounded="lg"
            prepend-icon="mdi-arrow-left"
            :disabled="cargandoCuenta"
            @click="emit('volver')"
        >
          Volver a anticipos
        </v-btn>

        <v-btn
            size="large"
            color="primary"
            variant="flat"
            rounded="lg"
            append-icon="mdi-arrow-right"
            :disabled="
            !cuentaSeleccionada ||
            cargandoCuenta
          "
            :loading="cargandoCuenta"
            @click="emit('siguiente')"
        >
          Siguiente
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import ResumenAplicacion from '~/components/contabilidad/anticipos/aplicar/ResumenAplicacion.vue'

import type {
  AnticipoDisponible
} from '~/types/api/AnticiposType'

import type {
  VentaType
} from '@apptypes/api/venta/VentaType'

import {
  formatearDinero,
  obtenerEstadoCuenta
} from '~/utils/anticipos/aplicarAnticipo'

defineProps<{
  anticipo: AnticipoDisponible | null
  cuentas: VentaType[]
  cuentaSeleccionada: VentaType | null
  cargandoCuenta: boolean
}>()

const emit = defineEmits<{
  (
      event: 'seleccionar',
      cuenta: VentaType
  ): void

  (
      event: 'siguiente'
  ): void

  (
      event: 'volver'
  ): void
}>()

const seleccionarCuenta = (
    cuenta: VentaType
) => {
  emit(
      'seleccionar',
      cuenta
  )
}
</script>

<style scoped>
.step-card {
  padding: 24px;
}

.section-header,
.account-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.section-header {
  align-items: flex-start;
}

.section-header h2 {
  margin: 0;
  font-size: 1.15rem;
}

.section-header p,
.account-card p {
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.section-header p {
  margin: 4px 0 0;
  font-size: 0.86rem;
}

.selection-list {
  display: grid;
  gap: 12px;
  margin-top: 19px;
}

.account-card {
  width: 100%;
  padding: 15px;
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

.account-card:hover:not(:disabled) {
  border-color: rgba(var(--v-theme-primary), 0.55);
  transform: translateY(-1px);
  box-shadow:
      0 7px 20px
      rgba(0, 0, 0, 0.05);
}

.account-card:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.account-card.selected {
  padding: 14px;
  border: 2px solid rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.04);
}

.account-card p {
  margin: 5px 0 13px;
  font-size: 0.84rem;
}

.account-values {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.account-values div {
  display: flex;
  flex-direction: column;
}

.account-values span {
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 0.72rem;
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

  .actions-container {
    grid-template-columns: 1fr;
  }

  .actions-container :deep(.v-btn) {
    min-height: 52px;
  }
}
</style>
