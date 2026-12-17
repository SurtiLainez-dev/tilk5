<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

type Valor = string | number | null
type Campo = { key: string; label: string; type?: string; options?: { title: string; value: string | number }[] }
const props = defineProps<{ clienteId: string | number }>()
const emit = defineEmits<{ guardado: [] }>()
const { $api2 } = useNuxtApp()
const endpoint = 'clientes/perfil/' + encodeURIComponent(props.clienteId) + '/edicion'
const opciones = (...valores: string[]) => valores.map(value => ({ title: value, value }))
const siNo = [{ title: 'Sí', value: 1 }, { title: 'No', value: 0 }]
const grupos: { title: string; campos: Campo[] }[] = [
  { title: 'Datos personales', campos: [
    { key: 'nombres', label: 'Nombres' }, { key: 'apellidos', label: 'Apellidos' },
    { key: 'identidad', label: 'Identidad' }, { key: 'rtn', label: 'RTN' },
    { key: 'email', label: 'Correo electrónico', type: 'email' },
    { key: 'fecha_nacimiento', label: 'Fecha de nacimiento', type: 'date' },
    { key: 'nacionalidad', label: 'Nacionalidad' },
    { key: 'sexo', label: 'Sexo', options: [{ title: 'Masculino', value: 1 }, { title: 'Femenino', value: 2 }, { title: 'Empresa', value: 3 }] },
    { key: 'estado_civil', label: 'Estado civil', options: opciones('SOLTER@', 'SOLTERO', 'CASAD@', 'CASADA', 'CASADO', 'UNION LIBRE', 'VIUD@') },
    { key: 'nombre_conyugue', label: 'Nombre del cónyuge' },
    { key: 'cant_hijos', label: 'Cantidad de hijos', type: 'entero' },
    { key: 'cant_dependientes', label: 'Cantidad de dependientes', type: 'entero' },
  ] },
  { title: 'Vivienda', campos: [
    { key: 'is_casa', label: 'Tiene casa', options: siNo },
    { key: 'tipo_vivienda', label: 'Tipo de vivienda', options: opciones('CASA PROPIA', 'CASA FAMILIAR', 'CONDOMINIO DE APARTAMENTOS', 'APARTAMENTOS', 'GUARDERIA', 'CUARTO') },
    { key: 'tiempo_domicilio', label: 'Tiempo en el domicilio' },
  ] },
  { title: 'Trabajo e ingresos', campos: [
    { key: 'is_trabaja', label: 'Trabaja', options: siNo },
    { key: 'empresa_trabaja', label: 'Empresa donde trabaja' },
    { key: 'contrato_laboral', label: 'Tiene contrato laboral', options: siNo },
    { key: 'tiempo_laborando', label: 'Tiempo laborando' },
    { key: 'salario', label: 'Salario (L)', type: 'decimal' },
    { key: 'tipo_ingresos', label: 'Tipo de ingresos', options: opciones('ASALARIADO', 'NEGOCIO PROPIO', 'INFORMAL', 'REMESAS', 'ALQUILERES') },
    { key: 'frecuencia_ingreso', label: 'Frecuencia de ingreso', options: opciones('DIARIO', 'SEMANAL', 'QUINCENAL', 'MENSUAL') },
    { key: 'cuanto_puede_pagar', label: 'Cuánto puede pagar (L)', type: 'decimal' },
    { key: 'otros_ingresos', label: 'Descripción de otros ingresos' },
    { key: 'total_otros_ingresos', label: 'Total de otros ingresos (L)', type: 'decimal' },
  ] },
  { title: 'Datos complementarios', campos: [
    { key: 'porcentaje_datos', label: 'Porcentaje de datos', type: 'decimal' },
    { key: 'detalles', label: 'Detalles históricos', type: 'json' },
    { key: 'archivos', label: 'Archivos históricos', type: 'json' },
    { key: 'telefonos', label: 'Teléfonos históricos', type: 'json' },
    { key: 'direcciones', label: 'Direcciones históricas', type: 'json' },
    { key: 'notas', label: 'Notas', type: 'json' },
  ] },
]
const form = ref<Record<string, Valor>>({})
const original = ref<Record<string, Valor>>({})
const cargando = ref(false)
const disponible = ref(false)
const guardando = ref(false)
const error = ref('')
const cambios = computed(() => Object.fromEntries(Object.entries(form.value).filter(
  ([campo, valor]) => campo !== 'identidad' && valor !== original.value[campo],
)))

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<Record<string, unknown>>(endpoint)
    for (const campo of grupos.flatMap(grupo => grupo.campos)) {
      const valor = data[campo.key]
      if (valor == null) form.value[campo.key] = null
      else if (campo.type === 'json') {
        try {
          const json = typeof valor === 'string' ? JSON.parse(valor) : valor
          form.value[campo.key] = JSON.stringify(json, null, 2)
        } catch {
          form.value[campo.key] = String(valor)
        }
      } else if (campo.options && typeof campo.options[0]?.value === 'number') {
        form.value[campo.key] = Number(valor)
      } else {
        form.value[campo.key] = String(valor)
      }
    }
    original.value = { ...form.value }
    disponible.value = true
  } catch {
    error.value = 'No se pudieron cargar los campos del perfil.'
  } finally {
    cargando.value = false
  }
}

async function guardar() {
  if (guardando.value || !Object.keys(cambios.value).length) return
  guardando.value = true
  error.value = ''
  try {
    await $api2.patch(endpoint, cambios.value)
    emit('guardado')
  } catch (e: any) {
    error.value = e?.response?.data?.message ?? 'No se pudieron guardar los cambios.'
  } finally {
    guardando.value = false
  }
}
onMounted(cargar)
</script>

<template>
  <div :aria-busy="cargando || guardando">
    <v-progress-linear v-if="cargando" indeterminate color="primary" />
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" role="alert">{{ error }}</v-alert>
    <v-btn v-if="!disponible && !cargando" variant="tonal" @click="cargar">Reintentar</v-btn>
    <v-form v-if="disponible" @submit.prevent="guardar">
      <section v-for="grupo in grupos" :key="grupo.title" class="perfil-seccion">
        <h3 class="text-subtitle-1 font-weight-bold mb-4">{{ grupo.title }}</h3>
        <div class="perfil-campos">
          <div v-for="campo in grupo.campos" :key="campo.key">
            <label :for="'perfil-' + campo.key" class="d-block text-body-2 font-weight-medium mb-2">{{ campo.label }}</label>
            <v-select v-if="campo.options" :id="'perfil-' + campo.key" v-model="form[campo.key]"
              :items="campo.options" :clearable="!['tipo_vivienda', 'contrato_laboral'].includes(campo.key)"
              variant="outlined" density="comfortable" hide-details />
            <v-textarea v-else-if="campo.type === 'json'" :id="'perfil-' + campo.key" v-model="form[campo.key]"
              rows="2" variant="outlined" density="comfortable" placeholder="JSON" hide-details />
            <v-text-field v-else :id="'perfil-' + campo.key" v-model="form[campo.key]"
              :type="['decimal', 'entero'].includes(campo.type ?? '') ? 'number' : (campo.type ?? 'text')"
              :step="campo.type === 'entero' ? '1' : campo.type === 'decimal' ? 'any' : undefined"
              :readonly="campo.key === 'identidad'" variant="outlined" density="comfortable" hide-details />
          </div>
        </div>
      </section>
      <div class="d-flex justify-end pt-3">
        <v-btn type="submit" color="primary" prepend-icon="mdi-content-save-outline" class="text-none"
          :disabled="!Object.keys(cambios).length" :loading="guardando">Guardar cambios</v-btn>
      </div>
    </v-form>
  </div>
</template>

<style scoped>
.perfil-seccion { border-bottom: thin solid rgba(var(--v-border-color), var(--v-border-opacity)); padding: 16px 0 24px; margin-bottom: 12px; }
.perfil-campos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 16px; }
</style>
