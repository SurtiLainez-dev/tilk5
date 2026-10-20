<script setup lang="ts">
import { ref } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import {
  ModuleRegistry,
  AllCommunityModule,
  themeQuartz,
  type ColDef,
} from 'ag-grid-community'

ModuleRegistry.registerModules([AllCommunityModule])

definePageMeta({
  layout: false,
})

const modoOscuro = ref(false)

const temaClaro = themeQuartz.withParams({
  spacing: 8,
  fontSize: 14,
})

const temaOscuro = themeQuartz.withParams({
  spacing: 8,
  fontSize: 14,
  backgroundColor: '#171b24',
  foregroundColor: '#e5e7eb',
  headerBackgroundColor: '#242a36',
})

const columnas = ref<ColDef[]>([
  {
    field: 'codigo',
    headerName: 'Código',
    width: 140,
    pinned: 'left',
  },
  {
    field: 'cliente',
    headerName: 'Cliente',
    minWidth: 200,
  },
  {
    field: 'sucursal',
    headerName: 'Sucursal',
    minWidth: 180,
  },
  {
    field: 'proveedor',
    headerName: 'Proveedor',
    minWidth: 180,
  },
  {
    field: 'estado',
    headerName: 'Estado',
    minWidth: 150,
  },
])

const registros = ref([
  {
    codigo: 'FG-001',
    cliente: 'Juan Pérez',
    sucursal: 'Sucursal Centro',
    proveedor: 'Proveedor A',
    estado: 'Pendiente',
  },
  {
    codigo: 'FG-002',
    cliente: 'María López',
    sucursal: 'Sucursal Norte',
    proveedor: 'Proveedor B',
    estado: 'Procesando',
  },
  {
    codigo: 'FG-003',
    cliente: 'Carlos Martínez',
    sucursal: 'Sucursal Centro',
    proveedor: 'Proveedor A',
    estado: 'Cerrado',
  },
])

const configuracionColumnas: ColDef = {
  sortable: true,
  filter: true,
  resizable: true,
  editable: true,
}
</script>

<template>
  <v-container fluid class="pa-4">
    <div class="d-flex align-center justify-space-between mb-4">
      <div>
        <h2>Prueba de AG Grid</h2>
        <p class="text-medium-emphasis">
          Tabla estilo Excel para fichas de garantía
        </p>
      </div>

      <v-btn
          :prepend-icon="modoOscuro ? 'mdi-weather-sunny' : 'mdi-weather-night'"
          variant="tonal"
          @click="modoOscuro = !modoOscuro"
      >
        {{ modoOscuro ? 'Modo claro' : 'Modo oscuro' }}
      </v-btn>
    </div>

    <ClientOnly>
      <AgGridVue
          :theme="modoOscuro ? temaOscuro : temaClaro"
          :column-defs="columnas"
          :row-data="registros"
          :default-col-def="configuracionColumnas"
          :pagination="true"
          :pagination-page-size="20"
          :animate-rows="true"
          style="width: 100%; height: 600px"
      />
    </ClientOnly>
  </v-container>
</template>
