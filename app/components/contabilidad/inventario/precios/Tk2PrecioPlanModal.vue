<template>
  <v-dialog
      :model-value="modelValue"
      max-width="760"
      persistent
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card class="plan-modal" elevation="0">
      <div class="modal-header">
        <div>
          <h3>{{ titulo }}</h3>
          <p>{{ descripcion }}</p>
        </div>

        <v-btn
            icon
            variant="text"
            @click="$emit('update:modelValue', false)"
        >
          <v-icon icon="mdi-close" />
        </v-btn>
      </div>

      <v-divider class="my-4" />

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field
              v-model="form.nombre"
              label="Nombre del plan"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
              v-model.number="form.precio_final"
              label="Precio final"
              type="number"
              prefix="L"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col
            v-if="modo !== 'CONTADO'"
            cols="12"
            md="4"
        >
          <v-text-field
              v-model.number="form.cantidad_cuotas"
              label="Cantidad de cuotas"
              type="number"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col
            v-if="modo !== 'CONTADO'"
            cols="12"
            md="4"
        >
          <v-text-field
              v-model.number="form.prima"
              label="Prima"
              type="number"
              prefix="L"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col
            v-if="modo !== 'CONTADO'"
            cols="12"
            md="4"
        >
          <v-text-field
              v-model.number="form.cuota"
              label="Cuota"
              type="number"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <v-col
            v-if="modo === 'FINANCIAMIENTO'"
            cols="12"
            md="6"
        >
          <v-text-field
              v-model.number="form.tasa_interes_anual"
              label="Tasa de interés anual"
              type="number"
              suffix="%"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col
            v-if="modo !== 'CONTADO'"
            cols="12"
            md="6"
        >
          <v-text-field
              v-model.number="form.maximo_cuotas"
              label="Máximo de cuotas permitidas"
              type="number"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
              v-model="form.fecha_inicio"
              label="Fecha inicio"
              type="datetime-local"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
              v-model="form.fecha_fin"
              label="Fecha fin"
              type="datetime-local"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12">
          <v-text-field
              v-model="sucursalesText"
              label="Sucursales donde aplica"
              variant="outlined"
              density="comfortable"
              hint="Escribe los IDs separados por coma. Ejemplo: 1,2,3. Déjalo vacío para todas las sucursales."
              persistent-hint
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-switch
              v-model="form.permite_descuento"
              label="Permite descuento"
              color="primary"
              hide-details
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-switch
              v-model="form.permite_cupon"
              label="Permite cupón"
              color="primary"
              hide-details
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-switch
              v-model="form.estado"
              label="Plan activo"
              color="primary"
              hide-details
          />
        </v-col>
      </v-row>

      <div class="modal-actions">
        <v-btn
            variant="tonal"
            @click="$emit('update:modelValue', false)"
        >
          Cancelar
        </v-btn>

        <v-btn
            color="primary"
            prepend-icon="mdi-content-save"
            :loading="loading"
            @click="guardar"
        >
          Guardar plan
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

import type { Tk2PrecioPlanType } from '@apptypes/api/inventario/ArticuloType'

import {
  TipoVentaPrecioEnum,
  TipoCalculoPrecioEnum,
  AplicaTipoClientePrecioEnum,
  ModoPrimaPrecioEnum,
} from '@apptypes/api/inventario/ArticuloType'

const props = defineProps<{
  modelValue: boolean
  modo: 'CONTADO' | 'CONTADO_CUOTAS' | 'CUOTA_NIVELADA' | 'FINANCIAMIENTO'
  contadoBase: Tk2PrecioPlanType | null
  loading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  guardar: [data: any]
}>()

const sucursalesText = ref('')

const form = reactive({
  nombre: '',
  tipo_venta: TipoVentaPrecioEnum.CONTADO,
  tipo_calculo: TipoCalculoPrecioEnum.FIJO,
  aplica_tipo_cliente: AplicaTipoClientePrecioEnum.TODOS,

  precio_final: 0,
  porcentaje_precio_contado: 0,

  descuento_monto: 0,
  descuento_porcentaje: 0,

  monto_no_gravado: 0,
  base_gravada: 0,

  plazo_meses: 0,
  cantidad_cuotas: 0,
  maximo_cuotas: 0,
  cuota: 0,

  requiere_prima: false,
  modo_prima: ModoPrimaPrecioEnum.MONTO,
  prima: 0,
  prima_minima_monto: 0,
  prima_minima_porcentaje: 0,

  aplica_interes: false,
  tasa_interes_anual: 0,

  gastos_administrativos: 0,

  permite_cupon: false,
  permite_descuento: true,

  visible_online: false,
  es_precio_fijo: true,

  prioridad: 0,
  orden: 0,

  comentario: null as string | null,

  fecha_inicio: null as string | null,
  fecha_fin: null as string | null,

  sucursales: null as number[] | null,

  estado: true,
})

const titulo = computed(() => {
  if (props.modo === 'CONTADO') return 'Crear precio de contado'
  if (props.modo === 'CONTADO_CUOTAS') return 'Crear contado para X pagos'
  if (props.modo === 'CUOTA_NIVELADA') return 'Crear plan de cuotas niveladas'
  return 'Crear plan con financiamiento'
})

const descripcion = computed(() => {
  if (props.modo === 'CONTADO') return 'Este plan será la base para los demás planes.'
  if (props.modo === 'CONTADO_CUOTAS') return 'Divide el precio contado en varias cuotas sin interés.'
  if (props.modo === 'CUOTA_NIVELADA') return 'Crea cuotas iguales usando un precio final definido.'
  return 'Calcula cuotas usando una tasa de interés anual.'
})

watch(
    () => [props.modelValue, props.modo],
    () => {
      if (props.modelValue) resetForm()
    },
    { immediate: true }
)

watch(
    () => [
      form.precio_final,
      form.prima,
      form.cantidad_cuotas,
      form.tasa_interes_anual,
    ],
    () => calcularCuota()
)

function resetForm() {
  const base = Number(props.contadoBase?.precio_final || 0)

  Object.assign(form, {
    nombre: nombreDefault(),
    tipo_venta: tipoVentaDefault(),
    tipo_calculo: tipoCalculoDefault(),
    aplica_tipo_cliente: AplicaTipoClientePrecioEnum.TODOS,

    precio_final: props.modo === 'CONTADO' ? 0 : base,

    descuento_monto: 0,
    descuento_porcentaje: 0,

    monto_no_gravado: 0,
    base_gravada: props.modo === 'CONTADO' ? 0 : base,

    plazo_meses: 0,
    cantidad_cuotas: props.modo === 'CONTADO' ? 0 : 3,
    maximo_cuotas: props.modo === 'CONTADO' ? 0 : 3,
    cuota: 0,

    requiere_prima: props.modo !== 'CONTADO',
    modo_prima: ModoPrimaPrecioEnum.MONTO,
    prima: 0,

    aplica_interes: props.modo === 'FINANCIAMIENTO',
    tasa_interes_anual: props.modo === 'FINANCIAMIENTO' ? 36 : 0,

    gastos_administrativos: 0,

    permite_cupon: false,
    permite_descuento: true,

    visible_online: false,
    es_precio_fijo: true,

    prioridad: props.modo === 'CONTADO' ? 100 : 0,
    orden: 0,

    comentario: null,
    fecha_inicio: null,
    fecha_fin: null,

    sucursales: null,

    estado: true,
  })

  sucursalesText.value = ''
  calcularCuota()
}

function nombreDefault() {
  if (props.modo === 'CONTADO') return 'Contado'
  if (props.modo === 'CONTADO_CUOTAS') return 'Contado en cuotas'
  if (props.modo === 'CUOTA_NIVELADA') return 'Cuotas niveladas'
  return 'Financiamiento'
}

function tipoVentaDefault() {
  if (props.modo === 'CONTADO') return TipoVentaPrecioEnum.CONTADO
  if (props.modo === 'CONTADO_CUOTAS') return TipoVentaPrecioEnum.CONTADO_CUOTAS
  return TipoVentaPrecioEnum.CREDITO
}

function tipoCalculoDefault() {
  if (props.modo === 'CONTADO') return TipoCalculoPrecioEnum.FIJO
  if (props.modo === 'CONTADO_CUOTAS') return TipoCalculoPrecioEnum.SIN_INTERES
  if (props.modo === 'CUOTA_NIVELADA') return TipoCalculoPrecioEnum.CUOTA_NIVELADA
  return TipoCalculoPrecioEnum.CUOTA_NIVELADA
}

function calcularCuota() {
  const precio = Number(form.precio_final || 0)
  const prima = Number(form.prima || 0)
  const cuotas = Number(form.cantidad_cuotas || 0)
  const capital = Math.max(precio - prima, 0)

  if (!cuotas) {
    form.cuota = 0
    return
  }

  if (props.modo === 'FINANCIAMIENTO') {
    const tasaMensual = Number(form.tasa_interes_anual || 0) / 100 / 12

    if (!tasaMensual) {
      form.cuota = capital / cuotas
      return
    }

    form.cuota =
        capital *
        (tasaMensual * Math.pow(1 + tasaMensual, cuotas)) /
        (Math.pow(1 + tasaMensual, cuotas) - 1)

    return
  }

  form.cuota = capital / cuotas
}

function guardar() {
  form.sucursales = parseSucursales()

  emit('guardar', {
    ...form,
    base_gravada: form.precio_final - form.monto_no_gravado,
  })
}

function parseSucursales() {
  const raw = sucursalesText.value.trim()

  if (!raw) return null

  return raw
      .split(',')
      .map(item => Number(item.trim()))
      .filter(item => item > 0)
}
</script>

<style scoped>
.plan-modal {
  border-radius: 22px;
  padding: 20px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  gap: 14px;
}

.modal-header h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
}

.modal-header p {
  margin: 6px 0 0;
  color: #64748b;
}

.modal-actions {
  margin-top: 18px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 650px) {
  .plan-modal {
    padding: 14px;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions .v-btn {
    width: 100%;
  }
}
</style>
