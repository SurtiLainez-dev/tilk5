<template>
  <div class="plan-form">
    <div class="form-header">
      <div>
        <h3>{{ plan.nombre }}</h3>
        <p>{{ nombreArticulo }}</p>
      </div>

      <v-chip color="orange" variant="tonal">
        INTERÉS SIMPLE
      </v-chip>
    </div>

    <div class="info-grid">
      <div>
        <span>Precio final</span>
        <strong>L {{ money(precioFinal) }}</strong>
      </div>

      <div>
        <span>Prima sugerida</span>
        <strong>L {{ money(primaSugerida) }}</strong>
      </div>

      <div>
        <span>Plazo máximo</span>
        <strong>{{ plazoMaximo }} meses</strong>
      </div>
    </div>

    <v-divider class="my-5" />

    <v-row>
      <v-col cols="12" md="4">
        <v-text-field
            v-model.number="form.prima_cliente"
            label="Prima del cliente"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            :error-messages="errors.prima_cliente"
            persistent-hint
            hint="Debe ser mayor o igual que la cuota por periodo."
            @blur="validar"
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-text-field
            v-model.number="form.plazo_meses"
            label="Plazo en meses"
            type="number"
            variant="outlined"
            density="comfortable"
            :error-messages="errors.plazo_meses"
            persistent-hint
            hint="Debe ser mayor a 1 y no superar el plazo máximo."
            @blur="normalizarPlazo"
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-select
            v-model="form.periodo_pago"
            :items="periodos"
            label="Periodo de pago"
            variant="outlined"
            density="comfortable"
        />
      </v-col>
    </v-row>

    <v-alert
        v-if="mensajeValidacion"
        type="warning"
        variant="tonal"
        class="mb-4"
        density="comfortable"
    >
      {{ mensajeValidacion }}
    </v-alert>

    <div class="result-card">
      <div>
        <span>Saldo a financiar</span>
        <strong>L {{ money(saldoFinanciar) }}</strong>
      </div>

      <div>
        <span>Interés total</span>
        <strong>L {{ money(interesTotal) }}</strong>
      </div>

      <div>
        <span>Total crédito</span>
        <strong>L {{ money(totalCredito) }}</strong>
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
        <span>Periodo</span>
        <strong>{{ form.periodo_pago }}</strong>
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
      Se calcula interés simple sobre el saldo a financiar según el plazo seleccionado.
    </v-alert>

    <v-btn
        color="primary"
        size="large"
        rounded="xl"
        block
        class="mt-5"
        prepend-icon="mdi-check"
        :disabled="!formValido"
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
  prima_cliente: 0,
  plazo_meses: 2,
  periodo_pago: 'MENSUAL',
})

const errors = reactive({
  prima_cliente: '',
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

const primaSugerida = computed(() => {
  return Number(props.plan && props.plan.prima ? props.plan.prima : 0)
})

const tasaInteresAnual = computed(() => {
  return Number(props.plan && props.plan.tasa_interes_anual ? props.plan.tasa_interes_anual : 0)
})

const plazoMaximo = computed(() => {
  return Number(props.plan && props.plan.plazo_meses ? props.plan.plazo_meses : 2)
})

const saldoFinanciar = computed(() => {
  return Math.max(redondear(precioFinal.value - Number(form.prima_cliente || 0)), 0)
})

const interesTotal = computed(() => {
  const tasa = tasaInteresAnual.value / 100
  const meses = Number(form.plazo_meses || 0)

  return redondear(saldoFinanciar.value * tasa * (meses / 12))
})

const cantidadCuotas = computed(() => {
  const meses = Number(form.plazo_meses || 0)

  if (form.periodo_pago === 'SEMANAL') return meses * 4
  if (form.periodo_pago === 'QUINCENAL') return meses * 2

  return meses
})

const cuotaPeriodo = computed(() => {
  if (cantidadCuotas.value <= 0) return 0

  return redondear((saldoFinanciar.value + interesTotal.value) / cantidadCuotas.value)
})

const totalCredito = computed(() => {
  return redondear(
      (saldoFinanciar.value + interesTotal.value + Number(form.prima_cliente || 0)) * cantidad.value
  )
})

const mensajeValidacion = computed(() => {
  if (errors.prima_cliente) return errors.prima_cliente
  if (errors.plazo_meses) return errors.plazo_meses

  return ''
})

const formValido = computed(() => {
  return validar(false)
})

watch(
    () => props.plan,
    () => {
      form.prima_cliente = primaSugerida.value
      form.plazo_meses = plazoMaximo.value > 1 ? plazoMaximo.value : 2
      form.periodo_pago = 'MENSUAL'
      limpiarErrores()
      validar()
    },
    { immediate: true }
)

watch(
    () => [form.prima_cliente, form.plazo_meses, form.periodo_pago],
    () => {
      normalizarCampos()
      validar()
    },
    { deep: true }
)

function normalizarCampos() {
  if (Number(form.prima_cliente || 0) < 0) {
    form.prima_cliente = 0
  }

  if (Number(form.prima_cliente || 0) >= precioFinal.value) {
    form.prima_cliente = Math.max(precioFinal.value - 1, 0)
  }

  if (Number(form.plazo_meses || 0) > plazoMaximo.value) {
    form.plazo_meses = plazoMaximo.value
  }

  if (Number(form.plazo_meses || 0) < 2) {
    form.plazo_meses = 2
  }
}

function normalizarPlazo() {
  normalizarCampos()
  validar()
}

function seleccionarDatos() {
  limpiarErrores()

  if (!validar()) return

  emit('seleccionar', {
    cuerpo_carrito_compra_id: props.item.id,
    articulo_id: props.item.articulo_id,

    nombre_articulo: nombreArticulo.value,
    codigo_sistema: props.item.articulo ? props.item.articulo.codigo_sistema : null,
    cantidad: cantidad.value,

    nombre_plan: props.plan.nombre,
    id_plan: props.plan.id,

    prima_sugerida: primaSugerida.value,
    prima_cliente: Number(form.prima_cliente || 0),
    saldo_financiar: saldoFinanciar.value,

    plazo_meses: Number(form.plazo_meses || 2),
    cant_meses: Number(form.plazo_meses || 2),
    periodo_pago: form.periodo_pago,

    cantidad_cuotas: cantidadCuotas.value,
    cuota: cuotaPeriodo.value,
    interes_total: interesTotal.value,
    tasa_interes_anual: tasaInteresAnual.value,
    total_credito: totalCredito.value,

    tipo_venta: props.plan.tipo_venta,
    tipo_calculo: props.plan.tipo_calculo,

    plan: props.plan,
  })
}

function validar(updateErrors = true) {
  let ok = true

  if (updateErrors) {
    limpiarErrores()
  }

  const prima = Number(form.prima_cliente || 0)
  const plazo = Number(form.plazo_meses || 0)
  const cuota = Number(cuotaPeriodo.value || 0)

  if (plazo <= 1) {
    if (updateErrors) {
      errors.plazo_meses = 'El plazo debe ser mayor a 1 mes.'
    }
    ok = false
  }

  if (plazo > plazoMaximo.value) {
    if (updateErrors) {
      errors.plazo_meses = 'No puede superar el plazo máximo del plan.'
    }
    ok = false
  }

  if (prima < primaSugerida.value) {
    if (updateErrors) {
      errors.prima_cliente = 'La prima no puede ser menor a la prima sugerida.'
    }
    ok = false
  }

  if (prima < cuota) {
    if (updateErrors) {
      errors.prima_cliente = 'La prima no puede ser menor que la cuota por periodo.'
    }
    ok = false
  }

  if (prima >= precioFinal.value) {
    if (updateErrors) {
      errors.prima_cliente = 'La prima no puede ser igual o mayor al precio final.'
    }
    ok = false
  }

  return ok
}

function limpiarErrores() {
  errors.prima_cliente = ''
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
  padding-bottom: 90px;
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

@media (max-width: 600px) {
  .form-header {
    flex-direction: column;
  }

  .info-grid,
  .result-card {
    grid-template-columns: 1fr;
  }
}
</style>
