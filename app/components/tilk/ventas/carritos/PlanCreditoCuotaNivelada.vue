<template>
  <div class="plan-form">

    <!-- ========================================= -->
    <!-- HEADER -->
    <!-- ========================================= -->
    <div class="form-header">
      <div>
        <h3>
          {{ plan.nombre }}
        </h3>

        <p>
          {{ nombreArticulo }}
        </p>
      </div>

      <v-chip
          color="purple"
          variant="tonal"
          size="small"
      >
        CUOTA NIVELADA
      </v-chip>
    </div>

    <!-- ========================================= -->
    <!-- RESUMEN DEL PLAN -->
    <!-- ========================================= -->
    <div class="summary-card">

      <div class="summary-main">
        <span>
          Total del crédito
        </span>

        <strong>
          L {{ money(totalCredito) }}
        </strong>

        <small>
          Total fijo del plan
        </small>
      </div>

      <div class="summary-details">

        <div>
          <span>Prima sugerida</span>

          <strong>
            L {{ money(primaSugerida) }}
          </strong>
        </div>

        <div>
          <span>Plazo máximo</span>

          <strong>
            {{ plazoMaximo }} meses
          </strong>
        </div>

        <div>
          <span>Cantidad</span>

          <strong>
            {{ cantidad }}
          </strong>
        </div>

      </div>

    </div>

    <!-- ========================================= -->
    <!-- CONFIGURACIÓN -->
    <!-- ========================================= -->
    <div class="section">

      <div class="section-header">
        <h4>
          Configurar plan
        </h4>

        <p>
          Modifica la prima, el plazo y el periodo de pago.
        </p>
      </div>

      <v-row>

        <v-col
            cols="12"
            md="4"
        >
          <v-text-field
              v-model.number="form.prima_cliente"
              label="Prima del cliente"
              type="number"
              prefix="L"
              variant="outlined"
              density="comfortable"
              hide-spin-buttons
              :error-messages="errors.prima_cliente"
              hint="Mínimo según prima sugerida."
              persistent-hint
          />
        </v-col>

        <v-col
            cols="12"
            md="4"
        >
          <v-text-field
              v-model.number="form.plazo_meses"
              label="Plazo en meses"
              type="number"
              variant="outlined"
              density="comfortable"
              hide-spin-buttons
              :error-messages="errors.plazo_meses"
              hint="No puede superar el plazo máximo."
              persistent-hint
          />
        </v-col>

        <v-col
            cols="12"
            md="4"
        >
          <v-select
              v-model="form.periodo_pago"
              :items="periodos"
              label="Periodo de pago"
              variant="outlined"
              density="comfortable"
              hint="Mensual, quincenal o semanal."
              persistent-hint
          />
        </v-col>

      </v-row>

    </div>

    <!-- ========================================= -->
    <!-- RESULTADO -->
    <!-- ========================================= -->
    <div class="section">

      <div class="section-header">
        <h4>
          Resultado del plan
        </h4>
      </div>

      <div class="payment-card">

        <!-- CUOTA PRINCIPAL -->
        <div class="payment-main">
          <span>
            Cuota {{ nombrePeriodo }}
          </span>

          <strong>
            L {{ money(cuotaPeriodo) }}
          </strong>

          <small>
            {{ cantidadCuotas }} pagos
          </small>
        </div>

        <!-- OTROS DATOS -->
        <div class="payment-details">

          <div>
            <span>
              Cuota base mensual
            </span>

            <strong>
              L {{ money(cuotaBaseMensual) }}
            </strong>
          </div>

          <div>
            <span>
              Periodo
            </span>

            <strong>
              {{ nombrePeriodoUpper }}
            </strong>
          </div>

          <div>
            <span>
              Cantidad de cuotas
            </span>

            <strong>
              {{ cantidadCuotas }}
            </strong>
          </div>

        </div>

      </div>

    </div>

    <!-- ========================================= -->
    <!-- MENSAJE INFORMATIVO -->
    <!-- ========================================= -->
    <div class="info-message">
      <v-icon
          icon="mdi-information-outline"
          size="20"
      />

      <div>
        El total del crédito
        <strong>
          L {{ money(totalCredito) }}
        </strong>
        permanece fijo.

        Si aumenta la prima del cliente,
        disminuye la cuota.

        Los periodos quincenal y semanal
        se calculan a partir de la cuota base mensual.
      </div>
    </div>

    <!-- ========================================= -->
    <!-- COMENTARIO DEL PLAN -->
    <!-- ========================================= -->
    <div
        v-if="plan.comentario"
        class="comentario-card"
    >

      <div class="comentario-title">
        <v-icon
            icon="mdi-text-box-outline"
            size="20"
        />

        <span>
          Información adicional
        </span>
      </div>

      <div
          class="comentario-html"
          v-html="plan.comentario"
      />

    </div>

    <!-- ========================================= -->
    <!-- BOTÓN -->
    <!-- ========================================= -->
    <v-btn
        color="primary"
        size="large"
        rounded="lg"
        block
        height="52"
        class="select-button"
        prepend-icon="mdi-check"
        @click="seleccionarDatos"
    >
      Seleccionar datos del plan
    </v-btn>

  </div>
</template>

<script setup lang="ts">
import {
  computed,
  reactive,
  watch,
} from 'vue'

const props = defineProps<{
  item: any
  plan: any
}>()

const emit = defineEmits<{
  (e: 'seleccionar', data: any): void
}>()

/* =========================================================
   PERIODOS
========================================================= */

const periodos = [
  {
    title: 'Mensual',
    value: 'MENSUAL',
  },
  {
    title: 'Quincenal',
    value: 'QUINCENAL',
  },
  {
    title: 'Semanal',
    value: 'SEMANAL',
  },
]

/* =========================================================
   FORM
========================================================= */

const form = reactive({
  prima_cliente: 0,
  plazo_meses: 1,
  periodo_pago: 'MENSUAL',
})

const errors = reactive({
  prima_cliente: '',
  plazo_meses: '',
})

/* =========================================================
   ARTÍCULO
========================================================= */

const nombreArticulo = computed(() => {
  return (
      props.item?.articulo?.nombre_articulo
      ??
      'Artículo'
  )
})

const cantidad = computed(() => {
  return Math.max(
      Number(
          props.item?.cantidad
          ?? 1
      ),
      1
  )
})

/* =========================================================
   DATOS DEL PLAN
========================================================= */

const primaSugerida = computed(() => {
  return redondear(
      Number(
          props.plan?.prima
          ?? 0
      )
  )
})

const plazoMaximo = computed(() => {
  return Math.max(
      Number(
          props.plan?.plazo_meses
          ?? 1
      ),
      1
  )
})

const cuotaOriginalMensual = computed(() => {
  return redondear(
      Number(
          props.plan?.cuota
          ?? 0
      )
  )
})

/* =========================================================
   NÚMERO DE CUOTAS ORIGINAL DEL PLAN

   IMPORTANTE:
   Esto representa las cuotas utilizadas para construir
   el TOTAL FIJO del crédito.

   NO usamos "cantidad" del carrito para calcular el total.
========================================================= */

const numeroCuotasPlan = computed(() => {
  return Math.max(
      Number(
          props.plan?.num_cuotas
          ??
          props.plan?.cantidad_cuotas
          ??
          props.plan?.plazo_meses
          ??
          1
      ),
      1
  )
})

/* =========================================================
   TOTAL CRÉDITO FIJO

   PRIORIDAD:
   1. total_credito enviado por backend
   2. total_credito_plan enviado por backend
   3. reconstrucción:
      prima + (cuota mensual × número de cuotas)

   IMPORTANTE:
   NO multiplicar por item.cantidad.
========================================================= */

const totalCredito = computed(() => {

  const totalBackend =
      props.plan?.total_credito
      ??
      props.plan?.total_credito_plan
      ??
      null

  if (
      totalBackend !== null
      &&
      totalBackend !== undefined
      &&
      Number(totalBackend) > 0
  ) {
    return redondear(
        Number(totalBackend)
    )
  }

  return redondear(
      primaSugerida.value
      +
      (
          cuotaOriginalMensual.value
          *
          numeroCuotasPlan.value
      )
  )
})

/*
 * Se conserva esta propiedad porque ya la estás enviando
 * cuando seleccionas el plan.
 *
 * En este flujo representa el mismo total fijo del plan.
 */
const totalCreditoUnitario = computed(() => {
  return totalCredito.value
})

/* =========================================================
   MONTO INTERNO PARA CALCULAR CUOTAS

   Total crédito fijo - prima elegida por el cliente.
========================================================= */

const montoParaCuotas = computed(() => {
  return Math.max(
      redondear(
          totalCredito.value
          -
          Number(
              form.prima_cliente
              ?? 0
          )
      ),
      0
  )
})

/* =========================================================
   CUOTA BASE MENSUAL

   Ejemplo:
   Total crédito = 5,500
   Prima = 1,500
   Saldo = 4,000
   Meses = 2

   Cuota mensual = 2,000
========================================================= */

const cuotaBaseMensual = computed(() => {

  const meses = Number(
      form.plazo_meses
      ?? 0
  )

  if (meses <= 0) {
    return 0
  }

  return redondear(
      montoParaCuotas.value
      /
      meses
  )
})

/* =========================================================
   FACTOR PERIODO
========================================================= */

const factorPeriodo = computed(() => {

  if (
      form.periodo_pago ===
      'QUINCENAL'
  ) {
    return 2
  }

  if (
      form.periodo_pago ===
      'SEMANAL'
  ) {
    return 4
  }

  return 1
})

/* =========================================================
   CANTIDAD DE CUOTAS
========================================================= */

const cantidadCuotas = computed(() => {

  const meses = Number(
      form.plazo_meses
      ?? 0
  )

  return (
      meses
      *
      factorPeriodo.value
  )
})

/* =========================================================
   CUOTA POR PERIODO
========================================================= */

const cuotaPeriodo = computed(() => {

  if (
      cuotaBaseMensual.value <= 0
  ) {
    return 0
  }

  return redondear(
      cuotaBaseMensual.value
      /
      factorPeriodo.value
  )
})

/* =========================================================
   NOMBRES
========================================================= */

const nombrePeriodo = computed(() => {

  switch (
      form.periodo_pago
      ) {

    case 'QUINCENAL':
      return 'quincenal'

    case 'SEMANAL':
      return 'semanal'

    default:
      return 'mensual'
  }
})

const nombrePeriodoUpper = computed(() => {
  return nombrePeriodo.value.toUpperCase()
})

/* =========================================================
   CARGAR PLAN
========================================================= */

watch(
    () => props.plan,
    () => {

      form.prima_cliente =
          primaSugerida.value

      form.plazo_meses =
          plazoMaximo.value

      form.periodo_pago =
          'MENSUAL'

      limpiarErrores()
    },
    {
      immediate: true,
    }
)

/* =========================================================
   WATCH PLAZO
========================================================= */

watch(
    () => form.plazo_meses,
    () => {

      const meses = Number(
          form.plazo_meses
          ?? 0
      )

      if (
          meses >
          plazoMaximo.value
      ) {
        form.plazo_meses =
            plazoMaximo.value
      }

      if (
          meses < 1
      ) {
        form.plazo_meses = 1
      }
    }
)

/* =========================================================
   WATCH PRIMA
========================================================= */

watch(
    () => form.prima_cliente,
    () => {

      let prima = Number(
          form.prima_cliente
          ?? 0
      )

      if (prima < 0) {
        prima = 0
      }

      if (
          prima >=
          totalCredito.value
      ) {
        prima =
            Math.max(
                totalCredito.value - 1,
                0
            )
      }

      form.prima_cliente =
          prima
    }
)

/* =========================================================
   SELECCIONAR
========================================================= */

function seleccionarDatos() {

  limpiarErrores()

  if (!validar()) {
    return
  }

  emit(
      'seleccionar',
      {
        cuerpo_carrito_compra_id:
        props.item.id,

        articulo_id:
        props.item.articulo_id,

        nombre_articulo:
        nombreArticulo.value,

        codigo_sistema:
            props.item?.articulo?.codigo_sistema
            ?? null,

        cantidad:
        cantidad.value,

        nombre_plan:
        props.plan.nombre,

        id_plan:
        props.plan.id,

        total_credito:
        totalCredito.value,

        total_credito_unitario:
        totalCreditoUnitario.value,

        prima_sugerida:
        primaSugerida.value,

        prima_cliente:
            Number(
                form.prima_cliente
                ?? 0
            ),

        saldo_financiar:
        montoParaCuotas.value,

        plazo_meses:
            Number(
                form.plazo_meses
                ?? 1
            ),

        cant_meses:
            Number(
                form.plazo_meses
                ?? 1
            ),

        periodo_pago:
        form.periodo_pago,

        cantidad_cuotas:
        cantidadCuotas.value,

        cuota_base_mensual:
        cuotaBaseMensual.value,

        cuota:
        cuotaPeriodo.value,

        cuota_periodo:
        cuotaPeriodo.value,

        tipo_venta:
        props.plan.tipo_venta,

        tipo_calculo:
        props.plan.tipo_calculo,

        plan:
        props.plan,
      }
  )
}

/* =========================================================
   VALIDACIÓN
========================================================= */

function validar() {

  limpiarErrores()

  let ok = true

  const meses =
      Number(
          form.plazo_meses
          ?? 0
      )

  const prima =
      Number(
          form.prima_cliente
          ?? 0
      )

  if (
      meses <= 0
  ) {
    errors.plazo_meses =
        'El plazo debe ser mayor a 0.'

    ok = false
  }

  if (
      meses >
      plazoMaximo.value
  ) {
    errors.plazo_meses =
        'No puede superar el plazo máximo del plan.'

    ok = false
  }

  if (
      prima <
      primaSugerida.value
  ) {
    errors.prima_cliente =
        `La prima mínima es L ${money(primaSugerida.value)}.`

    ok = false
  }

  if (
      prima >=
      totalCredito.value
  ) {
    errors.prima_cliente =
        'La prima no puede ser igual o mayor al total del crédito.'

    ok = false
  }

  return ok
}

/* =========================================================
   HELPERS
========================================================= */

function limpiarErrores() {
  errors.prima_cliente = ''
  errors.plazo_meses = ''
}

function money(value: any) {

  return Number(
      value
      ?? 0
  ).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
  )
}

function redondear(value: any) {

  return (
      Math.round(
          (
              Number(
                  value
                  ?? 0
              )
              +
              Number.EPSILON
          )
          *
          100
      )
      /
      100
  )
}
</script>

<style scoped>
/* =========================================
   CONTENEDOR
========================================= */

.plan-form {
  width: 100%;
  padding: 22px;
  padding-bottom: 90px;
  border: 1px solid rgba(var(--v-border-color), 0.13);
  border-radius: 18px;
  background: rgb(var(--v-theme-surface));
}

/* =========================================
   HEADER
========================================= */

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 22px;
}

.form-header h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.2;
}

.form-header p {
  margin: 5px 0 0;
  font-size: 14px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

/* =========================================
   RESUMEN
========================================= */

.summary-card {
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 16px;
}

.summary-main {
  padding: 20px;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.1);
}

.summary-main span {
  display: block;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.summary-main strong {
  display: block;
  margin-top: 4px;
  font-size: 27px;
  font-weight: 900;
  color: rgb(var(--v-theme-primary));
}

.summary-main small {
  display: block;
  margin-top: 3px;
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), 0.45);
}

.summary-details {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}

.summary-details > div {
  padding: 15px 20px;
  border-right: 1px solid rgba(var(--v-border-color), 0.1);
}

.summary-details > div:last-child {
  border-right: none;
}

.summary-details span {
  display: block;
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), 0.5);
}

.summary-details strong {
  display: block;
  margin-top: 4px;
  font-size: 17px;
  font-weight: 800;
}

/* =========================================
   SECCIONES
========================================= */

.section {
  margin-top: 26px;
}

.section-header {
  margin-bottom: 15px;
}

.section-header h4 {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
}

.section-header p {
  margin: 3px 0 0;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.5);
}

/* =========================================
   RESULTADO
========================================= */

.payment-card {
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 16px;
}

.payment-main {
  padding: 20px;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.1);
}

.payment-main span {
  display: block;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.payment-main strong {
  display: block;
  margin-top: 3px;
  font-size: 30px;
  line-height: 1.15;
  font-weight: 900;
  color: rgb(var(--v-theme-primary));
}

.payment-main small {
  display: block;
  margin-top: 5px;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.5);
}

.payment-details {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}

.payment-details > div {
  padding: 15px 20px;
  border-right: 1px solid rgba(var(--v-border-color), 0.1);
}

.payment-details > div:last-child {
  border-right: none;
}

.payment-details span {
  display: block;
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), 0.5);
}

.payment-details strong {
  display: block;
  margin-top: 4px;
  font-size: 16px;
  font-weight: 800;
}

/* =========================================
   MENSAJE INFO
========================================= */

.info-message {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 20px;
  padding: 14px 16px;
  border-radius: 12px;
  background: rgba(var(--v-theme-info), 0.07);
  color: rgba(var(--v-theme-on-surface), 0.72);
  font-size: 12px;
  line-height: 1.6;
}

.info-message .v-icon {
  flex-shrink: 0;
  margin-top: 1px;
  color: rgb(var(--v-theme-info));
}

/* =========================================
   COMENTARIO
========================================= */

.comentario-card {
  margin-top: 20px;
  padding: 17px;
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 14px;
}

.comentario-title {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 800;
}

.comentario-title .v-icon {
  color: rgb(var(--v-theme-primary));
}

.comentario-html {
  font-size: 13px;
  line-height: 1.7;
  color: rgba(var(--v-theme-on-surface), 0.76);
}

.comentario-html :deep(h1),
.comentario-html :deep(h2),
.comentario-html :deep(h3),
.comentario-html :deep(h4),
.comentario-html :deep(h5) {
  margin-top: 12px;
  margin-bottom: 8px;
  font-weight: 800;
}

.comentario-html :deep(p) {
  margin-bottom: 8px;
}

.comentario-html :deep(ul),
.comentario-html :deep(ol) {
  padding-left: 22px;
  margin-bottom: 10px;
}

.comentario-html :deep(li) {
  margin-bottom: 5px;
}

.comentario-html :deep(table) {
  width: 100%;
  margin-top: 10px;
  border-collapse: collapse;
}

.comentario-html :deep(td),
.comentario-html :deep(th) {
  padding: 7px;
  border: 1px solid rgba(var(--v-border-color), 0.18);
}

/* =========================================
   BOTÓN
========================================= */

.select-button {
  margin-top: 22px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

/* =========================================
   TABLET
========================================= */

@media (max-width: 960px) {
  .plan-form {
    padding: 18px;
    padding-bottom: 90px;
  }
}

/* =========================================
   MÓVIL
========================================= */

@media (max-width: 600px) {

  .plan-form {
    padding: 14px;
    padding-bottom: 85px;
    border-radius: 14px;
  }

  .form-header {
    flex-direction: column;
    gap: 10px;
  }

  .summary-main {
    padding: 16px;
  }

  .summary-main strong {
    font-size: 24px;
  }

  .summary-details {
    grid-template-columns: 1fr;
  }

  .summary-details > div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    padding: 12px 16px;
    border-right: none;
    border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
  }

  .summary-details > div:last-child {
    border-bottom: none;
  }

  .summary-details strong {
    margin-top: 0;
    text-align: right;
  }

  .payment-main {
    padding: 16px;
  }

  .payment-main strong {
    font-size: 27px;
  }

  .payment-details {
    grid-template-columns: 1fr;
  }

  .payment-details > div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    padding: 12px 16px;
    border-right: none;
    border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
  }

  .payment-details > div:last-child {
    border-bottom: none;
  }

  .payment-details strong {
    margin-top: 0;
    text-align: right;
  }

  .section {
    margin-top: 22px;
  }
}
</style>
