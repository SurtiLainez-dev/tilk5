<template>
  <div v-if="alertas?.length" class="alerts-wrap">
    <v-alert
        v-for="(alerta, index) in alertas"
        :key="index"
        :type="alerta.tipo"
        :icon="alerta.icono"
        variant="tonal"
        rounded="xl"
    >
      <strong>{{ alerta.titulo }}</strong>
      <div>{{ alerta.mensaje }}</div>
    </v-alert>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  alertas: any[]
}>()
</script>

<style scoped>
.alerts-wrap {
  display: grid;
  gap: 12px;
  margin-bottom: 18px;
}
</style>
