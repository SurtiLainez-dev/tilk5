<template>
  <v-dialog
      :model-value="modelValue"
      max-width="980"
      persistent
      scrollable
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card class="modal-card" elevation="0">
      <div class="modal-header">
        <div>
          <h3>Plan de pago de cuotas niveladas</h3>
          <p>Configura un plan con prima y cuotas iguales.</p>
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
        <!-- Nombre -->
        <v-col cols="12" md="6">
          <v-text-field
              v-model="form.nombre"
              label="Nombre del plan"
              variant="outlined"
              density="comfortable"
              :error-messages="errors.nombre"
          />
        </v-col>

        <!-- Precio contado -->
        <v-col cols="12" md="6">
          <v-text-field
              :model-value="money(precioContadoBase)"
              label="Precio de contado del artículo"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <!-- Precio final -->
        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.precio_final"
              label="Precio final del plan"
              type="number"
              min="0"
              step="0.01"
              prefix="L"
              variant="outlined"
              density="comfortable"
              clearable
              :error-messages="errors.precio_final"
              hint="Si lo ingresas, la cuota se calcula automáticamente."
              persistent-hint
          />
        </v-col>

        <!-- Prima -->
        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.prima"
              label="Prima"
              type="number"
              min="0"
              step="0.01"
              prefix="L"
              variant="outlined"
              density="comfortable"
              :error-messages="errors.prima"
          />
        </v-col>

        <!-- Monto a financiar -->
        <v-col cols="12" md="4">
          <v-text-field
              :model-value="money(montoAFinanciar)"
              label="Monto a financiar"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <!-- Plazo -->
        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.plazo_meses"
              label="Plazo en meses"
              type="number"
              min="1"
              variant="outlined"
              density="comfortable"
              :error-messages="errors.plazo_meses"
          />
        </v-col>

        <!-- Frecuencia -->
        <v-col cols="12" md="4">
          <v-select
              v-model="form.frecuencia"
              :items="frecuencias"
              label="Frecuencia de simulación"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <!-- Cantidad cuotas -->
        <v-col cols="12" md="4">
          <v-text-field
              :model-value="cantidadCuotasCalculada"
              label="Cantidad de cuotas"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <!-- Cuota -->
        <v-col cols="12" md="4">
          <v-text-field
              :model-value="valorCuotaCampo"
              label="Valor de cada cuota"
              type="number"
              min="0"
              step="0.01"
              prefix="L"
              variant="outlined"
              density="comfortable"
              :readonly="tienePrecioFinalManual"
              :error-messages="errors.cuota"
              :hint="
                tienePrecioFinalManual
                  ? 'Calculada automáticamente según precio final, prima y cuotas.'
                  : 'Ingresa el valor de cada cuota.'
              "
              persistent-hint
              @update:model-value="actualizarCuota"
          />
        </v-col>

        <!-- Fecha final -->
        <v-col cols="12" md="4">
          <v-text-field
              v-model="form.fecha_fin"
              label="Fecha final de vigencia"
              type="date"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <!-- Sucursales -->
        <v-col cols="12">
          <v-text-field
              v-model="sucursalesText"
              label="Sucursales permitidas"
              variant="outlined"
              density="comfortable"
              hint="IDs separados por coma. Ejemplo: 1,2,3. Déjalo vacío para todas las sucursales."
              persistent-hint
          />
        </v-col>

        <!-- Comentario -->
        <v-col cols="12">
          <div class="editor-wrapper">
            <QuillEditor
                v-model:content="form.comentario"
                content-type="html"
                theme="snow"
                toolbar="essential"
                class="editor-comentario"
            />
          </div>
        </v-col>

        <!-- Simulación -->
        <v-col cols="12">
          <div class="simulacion-box">
            <div class="simulacion-header">
              <div>
                <h4>Simulación de cuotas niveladas</h4>

                <p>
                  Prima L {{ money(form.prima) }} ·
                  {{ cantidadCuotasCalculada }}
                  cuotas de L {{ money(cuotaCalculada) }} ·
                  {{ form.plazo_meses }} meses ·
                  {{ frecuenciaLabel }}
                </p>
              </div>

              <v-chip color="primary" variant="tonal">
                Total: L {{ money(precioFinalCalculado) }}
              </v-chip>
            </div>

            <div class="simulacion-table">
              <table>
                <thead>
                <tr>
                  <th>#</th>
                  <th>Fecha estimada</th>
                  <th>Concepto</th>
                  <th>Pago</th>
                  <th>Saldo</th>
                </tr>
                </thead>

                <tbody>
                <tr
                    v-for="item in simulacionPagos"
                    :key="item.key"
                >
                  <td>{{ item.numero }}</td>
                  <td>{{ item.fecha }}</td>
                  <td>{{ item.concepto }}</td>
                  <td>L {{ money(item.pago) }}</td>
                  <td>L {{ money(item.saldo) }}</td>
                </tr>

                <tr v-if="!simulacionPagos.length">
                  <td colspan="5" class="empty-row">
                    Coloca precio, prima y plazo para ver la simulación.
                  </td>
                </tr>
                </tbody>
              </table>
            </div>
          </div>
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

import type {
  Tk2PrecioType,
  Tk2PrecioPlanType,
} from '@apptypes/api/inventario/ArticuloType'

import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

type FrecuenciaPago =
    | 'SEMANAL'
    | 'QUINCENAL'
    | 'MENSUAL'

const props = defineProps<{
  modelValue: boolean
  precio: Tk2PrecioType | null
  planBase?: Tk2PrecioPlanType | null
  loading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  guardar: [data: any]
}>()

const frecuencias = [
  {
    title: 'Semanal',
    value: 'SEMANAL',
  },
  {
    title: 'Quincenal',
    value: 'QUINCENAL',
  },
  {
    title: 'Mensual',
    value: 'MENSUAL',
  },
]

const sucursalesText = ref('')

const form = reactive({
  nombre: 'Cuotas niveladas',

  /*
   * Puede quedar en null.
   *
   * Si tiene valor:
   * precio final -> calcula cuota.
   *
   * Si está vacío:
   * cuota -> calcula precio final.
   */
  precio_final: null as number | null,

  prima: 0,
  cuota: 0,
  plazo_meses: 2,

  frecuencia: 'MENSUAL' as FrecuenciaPago,

  fecha_fin: null as string | null,

  sucursales: null as number[] | null,

  comentario: '',

  estado: true,
})

const errors = reactive({
  nombre: '',
  precio_final: '',
  prima: '',
  plazo_meses: '',
  cuota: '',
})

/*
 * =========================================================
 * PRECIO CONTADO ACTIVO
 * =========================================================
 */

const precioContadoBase = computed(() => {
  return Number(
      props.precio?.precio_contado || 0
  )
})

/*
 * =========================================================
 * CANTIDAD DE CUOTAS
 * =========================================================
 */

const cantidadCuotasCalculada = computed(() => {
  const meses = Number(
      form.plazo_meses || 0
  )

  if (meses <= 0) {
    return 0
  }

  if (form.frecuencia === 'SEMANAL') {
    return meses * 4
  }

  if (form.frecuencia === 'QUINCENAL') {
    return meses * 2
  }

  return meses
})

/*
 * =========================================================
 * PRECIO FINAL MANUAL
 * =========================================================
 *
 * Si el campo tiene un valor > 0, consideramos que
 * el usuario quiere fijar el total del plan.
 */

const tienePrecioFinalManual = computed(() => {
  return (
      form.precio_final !== null &&
      form.precio_final !== undefined &&
      form.precio_final !== '' as any &&
      Number(form.precio_final) > 0
  )
})

/*
 * =========================================================
 * CUOTA CALCULADA
 * =========================================================
 *
 * MODO 1:
 *
 * Si existe precio final:
 *
 * cuota =
 * (precio final - prima) / cantidad cuotas
 *
 *
 * MODO 2:
 *
 * Si NO existe precio final:
 *
 * utilizamos la cuota escrita manualmente.
 */

const cuotaCalculada = computed(() => {
  const cantidadCuotas = Number(
      cantidadCuotasCalculada.value || 0
  )

  if (cantidadCuotas <= 0) {
    return 0
  }

  if (tienePrecioFinalManual.value) {
    const precioFinal = Number(
        form.precio_final || 0
    )

    const prima = Number(
        form.prima || 0
    )

    const montoCredito = Math.max(
        precioFinal - prima,
        0
    )

    return redondear(
        montoCredito / cantidadCuotas
    )
  }

  return redondear(
      Number(form.cuota || 0)
  )
})

/*
 * Valor que mostramos en el campo cuota.
 */

const valorCuotaCampo = computed(() => {
  if (tienePrecioFinalManual.value) {
    return cuotaCalculada.value
  }

  return form.cuota
})

/*
 * =========================================================
 * PRECIO FINAL CALCULADO
 * =========================================================
 *
 * Si existe precio final manual:
 * respetamos ese precio.
 *
 * Si está vacío:
 *
 * precio final =
 * prima + (cantidad cuotas × cuota)
 */

const precioFinalCalculado = computed(() => {
  if (tienePrecioFinalManual.value) {
    return redondear(
        Number(form.precio_final || 0)
    )
  }

  const prima = Number(
      form.prima || 0
  )

  const cantidadCuotas = Number(
      cantidadCuotasCalculada.value || 0
  )

  const cuota = Number(
      form.cuota || 0
  )

  return redondear(
      prima +
      (
          cantidadCuotas *
          cuota
      )
  )
})

/*
 * =========================================================
 * MONTO A FINANCIAR
 * =========================================================
 */

const montoAFinanciar = computed(() => {
  return redondear(
      Math.max(
          Number(precioFinalCalculado.value || 0) -
          Number(form.prima || 0),
          0
      )
  )
})

/*
 * =========================================================
 * FRECUENCIA
 * =========================================================
 */

const frecuenciaLabel = computed(() => {
  if (form.frecuencia === 'SEMANAL') {
    return 'Semanal'
  }

  if (form.frecuencia === 'QUINCENAL') {
    return 'Quincenal'
  }

  return 'Mensual'
})

/*
 * =========================================================
 * SIMULACIÓN
 * =========================================================
 */

const simulacionPagos = computed(() => {
  const rows: Array<{
    key: string
    numero: string | number
    fecha: string
    concepto: string
    pago: number
    saldo: number
  }> = []

  const totalPagos = Number(
      cantidadCuotasCalculada.value || 0
  )

  const prima = Number(
      form.prima || 0
  )

  const cuota = Number(
      cuotaCalculada.value || 0
  )

  const precioFinal = Number(
      precioFinalCalculado.value || 0
  )

  if (precioFinal <= 0) {
    return rows
  }

  const inicio = limpiarFecha(
      new Date()
  )

  /*
   * El saldo de crédito NO incluye la prima.
   */
  const totalCredito = redondear(
      Math.max(
          precioFinal - prima,
          0
      )
  )

  if (prima > 0) {
    rows.push({
      key: 'prima',
      numero: 'P',
      fecha: formatDateDisplay(inicio),
      concepto: 'Prima',
      pago: redondear(prima),
      saldo: totalCredito,
    })
  }

  if (
      totalPagos <= 0 ||
      cuota <= 0
  ) {
    return rows
  }

  let saldo = totalCredito

  for (
      let i = 1;
      i <= totalPagos;
      i++
  ) {
    const fecha = sumarFecha(
        inicio,
        i,
        form.frecuencia
    )

    /*
     * En la última cuota forzamos el saldo a cero
     * para evitar residuos por redondeo.
     */
    if (i === totalPagos) {
      saldo = 0
    } else {
      saldo = redondear(
          Math.max(
              saldo - cuota,
              0
          )
      )
    }

    rows.push({
      key: `cuota-${i}`,
      numero: i,
      fecha: formatDateDisplay(fecha),
      concepto: 'Cuota',
      pago: cuota,
      saldo,
    })
  }

  return rows
})

/*
 * =========================================================
 * ABRIR MODAL
 * =========================================================
 */

watch(
    () => props.modelValue,
    (value) => {
      if (value) {
        resetForm()
      }
    },
    {
      immediate: true,
    }
)

/*
 * =========================================================
 * RESET / CARGAR PLAN ANTERIOR
 * =========================================================
 */

function resetForm() {
  const plan = props.planBase

  /*
   * =============================================
   * CREAR PLAN SIMILAR
   * =============================================
   */

  if (plan) {
    form.nombre =
        plan.nombre ||
        'Cuotas niveladas'

    /*
     * Traemos el precio final anterior.
     */
    form.precio_final =
        Number(plan.precio_final || 0) > 0
            ? Number(plan.precio_final)
            : null

    /*
     * Prima anterior.
     */
    form.prima = Number(
        plan.prima || 0
    )

    /*
     * Guardamos también la cuota anterior.
     *
     * Si existe precio final, la cuota visible
     * será recalculada automáticamente.
     */
    form.cuota = Number(
        plan.cuota || 0
    )

    /*
     * Plazo anterior.
     */
    form.plazo_meses = Number(
        plan.plazo_meses || 1
    )

    /*
     * Frecuencia anterior.
     */
    form.frecuencia = (
        plan.frecuencia_pago ||
        'MENSUAL'
    ) as FrecuenciaPago

    /*
     * Fecha final.
     */
    form.fecha_fin =
        plan.fecha_fin
            ? String(plan.fecha_fin)
                .slice(0, 10)
            : null

    /*
     * Sucursales.
     */
    form.sucursales =
        Array.isArray(plan.sucursales)
            ? [...plan.sucursales]
            : null

    /*
     * Comentario.
     */
    form.comentario =
        plan.comentario || ''

    /*
     * Siempre será un PLAN NUEVO activo.
     */
    form.estado = true

    sucursalesText.value =
        Array.isArray(plan.sucursales)
            ? plan.sucursales.join(',')
            : ''

    limpiarErrores()

    return
  }

  /*
   * =============================================
   * CREACIÓN NORMAL DESDE CERO
   * =============================================
   */

  form.nombre =
      'Cuotas niveladas'

  /*
   * Lo dejamos vacío.
   *
   * De esta manera, por defecto el usuario
   * puede trabajar escribiendo la cuota.
   */
  form.precio_final = null

  form.prima = 0

  form.cuota = 0

  form.plazo_meses = 2

  form.frecuencia =
      'MENSUAL'

  form.fecha_fin = null

  form.sucursales = null

  form.comentario = ''

  form.estado = true

  sucursalesText.value = ''

  limpiarErrores()
}

/*
 * =========================================================
 * CAMBIO MANUAL DE CUOTA
 * =========================================================
 */

function actualizarCuota(value: any) {
  /*
   * Si existe precio final manual,
   * la cuota es automática.
   */
  if (tienePrecioFinalManual.value) {
    return
  }

  form.cuota = Number(
      value || 0
  )
}

/*
 * =========================================================
 * GUARDAR
 * =========================================================
 */

function guardar() {
  limpiarErrores()

  if (!validar()) {
    return
  }

  emit('guardar', {
    nombre: form.nombre,

    tipo_venta: 'CREDITO',

    tipo_calculo: 'CUOTA_NIVELADA',

    aplica_tipo_cliente: 'TODOS',

    /*
     * Siempre mandamos el precio final real,
     * sin importar cuál de los dos modos se utilizó.
     */
    precio_final:
    precioFinalCalculado.value,

    porcentaje_precio_contado:
        calcularPorcentajeSobreContado(),

    descuento_monto: 0,

    descuento_porcentaje: 0,

    plazo_meses:
        Number(form.plazo_meses || 0),

    cantidad_cuotas:
    cantidadCuotasCalculada.value,

    maximo_cuotas:
    cantidadCuotasCalculada.value,

    /*
     * Siempre mandamos la cuota final calculada.
     */
    cuota:
    cuotaCalculada.value,

    requiere_prima:
        Number(form.prima || 0) > 0,

    modo_prima: 'MONTO',

    prima:
        redondear(form.prima),

    prima_minima_monto:
        redondear(form.prima),

    prima_minima_porcentaje:
        calcularPorcentajePrima(),

    aplica_interes: false,

    tasa_interes_anual: 0,

    es_precio_fijo: true,

    prioridad: 0,

    orden: 0,

    comentario:
    form.comentario,

    fecha_inicio: null,

    fecha_fin:
    form.fecha_fin,

    frecuencia_pago:
    form.frecuencia,

    sucursales:
        parseSucursales(),

    estado:
    form.estado,
  })
}

/*
 * =========================================================
 * VALIDACIÓN
 * =========================================================
 */

function validar() {
  let ok = true

  const precioFinal =
      Number(
          precioFinalCalculado.value || 0
      )

  const prima =
      Number(
          form.prima || 0
      )

  const cuota =
      Number(
          cuotaCalculada.value || 0
      )

  /*
   * Nombre.
   */
  if (!form.nombre?.trim()) {
    errors.nombre =
        'El nombre del plan es obligatorio.'

    ok = false
  }

  /*
   * Precio final calculado.
   */
  if (precioFinal <= 0) {
    errors.precio_final =
        'El precio final debe ser mayor a 0.'

    ok = false
  }

  /*
   * El precio final nunca puede ser menor
   * al precio contado activo.
   */
  if (
      precioFinal > 0 &&
      precioFinal < precioContadoBase.value
  ) {
    errors.precio_final =
        'El precio final no puede ser menor al precio contado base.'

    ok = false
  }

  /*
   * Prima.
   */
  if (prima < 0) {
    errors.prima =
        'La prima no puede ser menor a 0.'

    ok = false
  }

  if (
      precioFinal > 0 &&
      prima >= precioFinal
  ) {
    errors.prima =
        'La prima no puede ser igual o mayor al precio final.'

    ok = false
  }

  /*
   * Plazo.
   */
  if (
      Number(form.plazo_meses || 0) <= 0
  ) {
    errors.plazo_meses =
        'El plazo debe ser mayor a 0.'

    ok = false
  }

  /*
   * Permitimos desde 1 cuota.
   */
  if (
      cantidadCuotasCalculada.value < 1
  ) {
    errors.plazo_meses =
        'Debe generar al menos 1 cuota.'

    ok = false
  }

  /*
   * Cuota.
   */
  if (cuota <= 0) {
    errors.cuota =
        'El valor de la cuota debe ser mayor a 0.'

    ok = false
  }

  /*
   * Evitamos que la cuota sea mayor al crédito,
   * excepto cuando existe solamente una cuota.
   */
  if (
      cantidadCuotasCalculada.value > 1 &&
      cuota > montoAFinanciar.value
  ) {
    errors.cuota =
        'La cuota no puede ser mayor al monto a financiar.'

    ok = false
  }

  return ok
}

/*
 * =========================================================
 * LIMPIAR ERRORES
 * =========================================================
 */

function limpiarErrores() {
  errors.nombre = ''
  errors.precio_final = ''
  errors.prima = ''
  errors.plazo_meses = ''
  errors.cuota = ''
}

/*
 * =========================================================
 * SUCURSALES
 * =========================================================
 */

function parseSucursales() {
  const raw =
      sucursalesText.value.trim()

  if (!raw) {
    return null
  }

  return raw
      .split(',')
      .map(item =>
          Number(item.trim())
      )
      .filter(item =>
          item > 0
      )
}

/*
 * =========================================================
 * PORCENTAJE SOBRE CONTADO
 * =========================================================
 */

function calcularPorcentajeSobreContado() {
  const base =
      precioContadoBase.value

  const nuevo =
      precioFinalCalculado.value

  if (base <= 0) {
    return 0
  }

  return redondear(
      (
          (nuevo - base) /
          base
      ) * 100
  )
}

/*
 * =========================================================
 * PORCENTAJE PRIMA
 * =========================================================
 */

function calcularPorcentajePrima() {
  const precio =
      precioFinalCalculado.value

  const prima =
      Number(form.prima || 0)

  if (precio <= 0) {
    return 0
  }

  return redondear(
      (
          prima /
          precio
      ) * 100
  )
}

/*
 * =========================================================
 * FECHAS
 * =========================================================
 */

function sumarFecha(
    base: Date,
    index: number,
    frecuencia: FrecuenciaPago
) {
  const fecha =
      new Date(base)

  if (frecuencia === 'SEMANAL') {
    fecha.setDate(
        base.getDate() +
        index * 7
    )
  } else if (
      frecuencia === 'QUINCENAL'
  ) {
    fecha.setDate(
        base.getDate() +
        index * 15
    )
  } else {
    fecha.setMonth(
        base.getMonth() +
        index
    )
  }

  return fecha
}

function limpiarFecha(date: Date) {
  return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
  )
}

function formatDateDisplay(
    date: Date
) {
  return date.toLocaleDateString(
      'es-HN'
  )
}

/*
 * =========================================================
 * FORMATO MONEDA
 * =========================================================
 */

function money(
    value:
        | number
        | string
        | null
        | undefined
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

/*
 * =========================================================
 * REDONDEAR
 * =========================================================
 */

function redondear(
    value: number
) {
  return (
      Math.round(
          Number(value || 0) * 100
      ) / 100
  )
}
</script>

<style scoped>
.modal-card {
  border-radius: 22px;
  padding: 20px;
  overflow: hidden;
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
  color: #1f2937;
}

.modal-header p {
  margin: 6px 0 0;
  color: #64748b;
}

.editor-wrapper {
  margin-bottom: 28px;
}

.editor-comentario {
  min-height: 260px;
  border-radius: 14px;
  overflow: hidden;
}

.editor-comentario :deep(.ql-container) {
  height: 200px !important;
  min-height: 200px !important;
}

.editor-comentario :deep(.ql-editor) {
  height: 200px !important;
  min-height: 200px !important;
  font-size: 15px;
}

.simulacion-box {
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  padding: 18px;
}

.simulacion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.simulacion-header h4 {
  margin: 0;
  font-size: 17px;
  font-weight: 900;
  color: #1f2937;
}

.simulacion-header p {
  margin: 4px 0 0;
  color: #64748b;
}

.simulacion-table {
  overflow-x: auto;
}

.simulacion-table table {
  width: 100%;
  border-collapse: collapse;
}

.simulacion-table th {
  background: #f8fafc;
  padding: 12px;
  text-align: left;
  font-size: 13px;
  color: #475569;
}

.simulacion-table td {
  padding: 12px;
  border-top: 1px solid #e5e7eb;
  font-size: 14px;
}

.empty-row {
  text-align: center;
  color: #94a3b8;
  padding: 18px !important;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  position: relative;
  z-index: 5;
  background: white;
  padding-top: 16px;
}

@media (max-width: 650px) {
  .modal-card {
    padding: 14px;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions .v-btn {
    width: 100%;
  }

  .simulacion-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
