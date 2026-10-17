<template>
  <div class="plans-panel">
    <div v-if="!item" class="empty-plan">
      <v-icon icon="mdi-cursor-default-click-outline" size="48" />
      <div class="mt-3 font-weight-bold">Selecciona un artículo</div>
      <div class="text-caption text-medium-emphasis mt-1">
        Aquí aparecerán sus planes disponibles.
      </div>
    </div>

    <template v-else>
      <template v-if="vista === 'planes'">
        <div class="plans-header">
          <div>
            <div class="text-subtitle-1 font-weight-black">
              Planes disponibles
            </div>

            <div class="text-caption text-medium-emphasis">
              {{ nombreArticulo }}
            </div>
          </div>

          <v-chip color="primary" variant="tonal">
            {{ planesDisponibles.length }}
          </v-chip>
        </div>

        <div v-if="!planesDisponibles.length" class="empty-plan">
          <v-icon icon="mdi-alert-circle-outline" size="44" />
          <div class="mt-3 font-weight-bold">
            Este artículo no tiene planes activos.
          </div>
        </div>

        <div v-else class="plans-list">
          <div
              v-for="plan in planesDisponibles"
              :key="plan.key"
              class="plan-card"
              :class="{ active: planSeleccionado && planSeleccionado.key === plan.key }"
              @click="seleccionarPlan(plan)"
          >
            <div class="plan-top">
              <div>
                <div class="plan-name">
                  {{ plan.nombre }}
                </div>

                <div class="plan-type">
                  {{ plan.tipo_venta }} · {{ plan.tipo_calculo }}
                </div>
              </div>

              <v-icon
                  :icon="planSeleccionado && planSeleccionado.key === plan.key
                  ? 'mdi-check-circle'
                  : 'mdi-circle-outline'"
                  :color="planSeleccionado && planSeleccionado.key === plan.key ? 'primary' : 'grey'"
                  size="28"
              />
            </div>

            <div class="plan-money">
              <div>
                <div class="plan-label">Precio final</div>
                <div class="plan-price">
                  L {{ money(plan.precio_final) }}
                </div>
              </div>

              <div>
                <div class="plan-label">Cuota sugerida</div>
                <div class="plan-price">
                  L {{ money(plan.cuota) }}
                </div>
              </div>
            </div>

            <div class="plan-info">
              <v-chip size="x-small" variant="tonal">
                {{ plan.plazo_meses || 0 }} meses
              </v-chip>

              <v-chip size="x-small" variant="tonal">
                {{ plan.cantidad_cuotas || 0 }} cuotas
              </v-chip>

              <v-chip
                  v-if="Number(plan.prima || 0) > 0"
                  size="x-small"
                  color="warning"
                  variant="tonal"
              >
                Prima L {{ money(plan.prima) }}
              </v-chip>
            </div>
          </div>
        </div>

        <div v-if="planSeleccionado" class="next-box">
          <v-btn
              color="primary"
              size="large"
              block
              rounded="xl"
              append-icon="mdi-arrow-right"
              @click="irSiguiente"
          >
            Siguiente
          </v-btn>
        </div>
      </template>

      <template v-else>
        <div class="summary-header">
          <v-btn
              variant="tonal"
              color="primary"
              prepend-icon="mdi-swap-horizontal"
              rounded="lg"
              @click="volverPlanes"
          >
            Cambiar plan
          </v-btn>
        </div>

        <PlanContadoCuotasSinInteres
            v-if="esContadoCuotasSinInteres"
            :item="item"
            :plan="planSeleccionado"
            @seleccionar="confirmarPlan"
        />

        <PlanCreditoCuotaNivelada
            v-else-if="esCreditoCuotaNivelada"
            :item="item"
            :plan="planSeleccionado"
            @seleccionar="confirmarPlan"
        />

        <PlanCreditoInteresSimple
            v-else-if="esCreditoInteresSimple"
            :item="item"
            :plan="planSeleccionado"
            :aplica-sin-prima="props.aplicaSinPrima ?? 0"
            @seleccionar="confirmarPlan"
        />

        <CarritoPromocionContado
            v-else-if="esPromocionContado"
            :item="item"
            :plan="planSeleccionado"
            @seleccionar="confirmarPlan"
        />

        <v-alert
            v-else
            type="warning"
            variant="tonal"
        >
          Este tipo de plan todavía no está configurado.
        </v-alert>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import PlanContadoCuotasSinInteres from '~/components/tilk/ventas/carritos/PlanContadoCuotasSinInteres.vue'
import PlanCreditoCuotaNivelada from '~/components/tilk/ventas/carritos/PlanCreditoCuotaNivelada.vue'
import PlanCreditoInteresSimple from '~/components/tilk/ventas/carritos/PlanCreditoInteresSimple.vue'
import CarritoPromocionContado from '~/components/tilk/ventas/carritos/CarritoPromocionContado.vue'

const props = defineProps<{
  item: any
  aplicaSinPrima?: boolean | number
}>()

const emit = defineEmits<{
  (e: 'seleccionar-plan', data: any): void
}>()

const vista = ref<'planes' | 'resumen'>('planes')
const planSeleccionado = ref<any>(null)

const nombreArticulo = computed(() => {
  return props.item && props.item.articulo
      ? props.item.articulo.nombre_articulo
      : 'Artículo seleccionado'
})

const planesDisponibles = computed(() => {
  const planes = props.item && props.item.planes_activos
      ? props.item.planes_activos
      : []

  return planes.map((plan: any) => ({
    ...plan,
    key: `plan-${plan.id}`,
  }))
})

const esContadoCuotasSinInteres = computed(() => {
  const tipoVenta = String(planSeleccionado.value?.tipo_venta || '').trim()
  const tipoCalculo = String(planSeleccionado.value?.tipo_calculo || '').trim()

  return tipoVenta === 'CONTADO_CUOTAS' && tipoCalculo === 'SIN_INTERES'
})

const esCreditoCuotaNivelada = computed(() => {
  const tipoVenta = String(planSeleccionado.value?.tipo_venta || '').trim()
  const tipoCalculo = String(planSeleccionado.value?.tipo_calculo || '').trim()

  return tipoVenta === 'CREDITO' && tipoCalculo === 'CUOTA_NIVELADA'
})

const esCreditoInteresSimple = computed(() => {
  const tipoVenta = String(planSeleccionado.value?.tipo_venta || '').trim()
  const tipoCalculo = String(planSeleccionado.value?.tipo_calculo || '').trim()

  return tipoVenta === 'CREDITO' && tipoCalculo === 'INTERES_SIMPLE'
})

watch(
    () => props.item,
    () => {
      vista.value = 'planes'
      planSeleccionado.value = null
    },
    { immediate: true }
)

function seleccionarPlan(plan: any) {
  planSeleccionado.value = plan
}

function irSiguiente() {
  if (!planSeleccionado.value) return
  vista.value = 'resumen'
}
const esPromocionContado = computed(() => {
  const tipoVenta = String(
      planSeleccionado.value?.tipo_venta || ''
  ).trim()

  const tipoCalculo = String(
      planSeleccionado.value?.tipo_calculo || ''
  ).trim()

  return (
      tipoVenta === 'CONTADO' &&
      tipoCalculo === 'PROMOCION_CONTADO'
  )
})
function volverPlanes() {
  vista.value = 'planes'
}

function confirmarPlan(data: any) {
  emit('seleccionar-plan', data)
}

function money(value: any) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
</script>

<style scoped>
.plans-panel {
  padding: 18px;
  overflow-y: auto;
  background: rgba(var(--v-theme-surface-variant), 0.18);
  min-height: 100%;
}

.empty-plan {
  min-height: 280px;
  display: grid;
  place-content: center;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.plans-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.plans-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-bottom: 20px;
}

.plan-card {
  padding: 20px;
  border-radius: 24px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  cursor: pointer;
  transition: 0.15s ease;
}

.plan-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.08);
}

.plan-card.active {
  border-color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.07);
}

.plan-top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.plan-name {
  font-weight: 900;
  font-size: 20px;
}

.plan-type {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  margin-top: 6px;
}

.plan-money {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 24px;
}

.plan-label {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.plan-price {
  font-size: 23px;
  font-weight: 900;
  margin-top: 4px;
}

.plan-info {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 20px;
}

.next-box {
  padding: 16px 0 24px;
}

.summary-header {
  margin-bottom: 18px;
}

@media (max-width: 600px) {
  .plans-panel {
    padding: 14px;
  }

  .plan-money {
    grid-template-columns: 1fr;
  }

  .plan-name {
    font-size: 17px;
  }

  .plan-price {
    font-size: 19px;
  }

  .next-box {
    padding-bottom: 32px;
  }
}
</style>
