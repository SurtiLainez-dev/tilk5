
<template>
  <MenuModulos
      categoria="Facturación"
      titulo="Espacio de Facturación"
      subtitulo="Selecciona un módulo para comenzar."
      :data="facturacionMenu"
  />
</template>

<script setup lang="ts">
import MenuModulos from "@app/components/shared/MenuModulos.vue";
import { facturacionMenu } from "@app/data/menus/facturacion.data";
</script>
