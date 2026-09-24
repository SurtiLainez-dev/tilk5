<template>
  <div class="plan-form">

    <!-- ============================================================
         ENCABEZADO
    ============================================================ -->

    <div class="plan-head">
      <div class="plan-head-main">
        <div class="plan-kicker">
          Plan de financiamiento
        </div>

        <h3 class="plan-title">
          {{ plan.nombre }}
        </h3>

        <div class="plan-articulo">
          {{ nombreArticulo }}
        </div>
      </div>
    </div>

    <!-- ============================================================
         DATOS DEL PLAN
    ============================================================ -->

    <div class="plan-facts">

      <div class="fact-item">
        <span>Precio final</span>

        <strong>
          L {{ money(precioFinal) }}
        </strong>
      </div>

      <div class="fact-divider" />

      <div class="fact-item">
        <span>Prima sugerida</span>

        <strong>
          L {{ money(primaSugerida) }}
        </strong>
      </div>

      <div class="fact-divider" />

      <div class="fact-item">
        <span>Plazo máximo</span>

        <strong>
          {{ plazoMaximo }}
          {{ plazoMaximo === 1 ? 'mes' : 'meses' }}
        </strong>
      </div>

      <div class="fact-divider" />

      <div class="fact-item">
        <span>Tasa anual</span>

        <strong>
          --
        </strong>
      </div>

    </div>

    <v-divider class="my-5" />

    <!-- ============================================================
         CONFIGURACIÓN
    ============================================================ -->

    <div class="section-title">
      Configuración del cliente
    </div>

    <div class="section-subtitle">
      Define la prima, el plazo y la frecuencia de pago.
    </div>

    <v-row class="mt-2" dense>

      <!-- PRIMA -->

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
            :error-messages="errors.prima_cliente"
            persistent-hint
            :hint="hintPrima"
            @blur="validar"
        />
      </v-col>

      <!-- PLAZO -->

      <v-col
          cols="12"
          sm="6"
          md="4"
      >
        <v-select
            v-model="form.plazo_meses"
            :items="plazosDisponibles"
            item-title="title"
            item-value="value"
            label="Plazo en meses"
            variant="outlined"
            density="comfortable"
            :error-messages="errors.plazo_meses"
            persistent-hint
            :hint="`Selecciona entre 1 y ${plazoMaximo} ${plazoMaximo === 1 ? 'mes' : 'meses'}.`"
            prepend-inner-icon="mdi-calendar-range"
            @update:model-value="alCambiarPlazo"
        />
      </v-col>

      <!-- PERIODO -->

      <v-col
          cols="12"
          sm="6"
          md="4"
      >
        <v-select
            v-model="form.periodo_pago"
            :items="periodos"
            item-title="title"
            item-value="value"
            label="Periodo de pago"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-calendar-sync-outline"
        />
      </v-col>

    </v-row>

    <!-- ============================================================
         ERROR / VALIDACIÓN
    ============================================================ -->

    <v-alert
        v-if="mensajeValidacion"
        type="warning"
        variant="tonal"
        density="comfortable"
        rounded="lg"
        class="validation-alert mb-4"
    >
      {{ mensajeValidacion }}
    </v-alert>

    <!-- ============================================================
         RESULTADO PRINCIPAL
    ============================================================ -->

    <div class="payment-summary">

      <div class="payment-main">

        <div class="payment-label">
          Cuota {{ nombrePeriodo }}
        </div>

        <div class="payment-amount">
          L {{ money(cuotaPeriodo) }}
        </div>

        <div class="payment-caption">
          {{ cantidadCuotas }}
          {{ cantidadCuotas === 1 ? 'pago' : 'pagos' }}
          durante
          {{ form.plazo_meses }}
          {{ Number(form.plazo_meses) === 1 ? 'mes' : 'meses' }}
        </div>

      </div>

      <div class="payment-side">

        <div class="payment-side-row">
          <span>
            Cuota mensual base
          </span>

          <strong>
            L {{ money(cuotaMensualBase) }}
          </strong>
        </div>

        <div class="payment-side-row">
          <span>
            Prima del cliente
          </span>

          <strong>
            L {{ money(form.prima_cliente) }}
          </strong>
        </div>

        <div class="payment-side-row">
          <span>
            Frecuencia
          </span>

          <strong>
            {{ form.periodo_pago }}
          </strong>
        </div>

      </div>

    </div>

    <!-- ============================================================
         DETALLE FINANCIERO
    ============================================================ -->

    <div class="financial-detail">

      <div class="detail-row">
        <div>
          <span>
            Saldo a financiar
          </span>

          <small>
            Precio final menos prima
          </small>
        </div>

        <strong>
          L {{ money(saldoFinanciar) }}
        </strong>
      </div>

      <div class="detail-row">
        <div>
          <span>
            Total del financiamiento
          </span>

          <small>
            Prima + capital financiado + interés
          </small>
        </div>

        <strong class="total-value">
          L {{ money(totalCredito) }}
        </strong>
      </div>

    </div>

    <!-- ============================================================
         INFORMACIÓN DEL PLAN
    ============================================================ -->

    <div
        v-if="plan.comentario"
        class="comentario-card mt-5"
    >

      <div class="comentario-title">
        <v-icon
            icon="mdi-information-outline"
            size="20"
        />

        Información adicional del plan
      </div>

      <div
          class="comentario-html"
          v-html="plan.comentario"
      />

    </div>

    <!-- ============================================================
         INFORMACIÓN
    ============================================================ -->

    <v-alert
        type="info"
        variant="tonal"
        density="comfortable"
        rounded="lg"
        class="mt-5"
    >
      La tasa y el interés total se calculan sobre la cuota mensual base.
      Cambiar entre mensual, quincenal o semanal solamente distribuye el
      mismo financiamiento en más pagos.
    </v-alert>

    <!-- ============================================================
         BOTÓN
    ============================================================ -->

    <v-btn
        color="primary"
        size="large"
        rounded="lg"
        block
        class="mt-5 text-none font-weight-bold"
        prepend-icon="mdi-check"
        :disabled="!formValido"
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

import {
  useFinanciamiento,
  type TipoTasaFinanciamiento,
} from '~/composables/useFinanciamiento'

const props = defineProps<{
  item: any
  plan: any
}>()

const emit = defineEmits<{
  (
      e: 'seleccionar',
      data: any
  ): void
}>()

/*
|--------------------------------------------------------------------------
| HELPER
|--------------------------------------------------------------------------
*/

const {
  calcularCuota,
  round,
} = useFinanciamiento()

/*
|--------------------------------------------------------------------------
| PERIODOS
|--------------------------------------------------------------------------
*/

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

/*
|--------------------------------------------------------------------------
| FORM
|--------------------------------------------------------------------------
*/

const form = reactive({
  prima_cliente: 0,
  plazo_meses: 1,
  periodo_pago: 'MENSUAL',
})

const errors = reactive({
  prima_cliente: '',
  plazo_meses: '',
})

/*
|--------------------------------------------------------------------------
| DATOS
|--------------------------------------------------------------------------
*/

const nombreArticulo = computed(() => {
  return (
      props.item?.articulo
          ?.nombre_articulo
      ?? 'Artículo'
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

const precioFinal = computed(() => {
  return Number(
      props.plan?.precio_final
      ?? 0
  )
})

const primaSugerida = computed(() => {
  return Number(
      props.plan?.prima
      ?? 0
  )
})

const tasaInteresAnual = computed(() => {
  return Number(
      props.plan?.tasa_interes_anual
      ?? 0
  )
})

/*
|--------------------------------------------------------------------------
| PLAZO MÁXIMO
|--------------------------------------------------------------------------
|
| Ahora permitimos desde 1 mes.
|
*/

const plazoMaximo = computed(() => {

  const maximo = Number(
      props.plan?.plazo_meses
      ?? 1
  )

  return Math.max(
      1,
      Math.floor(maximo)
  )
})

/*
|--------------------------------------------------------------------------
| PLAZOS DISPONIBLES
|--------------------------------------------------------------------------
|
| Antes comenzaba en 2.
| Ahora comienza en 1.
|
*/

const plazosDisponibles = computed(() => {

  const opciones: {
    title: string
    value: number
  }[] = []

  for (
      let mes = 1;
      mes <= plazoMaximo.value;
      mes++
  ) {

    opciones.push({
      title:
          mes === 1
              ? '1 mes'
              : `${mes} meses`,

      value: mes,
    })
  }

  return opciones
})

/*
|--------------------------------------------------------------------------
| TIPO TASA
|--------------------------------------------------------------------------
*/

const tipoTasa =
    computed<TipoTasaFinanciamiento>(() => {

      const value =
          String(
              props.plan?.tipo_tasa
              ?? 'SIMPLE_MENSUAL'
          )
              .trim()
              .toUpperCase()

      if (
          value === 'EFECTIVA_MENSUAL'
      ) {
        return 'EFECTIVA_MENSUAL'
      }

      return 'SIMPLE_MENSUAL'
    })

/*
|--------------------------------------------------------------------------
| SALDO A FINANCIAR
|--------------------------------------------------------------------------
|
| Precio final - prima del cliente.
|
| Ejemplo:
|
| 4,490.01 - 999.93 = 3,490.08
|
*/

const saldoFinanciar = computed(() => {

  return Math.max(
      round(
          precioFinal.value
          -
          Number(
              form.prima_cliente
              || 0
          )
      ),
      0
  )
})

/*
|--------------------------------------------------------------------------
| FINANCIAMIENTO BASE
|--------------------------------------------------------------------------
|
| El financiamiento SIEMPRE se calcula como mensual.
|
| SEMANAL y QUINCENAL únicamente distribuyen
| la cuota mensual.
|
*/

const resultadoFinanciamiento =
    computed(() => {

      return calcularCuota({

        precioFinal:
            Number(
                precioFinal.value
                || 0
            ),

        prima:
            Number(
                form.prima_cliente
                || 0
            ),

        tasaInteresAnual:
            Number(
                tasaInteresAnual.value
                || 0
            ),

        plazoMeses:
            Number(
                form.plazo_meses
                || 0
            ),

        tipoTasa:
        tipoTasa.value,
      })
    })

/*
|--------------------------------------------------------------------------
| CUOTA MENSUAL BASE
|--------------------------------------------------------------------------
*/

const cuotaMensualBase = computed(() => {

  return round(
      resultadoFinanciamiento.value
          ?.cuota
      ?? 0
  )
})

/*
|--------------------------------------------------------------------------
| FACTOR DE FRECUENCIA
|--------------------------------------------------------------------------
|
| MENSUAL:
| cuota mensual / 1
|
| QUINCENAL:
| cuota mensual / 2
|
| SEMANAL:
| cuota mensual / 4
|
*/

const factorPeriodo = computed(() => {

  if (
      form.periodo_pago ===
      'SEMANAL'
  ) {
    return 4
  }

  if (
      form.periodo_pago ===
      'QUINCENAL'
  ) {
    return 2
  }

  return 1
})

/*
|--------------------------------------------------------------------------
| NOMBRE PERIODO
|--------------------------------------------------------------------------
*/

const nombrePeriodo = computed(() => {

  if (
      form.periodo_pago ===
      'SEMANAL'
  ) {
    return 'Semanal'
  }

  if (
      form.periodo_pago ===
      'QUINCENAL'
  ) {
    return 'Quincenal'
  }

  return 'Mensual'
})

/*
|--------------------------------------------------------------------------
| CANTIDAD DE CUOTAS
|--------------------------------------------------------------------------
*/

const cantidadCuotas = computed(() => {

  const meses =
      Number(
          form.plazo_meses
          || 0
      )

  if (
      meses <= 0
  ) {
    return 0
  }

  return (
      meses
      *
      factorPeriodo.value
  )
})

/*
|--------------------------------------------------------------------------
| CUOTA POR PERIODO
|--------------------------------------------------------------------------
|
| NO recalculamos el financiamiento.
|
| Mensual:
| cuota mensual
|
| Quincenal:
| cuota mensual / 2
|
| Semanal:
| cuota mensual / 4
|
*/

const cuotaPeriodo = computed(() => {

  if (
      factorPeriodo.value <= 0
  ) {
    return 0
  }

  return round(
      cuotaMensualBase.value
      /
      factorPeriodo.value
  )
})

/*
|--------------------------------------------------------------------------
| INTERÉS TOTAL
|--------------------------------------------------------------------------
*/

const interesTotal = computed(() => {

  return round(
      resultadoFinanciamiento.value
          ?.totalInteres
      ?? 0
  )
})

/*
|--------------------------------------------------------------------------
| TOTAL DEL FINANCIAMIENTO
|--------------------------------------------------------------------------
|
| MUY IMPORTANTE:
|
| El helper calcularCuota() YA devuelve el total correspondiente
| al plan seleccionado.
|
| NO multiplicamos por cantidad del carrito.
|
| Antes:
|
| totalCreditoUnidad * cantidad
|
| Eso provocaba:
|
| 9,701.76 * 2 = 19,403.52
|
| Ahora:
|
| totalCredito = totalAPagar
|
*/

const totalCreditoUnidad = computed(() => {

  return round(
      resultadoFinanciamiento.value
          ?.totalAPagar
      ?? 0
  )
})

const totalCredito = computed(() => {

  return totalCreditoUnidad.value
})

/*
|--------------------------------------------------------------------------
| CAPITAL POR CUOTA
|--------------------------------------------------------------------------
*/

const capitalPorCuota = computed(() => {

  if (
      cantidadCuotas.value <= 0
  ) {
    return 0
  }

  return round(
      saldoFinanciar.value
      /
      cantidadCuotas.value
  )
})

/*
|--------------------------------------------------------------------------
| INTERÉS POR CUOTA
|--------------------------------------------------------------------------
*/

const interesPorCuota = computed(() => {

  if (
      cantidadCuotas.value <= 0
  ) {
    return 0
  }

  return round(
      interesTotal.value
      /
      cantidadCuotas.value
  )
})

/*
|--------------------------------------------------------------------------
| HINT PRIMA
|--------------------------------------------------------------------------
*/

const hintPrima = computed(() => {

  if (
      cuotaMensualBase.value <= 0
  ) {
    return 'Debe ser igual o mayor a la cuota mensual.'
  }

  return (
      `Debe ser igual o mayor a la cuota mensual base: L ${money(
          cuotaMensualBase.value
      )}.`
  )
})

/*
|--------------------------------------------------------------------------
| VALIDACIÓN VISUAL
|--------------------------------------------------------------------------
*/

const mensajeValidacion =
    computed(() => {

      if (
          errors.prima_cliente
      ) {
        return errors.prima_cliente
      }

      if (
          errors.plazo_meses
      ) {
        return errors.plazo_meses
      }

      if (
          resultadoFinanciamiento
              .value?.ok === false
      ) {
        return (
            resultadoFinanciamiento
                .value?.message
            ?? ''
        )
      }

      return ''
    })

const formValido =
    computed(() => {

      return validar(false)
    })

/*
|--------------------------------------------------------------------------
| CARGAR PLAN
|--------------------------------------------------------------------------
*/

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

      validar()
    },
    {
      immediate: true,
    }
)

/*
|--------------------------------------------------------------------------
| RECALCULAR
|--------------------------------------------------------------------------
*/

watch(
    () => [
      form.prima_cliente,
      form.plazo_meses,
      form.periodo_pago,
    ],
    () => {

      normalizarCampos()

      validar()
    }
)

/*
|--------------------------------------------------------------------------
| CAMBIO PLAZO
|--------------------------------------------------------------------------
|
| Mínimo permitido: 1 mes.
|
*/

function alCambiarPlazo(
    value: number | null
) {

  const plazo =
      Number(
          value || 0
      )

  if (
      !Number.isInteger(plazo)
  ) {

    form.plazo_meses =
        plazoMaximo.value

    validar()

    return
  }

  if (
      plazo < 1
  ) {

    form.plazo_meses = 1

    validar()

    return
  }

  if (
      plazo >
      plazoMaximo.value
  ) {

    form.plazo_meses =
        plazoMaximo.value

    validar()

    return
  }

  form.plazo_meses =
      plazo

  validar()
}

/*
|--------------------------------------------------------------------------
| NORMALIZAR
|--------------------------------------------------------------------------
*/

function normalizarCampos() {

  const prima =
      Number(
          form.prima_cliente
          || 0
      )

  if (
      prima < 0
  ) {

    form.prima_cliente =
        0
  }

  if (
      prima >=
      precioFinal.value
  ) {

    form.prima_cliente =
        Math.max(
            precioFinal.value - 1,
            0
        )
  }

  const plazo =
      Number(
          form.plazo_meses
          || 0
      )

  if (
      plazo >
      plazoMaximo.value
  ) {

    form.plazo_meses =
        plazoMaximo.value
  }

  /*
   * Ahora mínimo = 1.
   */
  if (
      plazo < 1
  ) {

    form.plazo_meses =
        1
  }
}

/*
|--------------------------------------------------------------------------
| SELECCIONAR
|--------------------------------------------------------------------------
*/

function seleccionarDatos() {

  limpiarErrores()

  if (
      !validar()
  ) {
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
            props.item?.articulo
                ?.codigo_sistema
            ?? null,

        /*
         * Se conserva cantidad para el carrito.
         *
         * IMPORTANTE:
         * cantidad NO se utiliza para multiplicar
         * totalCredito.
         */
        cantidad:
        cantidad.value,

        nombre_plan:
        props.plan.nombre,

        id_plan:
        props.plan.id,

        prima_sugerida:
        primaSugerida.value,

        prima_cliente:
            Number(
                form.prima_cliente
                || 0
            ),

        saldo_financiar:
        saldoFinanciar.value,

        /*
         * Ahora fallback = 1.
         */
        plazo_meses:
            Number(
                form.plazo_meses
                || 1
            ),

        cant_meses:
            Number(
                form.plazo_meses
                || 1
            ),

        periodo_pago:
        form.periodo_pago,

        cantidad_cuotas:
        cantidadCuotas.value,

        /*
         * Se mantiene "cuota"
         * porque tu sistema ya utiliza
         * este campo.
         */
        cuota:
        cuotaPeriodo.value,

        interes_total:
        interesTotal.value,

        tasa_interes_anual:
        tasaInteresAnual.value,

        /*
         * Ya NO está multiplicado
         * por cantidad.
         */
        total_credito:
        totalCredito.value,

        tipo_venta:
        props.plan.tipo_venta,

        tipo_calculo:
        props.plan.tipo_calculo,

        tipo_tasa:
        tipoTasa.value,

        cuota_mensual_base:
        cuotaMensualBase.value,

        capital_por_cuota:
        capitalPorCuota.value,

        interes_por_cuota:
        interesPorCuota.value,

        factor_periodo:
        factorPeriodo.value,

        plan:
        props.plan,
      }
  )
}

/*
|--------------------------------------------------------------------------
| VALIDAR
|--------------------------------------------------------------------------
*/

function validar(
    updateErrors = true
) {

  let ok = true

  if (
      updateErrors
  ) {
    limpiarErrores()
  }

  const prima =
      Number(
          form.prima_cliente
          || 0
      )

  const plazo =
      Number(
          form.plazo_meses
          || 0
      )

  /*
   * Siempre validamos la prima contra
   * la cuota mensual base.
   */
  const cuotaBase =
      Number(
          cuotaMensualBase.value
          || 0
      )

  /*
   * PLAZO OBLIGATORIO
   */

  if (
      !plazo
  ) {

    if (
        updateErrors
    ) {

      errors.plazo_meses =
          'Debes seleccionar un plazo.'
    }

    ok = false
  }

  /*
   * PLAZO ENTERO
   */

  if (
      plazo
      &&
      !Number.isInteger(plazo)
  ) {

    if (
        updateErrors
    ) {

      errors.plazo_meses =
          'El plazo debe ser un número entero.'
    }

    ok = false
  }

  /*
   * MÍNIMO:
   *
   * Ahora permitimos 1 mes.
   */

  if (
      plazo < 1
  ) {

    if (
        updateErrors
    ) {

      errors.plazo_meses =
          'El plazo mínimo es de 1 mes.'
    }

    ok = false
  }

  /*
   * MÁXIMO
   */

  if (
      plazo >
      plazoMaximo.value
  ) {

    if (
        updateErrors
    ) {

      errors.plazo_meses =
          `El plazo máximo permitido es de ${plazoMaximo.value} ${
              plazoMaximo.value === 1
                  ? 'mes'
                  : 'meses'
          }.`
    }

    ok = false
  }

  /*
   * PLAZO DISPONIBLE
   */

  const plazoExiste =
      plazosDisponibles.value
          .some(
              item =>
                  item.value ===
                  plazo
          )

  if (
      !plazoExiste
  ) {

    if (
        updateErrors
    ) {

      errors.plazo_meses =
          'El plazo seleccionado no está disponible.'
    }

    ok = false
  }

  /*
   * PRIMA SUGERIDA
   */

  if (
      prima <
      primaSugerida.value
  ) {

    if (
        updateErrors
    ) {

      errors.prima_cliente =
          `La prima no puede ser menor a la prima sugerida de L ${money(
              primaSugerida.value
          )}.`
    }

    ok = false
  }

  /*
   * PRIMA >= CUOTA MENSUAL BASE
   */

  if (
      cuotaBase > 0
      &&
      prima < cuotaBase
  ) {

    if (
        updateErrors
    ) {

      errors.prima_cliente =
          `La prima debe ser igual o mayor a la cuota mensual base de L ${money(
              cuotaBase
          )}.`
    }

    ok = false
  }

  /*
   * PRIMA < PRECIO FINAL
   */

  if (
      prima >=
      precioFinal.value
  ) {

    if (
        updateErrors
    ) {

      errors.prima_cliente =
          'La prima no puede ser igual o mayor al precio final.'
    }

    ok = false
  }

  /*
   * VALIDACIÓN DEL HELPER
   */

  if (
      resultadoFinanciamiento
          .value?.ok === false
  ) {

    ok = false
  }

  return ok
}

/*
|--------------------------------------------------------------------------
| ERRORES
|--------------------------------------------------------------------------
*/

function limpiarErrores() {

  errors.prima_cliente =
      ''

  errors.plazo_meses =
      ''
}

/*
|--------------------------------------------------------------------------
| FORMATOS
|--------------------------------------------------------------------------
*/

function money(
    value: any
) {

  return Number(
      value || 0
  ).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits:
            2,

        maximumFractionDigits:
            2,
      }
  )
}

function moneyPercent(
    value: any
) {

  return Number(
      value || 0
  ).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits:
            0,

        maximumFractionDigits:
            2,
      }
  )
}

</script>

<style scoped>

/*
|--------------------------------------------------------------------------
| CONTENEDOR
|--------------------------------------------------------------------------
*/

.plan-form {
  width: 100%;
  min-width: 0;
  padding: 20px;
  padding-bottom: 90px;

  background:
      rgb(
          var(--v-theme-surface)
      );
}

/*
|--------------------------------------------------------------------------
| HEADER
|--------------------------------------------------------------------------
*/

.plan-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  gap: 16px;

  margin-bottom: 20px;
}

.plan-head-main {
  min-width: 0;
}

.plan-kicker {
  font-size: 11px;
  font-weight: 700;

  text-transform: uppercase;

  letter-spacing: .06em;

  color:
      rgba(
          var(--v-theme-on-surface),
          .46
      );
}

.plan-title {
  margin:
      3px
      0
      0;

  font-size: 24px;

  line-height: 1.2;

  font-weight: 900;

  color:
      rgb(
          var(--v-theme-on-surface)
      );
}

.plan-articulo {
  margin-top: 6px;

  font-size: 14px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );
}

/*
|--------------------------------------------------------------------------
| FACTS
|--------------------------------------------------------------------------
*/

.plan-facts {
  display: flex;
  align-items: stretch;

  width: 100%;

  padding:
      14px
      0;

  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.fact-item {
  flex: 1;

  min-width: 0;

  padding:
      0
      15px;
}

.fact-item:first-child {
  padding-left: 0;
}

.fact-item:last-child {
  padding-right: 0;
}

.fact-item span {
  display: block;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

.fact-item strong {
  display: block;

  margin-top: 4px;

  font-size: 16px;

  font-weight: 900;

  overflow-wrap: anywhere;
}

.fact-divider {
  width: 1px;

  background:
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/*
|--------------------------------------------------------------------------
| TITULOS
|--------------------------------------------------------------------------
*/

.section-title {
  font-size: 16px;
  font-weight: 900;
}

.section-subtitle {
  margin-top: 3px;

  font-size: 12px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

/*
|--------------------------------------------------------------------------
| VALIDACIÓN
|--------------------------------------------------------------------------
*/

.validation-alert {
  margin-top: 2px;
}

/*
|--------------------------------------------------------------------------
| PAYMENT SUMMARY
|--------------------------------------------------------------------------
*/

.payment-summary {
  display: grid;

  grid-template-columns:
      minmax(
          0,
          1.15fr
      )
      minmax(
          0,
          .85fr
      );

  gap: 24px;

  margin-top: 10px;

  padding:
      20px
      0;

  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.payment-main {
  display: flex;
  flex-direction: column;

  justify-content: center;

  min-width: 0;
}

.payment-label {
  font-size: 12px;

  font-weight: 700;

  color:
      rgba(
          var(--v-theme-primary),
          .9
      );
}

.payment-amount {
  margin-top: 3px;

  font-size: clamp(
      30px,
      5vw,
      42px
  );

  line-height: 1.1;

  font-weight: 900;

  letter-spacing: -.02em;

  color:
      rgb(
          var(--v-theme-on-surface)
      );
}

.payment-caption {
  margin-top: 7px;

  font-size: 12px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .52
      );
}

.payment-side {
  display: flex;
  flex-direction: column;

  justify-content: center;

  gap: 9px;

  min-width: 0;
}

.payment-side-row {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

  padding-bottom: 8px;

  border-bottom:
      1px dashed
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.payment-side-row:last-child {
  padding-bottom: 0;

  border-bottom: 0;
}

.payment-side-row span {
  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

.payment-side-row strong {
  text-align: right;

  font-size: 13px;

  font-weight: 900;
}

/*
|--------------------------------------------------------------------------
| DETALLE FINANCIERO
|--------------------------------------------------------------------------
*/

.financial-detail {
  margin-top: 20px;
}

.detail-row {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 20px;

  padding:
      13px
      0;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.detail-row > div {
  min-width: 0;
}

.detail-row span {
  display: block;

  font-size: 13px;

  font-weight: 700;
}

.detail-row small {
  display: block;

  margin-top: 2px;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

.detail-row strong {
  flex: 0 0 auto;

  text-align: right;

  font-size: 16px;

  font-weight: 900;
}

.detail-row strong.total-value {
  font-size: 19px;

  color:
      rgb(
          var(--v-theme-primary)
      );
}

/*
|--------------------------------------------------------------------------
| COMENTARIO
|--------------------------------------------------------------------------
*/

.comentario-card {
  padding: 16px;

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-radius: 12px;

  background:
      rgba(
          var(--v-theme-surface-variant),
          .08
      );
}

.comentario-title {
  display: flex;

  align-items: center;

  gap: 7px;

  margin-bottom: 12px;

  font-size: 14px;

  font-weight: 900;
}

.comentario-html {
  font-size: 12px;

  line-height: 1.65;

  color:
      rgba(
          var(--v-theme-on-surface),
          .75
      );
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
  margin-bottom: 4px;
}

/*
|--------------------------------------------------------------------------
| TABLET / LAPTOP
|--------------------------------------------------------------------------
*/

@media (
min-width: 601px
) and (
max-width: 1024px
) {

  .plan-form {
    padding: 18px;

    padding-bottom: 80px;
  }

  .plan-facts {
    display: grid;

    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );

    gap: 16px;
  }

  .fact-item {
    padding: 0;
  }

  .fact-divider {
    display: none;
  }
}

/*
|--------------------------------------------------------------------------
| MOBILE
|--------------------------------------------------------------------------
*/

@media (
max-width: 600px
) {

  .plan-form {
    padding: 15px;

    padding-bottom: 70px;
  }

  .plan-head {
    gap: 10px;
  }

  .plan-title {
    font-size: 20px;
  }

  .plan-articulo {
    font-size: 12px;
  }

  .plan-facts {
    display: grid;

    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );

    gap:
        14px
        18px;
  }

  .fact-item {
    padding: 0;
  }

  .fact-divider {
    display: none;
  }

  .fact-item strong {
    font-size: 14px;
  }

  .payment-summary {
    grid-template-columns: 1fr;

    gap: 18px;

    padding:
        17px
        0;
  }

  .payment-amount {
    font-size: 32px;
  }

  .payment-side {
    gap: 7px;
  }

  .detail-row {
    gap: 12px;
  }

  .detail-row span {
    font-size: 12px;
  }

  .detail-row strong {
    font-size: 14px;
  }

  .detail-row strong.total-value {
    font-size: 16px;
  }
}

/*
|--------------------------------------------------------------------------
| MOBILE PEQUEÑO
|--------------------------------------------------------------------------
*/

@media (
max-width: 390px
) {

  .plan-head {
    flex-direction: column;
  }

  .plan-facts {
    grid-template-columns: 1fr 1fr;
  }

  .payment-side-row {
    align-items: flex-start;
  }
}

</style>
