<template>
  <ColeccionShell :tab-id="tabId">
    <NuxtPage />
  </ColeccionShell>
</template>

<script setup lang="ts">
import ColeccionShell from "@/components/layouts/Shellls/ColeccionShell.vue"
defineProps<{
  tabId?: string;
  params?: Record<string, unknown>;
}>();
</script>
