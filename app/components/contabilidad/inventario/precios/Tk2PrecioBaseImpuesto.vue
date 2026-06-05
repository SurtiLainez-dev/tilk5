<template>
  <v-card class="contado-card" elevation="0">
    <div class="card-header">
      <div>
        <h3>Configurar precio de contado</h3>
        <p>
          Aquí se configura la base del artículo y el plan principal de contado.
        </p>
      </div>

      <v-btn
          color="primary"
          prepend-icon="mdi-content-save"
          :loading="loading"
          @click="guardar"
      >
        Guardar contado
      </v-btn>
    </div>

    <v-divider class="my-4" />

    <div class="quick-summary">
      <div>
        <span>Costo</span>
        <strong>L {{ money(form.precio_costo) }}</strong>
      </div>

      <div>
        <span>Contado</span>
        <strong>L {{ money(plan.precio_final) }}</strong>
      </div>

      <div>
        <span>Gastos no gravados</span>
        <strong>L {{ money(form.costos_administrativos) }}</strong>
      </div>

      <div>
        <span>Base gravada</span>
        <strong>L {{ money(form.precio_gravado) }}</strong>
      </div>
    </div>

    <v-row>
      <v-col cols="12" lg="8">
        <v-card class="inner-card" elevation="0">
          <h4>Datos base del artículo</h4>

          <v-row>
            <v-col cols="12" md="4">
              <div class="ultimo-box">
                <div>
                  <small>Último costo de compra</small>
                  <strong>L {{ money(ultimoPrecioCosto) }}</strong>
                </div>

                <v-checkbox
                    v-model="usarUltimoCosto"
                    label="Usar"
                    hide-details
                    density="compact"
                />
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                  v-model.number="form.precio_costo"
                  label="Precio costo"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  prefix="L"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-select
                  v-model="form.impuesto_id"
                  :items="impuestos"
                  item-title="nombre"
                  item-value="id"
                  label="Impuesto principal"
                  variant="outlined"
                  density="comfortable"
                  clearable
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                  v-model.number="plan.precio_final"
                  label="Precio final de contado"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  prefix="L"
                  hint="Este es el precio total que verá el cliente en el plan de contado."
                  persistent-hint
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                  v-model.number="plan.porcentaje_precio_contado"
                  label="Porcentaje de ganancia contado"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  suffix="%"
                  hint="Puedes usarlo para calcular o dejar registrado el margen aplicado al precio de contado."
                  persistent-hint
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                  v-model.number="form.costos_administrativos"
                  label="Gastos administrativos / monto no gravado"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  prefix="L"
                  hint="Este valor se resta del precio final de contado para calcular la base gravada. Ejemplo: si una moto se vende en L 40,000 y L 2,000 son gastos de traspaso, la factura puede calcular impuesto solo sobre L 38,000. Úsalo para valores incluidos en el total que no deben pagar impuesto."
                  persistent-hint
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                  v-model.number="form.precio_gravado"
                  label="Precio gravado / base para impuesto"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  prefix="L"
                  readonly
                  hint="Se calcula automáticamente: precio contado menos gastos administrativos."
                  persistent-hint
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-switch
                  v-model="form.estado"
                  label="Precio activo"
                  color="primary"
                  hide-details
              />
            </v-col>
          </v-row>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="inner-card" elevation="0">
          <h4>Plan contado</h4>

          <v-text-field
              v-model="plan.nombre"
              label="Nombre del plan"
              variant="outlined"
              density="comfortable"
          />

          <v-select
              v-model="plan.tipo_calculo"
              :items="tiposCalculo"
              label="Tipo de cálculo"
              variant="outlined"
              density="comfortable"
          />

          <v-text-field
              v-model.number="plan.descuento_monto"
              label="Descuento monto"
              type="number"
              variant="outlined"
              density="comfortable"
              prefix="L"
          />

          <v-text-field
              v-model.number="plan.descuento_porcentaje"
              label="Descuento porcentaje"
              type="number"
              variant="outlined"
              density="comfortable"
              suffix="%"
          />

          <v-switch
              v-model="plan.permite_descuento"
              label="Permitir descuento"
              color="primary"
              hide-details
          />

          <v-switch
              v-model="plan.permite_cupon"
              label="Permitir cupón"
              color="primary"
              hide-details
          />
        </v-card>
      </v-col>

      <v-col cols="12">
        <v-card class="inner-card" elevation="0">
          <h4>Disponibilidad del plan</h4>

          <v-row>
            <v-col cols="12" md="4">
              <v-text-field
                  v-model="plan.fecha_inicio"
                  label="Fecha inicio"
                  type="datetime-local"
                  variant="outlined"
                  density="comfortable"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                  v-model="plan.fecha_fin"
                  label="Fecha fin"
                  type="datetime-local"
                  variant="outlined"
                  density="comfortable"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-switch
                  v-model="plan.estado"
                  label="Plan contado activo"
                  color="primary"
                  hide-details
              />
            </v-col>
          </v-row>
        </v-card>
      </v-col>
    </v-row>
  </v-card>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'

import type {
  Tk2PrecioType,
  Tk2PrecioPlanType,
} from '@apptypes/api/inventario/ArticuloType'

import {
  TipoVentaPrecioEnum,
  TipoCalculoPrecioEnum,
  AplicaTipoClientePrecioEnum,
  ModoPrimaPrecioEnum,
} from '@apptypes/api/inventario/ArticuloType'

const props = defineProps<{
  articulo: any
  precio: Tk2PrecioType | null
  planes: Tk2PrecioPlanType[]
  impuestos: any[]
  ultimoPrecioCosto: number
  loading?: boolean
}>()

const emit = defineEmits<{
  guardar: [data: any]
}>()

const usarUltimoCosto = ref(false)

const tiposCalculo = [
  {
    title: 'Fijo',
    value: TipoCalculoPrecioEnum.FIJO,
  },
  {
    title: 'Porcentaje sobre contado',
    value: TipoCalculoPrecioEnum.PORCENTAJE_CONTADO,
  },
]

const form = reactive({
  id: null as number | null,
  articulo_id: null as number | null,
  user_id: null as number | null,
  impuesto_id: null as number | null,

  precio_costo: 0,
  costos_administrativos: 0,
  precio_gravado: 0,

  estado: true,
})

const plan = reactive({
  id: null as number | null,
  tk2_precio_id: null as number | null,

  nombre: 'Contado',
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

  prioridad: 100,
  orden: 1,

  comentario: null as string | null,

  fecha_inicio: null as string | null,
  fecha_fin: null as string | null,

  estado: true,
})

watch(
    () => [props.precio, props.planes],
    () => resetForm(),
    { immediate: true, deep: true }
)

watch(usarUltimoCosto, (value) => {
  if (value) {
    form.precio_costo = Number(props.ultimoPrecioCosto || 0)
  }
})

watch(
    () => [plan.precio_final, form.costos_administrativos],
    () => calcularBaseGravada(),
    { deep: true }
)

function resetForm() {
  const contado = props.planes?.find(
      item => item.tipo_venta === TipoVentaPrecioEnum.CONTADO
  )

  Object.assign(form, {
    id: props.precio?.id || null,
    articulo_id: props.articulo?.id || null,
    user_id: props.precio?.user_id || null,
    impuesto_id: props.precio?.impuesto_id || null,

    precio_costo: Number(props.precio?.precio_costo || 0),
    costos_administrativos: Number(props.precio?.costos_administrativos || 0),
    precio_gravado: Number(props.precio?.precio_gravado || 0),

    estado: props.precio?.estado ?? true,
  })

  Object.assign(plan, {
    id: contado?.id || null,
    tk2_precio_id: contado?.tk2_precio_id || props.precio?.id || null,

    nombre: contado?.nombre || 'Contado',
    tipo_venta: TipoVentaPrecioEnum.CONTADO,
    tipo_calculo: contado?.tipo_calculo || TipoCalculoPrecioEnum.FIJO,
    aplica_tipo_cliente:
        contado?.aplica_tipo_cliente || AplicaTipoClientePrecioEnum.TODOS,

    precio_final: Number(contado?.precio_final || 0),
    porcentaje_precio_contado:
        Number(contado?.porcentaje_precio_contado || 0),

    descuento_monto: Number(contado?.descuento_monto || 0),
    descuento_porcentaje: Number(contado?.descuento_porcentaje || 0),

    monto_no_gravado: Number(contado?.monto_no_gravado || 0),
    base_gravada: Number(contado?.base_gravada || 0),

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

    gastos_administrativos: Number(contado?.gastos_administrativos || 0),

    permite_cupon: contado?.permite_cupon ?? false,
    permite_descuento: contado?.permite_descuento ?? true,

    visible_online: false,

    es_precio_fijo: contado?.es_precio_fijo ?? true,

    prioridad: contado?.prioridad ?? 100,
    orden: contado?.orden ?? 1,

    comentario: contado?.comentario || null,

    fecha_inicio: formatDateTimeInput(contado?.fecha_inicio || null),
    fecha_fin: formatDateTimeInput(contado?.fecha_fin || null),

    estado: contado?.estado ?? true,
  })

  usarUltimoCosto.value = false
  calcularBaseGravada()
}

function calcularBaseGravada() {
  const precioContado = Number(plan.precio_final || 0)
  const gastos = Number(form.costos_administrativos || 0)

  form.precio_gravado = Math.max(precioContado - gastos, 0)

  plan.monto_no_gravado = gastos
  plan.base_gravada = form.precio_gravado
  plan.gastos_administrativos = gastos
}

function guardar() {
  calcularBaseGravada()

  emit('guardar', {
    precio: { ...form },
    plan_contado: { ...plan },
  })
}

function money(value: number | null) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatDateTimeInput(value: string | null) {
  if (!value) return null

  return String(value).slice(0, 16)
}
</script>

<style scoped>
.contado-card {
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 18px;
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.card-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 900;
  color: #0f172a;
}

.card-header p {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 13px;
}

.quick-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.quick-summary div {
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 12px;
}

.quick-summary span {
  display: block;
  font-size: 12px;
  color: #64748b;
}

.quick-summary strong {
  display: block;
  margin-top: 4px;
  font-size: 17px;
  color: #0f172a;
}

.inner-card {
  height: 100%;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  background: #fbfdff;
  padding: 16px;
}

.inner-card h4 {
  margin: 0 0 14px;
  font-size: 15px;
  font-weight: 900;
  color: #1e293b;
}

.ultimo-box {
  min-height: 56px;
  border: 1px solid #cfd8dc;
  border-radius: 10px;
  padding: 6px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ultimo-box small {
  display: block;
  color: #64748b;
  font-size: 11px;
}

.ultimo-box strong {
  display: block;
  color: #0f172a;
  font-size: 15px;
}

@media (max-width: 1100px) {
  .quick-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .contado-card {
    padding: 14px;
    border-radius: 14px;
  }

  .card-header {
    flex-direction: column;
    align-items: stretch;
  }

  .card-header .v-btn {
    width: 100%;
  }

  .quick-summary {
    grid-template-columns: 1fr;
  }
}
</style>
