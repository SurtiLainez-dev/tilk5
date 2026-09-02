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

        <v-btn icon variant="text" @click="$emit('update:modelValue', false)">
          <v-icon icon="mdi-close" />
        </v-btn>
      </div>

      <v-divider class="my-4" />

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field
              v-model="form.nombre"
              label="Nombre del plan"
              variant="outlined"
              density="comfortable"
              :error-messages="errors.nombre"
          />
        </v-col>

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

        <v-col cols="12" md="4">
          <v-text-field
              :model-value="money(precioFinalCalculado)"
              label="Precio final del plan"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.prima"
              label="Prima"
              type="number"
              prefix="L"
              variant="outlined"
              density="comfortable"
              :error-messages="errors.prima"
          />
        </v-col>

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

        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.plazo_meses"
              label="Plazo en meses"
              type="number"
              variant="outlined"
              density="comfortable"
              :error-messages="errors.plazo_meses"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-select
              v-model="form.frecuencia"
              :items="frecuencias"
              label="Frecuencia de simulación"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              :model-value="cantidadCuotasCalculada"
              label="Cantidad de cuotas"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.cuota"
              label="Valor de cada cuota"
              type="number"
              min="0"
              step="0.01"
              prefix="L"
              variant="outlined"
              density="comfortable"
              :error-messages="errors.cuota"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model="form.fecha_fin"
              label="Fecha final de vigencia"
              type="date"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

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

        <v-col cols="12">
          <div class="simulacion-box">
            <div class="simulacion-header">
              <div>
                <h4>Simulación de cuotas niveladas</h4>
                <p>
                  Prima L {{ money(form.prima) }} ·
                  {{ cantidadCuotasCalculada }} cuotas de L {{ money(cuotaCalculada) }}
                  · {{ form.plazo_meses }} meses · {{ frecuenciaLabel }}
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
                <tr v-for="item in simulacionPagos" :key="item.key">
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
        <v-btn variant="tonal" @click="$emit('update:modelValue', false)">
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
import type { Tk2PrecioType } from '@apptypes/api/inventario/ArticuloType'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

type FrecuenciaPago = 'SEMANAL' | 'QUINCENAL' | 'MENSUAL'

const props = defineProps<{
  modelValue: boolean
  precio: Tk2PrecioType | null
  loading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  guardar: [data: any]
}>()

const frecuencias = [
  { title: 'Semanal', value: 'SEMANAL' },
  { title: 'Quincenal', value: 'QUINCENAL' },
  { title: 'Mensual', value: 'MENSUAL' },
]

const sucursalesText = ref('')

const form = reactive({
  nombre: 'Cuotas niveladas',
  precio_final: 0,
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

const precioContadoBase = computed(() => Number(props.precio?.precio_contado || 0))

const montoAFinanciar = computed(() => {
  return Math.max(
      Number(precioContadoBase.value || 0) -
      Number(form.prima || 0),
      0
  )
})

const frecuenciaLabel = computed(() => {
  if (form.frecuencia === 'SEMANAL') return 'Semanal'
  if (form.frecuencia === 'QUINCENAL') return 'Quincenal'
  return 'Mensual'
})

const cantidadCuotasCalculada = computed(() => {
  const meses = Number(form.plazo_meses || 0)

  if (meses <= 0) return 0

  if (form.frecuencia === 'SEMANAL') {
    return meses * 4
  }

  if (form.frecuencia === 'QUINCENAL') {
    return meses * 2
  }

  return meses
})
const cuotaCalculada = computed(() => {
  return redondear(Number(form.cuota || 0))
})

const precioFinalCalculado = computed(() => {
  const prima = Number(form.prima || 0)
  const cantidadCuotas = Number(cantidadCuotasCalculada.value || 0)
  const cuota = Number(form.cuota || 0)

  return redondear(
      prima + (cantidadCuotas * cuota)
  )
})

const simulacionPagos = computed(() => {
  const rows: Array<{
    key: string
    numero: string | number
    fecha: string
    concepto: string
    pago: number
    saldo: number
  }> = []

  const totalPagos = cantidadCuotasCalculada.value
  const prima = Number(form.prima || 0)
  const cuota = cuotaCalculada.value
  const precioFinal = precioFinalCalculado.value

  if (precioFinal <= 0) return rows

  const inicio = limpiarFecha(new Date())

  const totalCredito = redondear(
      totalPagos * cuota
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

  for (let i = 1; i <= totalPagos; i++) {
    const fecha = sumarFecha(
        inicio,
        i,
        form.frecuencia
    )

    saldo = redondear(
        Math.max(
            saldo - cuota,
            0
        )
    )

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

watch(
    () => props.modelValue,
    (value) => {
      if (value) resetForm()
    },
    { immediate: true }
)

function resetForm() {
  form.nombre = 'Cuotas niveladas'
  form.precio_final = precioContadoBase.value
  form.prima = 0
  form.cuota = 0
  form.plazo_meses = 2
  form.frecuencia = 'MENSUAL'
  form.fecha_fin = null
  form.sucursales = null
  form.comentario = ''
  form.estado = true

  sucursalesText.value = ''
  limpiarErrores()
}

function guardar() {
  limpiarErrores()

  if (!validar()) return

  emit('guardar', {
    nombre: form.nombre,
    tipo_venta: 'CREDITO',
    tipo_calculo: 'CUOTA_NIVELADA',
    aplica_tipo_cliente: 'TODOS',

    precio_final: redondear(form.precio_final),
    porcentaje_precio_contado: calcularPorcentajeSobreContado(),

    descuento_monto: 0,
    descuento_porcentaje: 0,

    plazo_meses: Number(form.plazo_meses || 0),
    cantidad_cuotas: cantidadCuotasCalculada.value,
    maximo_cuotas: cantidadCuotasCalculada.value,
    cuota: cuotaCalculada.value,

    requiere_prima: Number(form.prima || 0) > 0,
    modo_prima: 'MONTO',
    prima: redondear(form.prima),
    prima_minima_monto: redondear(form.prima),
    prima_minima_porcentaje: calcularPorcentajePrima(),

    aplica_interes: false,
    tasa_interes_anual: 0,

    es_precio_fijo: true,
    prioridad: 0,
    orden: 0,

    comentario: form.comentario,
    fecha_inicio: null,
    fecha_fin: form.fecha_fin,

    frecuencia_pago: form.frecuencia,
    sucursales: parseSucursales(),

    estado: form.estado,
  })
}

function validar() {
  let ok = true

  if (!form.nombre?.trim()) {
    errors.nombre = 'El nombre del plan es obligatorio.'
    ok = false
  }

  if (Number(form.precio_final || 0) <= 0) {
    errors.precio_final = 'El precio debe ser mayor a 0.'
    ok = false
  }

  if (Number(form.precio_final || 0) < precioContadoBase.value) {
    errors.precio_final = 'El precio final no puede ser menor al precio contado base.'
    ok = false
  }

  if (Number(form.prima || 0) < 0) {
    errors.prima = 'La prima no puede ser menor a 0.'
    ok = false
  }

  if (Number(form.prima || 0) >= Number(form.precio_final || 0)) {
    errors.prima = 'La prima no puede ser igual o mayor al precio final.'
    ok = false
  }

  if (Number(form.plazo_meses || 0) <= 0) {
    errors.plazo_meses = 'El plazo debe ser mayor a 0.'
    ok = false
  }

  if (cantidadCuotasCalculada.value <= 1) {
    errors.plazo_meses = 'Debe generar al menos 2 cuotas.'
    ok = false
  }

  if (Number(form.cuota || 0) <= 0) {
    errors.cuota = 'El valor de la cuota debe ser mayor a 0.'
    ok = false
  }

  if (
      Number(form.cuota || 0) >
      Number(montoAFinanciar.value || 0)
  ) {
    errors.cuota = 'La cuota no puede ser mayor al monto a financiar.'
    ok = false
  }

  return ok
}

function limpiarErrores() {
  errors.nombre = ''
  errors.precio_final = ''
  errors.prima = ''
  errors.plazo_meses = ''
}

function parseSucursales() {
  const raw = sucursalesText.value.trim()

  if (!raw) return null

  return raw
      .split(',')
      .map(item => Number(item.trim()))
      .filter(item => item > 0)
}

function calcularPorcentajeSobreContado() {
  const base = precioContadoBase.value
  const nuevo = precioFinalCalculado.value

  if (base <= 0) return 0

  return redondear(
      ((nuevo - base) / base) * 100
  )
}

function calcularPorcentajePrima() {
  const precio = precioFinalCalculado.value
  const prima = Number(form.prima || 0)

  if (precio <= 0) return 0

  return redondear(
      (prima / precio) * 100
  )
}

function sumarFecha(base: Date, index: number, frecuencia: FrecuenciaPago) {
  const fecha = new Date(base)

  if (frecuencia === 'SEMANAL') {
    fecha.setDate(base.getDate() + index * 7)
  } else if (frecuencia === 'QUINCENAL') {
    fecha.setDate(base.getDate() + index * 15)
  } else {
    fecha.setMonth(base.getMonth() + index)
  }

  return fecha
}

function limpiarFecha(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function formatDateDisplay(date: Date) {
  return date.toLocaleDateString('es-HN')
}

function money(value: number | string | null | undefined) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function redondear(value: number) {
  return Math.round(Number(value || 0) * 100) / 100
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
