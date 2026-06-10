<template>
  <div class="selected-wrap">
    <div class="selected-header">
      <div>
        <h3>Planes seleccionados</h3>
        <p>Resumen de artículos con plan aplicado.</p>
      </div>

      <v-chip color="primary" variant="tonal">
        {{ planes.length }} seleccionados
      </v-chip>
    </div>

    <div v-if="!planes.length" class="empty-selected">
      <v-icon icon="mdi-clipboard-list-outline" size="42" />
      <strong>No hay planes seleccionados</strong>
      <span>Selecciona contado para todos o configura cada artículo.</span>
    </div>

    <div v-else class="selected-list">
      <div
          v-for="item in planes"
          :key="item.cuerpo_carrito_compra_id"
          class="selected-item"
      >
        <div class="selected-info">
          <div class="selected-title-row">
            <strong>{{ item.nombre_articulo }}</strong>

            <v-btn
                icon="mdi-trash-can-outline"
                color="error"
                variant="tonal"
                size="small"
                @click.stop="emit('quitar-plan', item)"
            />
          </div>

          <span>
            Cantidad: {{ item.cantidad }}
            · {{ item.nombre_plan }}
            · {{ item.periodo_pago || 'MENSUAL' }}
          </span>

          <div class="mini-grid">
            <div>
              <small>Cuotas</small>
              <b>{{ item.cantidad_cuotas || item.cant_meses || 1 }}</b>
            </div>

            <div>
              <small>Cuota</small>
              <b>L {{ money(item.cuota) }}</b>
            </div>

            <div>
              <small>Prima</small>
              <b>L {{ money(item.prima_cliente || item.prima_sugerida) }}</b>
            </div>

            <div>
              <small>Plazo</small>
              <b>{{ item.cant_meses || item.plazo_meses || 1 }} meses</b>
            </div>

            <div>
              <small>Periodo pago</small>
              <b>{{ item.periodo_pago || 'MENSUAL' }}</b>
            </div>

            <div v-if="Number(item.interes_total || 0) > 0">
              <small>Interés</small>
              <b>L {{ money(item.interes_total) }}</b>
            </div>
          </div>
        </div>

        <div class="selected-money">
          <small>Total</small>
          <b>L {{ money(item.total_credito) }}</b>
        </div>
      </div>
    </div>

    <div class="total-box">
      <span>Gran total</span>
      <strong>L {{ money(granTotal) }}</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  planes: any[]
}>()

const emit = defineEmits<{
  (e: 'quitar-plan', item: any): void
}>()

const granTotal = computed(() => {
  return props.planes.reduce((total, item) => {
    return total + Number(item.total_credito || 0)
  }, 0)
})

function money(value: any) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
</script>

<style scoped>
.selected-wrap {
  margin-top: 28px;
  padding: 22px;
  border-radius: 26px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.selected-header {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.selected-header h3 {
  margin: 0;
  font-size: 21px;
  font-weight: 900;
}

.selected-header p {
  margin: 4px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.empty-selected {
  min-height: 140px;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 6px;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), 0.55);
  border: 1px dashed rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 20px;
}

.empty-selected strong {
  color: rgb(var(--v-theme-on-surface));
}

.selected-list {
  display: grid;
  gap: 12px;
}

.selected-item {
  display: grid;
  grid-template-columns: 1fr 150px;
  gap: 14px;
  padding: 16px;
  border-radius: 18px;
  background: rgba(var(--v-theme-primary), 0.05);
}

.selected-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.selected-info strong {
  display: block;
  font-weight: 900;
}

.selected-info span {
  display: block;
  margin-top: 4px;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.mini-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 12px;
}

.mini-grid div {
  padding: 10px;
  border-radius: 12px;
  background: rgba(var(--v-theme-surface), 0.8);
}

.mini-grid small {
  display: block;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.mini-grid b {
  display: block;
  margin-top: 4px;
  font-size: 14px;
}

.selected-money {
  text-align: right;
}

.selected-money small {
  display: block;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.selected-money b {
  font-size: 18px;
}

.total-box {
  margin-top: 18px;
  padding: 18px;
  border-radius: 20px;
  background: rgba(var(--v-theme-primary), 0.11);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.total-box span {
  font-weight: 800;
  color: rgba(var(--v-theme-on-surface), 0.65);
}

.total-box strong {
  font-size: 25px;
  font-weight: 950;
}

@media (max-width: 600px) {
  .selected-wrap {
    padding: 16px;
  }

  .selected-item {
    grid-template-columns: 1fr;
  }

  .selected-money {
    text-align: left;
  }

  .mini-grid {
    grid-template-columns: 1fr;
  }

  .total-box {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
