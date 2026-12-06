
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

    <!-- OPCIONES DE PLANES -->
    <div class="planes-actions">
      <button
          type="button"
          class="plan-action plan-promo"
          :disabled="!precioActivo || loading"
          @click="modalPromocion = true"
      >
        <div class="plan-action-icon">
          <v-icon icon="mdi-tag-percent" size="25" />
        </div>

        <div class="plan-action-text">
          <span class="plan-action-title">
            Promoción contado
          </span>
          <span class="plan-action-subtitle">
            Precio especial
          </span>
        </div>
      </button>

      <button
          type="button"
          class="plan-action plan-contado"
          :disabled="!precioActivo || loading"
          @click="abrirModal('CONTADO_CUOTAS')"
      >
        <div class="plan-action-icon">
          <v-icon icon="mdi-calendar-month" size="25" />
        </div>

        <div class="plan-action-text">
          <span class="plan-action-title">
            Contado a pagos
          </span>
          <span class="plan-action-subtitle">
            Pagos sin intereses
          </span>
        </div>
      </button>

      <button
          type="button"
          class="plan-action plan-financiamiento"
          :disabled="!precioActivo || loading"
          @click="abrirModal('FINANCIAMIENTO')"
      >
        <div class="plan-action-icon">
          <v-icon icon="mdi-percent-outline" size="25" />
        </div>

        <div class="plan-action-text">
          <span class="plan-action-title">
            Financiamiento anual
          </span>
          <span class="plan-action-subtitle">
            Interés sobre saldo
          </span>
        </div>
      </button>

      <button
          type="button"
          class="plan-action plan-niveladas"
          :disabled="!precioActivo || loading"
          @click="abrirModal('CUOTA_NIVELADA')"
      >
        <div class="plan-action-icon">
          <v-icon icon="mdi-calendar-sync" size="25" />
        </div>

        <div class="plan-action-text">
          <span class="plan-action-title">
            Cuotas niveladas
          </span>
          <span class="plan-action-subtitle">
            Cuotas fijas
          </span>
        </div>
      </button>
    </div>

    <v-divider class="my-5" />

    <!-- PLANES REGISTRADOS -->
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

              <v-chip
                  v-if="plan.tipo_calculo === 'PROMOCION_CONTADO'"
                  size="small"
                  color="deep-orange"
                  variant="tonal"
              >
                Sin SDC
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
            <strong>
              {{ plan.plazo_meses || 0 }} meses
            </strong>
          </div>

          <div>
            <span>Cuotas</span>
            <strong>
              {{ plan.cantidad_cuotas || 0 }}
            </strong>
          </div>

          <div>
            <span>Cuota</span>
            <strong>
              L {{ money(plan.cuota) }}
            </strong>
          </div>

          <div>
            <span>Prima</span>
            <strong>
              L {{ money(plan.prima) }}
            </strong>
          </div>

          <div>
            <span>Fecha final</span>
            <strong>
              {{ formatDate(plan.fecha_fin) }}
            </strong>
          </div>

          <div>
            <span>Sucursales</span>
            <strong>
              {{ mostrarSucursales(plan.sucursales) }}
            </strong>
          </div>
        </div>
      </v-card>
    </div>

    <v-card
        v-else
        class="empty-card"
        elevation="0"
    >
      <v-icon icon="mdi-cash-remove" size="42" />
      <h4>No hay planes creados</h4>
      <p>Crea el primer plan de pago.</p>
    </v-card>

    <!-- MODALES EXISTENTES -->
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

    <!-- NUEVO MODAL PROMOCIÓN -->
    <Tk2PrecioPromocionContado
        v-model="modalPromocion"
        :precio="props.precio"
        :es-motocicleta="props.esMotocicleta"
        :ultimo-precio-costo="props.ultimoPrecioCosto"
        :impuestos="props.impuestos"
        :loading="props.loading"
        @guardar="guardarPromocion"
    />
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import Tk2PrecioPlanContratoPagosModal from '~/components/contabilidad/inventario/precios/Tk2PrecioPlanContratoPagosModal.vue'
import Tk2PrecioPlanCuotasNiveladasModal from '~/components/contabilidad/inventario/precios/Tk2PrecioPlanCuotasNiveladasModal.vue'
import Tk2PrecioFinanciamientoModal from '~/components/contabilidad/inventario/precios/Tk2PrecioFinanciamientoModal.vue'
import Tk2PrecioPlanDetalleModal from '~/components/contabilidad/inventario/precios/Tk2PrecioPlanDetalleModal.vue'
import Tk2PrecioPromocionContado from '~/components/contabilidad/inventario/precios/Tk2PrecioPromocionContado.vue'

import type {
  Tk2PrecioType,
  Tk2PrecioPlanType,
} from '@apptypes/api/inventario/ArticuloType'

const props = defineProps<{
  precio: Tk2PrecioType | null
  esMotocicleta?: boolean
  planes: Tk2PrecioPlanType[]
  loading?: boolean
  ultimoPrecioCosto: number,
  impuestos: any[]
}>()

const emit = defineEmits<{
  guardarPlan: [data: any]
  desactivarPlan: [planId: number]
}>()

const modalPromocion = ref(false)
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
  if (!precioActivo.value || props.loading) return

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

function guardarPromocion(data: any) {
  emit('guardarPlan', {
    ...data,
    tk2_precio_id: props.precio?.id || null,
    necesario_sdc: 0,
  })

  // El modal se mantiene abierto hasta confirmar el guardado.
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
  if (!value || !Array.isArray(value) || !value.length) {
    return 'Todas'
  }

  return value.join(', ')
}
</script>

<style scoped>
.planes-card {
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 20px;
  min-width: 0;
}

.planes-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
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

/* ACCIONES RESPONSIVE */
.planes-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  width: 100%;
  margin: 20px 0 24px;
}

.plan-action {
  flex: 1 1 calc(25% - 12px);
  min-width: 0;
  min-height: 78px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition:
      transform 0.18s ease,
      box-shadow 0.18s ease,
      border-color 0.18s ease;
}

.plan-action:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 14px rgba(15, 23, 42, 0.09);
}

.plan-action:focus-visible {
  outline: 2px solid #0891b2;
  outline-offset: 3px;
}

.plan-action:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.plan-action-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
}

.plan-action-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 4px;
}

.plan-action-title {
  font-size: 13px;
  font-weight: 800;
  line-height: 1.3;
  color: #1e293b;
}

.plan-action-subtitle {
  font-size: 11px;
  color: #64748b;
  line-height: 1.3;
}

/* PROMOCIÓN */
.plan-promo {
  border-left: 4px solid #f4511e;
}

.plan-promo .plan-action-icon {
  background: #fff1eb;
  color: #f4511e;
}

/* CONTADO */
.plan-contado {
  border-left: 4px solid #3949ab;
}

.plan-contado .plan-action-icon {
  background: #eef2ff;
  color: #3949ab;
}

/* FINANCIAMIENTO */
.plan-financiamiento {
  border-left: 4px solid #009688;
}

.plan-financiamiento .plan-action-icon {
  background: #e6f7f4;
  color: #009688;
}

/* NIVELADAS */
.plan-niveladas {
  border-left: 4px solid #673ab7;
}

.plan-niveladas .plan-action-icon {
  background: #f3edff;
  color: #673ab7;
}

/* LISTADO DE PLANES */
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
  overflow-wrap: anywhere;
}

.plan-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.plan-money {
  text-align: right;
  flex-shrink: 0;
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
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}

.plan-details div {
  min-width: 0;
  background: #f8fafc;
  border-radius: 12px;
  padding: 10px;
}

.plan-details strong {
  overflow-wrap: anywhere;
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

/* TABLET */
@media (max-width: 1200px) {
  .plan-action {
    flex: 1 1 calc(50% - 12px);
  }
}

@media (max-width: 1100px) {
  .plan-details {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* MÓVIL */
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
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .planes-actions {
    gap: 9px;
  }

  .plan-action {
    flex: 1 1 100%;
    min-height: 65px;
    padding: 11px 13px;
  }

  .plan-action-icon {
    width: 38px;
    height: 38px;
  }

  .plan-action-title {
    font-size: 13px;
  }

  .plan-action-subtitle {
    font-size: 11px;
  }
}

@media (max-width: 380px) {
  .plan-details {
    grid-template-columns: 1fr;
  }
}
</style>
