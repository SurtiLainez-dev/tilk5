<template>
  <v-container style="max-width: 1100px">
    <h1 class="text-h5 mb-4">Órdenes de la sucursal</h1>
    <p v-if="nombreSucursal" class="text-body-2 mb-4">{{ nombreSucursal }}</p>
    <v-progress-linear v-if="cargando" indeterminate />
    <v-alert v-else-if="error" type="error" variant="tonal">No se pudieron consultar las órdenes de la sucursal.</v-alert>
    <v-card v-else variant="outlined" rounded="lg">
      <v-data-table :items="ordenes" :headers="columnas" item-value="id" show-expand
        no-data-text="No hay órdenes registradas para esta sucursal.">
        <template #item.estado="{ item }">{{ Number(item.estado) ? 'Registrada' : 'Pendiente' }}</template>
        <template #expanded-row="{ item, columns }">
          <tr><td :colspan="columns.length" class="py-3">
            <p v-if="item.observacion">{{ item.observacion }}</p>
            <v-list density="compact">
              <v-list-item v-for="linea in item.cuerpo_orden_entradas" :key="linea.id"
                :title="linea.articulo?.nombre_articulo || 'Artículo ' + linea.articulo_id"
                :subtitle="'Cantidad: ' + linea.cantidad" />
            </v-list>
          </td></tr>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
const { $api } = useNuxtApp()
const { consultarSucursal } = useSucursalOrdenEntrada()
const nombreSucursal = ref('')
const cargando = ref(true)
const error = ref(false)
const ordenes = ref<any[]>([])
const columnas = [
  { title: 'Orden', key: 'codigo' },
  { title: 'Fecha', key: 'fecha_creacion' },
  { title: 'Proveedor', key: 'proveedor.nombre' },
  { title: 'Tipo', key: 'tipo_entrada_articulo.nombre' },
  { title: 'Estado', key: 'estado' },
]
onMounted(async () => {
  try {
    const sucursal = await consultarSucursal()
    if (!sucursal) throw new Error('Sucursal sin asignar')
    nombreSucursal.value = sucursal.nombre
    const { data } = await $api.get('orden_entradas/sucursal/' + sucursal.id)
    ordenes.value = [...data.ordenes].sort((a, b) => Number(b.id) - Number(a.id))
  } catch {
    error.value = true
  } finally {
    cargando.value = false
  }
})
</script>
