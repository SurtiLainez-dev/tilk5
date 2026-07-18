<template>
  <v-dialog
      :model-value="modelValue"
      max-width="520"
      persistent
      @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="xl" elevation="12">
      <v-card-title class="modal-title">
        <div class="modal-icon">
          <v-icon size="24">
            {{ tipo === 'pago' ? 'mdi-calendar-cash' : 'mdi-file-document-outline' }}
          </v-icon>
        </div>

        <div>
          <div class="text-subtitle-1 font-weight-bold">
            {{ tipo === 'pago' ? 'Aplicar a pago' : 'Aplicar a DXC' }}
          </div>

          <div class="text-caption text-medium-emphasis">
            {{ item?.detalle || 'Detalle no disponible' }}
          </div>
        </div>
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-5">
        <div v-if="item" class="payment-information">
          <div class="info-row">
            <span>Disponible del anticipo</span>
            <strong class="text-primary">
              {{ formatMoney(disponible) }}
            </strong>
          </div>

          <template v-if="tipo === 'pago'">
            <div class="info-row">
              <span>Saldo normal pendiente</span>
              <strong>
                {{ formatMoney(item.saldoNormalPendiente) }}
              </strong>
            </div>

            <div class="info-row">
              <span>Mora pendiente</span>
              <strong :class="{ 'text-error': item.moraPendiente > 0 }">
                {{ formatMoney(item.moraPendiente) }}
              </strong>
            </div>
          </template>

          <div class="info-row total-row">
            <span>Total pendiente</span>
            <strong>
              {{ formatMoney(item.totalPendiente) }}
            </strong>
          </div>
        </div>

        <v-text-field
            v-model="monto"
            class="mt-5"
            label="Monto que desea aplicar"
            prefix="L"
            type="number"
            min="0"
            step="0.01"
            variant="outlined"
            density="comfortable"
            hide-spin-buttons
            autofocus
            :error-messages="errorMonto"
            @keyup.enter="calcular"
            @input="limpiarError"
        />

        <v-alert
            v-if="tipo === 'pago' && item?.moraPendiente > 0"
            class="mt-3"
            type="info"
            variant="tonal"
            density="compact"
            icon="mdi-information-outline"
        >
          El monto se aplicará primero a la mora y después al saldo normal.
        </v-alert>

        <div v-if="resultadoVisible" class="calculation-result mt-4">
          <div class="result-title">
            Distribución calculada
          </div>

          <template v-if="tipo === 'pago'">
            <div class="result-row">
              <span>Aplicado a mora</span>
              <strong>{{ formatMoney(resultadoMora) }}</strong>
            </div>

            <div class="result-row">
              <span>Aplicado a saldo normal</span>
              <strong>{{ formatMoney(resultadoSaldo) }}</strong>
            </div>
          </template>

          <div class="result-row result-total">
            <span>Total aplicado</span>
            <strong>{{ formatMoney(resultadoTotal) }}</strong>
          </div>

          <div class="result-row">
            <span>Nuevo saldo pendiente</span>
            <strong>
              {{ formatMoney(nuevoSaldoPendiente) }}
            </strong>
          </div>
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-btn
            variant="text"
            rounded="lg"
            @click="cerrar"
        >
          Cancelar
        </v-btn>

        <v-spacer />

        <v-btn
            v-if="item?.montoAplicar > 0"
            color="error"
            variant="tonal"
            rounded="lg"
            prepend-icon="mdi-delete-outline"
            @click="eliminarAplicacion"
        >
          Quitar
        </v-btn>

        <v-btn
            color="success"
            variant="flat"
            rounded="lg"
            prepend-icon="mdi-calculator"
            @click="calcular"
        >
          Calcular
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

interface ItemAplicable {
  id: number
  detalle: string
  saldoNormalPendiente: number
  moraPendiente: number
  totalPendiente: number
  montoAplicar: number
  aplicadoMora: number
  aplicadoSaldo: number
}

const props = defineProps<{
  modelValue: boolean
  item: ItemAplicable | null
  disponible: number
  tipo: 'pago' | 'dxc'
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void

  (
      event: 'aplicar',
      value: {
        montoAplicar: number
        aplicadoMora: number
        aplicadoSaldo: number
      }
  ): void
}>()

const monto = ref('')
const errorMonto = ref<string[]>([])

const resultadoVisible = ref(false)
const resultadoMora = ref(0)
const resultadoSaldo = ref(0)
const resultadoTotal = ref(0)

const nuevoSaldoPendiente = computed(() => {
  const pendiente = Number(props.item?.totalPendiente || 0)

  return Math.max(
      0,
      pendiente - resultadoTotal.value
  )
})

watch(
    () => props.modelValue,
    (visible) => {
      if (!visible) return

      monto.value = props.item?.montoAplicar
          ? String(props.item.montoAplicar)
          : ''

      errorMonto.value = []
      resultadoVisible.value = false
      resultadoMora.value = 0
      resultadoSaldo.value = 0
      resultadoTotal.value = 0
    }
)

function formatMoney(value: number | string | null | undefined) {
  const amount = Number(value || 0)

  return new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

function limpiarError() {
  errorMonto.value = []
  resultadoVisible.value = false
}

function cerrar() {
  emit('update:modelValue', false)
}

function calcular() {
  errorMonto.value = []

  const montoNumerico = Number(monto.value || 0)
  const totalPendiente = Number(props.item?.totalPendiente || 0)
  const disponible = Number(props.disponible || 0)

  if (!Number.isFinite(montoNumerico)) {
    errorMonto.value = ['Ingrese un monto válido.']
    return
  }

  if (montoNumerico <= 0) {
    errorMonto.value = ['El monto debe ser mayor que cero.']
    return
  }

  if (montoNumerico > disponible) {
    errorMonto.value = [
      `No puede aplicar más de ${formatMoney(disponible)}.`
    ]
    return
  }

  if (montoNumerico > totalPendiente) {
    errorMonto.value = [
      `El pago solamente tiene ${formatMoney(totalPendiente)} pendiente.`
    ]
    return
  }

  let aplicadoMora = 0
  let aplicadoSaldo = 0

  if (props.tipo === 'pago') {
    const moraPendiente = Number(props.item?.moraPendiente || 0)

    aplicadoMora = Math.min(
        montoNumerico,
        moraPendiente
    )

    const restante = montoNumerico - aplicadoMora

    aplicadoSaldo = Math.min(
        restante,
        Number(props.item?.saldoNormalPendiente || 0)
    )
  } else {
    aplicadoSaldo = montoNumerico
  }

  resultadoMora.value = redondear(aplicadoMora)
  resultadoSaldo.value = redondear(aplicadoSaldo)
  resultadoTotal.value = redondear(
      aplicadoMora + aplicadoSaldo
  )

  resultadoVisible.value = true

  emit('aplicar', {
    montoAplicar: resultadoTotal.value,
    aplicadoMora: resultadoMora.value,
    aplicadoSaldo: resultadoSaldo.value
  })

  emit('update:modelValue', false)
}

function eliminarAplicacion() {
  emit('aplicar', {
    montoAplicar: 0,
    aplicadoMora: 0,
    aplicadoSaldo: 0
  })

  emit('update:modelValue', false)
}

function redondear(value: number) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100
}
</script>

<style scoped>
.modal-title {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
}

.modal-icon {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: rgba(var(--v-theme-primary), 0.12);
  color: rgb(var(--v-theme-primary));
}

.payment-information {
  padding: 14px;
  border: 1px solid rgba(var(--v-border-color), 0.9);
  border-radius: 16px;
  background: rgba(var(--v-theme-surface-variant), 0.22);
}

.info-row,
.result-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 6px 0;
}

.info-row span,
.result-row span {
  color: rgba(var(--v-theme-on-surface), 0.7);
}

.total-row {
  margin-top: 7px;
  padding-top: 12px;
  border-top: 1px dashed rgba(var(--v-border-color), 1);
}

.calculation-result {
  padding: 16px;
  border: 1px solid rgba(var(--v-theme-success), 0.35);
  border-radius: 16px;
  background: rgba(var(--v-theme-success), 0.07);
}

.result-title {
  margin-bottom: 8px;
  color: rgb(var(--v-theme-success));
  font-weight: 700;
}

.result-total {
  margin-top: 7px;
  padding-top: 12px;
  border-top: 1px dashed rgba(var(--v-theme-success), 0.35);
}
</style>
