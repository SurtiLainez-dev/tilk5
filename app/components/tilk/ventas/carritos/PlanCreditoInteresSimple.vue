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

    <v-alert
        type="info"
        variant="tonal"
        class="mt-5"
    >
      La cuota se recalcula según el saldo a financiar, la tasa de interés,
      el plazo seleccionado y el periodo de pago.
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
import {
  computed,
  reactive,
  watch,
} from 'vue'

/*
 * AJUSTA SOLAMENTE ESTA RUTA
 * si tu helper está ubicado en otra carpeta.
 */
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
| HELPER DE FINANCIAMIENTO
|--------------------------------------------------------------------------
*/

const {
  calcularCuota,
  calcularTasaMensual,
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
  plazo_meses: 2,
  periodo_pago: 'MENSUAL',
})

const errors = reactive({
  prima_cliente: '',
  plazo_meses: '',
})

/*
|--------------------------------------------------------------------------
| DATOS DEL ARTÍCULO / PLAN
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
  return Number(
      props.item?.cantidad
      ?? 1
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

const plazoMaximo = computed(() => {
  return Number(
      props.plan?.plazo_meses
      ?? 2
  )
})

/*
 * Si tu tabla guarda:
 *
 * SIMPLE_MENSUAL
 * EFECTIVA_MENSUAL
 *
 * lo respetamos.
 *
 * Si no viene nada, usamos SIMPLE_MENSUAL.
 */
const tipoTasa = computed<
    TipoTasaFinanciamiento
>(() => {
  const value = String(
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
| Precio final - prima cliente.
|
| Ejemplo:
|
| 14,695.06
| -2,204.26
| ----------
| 12,490.80
|--------------------------------------------------------------------------
*/

const saldoFinanciar = computed(() => {
  return Math.max(
      round(
          precioFinal.value -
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
| CANTIDAD DE CUOTAS
|--------------------------------------------------------------------------
*/

const cantidadCuotas = computed(() => {
  const meses = Number(
      form.plazo_meses || 0
  )

  if (meses <= 0) {
    return 0
  }

  if (
      form.periodo_pago ===
      'SEMANAL'
  ) {
    return meses * 4
  }

  if (
      form.periodo_pago ===
      'QUINCENAL'
  ) {
    return meses * 2
  }

  return meses
})

/*
|--------------------------------------------------------------------------
| RESULTADO FINANCIAMIENTO
|--------------------------------------------------------------------------
|
| Para MENSUAL usamos EXACTAMENTE el helper
| con el que se creó el plan.
|
| Por eso:
|
| precio 14,695.06
| prima   2,204.26
| saldo  12,490.80
| tasa   82%
| meses  12
|
| vuelve a producir aproximadamente:
|
| cuota = 1,558.68
|--------------------------------------------------------------------------
*/

const resultadoFinanciamiento =
    computed(() => {
      const precio =
          Number(
              precioFinal.value
              || 0
          )

      const prima =
          Number(
              form.prima_cliente
              || 0
          )

      const tasaAnual =
          Number(
              tasaInteresAnual.value
              || 0
          )

      const meses =
          Number(
              form.plazo_meses
              || 0
          )

      /*
       * -----------------------------------
       * MENSUAL
       * -----------------------------------
       *
       * Usamos exactamente:
       *
       * useFinanciamiento().calcularCuota()
       */
      if (
          form.periodo_pago ===
          'MENSUAL'
      ) {
        return calcularCuota({
          precioFinal:
          precio,

          prima,

          tasaInteresAnual:
          tasaAnual,

          plazoMeses:
          meses,

          tipoTasa:
          tipoTasa.value,
        })
      }

      /*
       * -----------------------------------
       * QUINCENAL / SEMANAL
       * -----------------------------------
       *
       * Partimos de la MISMA tasa mensual
       * calculada por el helper.
       */

      const saldo =
          round(
              precio - prima
          )

      if (
          precio <= 0 ||
          prima < 0 ||
          prima >= precio ||
          meses <= 0 ||
          tasaAnual < 0
      ) {
        return {
          ok: false,
          message:
              'Los datos del financiamiento no son válidos.',

          precioFinal:
              round(precio),

          prima:
              round(prima),

          saldoFinanciar:
              0,

          tasaInteresAnual:
              round(tasaAnual),

          tasaMensual:
              0,

          plazoMeses:
          meses,

          cuota:
              0,

          totalAPagar:
              0,

          totalInteres:
              0,
        }
      }

      const tasaMensualDecimal =
          calcularTasaMensual(
              tasaAnual,
              tipoTasa.value
          )

      /*
       * El proyecto está considerando:
       *
       * 1 mes = 2 quincenas
       * 1 mes = 4 semanas
       */
      const periodosPorMes =
          form.periodo_pago ===
          'QUINCENAL'
              ? 2
              : 4

      const numeroPagos =
          meses *
          periodosPorMes

      /*
       * Convertimos la tasa mensual
       * a tasa por periodo.
       */
      const tasaPeriodo =
          tasaMensualDecimal /
          periodosPorMes

      let cuota = 0

      if (
          saldo <= 0 ||
          numeroPagos <= 0
      ) {
        cuota = 0
      } else if (
          tasaPeriodo <= 0
      ) {
        cuota =
            saldo /
            numeroPagos
      } else {
        cuota =
            (
                saldo *
                tasaPeriodo
            ) /
            (
                1 -
                Math.pow(
                    1 + tasaPeriodo,
                    -numeroPagos
                )
            )
      }

      cuota =
          round(cuota)

      const totalAPagar =
          round(
              prima +
              cuota *
              numeroPagos
          )

      const totalInteres =
          round(
              totalAPagar -
              precio
          )

      return {
        ok: true,
        message: null,

        precioFinal:
            round(precio),

        prima:
            round(prima),

        saldoFinanciar:
        saldo,

        tasaInteresAnual:
            round(tasaAnual),

        tasaMensual:
            round(
                tasaMensualDecimal *
                100,
                6
            ),

        plazoMeses:
        meses,

        cuota,

        totalAPagar,

        totalInteres,
      }
    })

/*
|--------------------------------------------------------------------------
| CUOTA
|--------------------------------------------------------------------------
*/

const cuotaPeriodo = computed(() => {
  return round(
      resultadoFinanciamiento.value
          ?.cuota
      ?? 0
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
| TOTAL CRÉDITO
|--------------------------------------------------------------------------
|
| totalAPagar del helper ya incluye:
|
| prima + todas las cuotas
|
| Luego multiplicamos por la cantidad
| del mismo artículo.
|--------------------------------------------------------------------------
*/

const totalCredito = computed(() => {
  return round(
      Number(
          resultadoFinanciamiento.value
              ?.totalAPagar
          ?? 0
      ) *
      cantidad.value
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
          plazoMaximo.value > 1
              ? plazoMaximo.value
              : 2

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
| RECALCULAR AUTOMÁTICAMENTE
|--------------------------------------------------------------------------
|
| Si cambia:
|
| prima
| plazo
| periodo
|
| los computed recalculan:
|
| saldo
| cuota
| interés
| total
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
| NORMALIZACIÓN
|--------------------------------------------------------------------------
*/

function normalizarCampos() {
  if (
      Number(
          form.prima_cliente || 0
      ) < 0
  ) {
    form.prima_cliente = 0
  }

  if (
      Number(
          form.prima_cliente || 0
      ) >= precioFinal.value
  ) {
    form.prima_cliente =
        Math.max(
            precioFinal.value - 1,
            0
        )
  }

  if (
      Number(
          form.plazo_meses || 0
      ) >
      plazoMaximo.value
  ) {
    form.plazo_meses =
        plazoMaximo.value
  }

  if (
      Number(
          form.plazo_meses || 0
      ) < 2
  ) {
    form.plazo_meses = 2
  }
}

function normalizarPlazo() {
  normalizarCampos()
  validar()
}

/*
|--------------------------------------------------------------------------
| SELECCIONAR
|--------------------------------------------------------------------------
*/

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
            props.item?.articulo
                ?.codigo_sistema
            ?? null,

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

        plazo_meses:
            Number(
                form.plazo_meses
                || 2
            ),

        cant_meses:
            Number(
                form.plazo_meses
                || 2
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

        /*
         * Opcional, pero útil para
         * conservar qué tipo de tasa
         * utilizamos.
         */
        tipo_tasa:
        tipoTasa.value,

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

  if (updateErrors) {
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

  const cuota =
      Number(
          cuotaPeriodo.value
          || 0
      )

  /*
   * PLAZO
   */
  if (
      plazo <= 1
  ) {
    if (updateErrors) {
      errors.plazo_meses =
          'El plazo debe ser mayor a 1 mes.'
    }

    ok = false
  }

  if (
      plazo >
      plazoMaximo.value
  ) {
    if (updateErrors) {
      errors.plazo_meses =
          'No puede superar el plazo máximo del plan.'
    }

    ok = false
  }

  /*
   * PRIMA MÍNIMA
   */
  if (
      prima <
      primaSugerida.value
  ) {
    if (updateErrors) {
      errors.prima_cliente =
          'La prima no puede ser menor a la prima sugerida.'
    }

    ok = false
  }

  /*
   * PRIMA >= CUOTA
   */
  if (
      prima < cuota
  ) {
    if (updateErrors) {
      errors.prima_cliente =
          'La prima no puede ser menor que la cuota por periodo.'
    }

    ok = false
  }

  /*
   * PRIMA NO PUEDE CUBRIR
   * TODO EL PRECIO.
   */
  if (
      prima >=
      precioFinal.value
  ) {
    if (updateErrors) {
      errors.prima_cliente =
          'La prima no puede ser igual o mayor al precio final.'
    }

    ok = false
  }

  /*
   * HELPER FINANCIERO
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
| LIMPIAR ERRORES
|--------------------------------------------------------------------------
*/

function limpiarErrores() {
  errors.prima_cliente = ''
  errors.plazo_meses = ''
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
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
  )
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
