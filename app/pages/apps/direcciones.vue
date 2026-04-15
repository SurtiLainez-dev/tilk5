<template>
<DireccionesShell :tab-id="tabId">
  <NuxtPage/>
</DireccionesShell>
</template>

<script setup lang="ts">
import DireccionesShell from "@/components/layouts/Shellls/DireccionesShell.vue";
defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>

<style scoped>

</style>
