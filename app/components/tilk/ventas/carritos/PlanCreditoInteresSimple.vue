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

    <!-- ============================================================
         SIN PRIMA
         SOLO SE MUESTRA SI EL CLIENTE TIENE PERMISO
    ============================================================ -->

    <v-alert
        v-if="puedeAplicarSinPrima"
        type="success"
        variant="tonal"
        density="comfortable"
        rounded="lg"
        class="mt-4 mb-4"
    >
      <div
          class="d-flex align-center justify-space-between flex-wrap ga-3"
      >
        <div>
          <div class="font-weight-bold">
            Cliente elegible para solicitar sin prima
          </div>

          <div class="text-caption mt-1">
            Activa esta opción para calcular el financiamiento con prima L 0.00.
          </div>
        </div>

        <v-switch
            v-model="form.sin_prima"
            color="success"
            label="Sin prima"
            hide-details
            density="compact"
        />
      </div>
    </v-alert>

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
            :disabled="form.sin_prima"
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

        <div
            v-if="form.sin_prima"
            class="payment-side-row"
        >
          <span>
            Modalidad
          </span>

          <strong>
            SIN PRIMA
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
  aplicaSinPrima?: boolean | number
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
  sin_prima: false,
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
| CLIENTE PUEDE SOLICITAR SIN PRIMA
|--------------------------------------------------------------------------
*/

const puedeAplicarSinPrima = computed(() => {

  return (
      props.aplicaSinPrima === true
      ||
      Number(
          props.aplicaSinPrima
          ?? 0
      ) === 1
  )
})

/*
|--------------------------------------------------------------------------
| PLAZO MÁXIMO
|--------------------------------------------------------------------------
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
      form.sin_prima
      &&
      puedeAplicarSinPrima.value
  ) {
    return 'El cliente está solicitando financiamiento sin prima.'
  }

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

      form.sin_prima = false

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
| CONTROLAR PERMISO SIN PRIMA
|--------------------------------------------------------------------------
*/

watch(
    () => props.aplicaSinPrima,
    () => {

      if (
          !puedeAplicarSinPrima.value
      ) {

        form.sin_prima = false

        form.prima_cliente =
            primaSugerida.value
      }

      limpiarErrores()
    }
)

/*
|--------------------------------------------------------------------------
| ACTIVAR / DESACTIVAR SIN PRIMA
|--------------------------------------------------------------------------
*/

watch(
    () => form.sin_prima,
    (sinPrima) => {

      /*
       * Seguridad adicional.
       *
       * Si por cualquier motivo intentan activar
       * el switch sin tener permiso, lo regresamos.
       */
      if (
          sinPrima
          &&
          !puedeAplicarSinPrima.value
      ) {

        form.sin_prima = false

        form.prima_cliente =
            primaSugerida.value

        return
      }

      /*
       * SIN PRIMA
       */
      if (
          sinPrima
      ) {

        form.prima_cliente = 0
      }

      /*
       * REGRESA A PRIMA NORMAL
       */
      else {

        form.prima_cliente =
            primaSugerida.value
      }

      limpiarErrores()

      validar()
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

  /*
   * Si está en modalidad SIN PRIMA,
   * la prima siempre debe permanecer en cero.
   */
  if (
      form.sin_prima
      &&
      puedeAplicarSinPrima.value
  ) {

    if (
        Number(
            form.prima_cliente
            || 0
        ) !== 0
    ) {
      form.prima_cliente = 0
    }

  } else {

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

        cantidad:
        cantidad.value,

        nombre_plan:
        props.plan.nombre,

        id_plan:
        props.plan.id,

        /*
         * Permiso que viene del límite de crédito.
         */
        aplica_sin_prima:
            puedeAplicarSinPrima.value
                ? 1
                : 0,

        /*
         * Decisión tomada para ESTE plan.
         */
        sin_prima:
            form.sin_prima
                ? 1
                : 0,

        prima_sugerida:
        primaSugerida.value,

        prima_cliente:
            Number(
                form.prima_cliente
                || 0
            ),

        saldo_financiar:
        saldoFinanciar.value,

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

        cuota:
        cuotaPeriodo.value,

        interes_total:
        interesTotal.value,

        tasa_interes_anual:
        tasaInteresAnual.value,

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

  const cuotaBase =
      Number(
          cuotaMensualBase.value
          || 0
      )

  /*
   * VALIDAR AUTORIZACIÓN SIN PRIMA
   */

  if (
      form.sin_prima
      &&
      !puedeAplicarSinPrima.value
  ) {

    if (
        updateErrors
    ) {

      errors.prima_cliente =
          'El cliente no está autorizado para solicitar financiamiento sin prima.'
    }

    ok = false
  }

  /*
   * SI SELECCIONÓ SIN PRIMA,
   * LA PRIMA DEBE SER EXACTAMENTE 0.
   */

  if (
      form.sin_prima
      &&
      puedeAplicarSinPrima.value
      &&
      prima !== 0
  ) {

    if (
        updateErrors
    ) {

      errors.prima_cliente =
          'La prima debe ser L 0.00 para una solicitud sin prima.'
    }

    ok = false
  }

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
   * MÍNIMO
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
   * ================================================================
   * VALIDACIONES DE PRIMA
   *
   * IMPORTANTE:
   *
   * Estas reglas NO aplican cuando el cliente
   * está autorizado y seleccionó SIN PRIMA.
   * ================================================================
   */

  if (
      !form.sin_prima
  ) {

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

</script>

<style scoped>
.plan-form {
  width: 100%;
  padding: 4px 0 8px;
}

/* ============================================================
   ENCABEZADO
============================================================ */

.plan-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.plan-head-main {
  min-width: 0;
}

.plan-kicker {
  margin-bottom: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.plan-title {
  margin: 0;
  font-size: 1.35rem;
  line-height: 1.25;
  font-weight: 800;
  color: rgb(var(--v-theme-on-surface));
}

.plan-articulo {
  margin-top: 5px;
  font-size: 0.9rem;
  color: rgba(var(--v-theme-on-surface), 0.68);
}

/* ============================================================
   DATOS DEL PLAN
============================================================ */

.plan-facts {
  display: flex;
  align-items: stretch;
  gap: 0;
  padding: 16px 18px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 14px;
  background: rgba(var(--v-theme-surface-variant), 0.28);
}

.fact-item {
  flex: 1;
  min-width: 0;
  padding: 0 18px;
}

.fact-item:first-child {
  padding-left: 0;
}

.fact-item:last-child {
  padding-right: 0;
}

.fact-item span {
  display: block;
  margin-bottom: 4px;
  font-size: 0.76rem;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.fact-item strong {
  display: block;
  font-size: 0.98rem;
  font-weight: 700;
  color: rgb(var(--v-theme-on-surface));
}

.fact-divider {
  width: 1px;
  flex: 0 0 1px;
  background: rgba(var(--v-border-color), var(--v-border-opacity));
}

/* ============================================================
   SECCIÓN CONFIGURACIÓN
============================================================ */

.section-title {
  font-size: 1rem;
  font-weight: 700;
  color: rgb(var(--v-theme-on-surface));
}

.section-subtitle {
  margin-top: 3px;
  font-size: 0.84rem;
  color: rgba(var(--v-theme-on-surface), 0.62);
}

/* ============================================================
   RESUMEN DE CUOTA
============================================================ */

.payment-summary {
  display: grid;
  grid-template-columns: minmax(230px, 0.9fr) minmax(320px, 1.1fr);
  gap: 0;
  margin-top: 8px;
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 16px;
  background: rgb(var(--v-theme-surface));
}

.payment-main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 22px 24px;
  background: rgba(var(--v-theme-primary), 0.07);
  border-right: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.payment-label {
  margin-bottom: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: rgba(var(--v-theme-on-surface), 0.65);
}

.payment-amount {
  font-size: 1.8rem;
  line-height: 1.15;
  font-weight: 800;
  color: rgb(var(--v-theme-primary));
}

.payment-caption {
  margin-top: 7px;
  font-size: 0.82rem;
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.payment-side {
  padding: 13px 20px;
}

.payment-side-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 38px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.09);
}

.payment-side-row:last-child {
  border-bottom: 0;
}

.payment-side-row span {
  font-size: 0.82rem;
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.payment-side-row strong {
  text-align: right;
  font-size: 0.88rem;
  font-weight: 700;
  color: rgb(var(--v-theme-on-surface));
}

/* ============================================================
   DETALLE FINANCIERO
============================================================ */

.financial-detail {
  margin-top: 14px;
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 14px;
  background: rgb(var(--v-theme-surface));
}

.detail-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 15px 18px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.detail-row:last-child {
  border-bottom: 0;
}

.detail-row > div {
  min-width: 0;
}

.detail-row span {
  display: block;
  font-size: 0.86rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.detail-row small {
  display: block;
  margin-top: 2px;
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), 0.56);
}

.detail-row > strong {
  flex-shrink: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: rgb(var(--v-theme-on-surface));
}

.detail-row .total-value {
  font-size: 1.08rem;
  font-weight: 800;
  color: rgb(var(--v-theme-primary));
}

/* ============================================================
   COMENTARIO DEL PLAN
============================================================ */

.comentario-card {
  padding: 16px 18px;
  border: 1px solid rgba(var(--v-theme-info), 0.2);
  border-radius: 14px;
  background: rgba(var(--v-theme-info), 0.06);
}

.comentario-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 0.88rem;
  font-weight: 700;
  color: rgb(var(--v-theme-info));
}

.comentario-html {
  font-size: 0.84rem;
  line-height: 1.55;
  color: rgba(var(--v-theme-on-surface), 0.76);
}

.comentario-html :deep(p) {
  margin: 0 0 8px;
}

.comentario-html :deep(p:last-child) {
  margin-bottom: 0;
}

.comentario-html :deep(ul),
.comentario-html :deep(ol) {
  margin: 6px 0;
  padding-left: 20px;
}

/* ============================================================
   VALIDACIÓN
============================================================ */

.validation-alert {
  margin-top: 4px;
}

/* ============================================================
   RESPONSIVE
============================================================ */

@media (max-width: 959px) {
  .plan-facts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .fact-item {
    padding: 0;
  }

  .fact-divider {
    display: none;
  }

  .payment-summary {
    grid-template-columns: 1fr;
  }

  .payment-main {
    border-right: 0;
    border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  }
}

@media (max-width: 599px) {
  .plan-form {
    padding-bottom: 4px;
  }

  .plan-title {
    font-size: 1.15rem;
  }

  .plan-facts {
    grid-template-columns: 1fr;
    padding: 14px;
  }

  .fact-item {
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  }

  .fact-item:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }

  .payment-main {
    padding: 18px;
  }

  .payment-amount {
    font-size: 1.55rem;
  }

  .payment-side {
    padding: 10px 16px;
  }

  .payment-side-row {
    align-items: flex-start;
  }

  .detail-row {
    align-items: flex-start;
    padding: 14px 16px;
  }
}
</style>
