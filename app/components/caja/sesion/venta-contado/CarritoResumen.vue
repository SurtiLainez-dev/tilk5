
<script setup lang="ts">
defineProps<{
  subtotal: number
  descuento: number
  total: number
  cantidadArticulos: number
}>()

const dinero = (valor: number): string =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
      minimumFractionDigits: 2,
    }).format(valor)
</script>

<template>
  <div class="vc-resumen">
    <div class="vc-resumen-item">
      <span>Artículos</span>
      <strong>{{ cantidadArticulos }}</strong>
    </div>

    <div class="vc-resumen-item">
      <span>Subtotal</span>
      <strong>{{ dinero(subtotal) }}</strong>
    </div>

    <div class="vc-resumen-item">
      <span>Descuento</span>
      <strong>{{ dinero(descuento) }}</strong>
    </div>

    <div class="vc-resumen-total">
      <span>TOTAL</span>
      <strong>{{ dinero(total) }}</strong>
    </div>
  </div>
</template>

<style scoped>
.vc-resumen {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0;
  border: 1px solid rgba(var(--v-border-color), 0.3);
  border-radius: 9px;
  overflow: hidden;
  background: rgb(var(--v-theme-surface));
}

.vc-resumen-item,
.vc-resumen-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 13px 18px;
  font-size: 12px;
  border-left: 1px solid rgba(var(--v-border-color), 0.2);
}

.vc-resumen-item span {
  color: rgba(var(--v-theme-on-surface), 0.65);
}

.vc-resumen-total {
  min-width: 200px;
  background: rgba(var(--v-theme-primary), 0.09);
  color: rgb(var(--v-theme-primary));
  font-weight: 800;
}

.vc-resumen-total strong {
  font-size: 18px;
}

@media (max-width: 600px) {
  .vc-resumen {
    justify-content: stretch;
  }

  .vc-resumen-item {
    flex: 1 1 45%;
    padding: 10px;
  }

  .vc-resumen-total {
    flex: 1 1 100%;
    border-top: 1px solid rgba(var(--v-border-color), 0.2);
  }
}
</style>
