<template>
  <section class="section-card">
    <div class="section-title">
      <v-icon icon="mdi-finance" />
      Resumen de la solicitud
    </div>

    <div class="summary-grid">
      <div><span>Total solicitado</span><strong>L {{ money(sdc?.total_credito) }}</strong></div>
      <div><span>Prima</span><strong>L {{ money(sdc?.prima_total) }}</strong></div>
      <div><span>Cuota</span><strong>L {{ money(sdc?.cuota_total) }}</strong></div>
      <div><span>Cantidad de cuotas</span><strong>{{ sdc?.cantidad_cuotas ?? 0 }}</strong></div>
      <div><span>Frecuencia</span><strong>{{ sdc?.frecuencia_pago ?? '—' }}</strong></div>
      <div><span>Vendedor</span><strong>{{ vendedor?.nombre ?? '—' }}</strong></div>
      <div><span>Sucursal</span><strong>{{ sucursal?.nombre ?? '—' }}</strong></div>
      <div><span>Fecha enviada</span><strong>{{ fecha(sdc?.fecha_enviado_revision) }}</strong></div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ sdc: any; vendedor: any; sucursal: any }>()

function money(value: any) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function fecha(value: any) {
  if (!value) return '—'
  return new Date(value).toLocaleString('es-HN')
}
</script>

<style scoped>
.section-card {
  padding: 20px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
}

.section-title {
  display: flex;
  gap: 9px;
  align-items: center;
  font-size: 19px;
  font-weight: 900;
}

.summary-grid {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.summary-grid span,
.summary-grid strong {
  display: block;
}

.summary-grid span {
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.summary-grid strong {
  margin-top: 4px;
}

@media (max-width: 900px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 500px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
}
</style>
