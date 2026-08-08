<template>
  <FacturacionShell :tab-id="tabId">
    <NuxtPage/>
  </FacturacionShell>
</template>

<script setup lang="ts">

import FacturacionShell from "~/components/layouts/Shellls/FacturacionShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>

<style scoped>

</style>
