<template>
  <div class="plan-form">
    <div class="form-header">
      <div>
        <h3>{{ plan.nombre }}</h3>
        <p>{{ nombreArticulo }}</p>
      </div>

      <v-chip color="primary" variant="tonal">
        SIN INTERÉS
      </v-chip>
    </div>

    <div class="info-grid">
      <div>
        <span>Precio del plan</span>
        <strong>L {{ money(precioFinal) }}</strong>
      </div>

      <div>
        <span>Plazo máximo</span>
        <strong>{{ plazoMaximo }} meses</strong>
      </div>

      <div>
        <span>Cuota mensual base</span>
        <strong>L {{ money(cuotaMensualBase) }}</strong>
      </div>

      <div>
        <span>Cantidad</span>
        <strong>{{ cantidad }}</strong>
      </div>
    </div>

    <v-divider class="my-5" />

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field
            v-model.number="form.plazo_meses"
            label="Plazo en meses"
            type="number"
            variant="outlined"
            density="comfortable"
            :error-messages="errors.plazo_meses"
            hint="No puede superar el plazo máximo configurado."
            persistent-hint
        />
      </v-col>

      <v-col cols="12" md="6">
        <v-select
            v-model="form.periodo_pago"
            :items="periodos"
            label="Periodo de pago"
            variant="outlined"
            density="comfortable"
        />
      </v-col>
    </v-row>

    <div class="result-card">
      <div>
        <span>Periodo</span>
        <strong>{{ form.periodo_pago }}</strong>
      </div>

      <div>
        <span>Cantidad de cuotas</span>
        <strong>{{ cantidadCuotas }}</strong>
      </div>

      <div>
        <span>Cuota por periodo</span>
        <strong>L {{ money(cuotaPeriodo) }}</strong>
      </div>

      <div>
        <span>Total crédito</span>
        <strong>L {{ money(totalCredito) }}</strong>
      </div>
    </div>

    <v-card
        v-if="plan.comentario"
        class="comentario-card mt-5"
        elevation="0"
    >
      <div class="comentario-title">
        <v-icon icon="mdi-information-outline" />
        Información adicional del plan
      </div>

      <div
          class="comentario-html"
          v-html="plan.comentario"
      />
    </v-card>

    <v-alert type="info" variant="tonal" class="mt-5">
      Este plan no aplica interés. El precio final se divide entre las cuotas según el periodo seleccionado.
    </v-alert>

    <v-btn
        color="primary"
        size="large"
        rounded="xl"
        block
        class="mt-5"
        prepend-icon="mdi-check"
        @click="seleccionarDatos"
    >
      Seleccionar datos del plan
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'

const props = defineProps<{
  item: any
  plan: any
}>()

const emit = defineEmits<{
  (e: 'seleccionar', data: any): void
}>()

const periodos = [
  { title: 'Mensual', value: 'MENSUAL' },
  { title: 'Quincenal', value: 'QUINCENAL' },
  { title: 'Semanal', value: 'SEMANAL' },
]

const form = reactive({
  plazo_meses: 1,
  periodo_pago: 'MENSUAL',
})

const errors = reactive({
  plazo_meses: '',
})

const nombreArticulo = computed(() => {
  return props.item && props.item.articulo
      ? props.item.articulo.nombre_articulo
      : 'Artículo'
})

const cantidad = computed(() => {
  return Number(props.item && props.item.cantidad ? props.item.cantidad : 1)
})

const precioFinal = computed(() => {
  return Number(props.plan && props.plan.precio_final ? props.plan.precio_final : 0)
})

const plazoMaximo = computed(() => {
  return Number(props.plan && props.plan.plazo_meses ? props.plan.plazo_meses : 1)
})

const cuotaMensualBase = computed(() => {
  if (plazoMaximo.value <= 0) return 0
  return redondear(precioFinal.value / plazoMaximo.value)
})

const cantidadCuotas = computed(() => {
  const meses = Number(form.plazo_meses || 0)

  if (form.periodo_pago === 'SEMANAL') return meses * 4
  if (form.periodo_pago === 'QUINCENAL') return meses * 2

  return meses
})

const cuotaPeriodo = computed(() => {
  if (cantidadCuotas.value <= 0) return 0
  return redondear(precioFinal.value / cantidadCuotas.value)
})

const totalCredito = computed(() => {
  return redondear(precioFinal.value * cantidad.value)
})

watch(
    () => props.plan,
    () => {
      form.plazo_meses = plazoMaximo.value
      form.periodo_pago = 'MENSUAL'
      limpiarErrores()
    },
    { immediate: true }
)

watch(
    () => form.plazo_meses,
    () => {
      if (Number(form.plazo_meses || 0) > plazoMaximo.value) {
        form.plazo_meses = plazoMaximo.value
      }

      if (Number(form.plazo_meses || 0) < 1) {
        form.plazo_meses = 1
      }
    }
)

function seleccionarDatos() {
  emit('seleccionar', {
    cuerpo_carrito_compra_id: props.item.id,
    articulo_id: props.item.articulo_id,

    nombre_articulo: nombreArticulo.value,
    codigo_sistema: props.item.articulo ? props.item.articulo.codigo_sistema : null,
    cantidad: cantidad.value,

    nombre_plan: props.plan.nombre,
    id_plan: props.plan.id,

    prima_sugerida: 0,
    prima_cliente: 0,
    saldo_financiar: precioFinal.value,

    plazo_meses: Number(form.plazo_meses || 1),
    cant_meses: Number(form.plazo_meses || 1),
    periodo_pago: form.periodo_pago,

    cantidad_cuotas: cantidadCuotas.value,
    cuota: cuotaPeriodo.value,
    total_credito: totalCredito.value,

    tipo_venta: props.plan.tipo_venta,
    tipo_calculo: props.plan.tipo_calculo,

    plan: props.plan,
  })
}

function validar() {
  let ok = true

  if (Number(form.plazo_meses || 0) <= 0) {
    errors.plazo_meses = 'El plazo debe ser mayor a 0.'
    ok = false
  }

  if (Number(form.plazo_meses || 0) > plazoMaximo.value) {
    errors.plazo_meses = 'No puede superar el plazo máximo del plan.'
    ok = false
  }

  return ok
}

function limpiarErrores() {
  errors.plazo_meses = ''
}

function money(value: any) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function redondear(value: any) {
  return Math.round(Number(value || 0) * 100) / 100
}
</script>

<style scoped>
.plan-form {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 22px;
  padding: 18px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.form-header h3 {
  margin: 0;
  font-size: 21px;
  font-weight: 900;
}

.form-header p {
  margin: 5px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.info-grid,
.result-card {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-grid div,
.result-card div {
  padding: 14px;
  border-radius: 16px;
  background: rgba(var(--v-theme-surface-variant), 0.35);
}

.info-grid span,
.result-card span {
  display: block;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.info-grid strong,
.result-card strong {
  display: block;
  margin-top: 5px;
  font-size: 18px;
  font-weight: 900;
}

@media (max-width: 600px) {
  .form-header {
    flex-direction: column;
  }

  .info-grid,
  .result-card {
    grid-template-columns: 1fr;
  }
}
.comentario-card {
  padding: 18px;
  border-radius: 18px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgba(var(--v-theme-surface-variant), 0.25);
}

.comentario-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 900;
  margin-bottom: 14px;
}

.comentario-html {
  line-height: 1.7;
  color: rgba(var(--v-theme-on-surface), 0.85);
}

.comentario-html :deep(h1),
.comentario-html :deep(h2),
.comentario-html :deep(h3),
.comentario-html :deep(h4),
.comentario-html :deep(h5) {
  margin-top: 12px;
  margin-bottom: 10px;
  font-weight: 900;
}

.comentario-html :deep(p) {
  margin-bottom: 10px;
}

.comentario-html :deep(ul),
.comentario-html :deep(ol) {
  padding-left: 24px;
  margin-bottom: 12px;
}

.comentario-html :deep(li) {
  margin-bottom: 6px;
}

.comentario-html :deep(strong) {
  font-weight: 900;
}

.comentario-html :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}

.comentario-html :deep(td),
.comentario-html :deep(th) {
  border: 1px solid #ddd;
  padding: 8px;
}
.plan-form {
  padding-bottom: 90px;
}
</style>
