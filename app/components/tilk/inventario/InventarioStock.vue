
<script setup lang="ts">
import { computed } from 'vue'
import type {
  StockSucursalInventario
} from "@apptypes/response/inventario/inventario-vendedor";

const props = defineProps<{
  total: number
  sucursales: StockSucursalInventario[]
}>()

const ordenadas = computed(() =>
    [...props.sucursales].sort(
        (a, b) => Number(b.stock_actual) - Number(a.stock_actual)
    )
)
</script>

<template>
  <v-card variant="outlined" rounded="lg">
    <v-card-text class="pa-3">
      <div class="d-flex align-center justify-space-between mb-3">
        <div class="d-flex align-center ga-2">
          <v-icon icon="mdi-store-outline" color="primary" />
          <strong class="text-body-2">Stock por sucursal</strong>
        </div>

        <v-chip
            size="small"
            :color="total > 0 ? 'success' : 'error'"
            variant="tonal"
        >
          {{ total }} unidades
        </v-chip>
      </div>

      <v-table density="compact">
        <thead>
        <tr>
          <th>Sucursal</th>
          <th class="text-end">Existencias</th>
          <th class="text-end">Estado</th>
        </tr>
        </thead>

        <tbody>
        <tr v-for="s in ordenadas" :key="s.sucursal_id">
          <td>{{ s.sucursal }}</td>
          <td class="text-end font-weight-bold">
            {{ s.stock_actual }}
          </td>
          <td class="text-end">
            <v-chip
                size="x-small"
                :color="Number(s.stock_actual) > 0 ? 'success' : 'error'"
                variant="tonal"
            >
              {{ Number(s.stock_actual) > 0 ? 'Disponible' : 'Agotado' }}
            </v-chip>
          </td>
        </tr>

        <tr v-if="!ordenadas.length">
          <td colspan="3" class="text-center py-5">
            Sin registros de inventario
          </td>
        </tr>
        </tbody>
      </v-table>
    </v-card-text>
  </v-card>
</template>
