<template>
  <v-dialog
      :model-value="modelValue"
      max-width="520"
      persistent
      @update:model-value="
      emit('update:modelValue', $event)
    "
  >
    <v-card rounded="xl">
      <v-card-title class="dialog-title">
        Aplicar monto
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-5">
        <template v-if="pago">
          <div class="information-box">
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
              <span>Mora pendiente</span>
              <strong class="text-error">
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
        </template>

        <template v-if="dxc">
          <div class="information-box">
            <div>
              <span>Total original</span>
              <strong>
                {{
                  formatearDinero(
                      dxc.totalOriginal
                  )
                }}
              </strong>
            </div>

            <div>
              <span>Saldo pendiente</span>
              <strong>
                {{
                  formatearDinero(
                      dxc.saldoPendiente
                  )
                }}
              </strong>
            </div>
          </div>
        </template>

        <div class="available mt-4">
          <span>Disponible para este registro</span>

          <strong>
            {{ formatearDinero(disponible) }}
          </strong>
        </div>

        <v-text-field
            v-model.number="monto"
            class="mt-5"
            label="Monto que desea aplicar"
            prefix="L"
            type="number"
            min="0"
            step="0.01"
            variant="outlined"
            density="comfortable"
            :error-messages="error"
            @keyup.enter="calcular"
        />
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-btn
            variant="text"
            @click="cerrar"
        >
          Cancelar
        </v-btn>

        <v-spacer />

        <v-btn
            v-if="montoExistente > 0"
            color="error"
            variant="tonal"
            @click="eliminar"
        >
          Quitar
        </v-btn>

        <v-btn
            color="success"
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
import {
  ref,
  watch
} from 'vue'

import type {
  PagoAplicable,
  DocumentoPorCobrarAplicable,
  ResultadoCalculoPago,
  ResultadoCalculoDXC
} from '~/types/api/AnticiposType'

import {
  calcularAplicacionPago,
  calcularAplicacionDXC,
  formatearDinero
} from '~/utils/anticipos/aplicarAnticipo'

const props = defineProps<{
  modelValue: boolean
  pago: PagoAplicable | null
  dxc: DocumentoPorCobrarAplicable | null
  disponible: number
}>()

const emit = defineEmits<{
  (
      event: 'update:modelValue',
      value: boolean
  ): void

  (
      event: 'aplicar-pago',
      resultado: ResultadoCalculoPago
  ): void

  (
      event: 'aplicar-dxc',
      resultado: ResultadoCalculoDXC
  ): void

  (
      event: 'eliminar'
  ): void
}>()

const monto = ref(0)
const error = ref<string[]>([])
const montoExistente = ref(0)

watch(
    () => props.modelValue,
    visible => {
      if (!visible) return

      montoExistente.value =
          props.pago?.montoAplicar ||
          props.dxc?.montoAplicar ||
          0

      monto.value = montoExistente.value
      error.value = []
    }
)

const cerrar = () => {
  emit('update:modelValue', false)
}

const calcular = () => {
  error.value = []

  try {
    if (props.pago) {
      const resultado =
          calcularAplicacionPago(
              props.pago,
              monto.value,
              props.disponible
          )

      emit(
          'aplicar-pago',
          resultado
      )
    }

    if (props.dxc) {
      const resultado =
          calcularAplicacionDXC(
              props.dxc,
              monto.value,
              props.disponible
          )

      emit(
          'aplicar-dxc',
          resultado
      )
    }

    cerrar()
  } catch (exception) {
    error.value = [
      exception instanceof Error
          ? exception.message
          : 'El monto ingresado no es válido.'
    ]
  }
}

const eliminar = () => {
  emit('eliminar')
  cerrar()
}
</script>

<style scoped>
.dialog-title {
  padding: 20px;
  font-weight: 800;
}

.information-box {
  padding: 14px;
  border: 1px solid rgba(var(--v-border-color), 0.9);
  border-radius: 15px;
}

.information-box > div,
.available {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  padding: 5px 0;
}

.information-box span,
.available span {
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.available {
  padding: 13px 14px;
  border-radius: 14px;
  background: rgba(var(--v-theme-primary), 0.08);
}

.available strong {
  color: rgb(var(--v-theme-primary));
}
</style>
