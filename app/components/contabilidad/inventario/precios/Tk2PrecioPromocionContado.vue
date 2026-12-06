<template>
  <v-dialog v-model="dialog" max-width="900" scrollable :fullscreen="mobile" persistent>
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center pa-4 pa-sm-5">
        <div class="flex-grow-1 min-width-0">
          <div class="text-h6 font-weight-bold">Promoción precio de contado</div>
          <div class="text-body-2 text-medium-emphasis">Configura un precio especial por tiempo limitado.</div>
        </div>
        <v-btn icon="mdi-close" variant="text" :disabled="loading" @click="cerrar" />
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-3 pa-sm-5">
        <v-form ref="formRef" @submit.prevent="guardar">
          <v-row dense>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.nombre" label="Nombre de la promoción" variant="outlined" density="comfortable" :rules="[required]" maxlength="150" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field :model-value="money(precioBase)" label="Precio de contado original" prefix="L" variant="outlined" density="comfortable" readonly />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.precio_final" label="Precio promocional (incluye ISV)" type="number" min="0.01" step="0.01" prefix="L" variant="outlined" density="comfortable" :rules="[required, validarPrecio]" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field :model-value="money(descuento)" label="Descuento otorgado" prefix="L" variant="outlined" density="comfortable" readonly />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field :model-value="porcentajeDescuento.toFixed(2)" label="Porcentaje de descuento" suffix="%" variant="outlined" density="comfortable" readonly />
            </v-col>
<!--            <v-col cols="12"><v-divider class="my-2" /><div class="text-subtitle-1 font-weight-bold mb-2">Análisis de rentabilidad</div></v-col>-->
<!--            <v-col cols="12" md="4">-->
<!--              <v-text-field :model-value="money(costo)" label="Costo registrado" prefix="L" variant="outlined" density="comfortable" readonly />-->
<!--            </v-col>-->
<!--            <v-col cols="12" md="4">-->
<!--              <v-text-field :model-value="tasaEncontrada ? tasaImpuesto.toFixed(2) : 'No disponible'" label="Tasa de ISV" :suffix="tasaEncontrada ? '%' : undefined" variant="outlined" density="comfortable" readonly />-->
<!--            </v-col>-->
            <v-col v-if="esMotocicleta" cols="12" md="4">
              <v-text-field :model-value="money(gastosAdministrativos)" label="Gasto de contado después del descuento" prefix="L" variant="outlined" density="comfortable" readonly />
            </v-col>
<!--            <v-col cols="12" md="4">-->
<!--              <v-text-field :model-value="money(baseGravable)" label="Precio sin ISV" prefix="L" variant="outlined" density="comfortable" readonly />-->
<!--            </v-col>-->
<!--            <v-col cols="12" md="4">-->
<!--              <v-text-field :model-value="money(impuestoIncluido)" label="ISV incluido" prefix="L" variant="outlined" density="comfortable" readonly />-->
<!--            </v-col>-->
<!--            <v-col cols="12" md="4">-->
<!--              <v-text-field :model-value="money(utilidad)" label="Utilidad estimada" prefix="L" variant="outlined" density="comfortable" readonly :base-color="utilidad < 0 ? 'error' : undefined" />-->
<!--            </v-col>-->
<!--            <v-col cols="12" md="6">-->
<!--              <v-text-field :model-value="margen.toFixed(2)" label="Margen sobre venta sin ISV" suffix="%" variant="outlined" density="comfortable" readonly />-->
<!--            </v-col>-->
            <v-col v-if="esMotocicleta" cols="12" md="4">
              <v-text-field :model-value="money(precioNetoDespuesGastos)" label="Importe estimado de factura SAR" prefix="L" variant="outlined" density="comfortable" readonly />
            </v-col>
            <v-col v-if="!tasaEncontrada" cols="12">
              <v-alert type="warning" variant="tonal" density="compact">No se pudo identificar el impuesto configurado para este artículo. Verifica impuesto_id y la lista de impuestos antes de guardar.</v-alert>
            </v-col>
            <v-col v-if="costo <= 0" cols="12">
              <v-alert type="warning" variant="tonal" density="compact">No hay un costo válido registrado. No es posible validar la utilidad.</v-alert>
            </v-col>
            <v-col v-else-if="precioPromo > 0 && utilidad < 0" cols="12">
              <v-alert type="error" variant="tonal" density="compact">El precio promocional genera una pérdida estimada después de separar el ISV y los gastos.</v-alert>
            </v-col>
            <v-col cols="12"><v-divider class="my-2" /><div class="text-subtitle-1 font-weight-bold mb-2">Vigencia y condiciones</div></v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.fecha_fin" label="Fecha de vencimiento *" type="date" variant="outlined" density="comfortable" :min="fechaHoy" :rules="[required, validarFecha]" required persistent-hint hint="Obligatoria. Último día disponible de la promoción." />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.sucursales" label="Sucursales permitidas" placeholder="Ejemplo: 1,2,3" variant="outlined" density="comfortable" :rules="[validarSucursales]" persistent-hint hint="Vacío para todas las sucursales." />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="form.comentario" label="Comentario o condiciones de la promoción" variant="outlined" rows="3" auto-grow />
            </v-col>
            <v-col cols="12">
              <v-alert type="info" variant="tonal" density="compact">Esta promoción es de un solo pago, no requiere SDC y no modifica el precio de contado original.</v-alert>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-4 d-flex flex-wrap ga-2">
        <v-spacer />
        <v-btn variant="tonal" color="grey-darken-2" :disabled="loading" @click="cerrar">Cancelar</v-btn>
        <v-btn color="cyan-darken-1" prepend-icon="mdi-content-save" :loading="loading" :disabled="!puedeGuardar" @click="guardar">Guardar promoción</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'

type Impuesto = Record<string, any>
const props = withDefaults(defineProps<{
  modelValue: boolean
  precio: any
  esMotocicleta?: boolean
  ultimoPrecioCosto: number
  impuestos: Impuesto[]
  loading?: boolean
}>(), { loading: false, impuestos: () => [] })

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  guardar: [data: any]
}>()
const { mobile } = useDisplay()
const formRef = ref<any>(null)
const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})
const form = reactive({
  nombre: 'Promoción precio de contado',
  precio_final: 0,
  fecha_fin: '',
  sucursales: '',
  comentario: '',
})
function numero(value: any): number {
  if (value === null || value === undefined || value === '') return 0
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}
function redondear(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}
function money(value: number): string {
  return numero(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
const precioBase = computed(() => numero(props.precio?.precio_contado))
const costo = computed(() => numero(props.precio?.precio_costo) || numero(props.ultimoPrecioCosto))
const precioPromo = computed(() => numero(form.precio_final))
const descuento = computed(() => redondear(Math.max(0, precioBase.value - precioPromo.value)))
const porcentajeDescuento = computed(() => precioBase.value > 0 ? (descuento.value / precioBase.value) * 100 : 0)

// Si tu API usa otros nombres para la tasa o los gastos, adapta estos campos a la estructura real.
const impuestoSeleccionado = computed(() => props.impuestos.find((item) => String(item.id) === String(props.precio?.impuesto_id)))
const tasaCruda = computed(() => {
  const impuesto = impuestoSeleccionado.value
  if (!impuesto) return null
  const valor = impuesto.porcentaje ?? impuesto.tasa ?? impuesto.valor ?? impuesto.porcentaje_impuesto
  if (valor === null || valor === undefined || valor === '') return null
  const n = Number(valor)
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null
})
const tasaEncontrada = computed(() => tasaCruda.value !== null)
const tasaImpuesto = computed(() => tasaCruda.value ?? 0)
const gastosAdministrativos = computed(() => props.esMotocicleta
  ? Math.max(0, redondear(numero(props.precio?.gastos_administrativos_venta_contado ?? 1000) - descuento.value))
  : 0)
const precioNetoDespuesGastos = computed(() => Math.max(0, precioPromo.value - gastosAdministrativos.value))
const baseGravable = computed(() => redondear(precioNetoDespuesGastos.value / (1 + tasaImpuesto.value / 100)))
const impuestoIncluido = computed(() => redondear(precioNetoDespuesGastos.value - baseGravable.value))
const utilidad = computed(() => redondear(baseGravable.value - costo.value))
const margen = computed(() => baseGravable.value > 0 ? (utilidad.value / baseGravable.value) * 100 : 0)
function fechaLocal(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const fechaHoy = ref(fechaLocal())
const required = (v: any) => (v !== null && v !== undefined && String(v).trim() !== '') || 'Este campo es obligatorio'
function validarPrecio(v: any) {
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0) return 'Introduce un precio mayor que cero'
  if (precioBase.value <= 0) return 'El artículo no tiene precio de contado válido'
  if (n >= precioBase.value) return 'Debe ser menor al precio de contado original'
  if (Math.abs(Math.round(n * 100) - n * 100) > 0.00001) return 'Utiliza como máximo dos decimales'
  if (n <= gastosAdministrativos.value) return 'El precio no cubre los gastos administrativos'
  return true
}
function validarFecha(v: string) {
  if (!v) return 'La fecha de vencimiento es obligatoria'
  if (v < fechaHoy.value) return 'La fecha no puede ser anterior a hoy'
  return true
}
function validarSucursales(v: string) {
  if (!v?.trim()) return true
  return /^\d+(,\s*\d+)*$/.test(v.trim()) ? true : 'Utiliza IDs separados por comas, ejemplo: 1,2,3'
}
const puedeGuardar = computed(() => !props.loading && tasaEncontrada.value && costo.value > 0 && validarPrecio(form.precio_final) === true && validarFecha(form.fecha_fin) === true && validarSucursales(form.sucursales) === true && !!form.nombre.trim() && utilidad.value >= 0)
function resetForm() {
  fechaHoy.value = fechaLocal()
  form.nombre = 'Promoción precio de contado'
  form.precio_final = precioBase.value
  form.fecha_fin = ''
  form.sucursales = ''
  form.comentario = ''
  formRef.value?.resetValidation()
}
watch(() => props.modelValue, (value) => { if (value) resetForm() })
function cerrar() {
  if (props.loading) return
  dialog.value = false
}
async function guardar() {
  if (props.loading) return
  fechaHoy.value = fechaLocal()
  const result = await formRef.value?.validate()
  if (!result?.valid || !puedeGuardar.value) return
  const sucursales = form.sucursales.trim() ? form.sucursales.split(',').map(v => Number(v.trim())) : []
  emit('guardar', {
    nombre: form.nombre.trim(),
    tipo_venta: 'CONTADO',
    tipo_calculo: 'PROMOCION_CONTADO',
    aplica_tipo_cliente: 'TODOS',
    precio_final: redondear(precioPromo.value),
    porcentaje_precio_contado: 0,
    descuento_monto: redondear(descuento.value),
    descuento_porcentaje: redondear(porcentajeDescuento.value),
    plazo_meses: 0,
    cantidad_cuotas: 1,
    maximo_cuotas: 1,
    cuota: redondear(precioPromo.value),
    requiere_prima: 0,
    modo_prima: 'MONTO',
    prima: 0,
    prima_minima_monto: 0,
    prima_minima_porcentaje: 0,
    aplica_interes: 0,
    tasa_interes_anual: 0,
    es_precio_fijo: 1,
    necesario_sdc: 0,
    fecha_inicio: `${fechaHoy.value} 00:00:00`,
    fecha_fin: `${form.fecha_fin} 23:59:59`,
    sucursales,
    comentario: form.comentario,
    estado: 1,
  })
}
</script>
