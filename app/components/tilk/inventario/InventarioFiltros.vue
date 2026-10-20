
<script setup lang="ts">
import { computed } from 'vue'
import type {
  FiltrosInventario,
  OpcionesFiltrosInventario
} from "@apptypes/response/inventario/inventario-vendedor";

const props = defineProps<{
  modelValue: FiltrosInventario
  opciones: OpcionesFiltrosInventario
  cargando?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: FiltrosInventario): void
  (e: 'limpiar'): void
}>()

const subFamilias = computed(() => {
  if (!props.modelValue.familia_id) {
    return props.opciones.sub_familias
  }

  return props.opciones.sub_familias.filter(
      x => Number(x.familia_articulo_id) ===
          Number(props.modelValue.familia_id)
  )
})

function actualizar(
    campo: keyof FiltrosInventario,
    valor: any
) {
  const nuevo: FiltrosInventario = {
    ...props.modelValue,
    [campo]: valor,
    page: 1,
  }

  if (campo === 'familia_id') {
    nuevo.sub_familia_id = null
  }

  emit('update:modelValue', nuevo)
}
</script>

<template>
  <v-card variant="outlined" rounded="lg" class="pa-3">
    <div class="d-flex align-center justify-space-between mb-3">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-tune-variant" color="primary" />
        <span class="text-subtitle-2 font-weight-bold">
          Filtrar inventario
        </span>
      </div>

      <v-btn
          size="small"
          variant="text"
          color="primary"
          prepend-icon="mdi-filter-remove-outline"
          @click="emit('limpiar')"
      >
        Limpiar
      </v-btn>
    </div>

    <v-row dense>
      <v-col cols="12" sm="6" md="3">
        <v-autocomplete
            :model-value="modelValue.marca_id"
            :items="opciones.marcas"
            item-title="nombre"
            item-value="id"
            label="Marca"
            variant="outlined"
            density="compact"
            clearable
            hide-details
            :loading="cargando"
            @update:model-value="actualizar('marca_id', $event)"
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-autocomplete
            :model-value="modelValue.familia_id"
            :items="opciones.familias"
            item-title="nombre"
            item-value="id"
            label="Familia"
            variant="outlined"
            density="compact"
            clearable
            hide-details
            @update:model-value="actualizar('familia_id', $event)"
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-autocomplete
            :model-value="modelValue.sub_familia_id"
            :items="subFamilias"
            item-title="nombre"
            item-value="id"
            label="Subfamilia"
            variant="outlined"
            density="compact"
            clearable
            hide-details
            @update:model-value="actualizar('sub_familia_id', $event)"
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-autocomplete
            :model-value="modelValue.sucursal_id"
            :items="opciones.sucursales"
            item-title="nombre"
            item-value="id"
            label="Sucursal"
            variant="outlined"
            density="compact"
            clearable
            hide-details
            @update:model-value="actualizar('sucursal_id', $event)"
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-select
            :model-value="modelValue.disponibilidad"
            :items="[
            { title: 'Todos', value: 'todos' },
            { title: 'Disponibles', value: 'disponibles' },
            { title: 'Agotados', value: 'agotados' }
          ]"
            label="Disponibilidad"
            variant="outlined"
            density="compact"
            hide-details
            @update:model-value="actualizar('disponibilidad', $event)"
        />
      </v-col>

      <v-col cols="6" sm="3" md="2">
        <v-text-field
            :model-value="modelValue.precio_min"
            label="Precio mínimo"
            type="number"
            min="0"
            prefix="L"
            variant="outlined"
            density="compact"
            hide-details
            @update:model-value="actualizar(
            'precio_min',
            $event === '' || $event === null ? null : Number($event)
          )"
        />
      </v-col>

      <v-col cols="6" sm="3" md="2">
        <v-text-field
            :model-value="modelValue.precio_max"
            label="Precio máximo"
            type="number"
            min="0"
            prefix="L"
            variant="outlined"
            density="compact"
            hide-details
            @update:model-value="actualizar(
            'precio_max',
            $event === '' || $event === null ? null : Number($event)
          )"
        />
      </v-col>

      <v-col cols="12" sm="6" md="4">
        <v-select
            :model-value="modelValue.orden"
            :items="[
            { title: 'Nombre A-Z', value: 'nombre_asc' },
            { title: 'Nombre Z-A', value: 'nombre_desc' },
            { title: 'Menor precio', value: 'precio_asc' },
            { title: 'Mayor precio', value: 'precio_desc' },
            { title: 'Mayor existencia', value: 'stock_desc' },
            { title: 'Menor existencia', value: 'stock_asc' },
            { title: 'Más recientes', value: 'recientes' }
          ]"
            label="Ordenar por"
            variant="outlined"
            density="compact"
            hide-details
            @update:model-value="actualizar('orden', $event)"
        />
      </v-col>

      <v-col cols="12">
        <v-checkbox
            :model-value="modelValue.promocion"
            label="Solo artículos con promoción de contado"
            color="success"
            density="compact"
            hide-details
            @update:model-value="actualizar('promocion', !!$event)"
        />
      </v-col>
    </v-row>
  </v-card>
</template>
