<template>
  <TraspasoDetalle :key="id" :id="id" />
</template>

<script setup lang="ts">
import TraspasoDetalle from '~/components/sac/traspasos/TraspasoDetalle.vue'

const route = useRoute()
const id = computed(() => String(route.params.id || ''))
</script>
