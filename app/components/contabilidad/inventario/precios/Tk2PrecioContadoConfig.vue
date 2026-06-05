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

    <div class="summary-grid">
      <div>
        <span>Costo</span>
        <strong>L {{ money(form.precio_costo) }}</strong>
      </div>

      <div>
        <span>Ganancia</span>
        <strong>L {{ money(form.ganancia) }}</strong>
      </div>

      <div>
        <span>Impuesto</span>
        <strong>L {{ money(montoImpuesto) }}</strong>
      </div>

      <div>
        <span>Precio contado</span>
        <strong>L {{ money(form.precio_contado) }}</strong>
      </div>
    </div>

    <v-row>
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

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.costos_administrativos"
            label="Gastos administrativos"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            hint="Este valor se suma al precio contado, pero NO forma parte del precio gravado. Ejemplo: traspasos de motos."
            persistent-hint
            :error-messages="errors.costos_administrativos"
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
            hint="Calcula automáticamente la ganancia y el precio contado."
            persistent-hint
            :error-messages="errors.procentaje_ganancia"
        />
      </v-col>

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.ganancia"
            label="Ganancia"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            :error-messages="errors.ganancia"
            @update:model-value="calcularDesdeGanancia"
        />
      </v-col>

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

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.precio_contado"
            label="Precio contado"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            readonly
            hint="Precio gravado + impuesto + gastos administrativos."
            persistent-hint
            :error-messages="errors.precio_contado"
        />
      </v-col>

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

      <v-col cols="12" md="6" lg="4">
        <v-text-field
            v-model.number="form.maximo_descuento"
            label="Máximo descuento"
            type="number"
            prefix="L"
            variant="outlined"
            density="comfortable"
            :error-messages="errors.maximo_descuento"
        />
      </v-col>
    </v-row>
  </v-card>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { Tk2PrecioType } from '@apptypes/api/inventario/ArticuloType'

const props = defineProps<{
  articulo: any
  precio: Tk2PrecioType | null
  impuestos: any[]
  ultimoPrecioCosto: number
  loading?: boolean
}>()

const emit = defineEmits<{
  guardar: [data: any]
}>()

const usarUltimoCosto = ref(false)

const form = reactive({
  id: null as number | null,
  articulo_id: null as number | null,
  user_id: null as number | null,
  impuesto_id: null as number | null,

  precio_costo: 0,
  costos_administrativos: 0,

  precio_gravado: 0,

  procentaje_ganancia: 0,
  ganancia: 0,
  precio_contado: 0,
  precio_online: 0,

  procentaje_descuento: 0,
  maximo_descuento: 0,

  estado: true,
})

const errors = reactive({
  precio_costo: '',
  costos_administrativos: '',
  procentaje_ganancia: '',
  ganancia: '',
  precio_contado: '',
  procentaje_descuento: '',
  maximo_descuento: '',
})

const impuestos = computed(() => props.impuestos || [])

const impuestoSeleccionado = computed(() => {
  return impuestos.value.find(
      (item: any) => Number(item.id) === Number(form.impuesto_id)
  ) || null
})

const porcentajeImpuesto = computed(() => {
  const impuesto = impuestoSeleccionado.value

  return Number(
      impuesto?.porcentaje ??
      impuesto?.valor ??
      impuesto?.impuesto ??
      0
  )
})

const montoImpuesto = computed(() => {
  return redondear(
      Number(form.precio_gravado || 0) * Number(porcentajeImpuesto.value || 0)
  )
})

watch(
    () => props.precio,
    () => resetForm(),
    { immediate: true, deep: true }
)

watch(usarUltimoCosto, (value) => {
  if (value) {
    form.precio_costo = Number(props.ultimoPrecioCosto || 0)
    calcularDesdePorcentaje()
  }
})

watch(
    () => [
      form.precio_costo,
      form.costos_administrativos,
      form.procentaje_ganancia,
      form.impuesto_id,
    ],
    () => calcularDesdePorcentaje(),
    { deep: true }
)

watch(
    () => [
      form.procentaje_descuento,
      form.precio_contado,
    ],
    () => calcularDescuentoMaximo(),
    { deep: true }
)

function resetForm() {
  Object.assign(form, {
    id: props.precio?.id || null,
    articulo_id: props.articulo?.id || null,
    user_id: props.precio?.user_id || null,
    impuesto_id: props.precio?.impuesto_id || null,

    precio_costo: Number(props.precio?.precio_costo || 0),
    costos_administrativos: Number(props.precio?.costos_administrativos || 0),

    precio_gravado: Number(props.precio?.precio_gravado || 0),

    procentaje_ganancia: Number(props.precio?.procentaje_ganancia || 0),
    ganancia: Number(props.precio?.ganancia || 0),
    precio_contado: Number(props.precio?.precio_contado || 0),

    precio_online: props.precio?.precio_online
        ? Number(props.precio.precio_online)
        : null,

    procentaje_descuento: Number(props.precio?.procentaje_descuento || 0),
    maximo_descuento: Number(props.precio?.maximo_descuento || 0),

    estado: props.precio?.estado ?? true,
  })

  usarUltimoCosto.value = false
  calcularDesdePorcentaje()
}

function calcularDesdePorcentaje() {
  limpiarErrores()
  normalizarMinimos()

  const costo = Number(form.precio_costo || 0)
  const gastos = Number(form.costos_administrativos || 0)
  const porcentaje = Number(form.procentaje_ganancia || 0)

  form.ganancia = redondear(costo * (porcentaje / 100))

  form.precio_gravado = redondear(
      costo + form.ganancia
  )

  form.precio_contado = redondear(
      form.precio_gravado + montoImpuesto.value + gastos
  )

  calcularDescuentoMaximo()
}

function calcularDesdeGanancia() {
  limpiarErrores()
  normalizarMinimos()

  const costo = Number(form.precio_costo || 0)
  const gastos = Number(form.costos_administrativos || 0)
  const ganancia = Number(form.ganancia || 0)

  form.procentaje_ganancia = costo > 0
      ? redondear((ganancia / costo) * 100)
      : 0

  form.precio_gravado = redondear(
      costo + ganancia
  )

  form.precio_contado = redondear(
      form.precio_gravado + montoImpuesto.value + gastos
  )

  calcularDescuentoMaximo()
}

function calcularDescuentoMaximo() {
  normalizarMinimos()

  const porcentaje = Number(form.procentaje_descuento || 0)
  const contado = Number(form.precio_contado || 0)

  form.maximo_descuento = redondear(
      contado * (porcentaje / 100)
  )
}

function normalizarMinimos() {
  form.precio_costo = Math.max(Number(form.precio_costo || 0), 0)
  form.costos_administrativos = Math.max(Number(form.costos_administrativos || 0), 0)
  form.procentaje_ganancia = Math.max(Number(form.procentaje_ganancia || 0), 0)
  form.ganancia = Math.max(Number(form.ganancia || 0), 0)
  form.procentaje_descuento = Math.max(Number(form.procentaje_descuento || 0), 0)
  form.maximo_descuento = Math.max(Number(form.maximo_descuento || 0), 0)

  if (form.precio_online !== null) {
    form.precio_online = Math.max(Number(form.precio_online || 0), 0)
  }
}

function validar() {
  limpiarErrores()

  let ok = true

  if (form.precio_costo < 0) {
    errors.precio_costo = 'El precio costo no puede ser menor a 0.'
    ok = false
  }

  if (form.costos_administrativos < 0) {
    errors.costos_administrativos = 'Los gastos administrativos no pueden ser menores a 0.'
    ok = false
  }

  if (form.procentaje_ganancia < 0) {
    errors.procentaje_ganancia = 'El porcentaje de ganancia no puede ser menor a 0.'
    ok = false
  }

  if (form.ganancia < 0) {
    errors.ganancia = 'La ganancia no puede ser menor a 0.'
    ok = false
  }

  if (form.precio_contado < form.precio_costo) {
    errors.precio_contado = 'El precio contado no puede ser menor al precio costo.'
    ok = false
  }

  if (form.procentaje_descuento < 0) {
    errors.procentaje_descuento = 'El porcentaje de descuento no puede ser menor a 0.'
    ok = false
  }

  if (form.maximo_descuento < 0) {
    errors.maximo_descuento = 'El descuento máximo no puede ser menor a 0.'
    ok = false
  }

  return ok
}

function limpiarErrores() {
  errors.precio_costo = ''
  errors.costos_administrativos = ''
  errors.procentaje_ganancia = ''
  errors.ganancia = ''
  errors.precio_contado = ''
  errors.procentaje_descuento = ''
  errors.maximo_descuento = ''
}

function guardar() {
  calcularDesdePorcentaje()

  if (!validar()) return

  emit('guardar', {
    impuesto_id: form.impuesto_id,

    precio_costo: form.precio_costo,
    costos_administrativos: form.costos_administrativos,
    precio_gravado: form.precio_gravado,

    procentaje_ganancia: form.procentaje_ganancia,
    ganancia: form.ganancia,
    precio_contado: form.precio_contado,
    precio_online: form.precio_online,

    procentaje_descuento: form.procentaje_descuento,
    maximo_descuento: form.maximo_descuento,

    estado: form.estado,
  })
}

function money(value: number | null) {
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
.contado-card {
  width: 100%;
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 20px;
}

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
