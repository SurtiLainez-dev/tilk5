<script setup lang="ts">
import TkContenido from '~/components/tasks/TkContenido.vue'

definePageMeta({
  validate: route => typeof route.params.id === 'string' && /^[1-9]\d{0,19}$/.test(route.params.id),
})

const ruta = useRoute()
const manualId = computed(() => String(ruta.params.id))
useHead({ title: 'Manual de trabajo · Tilk' })
</script>

<template>
  <v-container class="manual-lectura py-6">
    <TkContenido :key="manualId" tipo="MANUAL" :manual-id="manualId" />
  </v-container>
</template>

<style scoped>
.manual-lectura { max-width: 1120px; }
</style>
