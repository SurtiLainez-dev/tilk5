
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import {
  CajaVentaContadoPreciosService,
  type VentaContadoPrecioArticulo,
} from '@app/services/caja/venta-contado/caja-venta-contado-precios.service'

export interface PrecioArticuloAplicado {
  articuloSlug: string
  precioContado: number
  precioFinal: number
  descuentoMonto: number
  descuentoPorcentaje: number
  planSlug: string | null
}

const props = defineProps<{
  modelValue: boolean
  articuloSlug: string | null
  nombreArticulo?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  aplicar: [value: PrecioArticuloAplicado]
}>()

const service = CajaVentaContadoPreciosService()

const cargando = ref(false)
const error = ref<string | null>(null)
const datos = ref<VentaContadoPrecioArticulo | null>(null)

const modo = ref<'MANUAL' | 'PROMOCION'>('MANUAL')
const planSlug = ref<string | null>(null)
const descuentoMonto = ref(0)

let consultaActual = 0

const abierto = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

const precioBase = computed(
    () => Number(datos.value?.precio.precio_contado ?? 0),
)

const maximoDescuento = computed(() => {
  if (!datos.value) return 0

  const precio = datos.value.precio

  const limiteMonto = Math.max(
      0,
      Number(precio.maximo_descuento ?? 0),
  )

  const limitePorcentaje = Math.max(
      0,
      Number(precio.porcentaje_descuento ?? 0),
  )

  return Math.min(
      precioBase.value,
      limiteMonto,
      precioBase.value * limitePorcentaje / 100,
  )
})

const porcentajeManual = computed(() =>
    precioBase.value > 0
        ? descuentoMonto.value / precioBase.value * 100
        : 0,
)

const planSeleccionado = computed(() =>
    datos.value?.promociones.find(
        plan => plan.slug === planSlug.value,
    ) ?? null,
)

const descuentoAplicado = computed(() => {
  if (modo.value === 'PROMOCION' && planSeleccionado.value) {
    return Math.max(
        0,
        precioBase.value - planSeleccionado.value.precio_final,
    )
  }

  return descuentoMonto.value
})

const precioFinal = computed(() => {
  if (modo.value === 'PROMOCION' && planSeleccionado.value) {
    return planSeleccionado.value.precio_final
  }

  return Math.max(
      0,
      precioBase.value - descuentoMonto.value,
  )
})

const dinero = (valor: number) =>
    `L ${Number(valor).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

const ajustarDescuento = (valor: number | string) => {
  const numero = Number(valor)

  descuentoMonto.value = Math.round(
      Math.min(
          maximoDescuento.value,
          Math.max(0, Number.isFinite(numero) ? numero : 0),
      ) * 100,
  ) / 100
}

const cargar = async () => {
  const numeroConsulta = ++consultaActual

  datos.value = null
  error.value = null
  descuentoMonto.value = 0
  planSlug.value = null
  modo.value = 'MANUAL'

  if (!props.articuloSlug) return

  cargando.value = true

  try {
    const respuesta = await service.obtenerPrecioArticulo(
        props.articuloSlug,
    )

    if (numeroConsulta !== consultaActual) return

    datos.value = respuesta
  } catch (e: unknown) {
    if (numeroConsulta !== consultaActual) return

    const posibleError = e as {
      response?: { data?: { message?: string } }
      message?: string
    }

    error.value =
        posibleError.response?.data?.message ||
        posibleError.message ||
        'No se pudo cargar el precio.'
  } finally {
    if (numeroConsulta === consultaActual) {
      cargando.value = false
    }
  }
}

watch(
    [() => props.modelValue, () => props.articuloSlug],
    ([visible]) => {
      if (visible) {
        void cargar()
      } else {
        consultaActual++
        cargando.value = false
      }
    },
    { immediate: true },
)

const aplicar = () => {
  if (!datos.value || !props.articuloSlug) return

  if (modo.value === 'PROMOCION' && !planSeleccionado.value) {
    return
  }

  emit('aplicar', {
    articuloSlug: props.articuloSlug,
    precioContado: precioBase.value,
    precioFinal: precioFinal.value,
    descuentoMonto: descuentoAplicado.value,
    descuentoPorcentaje:
        modo.value === 'PROMOCION'
            ? 0
            : porcentajeManual.value,
    planSlug:
        modo.value === 'PROMOCION'
            ? planSlug.value
            : null,
  })

  abierto.value = false
}
</script>

<template>
  <v-dialog
      v-model="abierto"
      location="right"
      transition="dialog-right-transition"
      max-width="520"
      scrollable
      content-class="drawer-precio-dialog"
  >
    <v-card class="drawer-precio-card" rounded="0">
      <v-card-title class="d-flex align-center ga-3 pa-4">
        <v-avatar color="primary" variant="tonal">
          <v-icon icon="mdi-currency-usd" />
        </v-avatar>

        <div class="flex-grow-1">
          <div class="text-subtitle-1 font-weight-bold">
            Precio del artículo
          </div>
          <div class="text-caption text-medium-emphasis">
            {{ nombreArticulo || 'Modificar precio' }}
          </div>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            @click="abierto = false"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="drawer-precio-contenido">
        <div v-if="cargando" class="text-center py-10">
          <v-progress-circular
              indeterminate
              color="primary"
          />
          <div class="mt-3">Consultando precios...</div>
        </div>

        <v-alert
            v-else-if="error"
            type="error"
            variant="tonal"
        >
          {{ error }}
        </v-alert>

        <template v-else-if="datos">
          <v-row dense>
            <v-col cols="6">
              <v-sheet
                  class="pa-3 border rounded-lg"
                  color="blue-lighten-5"
              >
                <div class="text-caption">Precio base</div>
                <div class="text-h6 font-weight-bold">
                  {{ dinero(precioBase) }}
                </div>
              </v-sheet>
            </v-col>

            <v-col cols="6">
              <v-sheet
                  class="pa-3 border rounded-lg"
                  color="grey-lighten-4"
              >
                <div class="text-caption">
                  Descuento máximo
                </div>
                <div class="text-h6 font-weight-bold">
                  {{ dinero(maximoDescuento) }}
                </div>
              </v-sheet>
            </v-col>
          </v-row>

          <div class="text-subtitle-2 font-weight-bold mt-5 mb-2">
            Tipo de precio
          </div>

          <v-radio-group v-model="modo" hide-details>
            <v-radio
                label="Precio base / descuento manual"
                value="MANUAL"
            />

            <v-radio
                label="Promoción de contado"
                value="PROMOCION"
                :disabled="!datos.promociones.length"
            />
          </v-radio-group>

          <template v-if="modo === 'MANUAL'">
            <div class="d-flex justify-space-between mt-4">
              <span class="font-weight-medium">
                Descuento aplicado
              </span>

              <span class="font-weight-bold">
                {{ porcentajeManual.toFixed(2) }}%
              </span>
            </div>

            <v-slider
                :model-value="descuentoMonto"
                :min="0"
                :max="maximoDescuento"
                :step="0.01"
                color="primary"
                hide-details
                class="mt-3"
                @update:model-value="ajustarDescuento"
            />

            <v-text-field
                :model-value="descuentoMonto"
                label="Monto a descontar"
                type="number"
                prefix="L"
                variant="outlined"
                density="comfortable"
                class="mt-4"
                @update:model-value="ajustarDescuento"
            />

            <div class="text-caption text-medium-emphasis">
              Máximo permitido:
              {{ datos.precio.porcentaje_descuento }}%
              y {{ dinero(datos.precio.maximo_descuento) }}
            </div>
          </template>

          <template v-else>
            <v-alert
                v-if="!datos.promociones.length"
                type="info"
                variant="tonal"
                class="mt-4"
            >
              No hay promociones disponibles.
            </v-alert>

            <v-radio-group
                v-else
                v-model="planSlug"
                class="mt-4"
            >
              <v-radio
                  v-for="plan in datos.promociones"
                  :key="plan.slug"
                  :value="plan.slug"
              >
                <template #label>
                  <div class="py-2">
                    <div class="font-weight-bold">
                      {{ plan.nombre }}
                    </div>

                    <div class="text-body-2">
                      {{ dinero(plan.precio_final) }}
                    </div>

                    <div class="text-caption text-medium-emphasis">
                      Ahorro:
                      {{ dinero(precioBase - plan.precio_final) }}
                    </div>

                    <div
                        v-if="plan.aplica_tipo_cliente !== 'TODOS'"
                        class="text-caption text-warning"
                    >
                      Requiere cliente tipo
                      {{ plan.aplica_tipo_cliente }}
                    </div>
                  </div>
                </template>
              </v-radio>
            </v-radio-group>
          </template>

          <v-divider class="my-5" />

          <div class="d-flex justify-space-between mb-2">
            <span>Descuento</span>
            <strong>{{ dinero(descuentoAplicado) }}</strong>
          </div>

          <v-sheet
              color="cyan-lighten-5"
              class="pa-4 rounded-lg d-flex justify-space-between align-center"
          >
            <strong>Precio final</strong>
            <strong class="text-h6 text-primary">
              {{ dinero(precioFinal) }}
            </strong>
          </v-sheet>
        </template>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-3">
        <v-btn
            variant="outlined"
            @click="abierto = false"
        >
          Cancelar
        </v-btn>

        <v-spacer />

        <v-btn
            color="primary"
            variant="flat"
            :disabled="
            !datos ||
            cargando ||
            (modo === 'PROMOCION' && !planSeleccionado)
          "
            @click="aplicar"
        >
          Aplicar precio
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.drawer-precio-card {
  display: flex;
  flex-direction: column;
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
}

.drawer-precio-contenido {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
</style>

<style>
.drawer-precio-dialog {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: auto !important;
  width: min(520px, 100vw) !important;
  max-width: 100vw !important;
  max-height: 100dvh !important;
  margin: 0 !important;
}
</style>
