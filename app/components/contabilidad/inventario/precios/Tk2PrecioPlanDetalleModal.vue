<template>
  <v-dialog
      :model-value="modelValue"
      max-width="900"
      persistent
      scrollable
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card v-if="plan" class="detalle-card" elevation="0">
      <div class="detalle-header">
        <div>
          <h3>{{ plan.nombre }}</h3>
          <p>{{ tituloTipoPlan }}</p>
        </div>

        <v-btn icon variant="text" @click="$emit('update:modelValue', false)">
          <v-icon icon="mdi-close" />
        </v-btn>
      </div>

      <div class="chips-row">
        <v-chip variant="tonal">{{ plan.tipo_venta }}</v-chip>
        <v-chip variant="tonal">{{ plan.tipo_calculo }}</v-chip>
        <v-chip
            :color="plan.estado ? 'green' : 'grey'"
            variant="tonal"
        >
          {{ plan.estado ? 'Activo' : 'Inactivo' }}
        </v-chip>
      </div>

      <v-divider class="my-4" />

      <section class="section-box">
        <h4>Resumen principal</h4>

        <div class="info-grid">
          <InfoItem label="Precio final" :value="`L ${money(plan.precio_final)}`" />
          <InfoItem label="Precio contado %" :value="`${money(plan.porcentaje_precio_contado)}%`" />
          <InfoItem label="Plazo" :value="`${plan.plazo_meses || 0} meses`" />
          <InfoItem label="Cantidad de cuotas" :value="String(plan.cantidad_cuotas || 0)" />
          <InfoItem label="Cuota" :value="`L ${money(plan.cuota)}`" />
          <InfoItem label="Máximo cuotas" :value="String(plan.maximo_cuotas || 0)" />
        </div>
      </section>

      <section
          v-if="esCuotasNiveladas || esFinanciamiento"
          class="section-box"
      >
        <h4>Prima</h4>

        <div class="info-grid">
          <InfoItem label="Requiere prima" :value="plan.requiere_prima ? 'Sí' : 'No'" />
          <InfoItem label="Modo prima" :value="plan.modo_prima || '—'" />
          <InfoItem label="Prima" :value="`L ${money(plan.prima)}`" />
          <InfoItem label="Prima mínima monto" :value="`L ${money(plan.prima_minima_monto)}`" />
          <InfoItem label="Prima mínima %" :value="`${money(plan.prima_minima_porcentaje)}%`" />
          <InfoItem label="Saldo aproximado" :value="`L ${money(saldoFinanciar)}`" />
        </div>
      </section>

      <section
          v-if="esFinanciamiento"
          class="section-box"
      >
        <h4>Financiamiento</h4>

        <div class="info-grid">
          <InfoItem label="Aplica interés" :value="plan.aplica_interes ? 'Sí' : 'No'" />
          <InfoItem label="Tasa interés anual" :value="`${money(plan.tasa_interes_anual)}%`" />
          <InfoItem label="Tipo cálculo" :value="plan.tipo_calculo" />
          <InfoItem label="Total estimado cuotas" :value="`L ${money(totalCuotas)}`" />
          <InfoItem label="Total a pagar" :value="`L ${money(totalPagar)}`" />
          <InfoItem label="Interés estimado" :value="`L ${money(interesEstimado)}`" />
        </div>
      </section>

      <section class="section-box">
        <h4>Descuentos y control</h4>

        <div class="info-grid">
          <InfoItem label="Descuento monto" :value="`L ${money(plan.descuento_monto)}`" />
          <InfoItem label="Descuento %" :value="`${money(plan.descuento_porcentaje)}%`" />
          <InfoItem label="Precio fijo" :value="plan.es_precio_fijo ? 'Sí' : 'No'" />
          <InfoItem label="Prioridad" :value="String(plan.prioridad || 0)" />
          <InfoItem label="Orden" :value="String(plan.orden || 0)" />
          <InfoItem label="Cliente" :value="plan.aplica_tipo_cliente || 'TODOS'" />
        </div>
      </section>

      <section class="section-box">
        <h4>Vigencia y sucursales</h4>

        <div class="info-grid">
          <InfoItem label="Fecha inicio" :value="formatDate(plan.fecha_inicio)" />
          <InfoItem label="Fecha fin" :value="formatDate(plan.fecha_fin)" />
          <InfoItem label="Sucursales" :value="mostrarSucursales(plan.sucursales)" />
        </div>
      </section>

      <section
          v-if="plan.comentario"
          class="section-box"
      >
        <h4>Comentario</h4>
        <div class="comentario-html" v-html="plan.comentario"></div>
      </section>

      <div class="detalle-actions">
        <v-btn
            variant="tonal"
            @click="$emit('update:modelValue', false)"
        >
          Cerrar
        </v-btn>

        <v-btn
            v-if="plan.estado"
            color="red"
            variant="flat"
            prepend-icon="mdi-close-circle"
            :loading="loading"
            @click="$emit('desactivar', plan)"
        >
          Desactivar plan
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, defineComponent, h } from 'vue'
import type { Tk2PrecioPlanType } from '@apptypes/api/inventario/ArticuloType'

const props = defineProps<{
  modelValue: boolean
  plan: Tk2PrecioPlanType | null
  loading?: boolean
}>()

defineEmits<{
  'update:modelValue': [value: boolean]
  desactivar: [plan: Tk2PrecioPlanType]
}>()

const InfoItem = defineComponent({
  props: {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  setup(itemProps) {
    return () =>
        h('div', { class: 'info-item' }, [
          h('span', itemProps.label),
          h('strong', itemProps.value),
        ])
  },
})

const esCuotasNiveladas = computed(() => {
  return props.plan?.tipo_calculo === 'CUOTA_NIVELADA'
})

const esFinanciamiento = computed(() => {
  return ['INTERES_SIMPLE', 'INTERES_COMPUESTO'].includes(
      String(props.plan?.tipo_calculo || '')
  )
})

const tituloTipoPlan = computed(() => {
  if (!props.plan) return ''

  if (props.plan.tipo_calculo === 'CUOTA_NIVELADA') {
    return 'Plan con prima y cuotas niveladas'
  }

  if (props.plan.tipo_calculo === 'INTERES_SIMPLE') {
    return 'Plan con financiamiento anual simple'
  }

  if (props.plan.tipo_calculo === 'INTERES_COMPUESTO') {
    return 'Plan con financiamiento anual compuesto'
  }

  if (props.plan.tipo_venta === 'CONTADO_CUOTAS') {
    return 'Precio de contado dividido en pagos'
  }

  return 'Detalle del plan'
})

const saldoFinanciar = computed(() => {
  if (!props.plan) return 0
  return Number(props.plan.precio_final || 0) - Number(props.plan.prima || 0)
})

const totalCuotas = computed(() => {
  if (!props.plan) return 0
  return Number(props.plan.cuota || 0) * Number(props.plan.cantidad_cuotas || 0)
})

const totalPagar = computed(() => {
  if (!props.plan) return 0
  return Number(props.plan.prima || 0) + totalCuotas.value
})

const interesEstimado = computed(() => {
  if (!props.plan) return 0
  return totalPagar.value - Number(props.plan.precio_final || 0)
})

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
.detalle-card {
  border-radius: 22px;
  padding: 22px;
}

.detalle-header {
  display: flex;
  justify-content: space-between;
  gap: 14px;
}

.detalle-header h3 {
  margin: 0;
  color: #111827;
  font-size: 24px;
  font-weight: 900;
}

.detalle-header p {
  margin: 6px 0 0;
  color: #64748b;
}

.chips-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.section-box {
  border: 1px solid #e5e7eb;
  background: #fbfdff;
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 14px;
}

.section-box h4 {
  margin: 0 0 12px;
  font-size: 17px;
  font-weight: 900;
  color: #1f2937;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.info-item {
  background: #f8fafc;
  border-radius: 13px;
  padding: 12px;
}

.info-item span {
  display: block;
  color: #64748b;
  font-size: 12px;
}

.info-item strong {
  display: block;
  margin-top: 5px;
  color: #111827;
  font-size: 15px;
}

.comentario-html {
  border-radius: 14px;
  background: #fff;
  padding: 14px;
  color: #334155;
  line-height: 1.5;
}

.detalle-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

@media (max-width: 760px) {
  .detalle-card {
    padding: 14px;
  }

  .detalle-header {
    flex-direction: column;
  }

  .info-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .detalle-actions {
    flex-direction: column-reverse;
  }

  .detalle-actions .v-btn {
    width: 100%;
  }
}

@media (max-width: 520px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
