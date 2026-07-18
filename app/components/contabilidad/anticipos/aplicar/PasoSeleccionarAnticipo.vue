<template>
  <div>
    <v-card
        class="customer-summary"
        rounded="xl"
        elevation="0"
        border
    >
      <div class="summary-icon">
        <v-icon>
          mdi-account-outline
        </v-icon>
      </div>

      <div class="customer-information">
        <span class="customer-label">
          Cliente
        </span>

        <strong class="customer-name">
          {{ nombreCliente }}
        </strong>

        <small class="customer-identity">
          {{ cliente?.identidad || 'Sin identidad' }}
        </small>
      </div>
    </v-card>

    <v-card
        class="step-card mt-4"
        rounded="xl"
        elevation="0"
        border
    >
      <div class="section-header">
        <div>
          <h2>
            Seleccione un anticipo
          </h2>

          <p>
            Se muestran solamente anticipos con saldo disponible.
          </p>
        </div>

        <v-chip
            color="primary"
            variant="tonal"
            size="small"
        >
          {{ anticipos.length }}
        </v-chip>
      </div>

      <div class="selection-list">
        <button
            v-for="anticipo in anticipos"
            :key="anticipo.id"
            type="button"
            class="selection-card"
            :class="{
            selected:
              anticipoSeleccionado?.id === anticipo.id
          }"
            @click="seleccionarAnticipo(anticipo)"
        >
          <div class="selection-icon">
            <v-icon>
              mdi-wallet-outline
            </v-icon>
          </div>

          <div class="selection-content">
            <div class="selection-title">
              <strong>
                {{ anticipo.reciboCodigo }}
              </strong>

              <v-icon
                  v-if="
                  anticipoSeleccionado?.id ===
                  anticipo.id
                "
                  color="primary"
              >
                mdi-check-circle
              </v-icon>
            </div>

            <p>
              {{ anticipo.motivo }}
            </p>

            <div class="selection-footer">
              <span>
                {{ formatearFecha(anticipo.fecha) }}
              </span>

              <strong>
                {{
                  formatearDinero(
                      anticipo.montoDisponible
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
            :disabled="cargando"
            @click="emit('volver')"
        >
          Volver a búsqueda
        </v-btn>

        <v-btn
            size="large"
            color="primary"
            variant="flat"
            rounded="lg"
            append-icon="mdi-arrow-right"
            :disabled="
            !anticipoSeleccionado ||
            cargando
          "
            :loading="cargando"
            @click="emit('siguiente')"
        >
          Siguiente
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import type {
  AnticipoDisponible
} from '~/types/api/AnticiposType'

import type {
  ClienteType
} from '@apptypes/api/cliente/ClienteType'

import {
  formatearDinero,
  formatearFecha
} from '~/utils/anticipos/aplicarAnticipo'

defineProps<{
  cliente: ClienteType | null
  nombreCliente: string
  anticipos: AnticipoDisponible[]
  anticipoSeleccionado: AnticipoDisponible | null
  cargando: boolean
}>()

const emit = defineEmits<{
  (
      event: 'seleccionar',
      anticipo: AnticipoDisponible
  ): void

  (
      event: 'siguiente'
  ): void

  (
      event: 'volver'
  ): void
}>()

const seleccionarAnticipo = (
    anticipo: AnticipoDisponible
) => {
  emit(
      'seleccionar',
      anticipo
  )
}
</script>

<style scoped>
.customer-summary,
.selection-card {
  display: flex;
  gap: 13px;
}

.customer-summary {
  align-items: center;
  padding: 15px 17px;
}

.customer-information {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.customer-label {
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.customer-name {
  overflow: hidden;
  font-size: 0.95rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-identity {
  margin-top: 2px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.summary-icon,
.selection-icon {
  display: grid;
  place-items: center;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.summary-icon {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  border-radius: 14px;
}

.step-card {
  padding: 24px;
}

.section-header,
.selection-title,
.selection-footer {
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

.section-header p {
  margin: 4px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.62);
  font-size: 0.86rem;
}

.selection-list {
  display: grid;
  gap: 12px;
  margin-top: 19px;
}

.selection-card {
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

.selection-card:hover {
  border-color: rgba(var(--v-theme-primary), 0.55);
  transform: translateY(-1px);
  box-shadow:
      0 7px 20px
      rgba(0, 0, 0, 0.05);
}

.selection-card.selected {
  padding: 14px;
  border: 2px solid rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.04);
}

.selection-icon {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  border-radius: 14px;
}

.selection-content {
  min-width: 0;
  flex: 1;
}

.selection-title {
  align-items: center;
}

.selection-title strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selection-content p {
  margin: 4px 0 12px;
  color: rgba(var(--v-theme-on-surface), 0.62);
  font-size: 0.84rem;
}

.selection-footer {
  align-items: center;
}

.selection-footer span {
  color: rgba(var(--v-theme-on-surface), 0.58);
  font-size: 0.8rem;
}

.selection-footer strong {
  color: rgb(var(--v-theme-primary));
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
