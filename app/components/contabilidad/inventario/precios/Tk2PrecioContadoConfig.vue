<template>
  <v-card class="contado-card" elevation="0">
    <div class="card-header">
      <div>
        <h3>Precio de contado</h3>
        <p>Configura costo, impuesto, ganancia, gastos y precio final.</p>
      </div>

      <v-btn
          color="primary"
          prepend-icon="mdi-content-save"
          :loading="loading"
          @click="guardar"
      >
        Guardar
      </v-btn>
    </div>

    <v-divider class="my-4" />

    <!-- ========================================================= -->
    <!-- RESUMEN -->
    <!-- ========================================================= -->

    <div class="summary-grid">
      <div>
        <span>Costo</span>
        <strong>L {{ money(form.precio_costo) }}</strong>
      </div>
      <div>
        <span>Impuesto del costo</span>
        <strong>
          L {{
            money(
                Number(form.precio_costo || 0) * 0.15
            )
          }}
        </strong>
      </div>

      <div>
        <span>Costo Total</span>
        <strong>
          L {{
            money(
                Number(form.precio_costo || 0) * 1.15
            )
          }}
        </strong>
      </div>
      <div>
        <span>Precio contado Con ISV</span>
        <strong>L {{ money(form.precio_contado) }}</strong>
      </div>
      <div>
        <span>Ganancia</span>
        <strong>L {{ money(form.ganancia) }}</strong>
      </div>

      <div>
        <span>Impuesto del Precio de Contado</span>
        <strong>L {{ money(montoImpuesto) }}</strong>
      </div>

    </div>

    <!-- ========================================================= -->
    <!-- FORMULARIO -->
    <!-- ========================================================= -->

    <v-row>

      <!-- ÚLTIMO COSTO -->

      <v-col cols="12" md="6" lg="4">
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

      <!-- PRECIO COSTO -->

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.precio_costo"
            label="Precio costo"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            :error-messages="errors.precio_costo"
        />
      </v-col>

      <!-- IMPUESTO -->

      <v-col cols="12" md="6" lg="4">
        <v-select
            v-model="form.impuesto_id"
            :items="impuestos"
            item-title="nombre"
            item-value="id"
            label="Impuesto"
            variant="outlined"
            density="comfortable"
            clearable
            hint="El impuesto se calcula sobre precio costo + ganancia."
            persistent-hint
        />
      </v-col>

      <!-- GASTOS ADMINISTRATIVOS -->

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.costos_administrativos"
            :label="esMotocicleta ? 'Gastos administrativos de crédito' : 'Gastos administrativos'"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            :hint="esMotocicleta ? 'Gasto administrativo para ventas a crédito.' : 'Este valor se suma al precio contado sin formar parte del precio gravado.'"
            persistent-hint
            :error-messages="errors.costos_administrativos"
        />
      </v-col>

      <!-- PORCENTAJE GANANCIA -->

      <v-col v-if="esMotocicleta" cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.gastos_administrativos_venta_contado"
            label="Gastos administrativos de contado"
            type="number"
            min="0"
            step="0.01"
            prefix="L"
            variant="outlined"
            density="comfortable"
            hint="Aplica al contado base y a promociones de contado. Los descuentos reducen este gasto."
            persistent-hint
            :error-messages="errors.gastos_administrativos_venta_contado"
        />
      </v-col>

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.procentaje_ganancia"
            label="Porcentaje ganancia"
            type="number"
            suffix="%"
            variant="outlined"
            density="comfortable"
            hint="Puedes definir el porcentaje y el sistema calculará la ganancia y precio final."
            persistent-hint
            :error-messages="errors.procentaje_ganancia"
            @update:model-value="onPorcentajeInput"
        />
      </v-col>

      <!-- GANANCIA -->

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.ganancia"
            label="Ganancia"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            hint="Puedes definir directamente la ganancia."
            persistent-hint
            :error-messages="errors.ganancia"
            @update:model-value="onGananciaInput"
        />
      </v-col>

      <!-- PRECIO GRAVADO -->

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.precio_gravado"
            label="Precio gravado"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            readonly
            hint="Precio costo + ganancia. No incluye gastos administrativos."
            persistent-hint
        />
      </v-col>

      <!-- PRECIO CONTADO MANUAL -->

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.precio_contado"
            label="Precio contado"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            hint="Puedes ingresar directamente el precio final. Se recalcularán ganancia, porcentaje e impuesto."
            persistent-hint
            :error-messages="errors.precio_contado"
            @update:model-value="onPrecioContadoInput"
        />
      </v-col>

      <!-- PRECIO ONLINE -->

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.precio_online"
            label="Precio online"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            hint="Déjalo vacío si no tendrá precio online."
            persistent-hint
        />
      </v-col>

      <!-- PORCENTAJE DESCUENTO -->

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.procentaje_descuento"
            label="Porcentaje descuento máximo"
            type="number"
            suffix="%"
            variant="outlined"
            density="comfortable"
            :error-messages="errors.procentaje_descuento"
        />
      </v-col>

      <!-- MÁXIMO DESCUENTO -->

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.maximo_descuento"
            label="Máximo descuento"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            readonly
            :error-messages="errors.maximo_descuento"
        />
      </v-col>

    </v-row>
  </v-card>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { Tk2PrecioType } from '@apptypes/api/inventario/ArticuloType'

/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const props = defineProps<{
  articulo: any
  precio: Tk2PrecioType | null
  impuestos: any[]
  ultimoPrecioCosto: number
  loading?: boolean
}>()

const esMotocicleta = computed(() => Number(props.articulo?.is_motocicleta) === 1)

/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits<{
  guardar: [data: any]
}>()

/*
|--------------------------------------------------------------------------
| ESTADO
|--------------------------------------------------------------------------
*/

const usarUltimoCosto = ref(false)

/*
|--------------------------------------------------------------------------
| MODO DE CÁLCULO
|--------------------------------------------------------------------------
|
| PORCENTAJE
|   El porcentaje de ganancia manda.
|
| GANANCIA
|   El valor monetario de la ganancia manda.
|
| CONTADO
|   El precio contado final manda.
|
*/

type ModoCalculo = 'PORCENTAJE' | 'GANANCIA' | 'CONTADO'

const modoCalculo = ref<ModoCalculo>('PORCENTAJE')

/*
|--------------------------------------------------------------------------
| BLOQUEO INTERNO
|--------------------------------------------------------------------------
|
| Evita que los watchers ejecuten cálculos mientras estamos cargando
| información inicial o modificando varios campos internamente.
|
*/

const calculando = ref(false)

/*
|--------------------------------------------------------------------------
| FORMULARIO
|--------------------------------------------------------------------------
*/

const form = reactive({
  id: null as number | null,
  articulo_id: null as number | null,
  user_id: null as number | null,
  impuesto_id: null as number | null,

  precio_costo: 0,
  costos_administrativos: 0,
  gastos_administrativos_venta_contado: 1000,

  precio_gravado: 0,

  procentaje_ganancia: 0,
  ganancia: 0,

  precio_contado: 0,

  precio_online: null as number | null,

  procentaje_descuento: 0,
  maximo_descuento: 0,

  estado: true,
})

const gastoParaPrecioContado = computed(() => Number(
  (esMotocicleta.value ? form.gastos_administrativos_venta_contado : form.costos_administrativos) || 0,
))

/*
|--------------------------------------------------------------------------
| ERRORES
|--------------------------------------------------------------------------
*/

const errors = reactive({
  precio_costo: '',
  costos_administrativos: '',
  gastos_administrativos_venta_contado: '',
  procentaje_ganancia: '',
  ganancia: '',
  precio_contado: '',
  procentaje_descuento: '',
  maximo_descuento: '',
})

/*
|--------------------------------------------------------------------------
| IMPUESTOS
|--------------------------------------------------------------------------
*/

const impuestos = computed(() => {
  return props.impuestos || []
})

const impuestoSeleccionado = computed(() => {
  return impuestos.value.find(
      (item: any) =>
          Number(item.id) === Number(form.impuesto_id)
  ) || null
})

/*
|--------------------------------------------------------------------------
| PORCENTAJE DEL IMPUESTO
|--------------------------------------------------------------------------
|
| IMPORTANTE:
|
| En tu estructura actual el impuesto parece venir como decimal.
|
| Ejemplo:
|
| 15% = 0.15
| 18% = 0.18
|
*/

const porcentajeImpuesto = computed(() => {
  const impuesto = impuestoSeleccionado.value

  return Number(
      impuesto?.porcentaje ??
      impuesto?.valor ??
      impuesto?.impuesto ??
      0
  )
})

/*
|--------------------------------------------------------------------------
| MONTO DEL IMPUESTO
|--------------------------------------------------------------------------
*/

const montoImpuesto = computed(() => {
  return redondear(
      Number(form.precio_gravado || 0) *
      Number(porcentajeImpuesto.value || 0)
  )
})

/*
|--------------------------------------------------------------------------
| CARGAR PRECIO
|--------------------------------------------------------------------------
*/

watch(
    () => props.precio,
    () => resetForm(),
    {
      immediate: true,
      deep: true,
    }
)

/*
|--------------------------------------------------------------------------
| USAR ÚLTIMO COSTO
|--------------------------------------------------------------------------
*/

watch(usarUltimoCosto, (value) => {
  if (!value) return

  form.precio_costo = Number(
      props.ultimoPrecioCosto || 0
  )

  recalcularSegunModo()
})

/*
|--------------------------------------------------------------------------
| CAMBIOS EN COSTO
|--------------------------------------------------------------------------
|
| Si cambia el costo, respetamos el último método utilizado.
|
| Si el usuario había escrito precio contado:
| mantenemos precio contado.
|
| Si había escrito porcentaje:
| mantenemos porcentaje.
|
| Si había escrito ganancia:
| mantenemos ganancia.
|
*/

watch(
    () => form.precio_costo,
    () => {
      if (calculando.value) return

      recalcularSegunModo()
    }
)

/*
|--------------------------------------------------------------------------
| CAMBIO EN GASTOS ADMINISTRATIVOS
|--------------------------------------------------------------------------
*/

watch(
    gastoParaPrecioContado,
    () => {
      if (calculando.value) return

      recalcularSegunModo()
    }
)

/*
|--------------------------------------------------------------------------
| CAMBIO DE IMPUESTO
|--------------------------------------------------------------------------
*/

watch(
    () => form.impuesto_id,
    () => {
      if (calculando.value) return

      recalcularSegunModo()
    }
)

/*
|--------------------------------------------------------------------------
| DESCUENTO
|--------------------------------------------------------------------------
*/

watch(
    () => form.procentaje_descuento,
    () => {
      if (calculando.value) return

      calcularDescuentoMaximo()
    }
)

/*
|--------------------------------------------------------------------------
| RESET
|--------------------------------------------------------------------------
*/

function resetForm() {
  calculando.value = true

  Object.assign(form, {
    id: props.precio?.id || null,

    articulo_id:
        props.articulo?.id || null,

    user_id:
        props.precio?.user_id || null,

    impuesto_id:
        props.precio?.impuesto_id || null,

    precio_costo:
        Number(
            props.precio?.precio_costo || 0
        ),

    costos_administrativos:
        Number(
            props.precio?.costos_administrativos || 0
        ),
    gastos_administrativos_venta_contado: Number(props.precio?.gastos_administrativos_venta_contado ?? 1000),

    precio_gravado:
        Number(
            props.precio?.precio_gravado || 0
        ),

    procentaje_ganancia:
        Number(
            props.precio?.procentaje_ganancia || 0
        ),

    ganancia:
        Number(
            props.precio?.ganancia || 0
        ),

    precio_contado:
        Number(
            props.precio?.precio_contado || 0
        ),

    precio_online:
        props.precio?.precio_online !== null &&
        props.precio?.precio_online !== undefined
            ? Number(props.precio.precio_online)
            : null,

    procentaje_descuento:
        Number(
            props.precio?.procentaje_descuento || 0
        ),

    maximo_descuento:
        Number(
            props.precio?.maximo_descuento || 0
        ),

    estado:
        props.precio?.estado ?? true,
  })

  usarUltimoCosto.value = false

  /*
   * Al cargar un registro existente dejamos porcentaje
   * como modo inicial.
   *
   * Esto mantiene el comportamiento que ya tenías.
   */

  modoCalculo.value = 'PORCENTAJE'

  calculando.value = false

  /*
   * Si existe información guardada, no necesitamos
   * destruir el precio contado recibido.
   *
   * Solo recalculamos descuento.
   */

  calcularDescuentoMaximo()
}

/*
|--------------------------------------------------------------------------
| INPUT PORCENTAJE
|--------------------------------------------------------------------------
*/

function onPorcentajeInput() {
  if (calculando.value) return

  modoCalculo.value = 'PORCENTAJE'

  calcularDesdePorcentaje()
}

/*
|--------------------------------------------------------------------------
| INPUT GANANCIA
|--------------------------------------------------------------------------
*/

function onGananciaInput() {
  if (calculando.value) return

  modoCalculo.value = 'GANANCIA'

  calcularDesdeGanancia()
}

/*
|--------------------------------------------------------------------------
| INPUT PRECIO CONTADO
|--------------------------------------------------------------------------
*/

function onPrecioContadoInput() {
  if (calculando.value) return

  modoCalculo.value = 'CONTADO'

  calcularDesdePrecioContado()
}

/*
|--------------------------------------------------------------------------
| RECALCULAR SEGÚN EL ÚLTIMO CAMPO UTILIZADO
|--------------------------------------------------------------------------
*/

function recalcularSegunModo() {
  if (calculando.value) return

  switch (modoCalculo.value) {

    case 'CONTADO':
      calcularDesdePrecioContado()
      break

    case 'GANANCIA':
      calcularDesdeGanancia()
      break

    case 'PORCENTAJE':
    default:
      calcularDesdePorcentaje()
      break
  }
}

/*
|--------------------------------------------------------------------------
| CALCULAR DESDE PORCENTAJE
|--------------------------------------------------------------------------
|
| Ejemplo:
|
| costo = 1,000
| porcentaje ganancia = 20%
|
| ganancia = 200
| precio gravado = 1,200
|
| impuesto 15%:
| 1,200 × 0.15 = 180
|
| contado:
| 1,200 + 180 + gastos
|
*/

function calcularDesdePorcentaje() {
  if (calculando.value) return

  calculando.value = true

  limpiarErrores()
  normalizarMinimos()

  const costo =
      Number(form.precio_costo || 0)

  const gastos = gastoParaPrecioContado.value

  const porcentaje =
      Number(form.procentaje_ganancia || 0)

  const impuesto =
      Number(porcentajeImpuesto.value || 0)

  /*
   * Ganancia
   */

  form.ganancia = redondear(
      costo * (porcentaje / 100)
  )

  /*
   * Precio gravado
   */

  form.precio_gravado = redondear(
      costo + form.ganancia
  )

  /*
   * Monto impuesto
   */

  const impuestoCalculado = redondear(
      form.precio_gravado * impuesto
  )

  /*
   * Precio contado
   */

  form.precio_contado = redondear(
      form.precio_gravado +
      impuestoCalculado +
      gastos
  )

  calcularDescuentoMaximo()

  calculando.value = false
}

/*
|--------------------------------------------------------------------------
| CALCULAR DESDE GANANCIA
|--------------------------------------------------------------------------
|
| Aquí el usuario decide exactamente cuánto quiere ganar.
|
*/

function calcularDesdeGanancia() {
  if (calculando.value) return

  calculando.value = true

  limpiarErrores()
  normalizarMinimos()

  const costo =
      Number(form.precio_costo || 0)

  const gastos = gastoParaPrecioContado.value

  const ganancia =
      Number(form.ganancia || 0)

  const impuesto =
      Number(porcentajeImpuesto.value || 0)

  /*
   * Porcentaje de ganancia
   */

  form.procentaje_ganancia =
      costo > 0
          ? redondear(
              (ganancia / costo) * 100
          )
          : 0

  /*
   * Precio gravado
   */

  form.precio_gravado = redondear(
      costo + ganancia
  )

  /*
   * Impuesto
   */

  const impuestoCalculado = redondear(
      form.precio_gravado * impuesto
  )

  /*
   * Precio contado
   */

  form.precio_contado = redondear(
      form.precio_gravado +
      impuestoCalculado +
      gastos
  )

  calcularDescuentoMaximo()

  calculando.value = false
}

/*
|--------------------------------------------------------------------------
| CALCULAR DESDE PRECIO CONTADO
|--------------------------------------------------------------------------
|
| ESTA ES LA NUEVA FUNCIÓN IMPORTANTE.
|
| El usuario escribe directamente:
|
| Precio contado = L 2,000
|
| Entonces calculamos hacia atrás.
|
| Fórmula:
|
| precioSinGastos =
| precioContado - gastos
|
| precioGravado =
| precioSinGastos / (1 + impuesto)
|
| ganancia =
| precioGravado - costo
|
| porcentajeGanancia =
| ganancia / costo × 100
|
*/

function calcularDesdePrecioContado() {
  if (calculando.value) return

  calculando.value = true

  limpiarErrores()
  normalizarMinimos()

  const costo =
      Number(form.precio_costo || 0)

  const gastos = gastoParaPrecioContado.value

  const contado =
      Number(form.precio_contado || 0)

  const impuesto =
      Number(porcentajeImpuesto.value || 0)

  /*
   * Primero quitamos gastos administrativos.
   *
   * Los gastos administrativos NO forman parte
   * del precio gravado.
   */

  const precioSinGastos = Math.max(
      contado - gastos,
      0
  )

  /*
   * Quitamos el impuesto incluido en el precio final.
   *
   * Ejemplo:
   *
   * 2000 / 1.15
   */

  const divisor = 1 + impuesto

  const precioGravado =
      divisor > 0
          ? precioSinGastos / divisor
          : precioSinGastos

  form.precio_gravado =
      redondear(precioGravado)

  /*
   * Ganancia
   */

  form.ganancia = redondear(
      form.precio_gravado - costo
  )

  /*
   * Permitimos detectar un precio inválido.
   *
   * No convertimos silenciosamente la ganancia
   * negativa a cero porque necesitamos que validar()
   * pueda informar el problema.
   */

  /*
   * Porcentaje
   */

  form.procentaje_ganancia =
      costo > 0
          ? redondear(
              (form.ganancia / costo) * 100
          )
          : 0

  /*
   * Descuento
   */

  calcularDescuentoMaximo()

  calculando.value = false
}

/*
|--------------------------------------------------------------------------
| DESCUENTO MÁXIMO
|--------------------------------------------------------------------------
*/

function calcularDescuentoMaximo() {
  const porcentaje =
      Math.max(
          Number(form.procentaje_descuento || 0),
          0
      )

  const contado =
      Math.max(
          Number(form.precio_contado || 0),
          0
      )

  form.maximo_descuento = redondear(
      contado * (porcentaje / 100)
  )
}

/*
|--------------------------------------------------------------------------
| NORMALIZAR VALORES
|--------------------------------------------------------------------------
*/

function normalizarMinimos() {
  form.precio_costo =
      Math.max(
          Number(form.precio_costo || 0),
          0
      )

  form.costos_administrativos =
      Math.max(
          Number(form.costos_administrativos || 0),
          0
      )

  form.procentaje_descuento =
      Math.max(
          Number(form.procentaje_descuento || 0),
          0
      )

  form.maximo_descuento =
      Math.max(
          Number(form.maximo_descuento || 0),
          0
      )

  /*
   * NO normalizamos ganancia ni porcentaje de ganancia
   * aquí porque cuando el usuario escribe manualmente
   * un precio contado demasiado bajo necesitamos poder
   * detectar el valor negativo y mostrar el error.
   */

  if (form.precio_online !== null) {
    form.precio_online =
        Math.max(
            Number(form.precio_online || 0),
            0
        )
  }
}

/*
|--------------------------------------------------------------------------
| VALIDAR
|--------------------------------------------------------------------------
*/

function validar() {
  limpiarErrores()

  let ok = true

  if (Number(form.precio_costo) < 0) {
    errors.precio_costo =
        'El precio costo no puede ser menor a 0.'

    ok = false
  }

  if (Number(form.costos_administrativos) < 0) {
    errors.costos_administrativos =
        'Los gastos administrativos no pueden ser menores a 0.'

    ok = false
  }

  const gastoContado = Number(form.gastos_administrativos_venta_contado)
  if (esMotocicleta.value && (String(form.gastos_administrativos_venta_contado).trim() === '' ||
      !Number.isFinite(gastoContado) || gastoContado < 0 || gastoContado > 9999999999.99)) {
    errors.gastos_administrativos_venta_contado = 'Ingresa un gasto de contado válido, desde L 0.00.'
    ok = false
  }

  if (Number(form.procentaje_ganancia) < 0) {
    errors.procentaje_ganancia =
        'El precio contado ingresado genera un porcentaje de ganancia negativo.'

    ok = false
  }

  if (Number(form.ganancia) < 0) {
    errors.ganancia =
        'El precio contado ingresado no permite cubrir el costo del artículo.'

    errors.precio_contado =
        'El precio contado es demasiado bajo para cubrir costo e impuesto.'

    ok = false
  }

  if (
      Number(form.precio_contado) <
      Number(form.precio_costo)
  ) {
    errors.precio_contado =
        'El precio contado no puede ser menor al precio costo.'

    ok = false
  }

  if (Number(form.procentaje_descuento) < 0) {
    errors.procentaje_descuento =
        'El porcentaje de descuento no puede ser menor a 0.'

    ok = false
  }

  if (Number(form.maximo_descuento) < 0) {
    errors.maximo_descuento =
        'El descuento máximo no puede ser menor a 0.'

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
  errors.precio_costo = ''
  errors.costos_administrativos = ''
  errors.gastos_administrativos_venta_contado = ''
  errors.procentaje_ganancia = ''
  errors.ganancia = ''
  errors.precio_contado = ''
  errors.procentaje_descuento = ''
  errors.maximo_descuento = ''
}

/*
|--------------------------------------------------------------------------
| GUARDAR
|--------------------------------------------------------------------------
|
| IMPORTANTE:
|
| Aquí YA NO llamamos calcularDesdePorcentaje().
|
| De hacerlo, destruiríamos el precio contado escrito
| manualmente por el usuario.
|
*/

function guardar() {
  limpiarErrores()

  /*
   * Hacemos un último cálculo según el modo activo.
   */

  switch (modoCalculo.value) {

    case 'CONTADO':
      calcularDesdePrecioContado()
      break

    case 'GANANCIA':
      calcularDesdeGanancia()
      break

    case 'PORCENTAJE':
    default:
      calcularDesdePorcentaje()
      break
  }

  if (!validar()) return

  emit('guardar', {
    impuesto_id:
    form.impuesto_id,

    precio_costo:
        redondear(form.precio_costo),

    costos_administrativos:
        redondear(form.costos_administrativos),
    ...(esMotocicleta.value && {
      gastos_administrativos_venta_contado: redondear(form.gastos_administrativos_venta_contado),
    }),

    precio_gravado:
        redondear(form.precio_gravado),

    procentaje_ganancia:
        redondear(form.procentaje_ganancia),

    ganancia:
        redondear(form.ganancia),

    precio_contado:
        redondear(form.precio_contado),

    precio_online:
        form.precio_online !== null
            ? redondear(form.precio_online)
            : null,

    procentaje_descuento:
        redondear(form.procentaje_descuento),

    maximo_descuento:
        redondear(form.maximo_descuento),

    estado:
    form.estado,
  })
}

/*
|--------------------------------------------------------------------------
| FORMATO MONEDA
|--------------------------------------------------------------------------
*/

function money(value: number | null) {
  return Number(value || 0).toLocaleString(
      'es-HN',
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

function redondear(value: number) {
  return (
      Math.round(
          Number(value || 0) * 100
      ) / 100
  )
}
</script>

<style scoped>
.contado-card {
  width: 100%;
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 20px;
}

/* =========================================================
   HEADER
========================================================= */

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.card-header h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  color: #1f2937;
}

.card-header p {
  margin: 6px 0 0;
  color: #64748b;
  font-size: 14px;
}

/* =========================================================
   RESUMEN
========================================================= */

.summary-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 22px;
}

.summary-grid div {
  flex: 1 1 220px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 14px;
}

.summary-grid span {
  display: block;
  font-size: 12px;
  color: #64748b;
}

.summary-grid strong {
  display: block;
  margin-top: 6px;
  font-size: 18px;
  color: #1f2937;
}

/* =========================================================
   ÚLTIMO COSTO
========================================================= */

.ultimo-box {
  min-height: 58px;
  border: 1px solid #cfd8dc;
  border-radius: 10px;
  padding: 8px 12px;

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
  font-size: 15px;
  color: #1f2937;
}

/* =========================================================
   TABLET
========================================================= */

@media (max-width: 960px) {
  .contado-card {
    padding: 16px;
  }

  .card-header {
    flex-direction: column;
  }

  .card-header .v-btn {
    width: 100%;
  }
}

/* =========================================================
   MOBILE
========================================================= */

@media (max-width: 600px) {
  .contado-card {
    padding: 14px;
    border-radius: 14px;
  }

  .summary-grid {
    display: grid;
    grid-template-columns: 1fr;
  }

  .summary-grid div {
    flex: unset;
  }
}
</style>
