<template>
  <div class="cobros-shell">
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
defineProps<{ tabId?: string; params?: Record<string, unknown> }>()
</script>

<style scoped>
.cobros-shell { width: 100%; min-width: 0; }
</style>
