<template>
  <v-card class="planes-card" elevation="0">
    <div class="planes-header">
      <div>
        <h3>Planes de pago</h3>
        <p>Configura planes derivados del precio contado activo.</p>
      </div>

      <v-chip
          :color="precioActivo ? 'green' : 'orange'"
          variant="tonal"
          size="small"
      >
        {{ precioActivo ? 'Precio activo' : 'Sin precio activo' }}
      </v-chip>
    </div>

    <v-alert
        v-if="!precioActivo"
        type="warning"
        variant="tonal"
        class="mb-4"
    >
      Primero debes guardar un precio activo para poder crear planes de pago.
    </v-alert>

    <div class="actions-grid">
      <v-btn
          color="indigo"
          prepend-icon="mdi-counter"
          :disabled="!precioActivo"
          @click="abrirModal('CONTADO_CUOTAS')"
      >
        Precio contado a pagos
      </v-btn>

      <v-btn
          color="teal"
          prepend-icon="mdi-percent"
          :disabled="!precioActivo"
          @click="abrirModal('FINANCIAMIENTO')"
      >
        Financiamiento anual
      </v-btn>

      <v-btn
          color="deep-purple"
          prepend-icon="mdi-calendar-sync"
          :disabled="!precioActivo"
          @click="abrirModal('CUOTA_NIVELADA')"
      >
        Cuotas niveladas
      </v-btn>
    </div>

    <v-divider class="my-5" />

    <div v-if="props.planes.length" class="planes-list">
      <v-card
          v-for="plan in props.planes"
          :key="plan.id"
          class="plan-item"
          elevation="0"
          @click="abrirDetalle(plan)"
      >
        <div class="plan-main">
          <div>
            <h4>{{ plan.nombre }}</h4>

            <div class="plan-tags">
              <v-chip size="small" variant="tonal">
                {{ plan.tipo_venta }}
              </v-chip>

              <v-chip size="small" variant="tonal">
                {{ plan.tipo_calculo }}
              </v-chip>

              <v-chip
                  size="small"
                  :color="plan.estado ? 'green' : 'grey'"
                  variant="tonal"
              >
                {{ plan.estado ? 'Activo' : 'Inactivo' }}
              </v-chip>
            </div>
          </div>

          <div class="plan-money">
            <span>Precio final</span>
            <strong>L {{ money(plan.precio_final) }}</strong>
          </div>
        </div>

        <div class="plan-details">
          <div>
            <span>Plazo</span>
            <strong>{{ plan.plazo_meses || 0 }} meses</strong>
          </div>

          <div>
            <span>Cuotas</span>
            <strong>{{ plan.cantidad_cuotas || 0 }}</strong>
          </div>

          <div>
            <span>Cuota</span>
            <strong>L {{ money(plan.cuota) }}</strong>
          </div>

          <div>
            <span>Prima</span>
            <strong>L {{ money(plan.prima) }}</strong>
          </div>

          <div>
            <span>Fecha final</span>
            <strong>{{ formatDate(plan.fecha_fin) }}</strong>
          </div>

          <div>
            <span>Sucursales</span>
            <strong>{{ mostrarSucursales(plan.sucursales) }}</strong>
          </div>
        </div>
      </v-card>
    </div>

    <v-card v-else class="empty-card" elevation="0">
      <v-icon icon="mdi-cash-remove" size="42" />
      <h4>No hay planes creados</h4>
      <p>Crea el primer plan de pago.</p>
    </v-card>

    <Tk2PrecioPlanContratoPagosModal
        v-model="dialogContadoPagos"
        :precio="props.precio"
        :loading="props.loading"
        @guardar="guardarPlan"
    />

    <Tk2PrecioPlanCuotasNiveladasModal
        v-model="dialogCuotasNiveladas"
        :precio="props.precio"
        :loading="props.loading"
        @guardar="guardarPlan"
    />

    <Tk2PrecioFinanciamientoModal
        v-model="dialogFinanciamiento"
        :precio="props.precio"
        :loading="props.loading"
        @guardar="guardarPlan"
    />

    <Tk2PrecioPlanDetalleModal
        v-model="dialogDetalle"
        :plan="planSeleccionado"
        :loading="props.loading"
        @desactivar="desactivarPlan"
    />
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Tk2PrecioPlanContratoPagosModal from '~/components/contabilidad/inventario/precios/Tk2PrecioPlanContratoPagosModal.vue'
import Tk2PrecioPlanCuotasNiveladasModal from '~/components/contabilidad/inventario/precios/Tk2PrecioPlanCuotasNiveladasModal.vue'
import Tk2PrecioFinanciamientoModal from '~/components/contabilidad/inventario/precios/Tk2PrecioFinanciamientoModal.vue'
import Tk2PrecioPlanDetalleModal from '~/components/contabilidad/inventario/precios/Tk2PrecioPlanDetalleModal.vue'

import type {
  Tk2PrecioType,
  Tk2PrecioPlanType,
} from '@apptypes/api/inventario/ArticuloType'

const emit = defineEmits<{
  guardarPlan: [data: any]
  desactivarPlan: [planId: number]
}>()

const props = defineProps<{
  precio: Tk2PrecioType | null
  planes: Tk2PrecioPlanType[]
  loading?: boolean
}>()

const dialogContadoPagos = ref(false)
const dialogCuotasNiveladas = ref(false)
const dialogFinanciamiento = ref(false)
const dialogDetalle = ref(false)

const planSeleccionado = ref<Tk2PrecioPlanType | null>(null)

const precioActivo = computed(() => {
  return !!props.precio?.id && !!props.precio?.estado
})



function abrirModal(
    tipo: 'CONTADO_CUOTAS' | 'FINANCIAMIENTO' | 'CUOTA_NIVELADA'
) {
  if (!precioActivo.value) return

  if (tipo === 'CONTADO_CUOTAS') {
    dialogContadoPagos.value = true
  }

  if (tipo === 'FINANCIAMIENTO') {
    dialogFinanciamiento.value = true
  }

  if (tipo === 'CUOTA_NIVELADA') {
    dialogCuotasNiveladas.value = true
  }
}

function abrirDetalle(plan: Tk2PrecioPlanType) {
  planSeleccionado.value = plan
  dialogDetalle.value = true
}

function guardarPlan(data: any) {
  emit('guardarPlan', {
    ...data,
    tk2_precio_id: props.precio?.id || null,
  })

  dialogContadoPagos.value = false
  dialogCuotasNiveladas.value = false
  dialogFinanciamiento.value = false
}

function desactivarPlan(plan: Tk2PrecioPlanType) {
  emit('desactivarPlan', plan.id)
  dialogDetalle.value = false
}

function money(value: number | string | null | undefined) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  return String(value).slice(0, 10)
}

function mostrarSucursales(value: any) {
  if (!value || !Array.isArray(value) || !value.length) return 'Todas'
  return value.join(', ')
}
</script>

<style scoped>
.planes-card {
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 20px;
}

.planes-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 18px;
}

.planes-header h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  color: #1f2937;
}

.planes-header p {
  margin: 6px 0 0;
  color: #64748b;
}

.actions-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.actions-grid .v-btn {
  flex: 1 1 220px;
}

.planes-list {
  display: grid;
  gap: 14px;
}

.plan-item {
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  padding: 16px;
  background: #fbfdff;
  cursor: pointer;
  transition: 0.18s ease;
}

.plan-item:hover {
  transform: translateY(-1px);
  border-color: #67e8f9;
  background: #f0fdff;
}

.plan-main {
  display: flex;
  justify-content: space-between;
  gap: 14px;
}

.plan-main h4 {
  margin: 0;
  font-size: 17px;
  font-weight: 900;
}

.plan-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.plan-money {
  text-align: right;
}

.plan-money span,
.plan-details span {
  display: block;
  color: #64748b;
  font-size: 12px;
}

.plan-money strong {
  font-size: 19px;
  color: #111827;
}

.plan-details {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 10px;
}

.plan-details div {
  background: #f8fafc;
  border-radius: 12px;
  padding: 10px;
}

.empty-card {
  min-height: 260px;
  display: grid;
  place-items: center;
  align-content: center;
  text-align: center;
  border: 1px dashed #cbd5e1;
  border-radius: 18px;
  color: #64748b;
}

.empty-card h4 {
  margin: 8px 0 0;
}

.empty-card p {
  margin: 4px 0 0;
}

@media (max-width: 1100px) {
  .plan-details {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 700px) {
  .planes-card {
    padding: 14px;
  }

  .planes-header {
    flex-direction: column;
  }

  .plan-main {
    flex-direction: column;
  }

  .plan-money {
    text-align: left;
  }

  .plan-details {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
