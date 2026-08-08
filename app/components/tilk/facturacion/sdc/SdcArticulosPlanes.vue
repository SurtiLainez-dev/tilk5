<template>
  <section class="section-card">
    <h3><v-icon icon="mdi-cart-outline" /> Artículos y planes seleccionados</h3>

    <div v-if="planes?.length" class="plans-list">
      <article v-for="plan in planes" :key="plan.cuerpo_carrito_compra_id">
        <div class="plan-header">
          <div>
            <strong>{{ plan.nombre_articulo ?? 'Artículo' }}</strong>
            <span>{{ plan.codigo_sistema ?? 'Sin código' }}</span>
          </div>

          <v-chip color="primary" variant="tonal">
            {{ plan.nombre_plan ?? 'Plan' }}
          </v-chip>
        </div>

        <div class="plan-grid">
          <div><span>Cantidad</span><strong>{{ plan.cantidad }}</strong></div>
          <div><span>Precio contado</span><strong>L {{ money(plan.precio_contado) }}</strong></div>
          <div><span>Prima</span><strong>L {{ money(plan.prima_cliente) }}</strong></div>
          <div><span>Saldo financiado</span><strong>L {{ money(plan.saldo_financiar) }}</strong></div>
          <div><span>Cuota</span><strong>L {{ money(plan.cuota) }}</strong></div>
          <div><span>Total crédito</span><strong>L {{ money(plan.total_credito) }}</strong></div>
          <div><span>Cuotas</span><strong>{{ plan.cantidad_cuotas }}</strong></div>
          <div><span>Frecuencia</span><strong>{{ plan.periodo_pago }}</strong></div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ planes: any[] }>()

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
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

h3 {
  display: flex;
  gap: 9px;
  margin: 0 0 18px;
}

.plans-list {
  display: grid;
  gap: 14px;
}

article {
  padding: 18px;
  border-radius: 18px;
  background: rgba(var(--v-theme-primary), 0.05);
}

.plan-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.plan-header strong,
.plan-header span {
  display: block;
}

.plan-grid {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.plan-grid span,
.plan-grid strong {
  display: block;
}

.plan-grid span {
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 12px;
}

@media (max-width: 900px) {
  .plan-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 500px) {
  .plan-header {
    flex-direction: column;
  }

  .plan-grid {
    grid-template-columns: 1fr;
  }
}
</style>
