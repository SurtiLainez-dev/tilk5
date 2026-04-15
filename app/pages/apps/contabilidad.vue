<template>
<ContabilidadShell :tab-id="tabId">
  <NuxtPage/>
</ContabilidadShell>
</template>

<script setup lang="ts">
import ContabilidadShell from "@/components/layouts/Shellls/ContabilidadShell.vue";
defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>

<style scoped>

</style>
