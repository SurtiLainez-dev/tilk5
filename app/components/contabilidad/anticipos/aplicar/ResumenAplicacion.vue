<template>
  <v-card
      class="summary-card"
      rounded="xl"
      elevation="0"
      border
  >
    <div>
      <span>Anticipo</span>

      <strong>
        {{ anticipo?.reciboCodigo || 'Sin seleccionar' }}
      </strong>

      <small>
        {{
          formatearDinero(
              anticipo?.montoDisponible
          )
        }}
      </small>
    </div>

    <div v-if="cuenta">
      <span>Cuenta</span>

      <strong>
        {{ cuenta.codigo }}
      </strong>

      <small>
        Saldo:
        {{ formatearDinero(cuenta.saldoActual) }}
      </small>
    </div>

    <div v-if="tipo">
      <span>Aplicación</span>

      <strong>
        {{
          tipo === 'pago'
              ? 'Pago normal'
              : 'DXC'
        }}
      </strong>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import type {
  AnticipoDisponible,
  TipoAplicacionAnticipo
} from '~/types/api/AnticiposType'

import {
  formatearDinero
} from '~/utils/anticipos/aplicarAnticipo'
import {VentaType} from "@apptypes/api/venta/VentaType";

defineProps<{
  anticipo: AnticipoDisponible | null
  cuenta: VentaType | null
  tipo: TipoAplicacionAnticipo | null
}>()
</script>

<style scoped>
.summary-card {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding: 16px 18px;
}

.summary-card > div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.summary-card span {
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
}

.summary-card strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.summary-card small {
  color: rgb(var(--v-theme-primary));
}

@media (max-width: 600px) {
  .summary-card {
    grid-template-columns: 1fr;
  }
}
</style>
