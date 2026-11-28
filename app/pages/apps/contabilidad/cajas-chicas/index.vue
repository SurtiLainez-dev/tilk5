<template>
  <section class="cch-page">
    <header class="cch-heading">
      <div>
        <h1>Cajas Chicas</h1>
        <p>Consulta el saldo y el historial de los fondos de cada sucursal.</p>
      </div>
      <v-btn variant="outlined" color="primary" prepend-icon="mdi-refresh" :loading="cargando" @click="cargar">Recargar</v-btn>
    </header>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-card variant="outlined" rounded="xl" class="cch-card">
      <div class="cch-filtros">
        <v-text-field
          v-model="busqueda" label="Buscar caja o sucursal" prepend-inner-icon="mdi-magnify"
          variant="outlined" density="compact" hide-details clearable
        />
        <v-select
          v-model="estado" :items="estados" item-title="nombre" item-value="id"
          label="Estado" variant="outlined" density="compact" hide-details
        />
      </div>
      <v-progress-linear v-if="cargando" indeterminate />
      <v-list v-if="filtradas.length" class="pa-0" aria-label="Cajas chicas">
        <v-list-item
          v-for="fondo in filtradas" :key="fondo.id"
          :to="'/apps/contabilidad/cajas-chicas/' + encodeURIComponent(fondo.slug)"
          class="cch-row"
        >
          <template #prepend>
            <v-avatar rounded="lg" color="primary" variant="tonal" class="mr-3">
              <v-icon icon="mdi-wallet-outline" />
            </v-avatar>
          </template>
          <div class="cch-lista-contenido">
            <div>
              <div class="cch-lista-nombre">{{ fondo.nombre }}</div>
              <div class="cch-meta">{{ fondo.sucursal }} · {{ fondo.abreviatura }}</div>
              <div class="cch-meta">Asignación: {{ fechaCajaChica(fondo.fecha_asignacion) }}</div>
            </div>
            <v-chip :color="fondo.fecha_finalizacion ? 'secondary' : 'success'" size="small" variant="tonal">
              {{ fondo.fecha_finalizacion ? 'Finalizada' : 'Abierta' }}
            </v-chip>
            <div class="cch-lista-saldo">
              <span class="cch-meta">Saldo actual</span>
              <strong>{{ montoCajaChica(fondo.total_actual) }}</strong>
            </div>
          </div>
          <template #append><v-icon icon="mdi-chevron-right" class="ml-3" /></template>
        </v-list-item>
      </v-list>
      <p v-else-if="!cargando && !error" class="cch-vacio">No hay cajas chicas que coincidan con la consulta.</p>
    </v-card>
  </section>
</template>

<script setup lang="ts">
import {
  CajaChicaConsultaService, errorCajaChica, fechaCajaChica, montoCajaChica, type FondoCajaChica,
} from '~/services/caja/cajas-chicas-consulta.service'

useHead({ title: 'Cajas Chicas | Tilk ERP' })

const service = CajaChicaConsultaService()
const fondos = ref<FondoCajaChica[]>([])
const busqueda = ref<string | null>('')
const estado = ref('todas')
const cargando = ref(true)
const error = ref('')
const estados = [
  { id: 'todas', nombre: 'Todas' }, { id: 'abiertas', nombre: 'Abiertas' }, { id: 'finalizadas', nombre: 'Finalizadas' },
]
const filtradas = computed(() => {
  const termino = busqueda.value?.trim().toLocaleLowerCase() ?? ''
  return fondos.value.filter(fondo =>
    (estado.value === 'todas' || (estado.value === 'finalizadas') === !!fondo.fecha_finalizacion) &&
    [fondo.nombre, fondo.sucursal, fondo.abreviatura].some(valor => valor.toLocaleLowerCase().includes(termino)))
})

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    fondos.value = await service.listar()
  } catch (causa) {
    error.value = errorCajaChica(causa, 'No se pudo consultar el listado de cajas chicas.')
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)
</script>

<style scoped src="~/assets/css/contabilidad/cajas-chicas-consulta.css"></style>
