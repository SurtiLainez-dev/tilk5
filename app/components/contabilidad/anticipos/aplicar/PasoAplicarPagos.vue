<template>
  <div>
    <ResumenAplicacion
        :anticipo="anticipo"
        :cuenta="cuenta"
        :tipo="tipo"
    />

    <!-- RESUMEN DE MONTOS -->
    <v-card
        class="amount-header mt-4"
        rounded="xl"
        elevation="0"
        border
    >
      <div>
        <span>Total anticipo</span>

        <strong>
          {{ formatearDinero(totalAnticipo) }}
        </strong>
      </div>

      <div>
        <span>Total aplicado</span>

        <strong class="text-success">
          {{ formatearDinero(totalAplicado) }}
        </strong>
      </div>

      <div>
        <span>Total disponible</span>

        <strong
            :class="{
            'text-primary': totalDisponible >= 0,
            'text-error': totalDisponible < 0
          }"
        >
          {{ formatearDinero(totalDisponible) }}
        </strong>
      </div>
    </v-card>

    <!-- LISTADO -->
    <v-card
        class="step-card mt-4"
        rounded="xl"
        elevation="0"
        border
    >
      <div class="section-header">
        <div>
          <h2>
            {{
              tipo === 'pago'
                  ? 'Pagos de la cuenta'
                  : 'Documentos por cobrar'
            }}
          </h2>

          <p>
            Presione un registro para indicar cuánto desea aplicar.
          </p>
        </div>

        <v-chip
            color="success"
            variant="tonal"
            size="small"
        >
          {{ cantidadAplicados }}
          {{
            cantidadAplicados === 1
                ? 'seleccionado'
                : 'seleccionados'
          }}
        </v-chip>
      </div>

      <!-- PAGOS NORMALES -->
      <div
          v-if="tipo === 'pago' && pagos.length > 0"
          class="records-list"
      >
        <button
            v-for="pago in pagos"
            :key="pago.id"
            type="button"
            class="record-card"
            :class="{
            applied: pago.montoAplicar > 0
          }"
            :disabled="guardando"
            @click="abrirPago(pago)"
        >
          <div class="record-header">
            <div>
              <strong>
                {{ pago.detalle }}
              </strong>

              <small>
                {{ formatearFecha(pago.fecha) }}
              </small>
            </div>

            <v-icon
                :color="
                pago.montoAplicar > 0
                  ? 'success'
                  : undefined
              "
            >
              {{
                pago.montoAplicar > 0
                    ? 'mdi-check-circle'
                    : 'mdi-chevron-right'
              }}
            </v-icon>
          </div>

          <div class="record-values payment-values">
            <div>
              <span>Saldo normal</span>

              <strong>
                {{
                  formatearDinero(
                      pago.saldoNormalPendiente
                  )
                }}
              </strong>
            </div>

            <div>
              <span>Interés</span>

              <strong>
                {{
                  formatearDinero(
                      pago.interesPendiente
                  )
                }}
              </strong>
            </div>

            <div>
              <span>Mora</span>

              <strong
                  :class="{
                  'text-error':
                    pago.moraPendiente > 0
                }"
              >
                {{
                  formatearDinero(
                      pago.moraPendiente
                  )
                }}
              </strong>
            </div>

            <div>
              <span>Total pendiente</span>

              <strong>
                {{
                  formatearDinero(
                      pago.totalPendiente
                  )
                }}
              </strong>
            </div>
          </div>

          <div
              v-if="pago.montoAplicar > 0"
              class="applied-detail"
          >
            <div>
              <span>Aplicado</span>

              <strong>
                {{
                  formatearDinero(
                      pago.montoAplicar
                  )
                }}
              </strong>
            </div>

            <small>
              Mora:
              {{
                formatearDinero(
                    pago.aplicadoMora
                )
              }}

              · Interés:
              {{
                formatearDinero(
                    pago.aplicadoInteres
                )
              }}

              · Saldo:
              {{
                formatearDinero(
                    pago.aplicadoSaldo
                )
              }}
            </small>
          </div>
        </button>
      </div>

      <!-- DXC -->
      <div
          v-if="
          tipo === 'dxc' &&
          documentosPorCobrar.length > 0
        "
          class="records-list"
      >
        <button
            v-for="item in documentosPorCobrar"
            :key="item.id"
            type="button"
            class="record-card"
            :class="{
            applied: item.montoAplicar > 0
          }"
            :disabled="guardando"
            @click="abrirDXC(item)"
        >
          <div class="record-header">
            <div>
              <strong>
                {{ item.detalle }}
              </strong>

              <small>
                {{ formatearFecha(item.fecha) }}
              </small>
            </div>

            <v-icon
                :color="
                item.montoAplicar > 0
                  ? 'success'
                  : undefined
              "
            >
              {{
                item.montoAplicar > 0
                    ? 'mdi-check-circle'
                    : 'mdi-chevron-right'
              }}
            </v-icon>
          </div>

          <div class="record-values two-columns">
            <div>
              <span>Total original</span>

              <strong>
                {{
                  formatearDinero(
                      item.totalOriginal
                  )
                }}
              </strong>
            </div>

            <div>
              <span>Saldo pendiente</span>

              <strong>
                {{
                  formatearDinero(
                      item.saldoPendiente
                  )
                }}
              </strong>
            </div>
          </div>

          <div
              v-if="item.montoAplicar > 0"
              class="applied-detail"
          >
            <div>
              <span>Aplicado</span>

              <strong>
                {{
                  formatearDinero(
                      item.montoAplicar
                  )
                }}
              </strong>
            </div>

            <small>
              Nuevo saldo:
              {{
                formatearDinero(
                    Math.max(
                        0,
                        item.saldoPendiente -
                        item.montoAplicar
                    )
                )
              }}
            </small>
          </div>
        </button>
      </div>

      <!-- SIN REGISTROS -->
      <v-alert
          v-if="listaVacia"
          class="mt-5"
          type="warning"
          variant="tonal"
          rounded="lg"
      >
        {{
          tipo === 'pago'
              ? 'La cuenta no tiene pagos pendientes disponibles.'
              : 'La cuenta no tiene documentos por cobrar pendientes.'
        }}
      </v-alert>

      <!-- ACCIONES -->
      <div class="actions-container mt-5">
        <v-btn
            size="large"
            color="orange"
            variant="tonal"
            rounded="lg"
            prepend-icon="mdi-arrow-left"
            :disabled="guardando"
            @click="emit('volver')"
        >
          Volver al tipo
        </v-btn>

        <v-btn
            size="large"
            color="success"
            variant="flat"
            rounded="lg"
            prepend-icon="mdi-cash-check"
            :disabled="!puedeGuardar"
            :loading="guardando"
            @click="emit('guardar')"
        >
          Aplicar
          {{ formatearDinero(totalAplicado) }}
        </v-btn>
      </div>
    </v-card>

    <AplicarMontoDialog
        v-model="mostrarDialogo"
        :pago="pagoSeleccionado"
        :dxc="dxcSeleccionado"
        :disponible="disponibleRegistro"
        @aplicar-pago="aplicarPago"
        @aplicar-dxc="aplicarDXC"
        @eliminar="eliminarAplicacion"
        @update:model-value="actualizarEstadoDialogo"
    />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  ref
} from 'vue'

import ResumenAplicacion from '~/components/contabilidad/anticipos/aplicar/ResumenAplicacion.vue'
import AplicarMontoDialog from '~/components/contabilidad/anticipos/aplicar/AplicarMontoDialog.vue'

import type {
  AnticipoDisponible,
  DocumentoPorCobrarAplicable,
  PagoAplicable,
  ResultadoCalculoDXC,
  ResultadoCalculoPago,
  TipoAplicacionAnticipo
} from '~/types/api/AnticiposType'

import type {
  VentaType
} from '@apptypes/api/venta/VentaType'

import {
  formatearDinero,
  formatearFecha,
  redondearDinero
} from '~/utils/anticipos/aplicarAnticipo'

const props = defineProps<{
  anticipo: AnticipoDisponible | null
  cuenta: VentaType | null
  tipo: TipoAplicacionAnticipo

  pagos: PagoAplicable[]

  documentosPorCobrar:
      DocumentoPorCobrarAplicable[]

  totalAnticipo: number
  totalAplicado: number
  totalDisponible: number
  cantidadAplicados: number

  puedeGuardar: boolean
  guardando: boolean
}>()

const emit = defineEmits<{
  (
      event: 'actualizar-pago',
      pagoId: number,
      resultado: ResultadoCalculoPago
  ): void

  (
      event: 'eliminar-pago',
      pagoId: number
  ): void

  (
      event: 'actualizar-dxc',
      dxcId: number,
      resultado: ResultadoCalculoDXC
  ): void

  (
      event: 'eliminar-dxc',
      dxcId: number
  ): void

  (
      event: 'guardar'
  ): void

  (
      event: 'volver'
  ): void
}>()

const mostrarDialogo = ref(false)

const pagoSeleccionado =
    ref<PagoAplicable | null>(null)

const dxcSeleccionado =
    ref<DocumentoPorCobrarAplicable | null>(
        null
    )

const listaVacia = computed(() => {
  if (props.tipo === 'pago') {
    return props.pagos.length === 0
  }

  return props.documentosPorCobrar.length === 0
})

const disponibleRegistro = computed(() => {
  const montoActual =
      pagoSeleccionado.value?.montoAplicar ||
      dxcSeleccionado.value?.montoAplicar ||
      0

  /*
   * Al editar un registro, devolvemos temporalmente
   * el monto ya asignado a ese registro.
   */
  return redondearDinero(
      props.totalDisponible +
      montoActual
  )
})

const abrirPago = (
    pago: PagoAplicable
) => {
  pagoSeleccionado.value = pago
  dxcSeleccionado.value = null
  mostrarDialogo.value = true
}

const abrirDXC = (
    dxc: DocumentoPorCobrarAplicable
) => {
  dxcSeleccionado.value = dxc
  pagoSeleccionado.value = null
  mostrarDialogo.value = true
}

const aplicarPago = (
    resultado: ResultadoCalculoPago
) => {
  if (!pagoSeleccionado.value) {
    return
  }

  emit(
      'actualizar-pago',
      pagoSeleccionado.value.id,
      resultado
  )
}

const aplicarDXC = (
    resultado: ResultadoCalculoDXC
) => {
  if (!dxcSeleccionado.value) {
    return
  }

  emit(
      'actualizar-dxc',
      dxcSeleccionado.value.id,
      resultado
  )
}

const eliminarAplicacion = () => {
  if (pagoSeleccionado.value) {
    emit(
        'eliminar-pago',
        pagoSeleccionado.value.id
    )
  }

  if (dxcSeleccionado.value) {
    emit(
        'eliminar-dxc',
        dxcSeleccionado.value.id
    )
  }
}

const actualizarEstadoDialogo = (
    visible: boolean
) => {
  if (visible) {
    return
  }

  pagoSeleccionado.value = null
  dxcSeleccionado.value = null
}
</script>

<style scoped>
.amount-header {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding: 17px;
}

.amount-header > div {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.amount-header span,
.record-values span,
.applied-detail span {
  color: rgba(var(--v-theme-on-surface), 0.58);
  font-size: 0.73rem;
}

.amount-header strong {
  overflow: hidden;
  font-size: 0.95rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.step-card {
  padding: 24px;
}

.section-header,
.record-header,
.applied-detail > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.section-header {
  align-items: flex-start;
}

.section-header h2 {
  margin: 0;
  font-size: 1.15rem;
}

.section-header p {
  margin: 4px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.62);
  font-size: 0.85rem;
}

.records-list {
  display: grid;
  gap: 12px;
  margin-top: 19px;
}

.record-card {
  width: 100%;
  padding: 15px;
  border: 1px solid rgba(var(--v-border-color), 0.9);
  border-radius: 17px;
  color: inherit;
  background: rgb(var(--v-theme-surface));
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
      border-color 0.2s ease,
      background 0.2s ease,
      transform 0.2s ease,
      box-shadow 0.2s ease;
}

.record-card:hover:not(:disabled) {
  border-color: rgba(var(--v-theme-primary), 0.55);
  transform: translateY(-1px);
  box-shadow:
      0 7px 20px
      rgba(0, 0, 0, 0.05);
}

.record-card:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.record-card.applied {
  padding: 14px;
  border: 2px solid rgb(var(--v-theme-success));
  background: rgba(var(--v-theme-success), 0.05);
}

.record-header {
  align-items: flex-start;
}

.record-header > div {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.record-header strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.record-header small {
  margin-top: 2px;
  color: rgba(var(--v-theme-on-surface), 0.58);
}

.record-values {
  display: grid;
  gap: 10px;
  margin-top: 14px;
}

.payment-values {
  grid-template-columns:
    repeat(4, minmax(0, 1fr));
}

.record-values.two-columns {
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
}

.record-values > div {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.record-values strong {
  overflow: hidden;
  font-size: 0.86rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.applied-detail {
  margin-top: 13px;
  padding-top: 11px;
  border-top:
      1px dashed
      rgba(var(--v-theme-success), 0.4);
}

.applied-detail > div {
  align-items: center;
}

.applied-detail strong {
  color: rgb(var(--v-theme-success));
}

.applied-detail small {
  display: block;
  margin-top: 4px;
  color: rgba(var(--v-theme-on-surface), 0.6);
  font-size: 0.73rem;
}

.actions-container {
  display: grid;
  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, 1fr);
  gap: 12px;
  width: 100%;
}

.actions-container :deep(.v-btn) {
  width: 100%;
  min-height: 54px;
  font-weight: 700;
}

@media (max-width: 700px) {
  .payment-values {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .step-card {
    padding: 17px;
  }

  .amount-header {
    grid-template-columns: 1fr;
  }

  .amount-header > div {
    flex-direction: row;
    justify-content: space-between;
    gap: 12px;
  }

  .amount-header strong {
    text-align: right;
  }

  .record-values,
  .record-values.two-columns,
  .payment-values {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .actions-container {
    grid-template-columns: 1fr;
  }

  .actions-container :deep(.v-btn) {
    min-height: 52px;
  }
}
</style>
