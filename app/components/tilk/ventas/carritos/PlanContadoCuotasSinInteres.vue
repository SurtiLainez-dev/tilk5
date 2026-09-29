<template>
  <div class="plan-form">
    <!-- ENCABEZADO -->
    <div class="form-header">
      <div>
        <h3>{{ plan.nombre }}</h3>
        <p>{{ nombreArticulo }}</p>
      </div>

      <v-chip color="primary" variant="tonal">
        SIN INTERÉS
      </v-chip>
    </div>

    <!-- INFORMACIÓN GENERAL -->
    <div class="info-grid">
      <div>
        <span>Precio del plan</span>
        <strong>L {{ money(totalCredito) }}</strong>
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

    <!-- CONFIGURACIÓN -->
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

    <!-- RESULTADO -->
    <div class="result-card">
      <div>
        <span>Periodo</span>
        <strong>{{ periodoTexto }}</strong>
      </div>

      <div>
        <span>Total de pagos</span>
        <strong>{{ cantidadCuotas }}</strong>
      </div>

      <div class="prima-result">
        <span>Primer pago / Prima</span>
        <strong>L {{ money(primaCliente) }}</strong>

        <small>
          La prima corresponde al primer pago.
        </small>
      </div>

      <div>
        <span>Pagos restantes</span>
        <strong>{{ cuotasRestantes }}</strong>
      </div>

      <div>
        <span>Cuota por periodo</span>
        <strong>L {{ money(cuotaPeriodo) }}</strong>
      </div>

      <div>
        <span>Saldo después de prima</span>
        <strong>L {{ money(saldoFinanciar) }}</strong>
      </div>

      <div class="total-result">
        <span>Total crédito</span>
        <strong>L {{ money(totalCredito) }}</strong>
      </div>
    </div>

    <!-- ACLARACIÓN -->
    <v-alert
        type="info"
        variant="tonal"
        class="mt-5"
        density="comfortable"
    >
      <strong>El primer pago se registra como prima.</strong>
      Los pagos restantes completan el precio total del plan, sin intereses.
    </v-alert>

    <!-- COMENTARIO DEL PLAN -->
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

    <!-- BOTÓN -->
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
import { computed, reactive, watch } from "vue"

const props = defineProps<{
  item: any
  plan: any
}>()

const emit = defineEmits<{
  (e: "seleccionar", data: any): void
}>()

/*
|--------------------------------------------------------------------------
| PERIODOS
|--------------------------------------------------------------------------
*/

const periodos = [
  {
    title: "Mensual",
    value: "MENSUAL",
  },
  {
    title: "Quincenal",
    value: "QUINCENAL",
  },
  {
    title: "Semanal",
    value: "SEMANAL",
  },
]

/*
|--------------------------------------------------------------------------
| FORM
|--------------------------------------------------------------------------
*/

const form = reactive({
  plazo_meses: 1,
  periodo_pago: "MENSUAL",
})

const errors = reactive({
  plazo_meses: "",
})

/*
|--------------------------------------------------------------------------
| ARTÍCULO
|--------------------------------------------------------------------------
*/

const nombreArticulo = computed(() => {
  return props.item?.articulo?.nombre_articulo || "Artículo"
})

const cantidad = computed(() => {
  const valor = Number(props.item?.cantidad || 1)

  return valor > 0 ? valor : 1
})

/*
|--------------------------------------------------------------------------
| PLAN
|--------------------------------------------------------------------------
*/

const precioUnitario = computed(() => {
  return Number(props.plan?.precio_final || 0)
})

const totalCredito = computed(() => {
  return redondear(
      precioUnitario.value * cantidad.value
  )
})

const plazoMaximo = computed(() => {
  const valor = Number(props.plan?.plazo_meses || 1)

  return valor > 0 ? valor : 1
})

/*
|--------------------------------------------------------------------------
| CANTIDAD DE PAGOS
|--------------------------------------------------------------------------
|
| IMPORTANTE:
|
| La cantidad de pagos INCLUYE LA PRIMA.
|
| Ejemplo:
|
| 5 meses mensual
|
| Pago 1 = PRIMA
| Pago 2 = cuota
| Pago 3 = cuota
| Pago 4 = cuota
| Pago 5 = cuota
|
*/

const cantidadCuotas = computed(() => {
  const meses = Number(form.plazo_meses || 1)

  if (form.periodo_pago === "SEMANAL") {
    return Math.max(1, meses * 4)
  }

  if (form.periodo_pago === "QUINCENAL") {
    return Math.max(1, meses * 2)
  }

  return Math.max(1, meses)
})

/*
|--------------------------------------------------------------------------
| CUOTA DEL PERIODO
|--------------------------------------------------------------------------
|
| Como es un plan SIN INTERÉS:
|
| total / cantidad de pagos
|
*/

const cuotaPeriodo = computed(() => {
  if (cantidadCuotas.value <= 0) {
    return 0
  }

  return redondear(
      totalCredito.value / cantidadCuotas.value
  )
})

/*
|--------------------------------------------------------------------------
| PRIMA
|--------------------------------------------------------------------------
|
| LA PRIMA SIEMPRE ES EL PRIMER PAGO.
|
| Por eso:
|
| prima = cuota del periodo
|
*/

const primaCliente = computed(() => {
  return cuotaPeriodo.value
})

/*
|--------------------------------------------------------------------------
| CUOTAS RESTANTES
|--------------------------------------------------------------------------
*/

const cuotasRestantes = computed(() => {
  return Math.max(
      cantidadCuotas.value - 1,
      0
  )
})

/*
|--------------------------------------------------------------------------
| SALDO A FINANCIAR
|--------------------------------------------------------------------------
|
| Después del primer pago/prima.
|
*/

const saldoFinanciar = computed(() => {
  return redondear(
      Math.max(
          totalCredito.value - primaCliente.value,
          0
      )
  )
})

/*
|--------------------------------------------------------------------------
| CUOTA MENSUAL BASE
|--------------------------------------------------------------------------
|
| Solo informativa.
|
*/

const cuotaMensualBase = computed(() => {
  if (plazoMaximo.value <= 0) {
    return 0
  }

  return redondear(
      totalCredito.value / plazoMaximo.value
  )
})

/*
|--------------------------------------------------------------------------
| TEXTO PERIODO
|--------------------------------------------------------------------------
*/

const periodoTexto = computed(() => {
  if (form.periodo_pago === "SEMANAL") {
    return "SEMANAL"
  }

  if (form.periodo_pago === "QUINCENAL") {
    return "QUINCENAL"
  }

  return "MENSUAL"
})

/*
|--------------------------------------------------------------------------
| CARGAR PLAN
|--------------------------------------------------------------------------
*/

watch(
    () => props.plan,
    () => {
      form.plazo_meses = plazoMaximo.value
      form.periodo_pago = "MENSUAL"

      limpiarErrores()
    },
    {
      immediate: true,
    }
)

/*
|--------------------------------------------------------------------------
| VALIDAR PLAZO
|--------------------------------------------------------------------------
*/

watch(
    () => form.plazo_meses,
    () => {
      let meses = Number(form.plazo_meses || 1)

      if (meses > plazoMaximo.value) {
        meses = plazoMaximo.value
      }

      if (meses < 1) {
        meses = 1
      }

      form.plazo_meses = meses

      limpiarErrores()
    }
)

/*
|--------------------------------------------------------------------------
| SELECCIONAR PLAN
|--------------------------------------------------------------------------
*/

function seleccionarDatos() {
  if (!validar()) {
    return
  }

  /*
  |--------------------------------------------------------------------------
  | IMPORTANTE
  |--------------------------------------------------------------------------
  |
  | En CONTADO_CUOTAS SIN_INTERES:
  |
  | - El primer pago se convierte en PRIMA.
  | - cantidadCuotas representa el total original de pagos.
  | - cuotasRestantes representa las cuotas que quedan después de la prima.
  |
  | Ejemplo:
  |
  | Plan de 4 pagos:
  |
  | Pago 1 = PRIMA
  | Pago 2 = CUOTA 1
  | Pago 3 = CUOTA 2
  | Pago 4 = CUOTA 3
  |
  | Por lo tanto:
  |
  | plazo_meses     = 4
  | cant_meses      = 3
  | cantidad_cuotas = 3
  |
  */

  const data = {
    /*
    |--------------------------------------------------------------------------
    | ARTÍCULO
    |--------------------------------------------------------------------------
    */

    cuerpo_carrito_compra_id: props.item.id,

    articulo_id: props.item.articulo_id,

    nombre_articulo: nombreArticulo.value,

    codigo_sistema:
        props.item?.articulo?.codigo_sistema || null,

    cantidad: cantidad.value,

    /*
    |--------------------------------------------------------------------------
    | PLAN
    |--------------------------------------------------------------------------
    */

    nombre_plan: props.plan.nombre,

    id_plan: props.plan.id,

    /*
    |--------------------------------------------------------------------------
    | PRIMA
    |--------------------------------------------------------------------------
    |
    | El primer pago del plan se registra como prima.
    |
    */

    prima_sugerida:
    primaCliente.value,

    prima_cliente:
    primaCliente.value,

    /*
    |--------------------------------------------------------------------------
    | CRÉDITO
    |--------------------------------------------------------------------------
    |
    | saldo_financiar ya tiene descontada la prima.
    |
    */

    saldo_financiar:
    saldoFinanciar.value,

    total_credito:
    totalCredito.value,

    /*
    |--------------------------------------------------------------------------
    | PLAZO
    |--------------------------------------------------------------------------
    |
    | plazo_meses conserva el plazo ORIGINAL seleccionado.
    |
    | cant_meses representa los períodos que quedan por cobrar
    | después de registrar la prima.
    |
    */

    plazo_meses: Number(
        form.plazo_meses || 1
    ),

    cant_meses:
    cuotasRestantes.value,

    periodo_pago:
    form.periodo_pago,

    /*
    |--------------------------------------------------------------------------
    | CUOTAS
    |--------------------------------------------------------------------------
    |
    | La prima ya corresponde al primer pago.
    |
    | Por eso cantidad_cuotas debe contener únicamente
    | las cuotas restantes.
    |
    */

    cantidad_cuotas:
    cuotasRestantes.value,

    cuotas_restantes:
    cuotasRestantes.value,

    cuota:
    cuotaPeriodo.value,

    /*
    |--------------------------------------------------------------------------
    | IDENTIFICACIÓN DEL TIPO DE PLAN
    |--------------------------------------------------------------------------
    */

    tipo_venta:
    props.plan.tipo_venta,

    tipo_calculo:
    props.plan.tipo_calculo,

    /*
    |--------------------------------------------------------------------------
    | BANDERAS
    |--------------------------------------------------------------------------
    */

    primer_pago_es_prima: true,

    prima_incluida_en_cuotas: true,

    /*
    |--------------------------------------------------------------------------
    | PLAN COMPLETO
    |--------------------------------------------------------------------------
    */

    plan:
    props.plan,
  }

  emit("seleccionar", data)
}

/*
|--------------------------------------------------------------------------
| VALIDAR
|--------------------------------------------------------------------------
*/

function validar() {
  limpiarErrores()

  let ok = true

  const meses = Number(
      form.plazo_meses || 0
  )

  if (meses <= 0) {
    errors.plazo_meses =
        "El plazo debe ser mayor a 0."

    ok = false
  }

  if (meses > plazoMaximo.value) {
    errors.plazo_meses =
        "No puede superar el plazo máximo del plan."

    ok = false
  }

  return ok
}

/*
|--------------------------------------------------------------------------
| LIMPIAR ERRORES
|--------------------------------------------------------------------------
*/

function limpiarErrores() {
  errors.plazo_meses = ""
}

/*
|--------------------------------------------------------------------------
| MONEY
|--------------------------------------------------------------------------
*/

function money(value: any) {
  return Number(value || 0).toLocaleString(
      "es-HN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
  )
}

/*
|--------------------------------------------------------------------------
| REDONDEAR
|--------------------------------------------------------------------------
*/

function redondear(value: any) {
  return (
      Math.round(
          (Number(value || 0) + Number.EPSILON) * 100
      ) / 100
  )
}
</script>

<style scoped>
.plan-form {
  padding: 18px;
  padding-bottom: 90px;
  border: 1px solid
  rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
}

/* HEADER */

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 18px;
}

.form-header h3 {
  margin: 0;
  color: rgba(
      var(--v-theme-on-surface),
      0.9
  );
  font-size: 21px;
  font-weight: 900;
}

.form-header p {
  margin: 5px 0 0;
  color: rgba(
      var(--v-theme-on-surface),
      0.55
  );
}

/* INFO */

.info-grid,
.result-card {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.info-grid > div,
.result-card > div {
  min-width: 0;
  padding: 14px;
  border-radius: 16px;
  background: rgba(
      var(--v-theme-surface-variant),
      0.35
  );
}

.info-grid span,
.result-card span {
  display: block;
  color: rgba(
      var(--v-theme-on-surface),
      0.55
  );
  font-size: 12px;
}

.info-grid strong,
.result-card strong {
  display: block;
  margin-top: 5px;
  color: rgba(
      var(--v-theme-on-surface),
      0.9
  );
  font-size: 18px;
  font-weight: 900;
}

/* PRIMA */

.prima-result {
  border: 1px solid
  rgba(
      var(--v-theme-primary),
      0.18
  );

  background: rgba(
      var(--v-theme-primary),
      0.08
  ) !important;
}

.prima-result strong {
  color: rgb(
      var(--v-theme-primary)
  );
}

.prima-result small {
  display: block;
  margin-top: 4px;
  color: rgba(
      var(--v-theme-on-surface),
      0.55
  );
  font-size: 11px;
}

/* TOTAL */

.total-result {
  border: 1px solid
  rgba(
      var(--v-theme-primary),
      0.12
  );
}

/* COMENTARIO */

.comentario-card {
  padding: 18px;
  border: 1px solid
  rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 18px;
  background: rgba(
      var(--v-theme-surface-variant),
      0.25
  );
}

.comentario-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 900;
}

.comentario-html {
  color: rgba(
      var(--v-theme-on-surface),
      0.85
  );
  line-height: 1.7;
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
  margin-top: 10px;
  border-collapse: collapse;
}

.comentario-html :deep(td),
.comentario-html :deep(th) {
  padding: 8px;
  border: 1px solid #ddd;
}

/* MÓVIL */

@media (max-width: 600px) {
  .plan-form {
    padding: 14px;
    padding-bottom: 90px;
    border-radius: 18px;
  }

  .form-header {
    flex-direction: column;
  }

  .form-header h3 {
    font-size: 18px;
  }

  .info-grid,
  .result-card {
    grid-template-columns: 1fr;
  }

  .info-grid > div,
  .result-card > div {
    padding: 13px;
  }

  .info-grid strong,
  .result-card strong {
    font-size: 16px;
  }
}
</style>
