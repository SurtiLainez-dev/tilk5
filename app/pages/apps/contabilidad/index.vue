<template>

  <MenuModulos
      categoria="Contabilidad"
      titulo="Espacio de Contabilidad"
      subtitulo="Selecciona un módulo para comenzar."
      :data="contabilidadMenu"
  />

</template>

<script setup lang="ts">

import MenuModulos from "@app/components/shared/MenuModulos.vue";

import { contabilidadMenu} from "@app/data/menus/contabilidad.data";

</script>
