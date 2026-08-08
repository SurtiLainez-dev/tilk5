<template>
  <section class="section-card">
    <h3><v-icon icon="mdi-credit-card-check-outline" /> Límite de crédito actual</h3>

    <div v-if="limite" class="data-grid">
      <div><span>Límite aprobado</span><strong>L {{ money(limite.limite_aprobado) }}</strong></div>
      <div><span>Disponible</span><strong>L {{ money(limite.monto_disponible ?? limite.limite_disponible) }}</strong></div>
      <div><span>Utilizado</span><strong>L {{ money(limite.limite_utilizado) }}</strong></div>
      <div><span>Frecuencia aprobada</span><strong>{{ limite.forma_pago_aprobado ?? '—' }}</strong></div>
      <div><span>Permite sin prima</span><strong>{{ Boolean(limite.aplica_sin_prima ?? limite.sin_prima_aprobado) ? 'Sí' : 'No' }}</strong></div>
      <div><span>Estado</span><strong>{{ limite.estado ?? '—' }}</strong></div>
    </div>

    <v-alert v-else type="warning" variant="tonal">
      No se encontró un límite actual.
    </v-alert>
  </section>
</template>

<script setup lang="ts">
defineProps<{ limite: any; snapshot: any; sdc: any }>()

function money(value: any) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
</script>

<style scoped>
.section-card {
  padding: 20px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
}

h3 {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 18px;
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

span,
strong {
  display: block;
}

span {
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

strong {
  margin-top: 3px;
}

@media (max-width: 500px) {
  .data-grid {
    grid-template-columns: 1fr;
  }
}
</style>
