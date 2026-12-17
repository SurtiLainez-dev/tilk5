<script setup lang="ts">
import { onMounted, ref } from 'vue'

interface Motocicleta {
  id: string
  nombre_articulo: string
  modelo: string | null
  color: string | null
  chasis: string
  motor: string
  placa: string | null
  cliente: string | null
  cuenta: string | null
  imprimible: boolean
  fecha_venta: string | null
  sucursal: string | null
  tipo_venta: number | string | null
}

const { $api2 } = useNuxtApp()
const endpoint = 'gestiones/permisos-motocicletas'
const items = ref<Motocicleta[]>([])
const buscar = ref('')
const termino = ref('')
const pagina = ref(1)
const siguiente = ref(false)
const cargando = ref(false)
const imprimiendo = ref<string | null>(null)
const error = ref('')
const errorPdf = ref('')

async function cargar(destino = 1, consulta = buscar.value.trim()) {
  cargando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<{ items: Motocicleta[]; siguiente: boolean }>(endpoint, {
      params: { buscar: consulta, pagina: destino },
    })
    items.value = data.items
    siguiente.value = data.siguiente
    pagina.value = destino
    termino.value = consulta
  } catch {
    error.value = 'No se pudieron cargar las motocicletas vendidas.'
  } finally {
    cargando.value = false
  }
}

async function imprimir(moto: Motocicleta) {
  if (imprimiendo.value) return
  errorPdf.value = ''
  const ventana = window.open('', '_blank')
  if (!ventana) {
    errorPdf.value = 'Permite las ventanas emergentes para abrir el PDF.'
    return
  }
  ventana.opener = null
  imprimiendo.value = moto.id
  try {
    const { data } = await $api2.post<Blob>(endpoint + '/' + moto.id + '/pdf', {}, { responseType: 'blob', timeout: 60000 })
    const url = URL.createObjectURL(data)
    ventana.location.replace(url)
    window.setTimeout(() => URL.revokeObjectURL(url), 120000)
  } catch {
    ventana.close()
    errorPdf.value = 'No se pudo generar la constancia. Verifica que la venta siga vinculada a esta motocicleta.'
  } finally {
    imprimiendo.value = null
  }
}

onMounted(() => cargar())
</script>

<template>
  <v-container class="permiso-page py-8">
    <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/apps/tilk" class="text-none mb-4">Tilk</v-btn>
    <header class="mb-6">
      <h1 class="text-h4 font-weight-bold">Permisos para circular sin placa</h1>
      <p class="text-body-2 text-medium-emphasis mt-2">Consulta las motocicletas vendidas y abre su constancia de venta en PDF.</p>
    </header>

    <v-card variant="outlined" rounded="xl">
      <v-form class="d-flex flex-wrap align-center ga-3 pa-4" @submit.prevent="cargar()">
        <v-text-field v-model="buscar" class="flex-grow-1" label="Cliente, cuenta, motocicleta, chasis o motor"
          prepend-inner-icon="mdi-magnify" variant="outlined" density="comfortable" maxlength="100" hide-details />
        <v-btn type="submit" color="primary" :loading="cargando" class="text-none">Buscar</v-btn>
      </v-form>
      <v-divider />
      <v-progress-linear v-if="cargando" indeterminate color="primary" />
      <v-alert v-if="error" class="ma-4" type="error" variant="tonal">{{ error }}</v-alert>
      <v-alert v-if="errorPdf" class="ma-4" type="error" variant="tonal">{{ errorPdf }}</v-alert>
      <p v-if="!cargando && !error && !items.length" class="pa-8 text-center text-medium-emphasis">
        No se encontraron motocicletas vendidas.
      </p>
      <v-list v-if="items.length" lines="three">
        <template v-for="(moto, indice) in items" :key="moto.id">
          <v-divider v-if="indice" />
          <v-list-item class="py-4" prepend-icon="mdi-motorbike">
            <v-list-item-title class="font-weight-bold text-wrap">{{ moto.nombre_articulo }}</v-list-item-title>
            <div class="text-body-2 mt-1">{{ moto.cliente || 'Cliente sin vínculo' }} · {{ moto.cuenta || 'Cuenta sin vínculo' }}
              <span v-if="moto.fecha_venta"> · {{ moto.fecha_venta }}</span>
              <span v-if="moto.sucursal"> · {{ moto.sucursal }}</span>
              <span v-if="Number(moto.tipo_venta) === 1"> · Contado</span>
              <span v-else-if="Number(moto.tipo_venta) === 2"> · Crédito</span>
            </div>
            <div class="text-caption text-medium-emphasis mt-1">
              Chasis {{ moto.chasis || '—' }} · Motor {{ moto.motor || '—' }}
              <span v-if="moto.color"> · {{ moto.color }}</span>
              <span v-if="moto.placa"> · Placa {{ moto.placa }}</span>
            </div>
            <v-btn class="text-none mt-2" variant="tonal" color="primary" prepend-icon="mdi-printer"
              :disabled="!moto.imprimible || (imprimiendo !== null && imprimiendo !== moto.id)"
              :loading="imprimiendo === moto.id" @click="imprimir(moto)">Imprimir</v-btn>
          </v-list-item>
        </template>
      </v-list>
      <div v-if="pagina > 1 || siguiente" class="d-flex align-center justify-end ga-2 pa-4">
        <v-btn icon="mdi-chevron-left" aria-label="Página anterior" variant="text"
          :disabled="cargando || pagina <= 1" @click="cargar(pagina - 1, termino)" />
        <span>Página {{ pagina }}</span>
        <v-btn icon="mdi-chevron-right" aria-label="Página siguiente" variant="text"
          :disabled="cargando || !siguiente" @click="cargar(pagina + 1, termino)" />
      </div>
    </v-card>
  </v-container>
</template>

<style scoped>
.permiso-page { max-width: 1080px; }
</style>
