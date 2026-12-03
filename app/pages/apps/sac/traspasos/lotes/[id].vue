<template>
  <TraspasoLoteDetalle :key="id" :id="id" />
</template>

<script setup lang="ts">
import TraspasoLoteDetalle from '~/components/sac/traspasos/TraspasoLoteDetalle.vue'

const route = useRoute()
const id = computed(() => String(route.params.id || ''))
</script>
