<template>
  <div class="ctg-page">
    <div class="ctg-page-heading">
      <div>
        <h1>Períodos Contables</h1>
        <p>Consulta los meses por ejercicio y registra un nuevo año contable.</p>
      </div>
    </div>

    <div class="ctg-page-card pa-4">
      <v-form class="d-flex flex-wrap align-start ga-3" @submit.prevent="crear">
        <v-text-field
          v-model="anio"
          label="Año del ejercicio"
          type="number"
          min="1000"
          max="9999"
          step="1"
          required
          density="compact"
          variant="outlined"
          hide-details
          class="flex-grow-0"
          style="width: 180px"
          :disabled="guardando"
        />
        <v-btn type="submit" color="primary" :loading="guardando" :disabled="cargando || !anioValido">
          Crear ejercicio
        </v-btn>
      </v-form>
      <p class="text-body-2 mt-2">Se crearán los 12 meses en estado abierto.</p>

      <v-alert v-if="error" type="error" variant="tonal" class="mt-4">{{ error }}</v-alert>
      <v-alert v-if="creado" type="success" variant="tonal" class="mt-4">
        Se creó el ejercicio {{ creado }} con sus 12 períodos.
      </v-alert>

      <v-divider class="my-4" />

      <div class="d-flex flex-wrap align-center ga-3 mb-4">
        <v-select
          v-model="seleccion"
          :items="ejercicios"
          item-title="ejercicio"
          item-value="ejercicio"
          label="Ejercicio"
          density="compact"
          variant="outlined"
          hide-details
          class="flex-grow-0"
          style="width: 180px"
          :disabled="cargando || !ejercicios.length"
        />
        <v-btn variant="outlined" :loading="cargando" :disabled="guardando" @click="cargar">
          Recargar
        </v-btn>
      </div>

      <v-table v-if="periodos.length" density="compact">
        <thead>
          <tr>
            <th>Mes</th>
            <th>Fecha de inicio</th>
            <th>Fecha de fin</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="periodo in periodos" :key="periodo.slug">
            <td>{{ periodo.nombre }}</td>
            <td>{{ mostrarFecha(periodo.fecha_inicio) }}</td>
            <td>{{ mostrarFecha(periodo.fecha_fin) }}</td>
            <td>{{ etiquetas[periodo.estado] }}</td>
          </tr>
        </tbody>
      </v-table>
      <p v-else-if="!cargando && !error">Aún no hay ejercicios registrados.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'contabilidad-general' })
useHead({ title: 'Períodos Contables | Tilk ERP' })

type Estado = 'ABIERTO' | 'CERRADO' | 'BLOQUEADO'
type Ejercicio = {
  ejercicio: number
  periodos: Array<{
    slug: string
    nombre: string
    fecha_inicio: string
    fecha_fin: string
    estado: Estado
  }>
}

const etiquetas: Record<Estado, string> = {
  ABIERTO: 'Abierto',
  CERRADO: 'Cerrado',
  BLOQUEADO: 'Bloqueado',
}

const { $api2 } = useNuxtApp()
const ruta = '/contabilidad/ejercicios'
const anio = ref<string | number>(String(new Date().getFullYear()))
const ejercicios = ref<Ejercicio[]>([])
const seleccion = ref<number | null>(null)
const cargando = ref(true)
const guardando = ref(false)
const error = ref('')
const creado = ref<number | null>(null)
const anioValido = computed(() => /^[1-9]\d{3}$/.test(String(anio.value)))
const periodos = computed(() => ejercicios.value.find(item => item.ejercicio === seleccion.value)?.periodos ?? [])

function mostrarFecha(fecha: string) {
  return fecha.split('-').reverse().join('/')
}

function mensajeError(causa: unknown, alternativa: string) {
  const mensaje = (causa as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
  return Array.isArray(mensaje) ? mensaje.join('. ') : mensaje || alternativa
}

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<Ejercicio[]>(ruta)
    ejercicios.value = data
    if (!data.some(item => item.ejercicio === seleccion.value)) {
      seleccion.value = data[0]?.ejercicio ?? null
    }
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudieron consultar los ejercicios.')
  } finally {
    cargando.value = false
  }
}

async function crear() {
  if (!anioValido.value || guardando.value || cargando.value) return
  guardando.value = true
  error.value = ''
  creado.value = null
  try {
    const { data } = await $api2.post<Ejercicio>(ruta, { ejercicio: Number(anio.value) })
    ejercicios.value = [data, ...ejercicios.value.filter(item => item.ejercicio !== data.ejercicio)]
      .sort((a, b) => b.ejercicio - a.ejercicio)
    seleccion.value = data.ejercicio
    creado.value = data.ejercicio
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudo crear el ejercicio.')
  } finally {
    guardando.value = false
  }
}

onMounted(cargar)
</script>

