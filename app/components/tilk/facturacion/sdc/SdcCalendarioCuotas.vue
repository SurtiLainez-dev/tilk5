<template>
  <section class="section-card">
    <h3><v-icon icon="mdi-calendar-month-outline" /> Plan de pagos proyectado</h3>

    <div class="payments-list">
      <article v-for="cuota in cuotas" :key="cuota.id">
        <div>
          <strong>
            {{ cuota.tipo_pago === 'PAGO_INICIAL' ? 'Pago inicial' : `Cuota ${cuota.numero_cuota}` }}
          </strong>
          <span>{{ fecha(cuota.fecha_pago) }}</span>
        </div>

        <div class="amount">
          <small>Monto</small>
          <strong>L {{ money(cuota.monto) }}</strong>
        </div>

        <v-chip size="small" variant="tonal">
          {{ cuota.estado }}
        </v-chip>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ cuotas: any[] }>()

function money(value: any) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function fecha(value: any) {
  if (!value) return '—'
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString('es-HN')
}
</script>

<style scoped>
.section-card {
  padding: 20px;
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

h3 {
  display: flex;
  gap: 9px;
  margin: 0 0 18px;
}

.payments-list {
  display: grid;
}

article {
  display: grid;
  grid-template-columns: 1fr 150px auto;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

article strong,
article span,
article small {
  display: block;
}

article span,
article small {
  color: rgba(var(--v-theme-on-surface), 0.55);
}

@media (max-width: 600px) {
  article {
    grid-template-columns: 1fr auto;
  }

  .amount {
    grid-column: 1;
  }
}
</style>
