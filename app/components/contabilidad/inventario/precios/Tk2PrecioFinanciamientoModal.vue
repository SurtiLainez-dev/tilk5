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
          <h3>Plan con financiamiento anual</h3>
          <p>Calcula prima, saldo a financiar, interés y cuota mensual.</p>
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
              label="Precio contado del artículo"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.precio_final"
              label="Precio final financiado"
              type="number"
              prefix="L"
              variant="outlined"
              density="comfortable"
              :error-messages="errors.precio_final"
              @update:model-value="actualizarPrimaDesdePorcentaje"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.porcentaje_prima"
              label="Porcentaje de prima"
              type="number"
              suffix="%"
              variant="outlined"
              density="comfortable"
              hint="Por defecto 15%"
              persistent-hint
              :error-messages="errors.porcentaje_prima"
              @update:model-value="actualizarPrimaDesdePorcentaje"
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
              @update:model-value="actualizarPorcentajeDesdePrima"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              :model-value="money(resultado.saldoFinanciar)"
              label="Saldo a financiar"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.tasa_interes_anual"
              label="Tasa interés anual"
              type="number"
              suffix="%"
              variant="outlined"
              density="comfortable"
              hint="Por defecto 70%"
              persistent-hint
              :error-messages="errors.tasa_interes_anual"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-select
              v-model="form.tipo_tasa"
              :items="tiposTasa"
              label="Tipo de tasa"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model.number="form.plazo_meses"
              label="Plazo en meses"
              type="number"
              variant="outlined"
              density="comfortable"
              hint="Por defecto 11 meses"
              persistent-hint
              :error-messages="errors.plazo_meses"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              :model-value="money(resultado.cuota)"
              label="Cuota mensual"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              :model-value="money(resultado.totalInteres)"
              label="Total interés"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              :model-value="money(resultado.totalAPagar)"
              label="Total a pagar"
              prefix="L"
              variant="outlined"
              density="comfortable"
              readonly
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
                <h4>Simulación de financiamiento</h4>
                <p>
                  Prima L {{ money(form.prima) }} ·
                  {{ form.plazo_meses }} cuotas de L {{ money(resultado.cuota) }} ·
                  {{ form.tasa_interes_anual }}% anual
                </p>
              </div>

              <v-chip color="primary" variant="tonal">
                Total: L {{ money(resultado.totalAPagar) }}
              </v-chip>
            </div>

            <div class="simulacion-table">
              <table>
                <thead>
                <tr>
                  <th>#</th>
                  <th>Fecha</th>
                  <th>Concepto</th>
                  <th>Pago</th>
                  <th>Interés</th>
                  <th>Capital</th>
                  <th>Saldo</th>
                </tr>
                </thead>

                <tbody>
                <tr v-for="item in tablaAmortizacion" :key="item.key">
                  <td>{{ item.numero }}</td>
                  <td>{{ item.fecha }}</td>
                  <td>{{ item.concepto }}</td>
                  <td>L {{ money(item.pago) }}</td>
                  <td>L {{ money(item.interes) }}</td>
                  <td>L {{ money(item.capital) }}</td>
                  <td>L {{ money(item.saldo) }}</td>
                </tr>

                <tr v-if="!tablaAmortizacion.length">
                  <td colspan="7" class="empty-row">
                    Coloca precio, prima, tasa y plazo para ver la simulación.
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

type TipoTasaFinanciamiento = 'SIMPLE_MENSUAL' | 'EFECTIVA_MENSUAL'

const props = defineProps<{
  modelValue: boolean
  precio: Tk2PrecioType | null
  loading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  guardar: [data: any]
}>()

const {
  calcularCuota,
  calcularTasaMensual,
  calcularPrimaPorPorcentaje,
  calcularPorcentajePrima,
  round,
} = useFinanciamiento()

const tiposTasa = [
  {
    title: 'Simple mensual',
    value: 'SIMPLE_MENSUAL',
  },
  {
    title: 'Efectiva mensual',
    value: 'EFECTIVA_MENSUAL',
  },
]

const sucursalesText = ref('')
const sincronizandoPrima = ref(false)

const form = reactive({
  nombre: 'Financiamiento anual',
  precio_final: 0,
  porcentaje_prima: 15,
  prima: 0,
  tasa_interes_anual: 70,
  plazo_meses: 11,
  tipo_tasa: 'SIMPLE_MENSUAL' as TipoTasaFinanciamiento,
  fecha_fin: null as string | null,
  sucursales: null as number[] | null,
  comentario: '',
  estado: true,
})

const errors = reactive({
  nombre: '',
  precio_final: '',
  porcentaje_prima: '',
  prima: '',
  tasa_interes_anual: '',
  plazo_meses: '',
})

const precioContadoBase = computed(() => Number(props.precio?.precio_contado || 0))

const resultado = computed(() => {
  return calcularCuota({
    precioFinal: Number(form.precio_final || 0),
    prima: Number(form.prima || 0),
    tasaInteresAnual: Number(form.tasa_interes_anual || 0),
    plazoMeses: Number(form.plazo_meses || 0),
    tipoTasa: form.tipo_tasa,
  })
})

const tablaAmortizacion = computed(() => {
  const rows: Array<{
    key: string
    numero: string | number
    fecha: string
    concepto: string
    pago: number
    interes: number
    capital: number
    saldo: number
  }> = []

  if (!resultado.value.ok) return rows

  const plazo = Number(form.plazo_meses || 0)
  const cuota = Number(resultado.value.cuota || 0)
  const tasaMensual = calcularTasaMensual(
      Number(form.tasa_interes_anual || 0),
      form.tipo_tasa
  )

  let saldo = Number(resultado.value.saldoFinanciar || 0)
  const inicio = limpiarFecha(new Date())

  if (Number(form.prima || 0) > 0) {
    rows.push({
      key: 'prima',
      numero: 'P',
      fecha: formatDateDisplay(inicio),
      concepto: 'Prima',
      pago: round(form.prima),
      interes: 0,
      capital: round(form.prima),
      saldo: round(saldo),
    })
  }

  for (let i = 1; i <= plazo; i++) {
    const interes = round(saldo * tasaMensual)
    let capital = round(cuota - interes)

    if (i === plazo) {
      capital = saldo
    }

    saldo = round(saldo - capital)

    if (i === plazo) {
      saldo = 0
    }

    rows.push({
      key: `cuota-${i}`,
      numero: i,
      fecha: formatDateDisplay(sumarMes(inicio, i)),
      concepto: 'Cuota',
      pago: i === plazo ? round(capital + interes) : cuota,
      interes,
      capital,
      saldo: Math.max(saldo, 0),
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
  form.nombre = 'Financiamiento anual'
  form.precio_final = precioContadoBase.value
  form.porcentaje_prima = 15
  form.prima = calcularPrimaPorPorcentaje(form.precio_final, form.porcentaje_prima)
  form.tasa_interes_anual = 70
  form.plazo_meses = 11
  form.tipo_tasa = 'SIMPLE_MENSUAL'
  form.fecha_fin = null
  form.sucursales = null
  form.comentario = ''
  form.estado = true

  sucursalesText.value = ''
  limpiarErrores()
}

function actualizarPrimaDesdePorcentaje() {
  if (sincronizandoPrima.value) return

  sincronizandoPrima.value = true

  form.prima = calcularPrimaPorPorcentaje(
      Number(form.precio_final || 0),
      Number(form.porcentaje_prima || 0)
  )

  sincronizandoPrima.value = false
}

function actualizarPorcentajeDesdePrima() {
  if (sincronizandoPrima.value) return

  sincronizandoPrima.value = true

  form.porcentaje_prima = calcularPorcentajePrima(
      Number(form.precio_final || 0),
      Number(form.prima || 0)
  )

  sincronizandoPrima.value = false
}

function guardar() {
  limpiarErrores()

  if (!validar()) return

  emit('guardar', {
    nombre: form.nombre,
    tipo_venta: 'CREDITO',
    tipo_calculo: form.tipo_tasa === 'SIMPLE_MENSUAL'
        ? 'INTERES_SIMPLE'
        : 'INTERES_COMPUESTO',
    aplica_tipo_cliente: 'TODOS',

    precio_final: round(form.precio_final),
    porcentaje_precio_contado: calcularPorcentajeSobreContado(),

    descuento_monto: 0,
    descuento_porcentaje: 0,

    plazo_meses: Number(form.plazo_meses || 0),
    cantidad_cuotas: Number(form.plazo_meses || 0),
    maximo_cuotas: Number(form.plazo_meses || 0),
    cuota: resultado.value.cuota,

    requiere_prima: true,
    modo_prima: 'PORCENTAJE',
    prima: round(form.prima),
    prima_minima_monto: round(form.prima),
    prima_minima_porcentaje: round(form.porcentaje_prima),

    aplica_interes: true,
    tasa_interes_anual: round(form.tasa_interes_anual),

    es_precio_fijo: true,
    prioridad: 0,
    orden: 0,

    comentario: form.comentario,
    fecha_inicio: null,
    fecha_fin: form.fecha_fin,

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
    errors.precio_final = 'El precio final debe ser mayor a 0.'
    ok = false
  }

  if (Number(form.precio_final || 0) < precioContadoBase.value) {
    errors.precio_final = 'El precio final no puede ser menor al precio contado activo.'
    ok = false
  }

  if (Number(form.porcentaje_prima || 0) < 0) {
    errors.porcentaje_prima = 'El porcentaje de prima no puede ser menor a 0.'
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

  if (Number(form.tasa_interes_anual || 0) < 0) {
    errors.tasa_interes_anual = 'La tasa de interés no puede ser menor a 0.'
    ok = false
  }

  if (Number(form.plazo_meses || 0) <= 0) {
    errors.plazo_meses = 'El plazo debe ser mayor a 0.'
    ok = false
  }

  if (!resultado.value.ok) {
    errors.plazo_meses = resultado.value.message || 'No se pudo calcular la cuota.'
    ok = false
  }

  return ok
}

function limpiarErrores() {
  errors.nombre = ''
  errors.precio_final = ''
  errors.porcentaje_prima = ''
  errors.prima = ''
  errors.tasa_interes_anual = ''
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
  const nuevo = Number(form.precio_final || 0)

  if (base <= 0) return 0

  return round(((nuevo - base) / base) * 100)
}

function limpiarFecha(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function sumarMes(base: Date, index: number) {
  const fecha = new Date(base)
  fecha.setMonth(base.getMonth() + index)
  return fecha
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
