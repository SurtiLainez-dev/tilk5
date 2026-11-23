<script setup lang="ts">

import DrawerClientes from '@app/components/clientes/DrawerBuscarCliente.vue'

import {
  useVentaContado,
} from '@app/composables/caja/venta-contado/useVentaContado'

import {
  CajaVentaContadoClientesService,
} from '@app/services/caja/venta-contado/caja-venta-contado-clientes.service'

defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  cerrar: []
}>()

const {
  seleccionarCliente,
} = useVentaContado()

const clientesService =
    CajaVentaContadoClientesService()

</script>

<template>

  <DrawerClientes
      :model-value="modelValue"
      :buscar="clientesService.buscarClientes"
      @update:model-value="emit('update:modelValue', $event)"
      @seleccionar="seleccionarCliente"
      @cerrar="emit('cerrar')"
  />

</template>
