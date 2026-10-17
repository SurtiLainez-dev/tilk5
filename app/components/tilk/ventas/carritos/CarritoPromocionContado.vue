<template>
  <div class="promocion-contado">
    <div class="mb-5">
      <div class="text-overline text-primary">PROMOCIÓN DE CONTADO</div>
      <div class="text-h5 font-weight-bold">{{ plan.nombre || 'Precio promocional' }}</div>
      <div class="text-body-2 text-medium-emphasis">{{ item?.articulo?.nombre_articulo || item?.nombre_articulo || 'Artículo' }}</div>
    </div>

    <v-alert v-if="!vigente" type="warning" variant="tonal" class="mb-4">
      Esta promoción no está vigente. Selecciona otro plan.
    </v-alert>

    <v-card variant="outlined" rounded="lg" class="mb-5">
      <v-card-text>
        <div class="d-flex justify-space-between align-center mb-3">
          <span class="text-medium-emphasis">Precio de contado normal</span>
          <span class="text-decoration-line-through">L {{ dinero(precioNormal) }}</span>
        </div>
        <div class="d-flex justify-space-between align-center mb-3">
          <span>Descuento</span>
          <strong class="text-success">- L {{ dinero(descuento) }} ({{ porcentaje.toFixed(2) }}%)</strong>
        </div>
        <v-divider class="mb-3" />
        <div class="d-flex justify-space-between align-center">
          <strong>Precio promocional</strong>
          <strong class="text-h5 text-primary">L {{ dinero(precioPromo) }}</strong>
        </div>
        <div v-if="cantidad > 1" class="text-caption text-medium-emphasis mt-2">
          {{ cantidad }} unidades · Total: L {{ dinero(total) }}
        </div>
      </v-card-text>
    </v-card>

    <div class="text-subtitle-1 font-weight-bold mb-1">Configuración del pago</div>
    <div class="text-body-2 text-medium-emphasis mb-4">El total de la promoción se mantiene igual, independientemente de la frecuencia.</div>
    <v-select
        v-model="frecuencia"
        label="Frecuencia de pago"
        :items="frecuencias"
        item-title="title"
        item-value="value"
        variant="outlined"
        density="comfortable"
        prepend-inner-icon="mdi-calendar-clock"
        hide-details
        class="mb-4"
    />

    <v-card variant="tonal" color="primary" rounded="lg" class="mb-4">
      <v-card-text class="d-flex justify-space-between align-center flex-wrap ga-3">
        <div>
          <div class="text-body-2">{{ etiquetaCuota }}</div>
          <div class="text-h5 font-weight-bold">L {{ dinero(cuotaBase) }}</div>
          <div class="text-caption">{{ numeroPagos }} {{ numeroPagos === 1 ? 'pago' : 'pagos' }} · Sin intereses</div>
        </div>
        <div class="text-right">
          <div class="text-caption">Total a pagar</div>
          <div class="text-h6 font-weight-bold">L {{ dinero(total) }}</div>
        </div>
      </v-card-text>
    </v-card>

    <div class="text-subtitle-2 mb-2">Distribución de pagos</div>
    <v-list border rounded="lg" density="compact" class="mb-4">
      <v-list-item v-for="(pago, index) in pagos" :key="index">
        <template #prepend><v-icon color="primary" icon="mdi-cash-check" class="mr-3" /></template>
        <v-list-item-title>Pago {{ index + 1 }} de {{ numeroPagos }}</v-list-item-title>
        <template #append><strong>L {{ dinero(pago) }}</strong></template>
      </v-list-item>
    </v-list>

    <v-alert v-if="plan.comentario" type="info" variant="tonal" class="mb-4">
      <div class="font-weight-bold mb-1">Comentario del plan</div>
      {{ plan.comentario }}
    </v-alert>

    <v-btn color="primary" block size="large" prepend-icon="mdi-check" :disabled="!vigente || precioPromo <= 0" @click="seleccionar">
      Seleccionar datos del plan
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{
  item: any
  plan: any
}>()
const emit = defineEmits<{
  (e: 'seleccionar', payload: any): void
}>()

const frecuencias = [
  { title: 'Mensual (1 pago)', value: 'MENSUAL' },
  { title: 'Quincenal (2 pagos)', value: 'QUINCENAL' },
  { title: 'Semanal (4 pagos)', value: 'SEMANAL' },
]
const frecuencia = ref<'MENSUAL' | 'QUINCENAL' | 'SEMANAL'>('MENSUAL')
const redondear = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100
const dinero = (n: number) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const cantidad = computed(() => Math.max(1, Number(props.item?.cantidad || 1)))
const precioNormal = computed(() => Number(props.item?.precio_actual?.precio_contado ?? props.item?.precio?.precio_contado ?? props.plan?.precio_contado ?? 0))
const precioPromo = computed(() => Number(props.plan?.precio_final || 0))
const total = computed(() => redondear(precioPromo.value * cantidad.value))
const descuento = computed(() => Math.max(0, redondear(precioNormal.value - precioPromo.value)))
const porcentaje = computed(() => precioNormal.value > 0 ? (descuento.value / precioNormal.value) * 100 : 0)
const numeroPagos = computed(() => frecuencia.value === 'SEMANAL' ? 4 : frecuencia.value === 'QUINCENAL' ? 2 : 1)
const etiquetaCuota = computed(() => frecuencia.value === 'SEMANAL' ? 'Pago semanal' : frecuencia.value === 'QUINCENAL' ? 'Pago quincenal' : 'Pago mensual')
const cuotaBase = computed(() => redondear(total.value / numeroPagos.value))
const pagos = computed(() => {
  const centavos = Math.round(total.value * 100)
  const base = Math.floor(centavos / numeroPagos.value)
  const sobrante = centavos - base * numeroPagos.value
  return Array.from({ length: numeroPagos.value }, (_, i) => (base + (i === numeroPagos.value - 1 ? sobrante : 0)) / 100)
})
const vigente = computed(() => {
  if (Number(props.plan?.estado ?? 1) !== 1) return false
  const hoy = new Date()
  if (props.plan?.fecha_inicio && hoy < new Date(String(props.plan.fecha_inicio).replace(' ', 'T'))) return false
  if (props.plan?.fecha_fin && hoy > new Date(String(props.plan.fecha_fin).replace(' ', 'T'))) return false
  return true
})

function seleccionar() {
  if (!vigente.value || precioPromo.value <= 0) return
  emit('seleccionar', {
    cuerpo_carrito_compra_id: Number(props.item?.id),
    articulo_id: Number(props.item?.articulo_id ?? props.item?.articulo?.id),
    nombre_articulo: props.item?.articulo?.nombre_articulo ?? props.item?.nombre_articulo ?? 'Artículo',
    codigo_sistema: props.item?.articulo?.codigo_sistema ?? props.item?.codigo_sistema ?? null,
    cantidad: cantidad.value,
    nombre_plan: props.plan?.nombre ?? 'Promoción de contado',
    id_plan: Number(props.plan?.id),
    necesario_sdc: 0,
    precio_contado: redondear(precioNormal.value),
    total_precio_contado: redondear(precioNormal.value * cantidad.value),
    precio_final: redondear(precioPromo.value),
    prima_sugerida: 0,
    prima_cliente: 0,
    saldo_financiar: 0,
    plazo_meses: 1,
    cant_meses: 1,
    periodo_pago: frecuencia.value,
    cantidad_cuotas: numeroPagos.value,
    cuota: cuotaBase.value,
    total_credito: total.value,
    interes_total: 0,
    tasa_interes_anual: 0,
    tipo_venta: 'CONTADO',
    tipo_calculo: 'PROMOCION_CONTADO',
    comentario: props.plan?.comentario ?? null,
  })
}
</script>
