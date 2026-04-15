<template>
  <v-card class="rounded-lg" elevation="1">
    <v-card-title class="d-flex align-center justify-space-between ga-3">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-warehouse" />
        <span class="text-subtitle-1 font-weight-bold">Inventario</span>
      </div>

      <v-text-field
          v-model="search"
          density="compact"
          variant="outlined"
          hide-details
          clearable
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar por nombre, modelo, código, marca..."
          style="max-width: 420px"
      />
    </v-card-title>

    <v-divider />

    <v-data-table
        :headers="headers"
        :items="Inventario"
        :search="search"
        :items-per-page="15"
        class="inv-table"
        fixed-header
        height="560"
        hover
        density="comfortable"
    >
      <!-- Nombre con estilo -->
      <template #item.nombre_articulo="{ item }">
        <div class="d-flex flex-column">
          <span class="font-weight-medium text-truncate">
            {{ item.nombre_articulo || "—" }}
          </span>
          <span class="text-caption text-medium-emphasis text-truncate">
            {{ item.descripcion_corta || "" }}
          </span>
        </div>
      </template>

      <!-- Código del sistema como chip -->
      <template #item.codigo_sistema="{ item }">
        <v-chip
            v-if="item.codigo_sistema"
            size="small"
            variant="tonal"
            class="text-mono"
        >
          {{ item.codigo_sistema }}
        </v-chip>
        <span v-else>—</span>
      </template>

      <!-- Familia + fam -->
      <template #item.familia="{ item }">
        <div class="d-flex flex-column">
          <span class="text-body-2">{{ item.familia || "—" }}</span>
          <span class="text-caption text-medium-emphasis">
            {{ item.fam ? `FAM: ${item.fam}` : "" }}
          </span>
        </div>
      </template>

      <template #no-data>
        <div class="pa-6 text-center text-medium-emphasis">
          No hay datos para mostrar.
        </div>
      </template>
    </v-data-table>
  </v-card>
</template>

<script setup lang="ts">
import {useInventarioStore} from "@/store/inventario.store";
import type {ClienteType} from "@apptypes/api/cliente/ClienteType";
import type {GetInventarioType} from "@apptypes/api/inventario/ArticuloType";

const useInventario = useInventarioStore();

const props = defineProps<{
  cliente: ClienteType | null;
}>();
onMounted(()=>{
  useInventario.getInventario();
})

const Inventario:GetInventarioType = computed(()=>{
  return useInventario.INVENTARIO
})

const search = ref('')
const headers = [
  { title: "Artículo", key: "nombre_articulo", sortable: true, width: 360 },
  { title: "Modelo", key: "modelo", sortable: true, width: 160 },
  { title: "Código", key: "codigo_sistema", sortable: true, width: 150 },
  { title: "Marca", key: "marca", sortable: true, width: 140 },
  { title: "Familia", key: "familia", sortable: true, width: 200 },
] as const
</script>

<style scoped>
.inv-table :deep(.v-data-table__th) {
  font-weight: 700;
}

.text-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}
</style>
