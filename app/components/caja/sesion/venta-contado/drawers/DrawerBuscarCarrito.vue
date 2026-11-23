
<script setup lang="ts">
import { computed } from 'vue'

import type {
  VentaContadoCarritoAbierto,
} from '@app/services/caja/venta-contado/caja-venta-contado-carritos.service'

const props = defineProps<{
  modelValue: boolean
  carritos: VentaContadoCarritoAbierto[]
  cargando?: boolean
  error?: string | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  seleccionar: [carrito: VentaContadoCarritoAbierto]
  nuevo: []
  recargar: []
}>()

const abierto = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

const dinero = (valor: number) =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
    }).format(Number(valor) || 0)

const fecha = (valor: string) => {
  if (!valor) return 'Sin fecha'

  const fechaCreacion = new Date(valor)

  if (Number.isNaN(fechaCreacion.getTime())) return valor

  return fechaCreacion.toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <v-dialog
      v-model="abierto"
      max-width="650"
      scrollable
      persistent
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center ga-3 pa-4">
        <v-icon
            icon="mdi-cart-search"
            color="primary"
            size="28"
        />

        <div class="flex-grow-1">
          <div class="text-subtitle-1 font-weight-bold">
            Carritos abiertos
          </div>

          <div class="text-caption text-medium-emphasis">
            Selecciona un carrito o comienza uno nuevo.
          </div>
        </div>

        <v-btn
            icon="mdi-refresh"
            variant="text"
            size="small"
            :disabled="cargando"
            @click="emit('recargar')"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <v-alert
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-4"
        >
          Este cliente tiene carritos abiertos.
          Si seleccionas uno, sus artículos se cargarán
          en la venta de contado.
        </v-alert>

        <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            class="mb-4"
        >
          {{ error }}
        </v-alert>

        <div
            v-if="cargando"
            class="text-center py-8"
        >
          <v-progress-circular
              indeterminate
              color="primary"
          />

          <div class="mt-3 text-body-2">
            Consultando carritos...
          </div>
        </div>

        <v-list
            v-else-if="carritos.length"
            class="pa-0"
        >
          <v-list-item
              v-for="carrito in carritos"
              :key="carrito.slug"
              class="carrito-item mb-2"
              rounded="lg"
              :disabled="cargando"
              @click="emit('seleccionar', carrito)"
          >
            <template #prepend>
              <v-avatar
                  color="primary"
                  variant="tonal"
                  rounded="lg"
                  size="42"
              >
                <v-icon icon="mdi-cart-outline" />
              </v-avatar>
            </template>

            <v-list-item-title class="font-weight-bold">
              {{ carrito.nombre || 'Carrito sin nombre' }}
            </v-list-item-title>

            <div class="text-caption text-medium-emphasis mt-1">
              <v-icon
                  icon="mdi-calendar-outline"
                  size="14"
              />
              {{ fecha(carrito.created_at) }}
            </div>

            <div class="text-caption text-medium-emphasis">
              {{ carrito.cantidad_lineas }} líneas
            </div>

            <div class="text-body-2 font-weight-bold mt-1">
              Total: {{ dinero(carrito.total_neto) }}
            </div>

            <template #append>
              <v-icon
                  icon="mdi-chevron-right"
                  color="primary"
              />
            </template>
          </v-list-item>
        </v-list>

        <div
            v-else
            class="text-center py-8 text-medium-emphasis"
        >
          No hay carritos disponibles.
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-btn
            variant="outlined"
            color="secondary"
            @click="abierto = false"
        >
          Cerrar
        </v-btn>

        <v-spacer />

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-cart-plus"
            :disabled="cargando"
            @click="emit('nuevo')"
        >
          Crear carrito nuevo
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.carrito-item {
  border: 1px solid rgba(var(--v-border-color), 0.25);
  cursor: pointer;
}

.carrito-item:hover {
  background: rgba(var(--v-theme-primary), 0.06);
}
</style>
