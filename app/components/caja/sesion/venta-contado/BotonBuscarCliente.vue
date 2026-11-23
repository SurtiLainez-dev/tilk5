
<script setup lang="ts">
import { useVentaContado } from '@app/composables/caja/venta-contado/useVentaContado'

const { abrirBuscarCliente } = useVentaContado()
</script>

<template>
  <v-btn
      color="primary"
      prepend-icon="mdi-account-search-outline"
      @click="abrirBuscarCliente"
  >
    Buscar cliente
  </v-btn>
</template>
