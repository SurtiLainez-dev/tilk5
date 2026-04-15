<template>
  <ReportesShell :tab-id="tabId">
    <NuxtPage />
  </ReportesShell>
</template>

<script setup lang="ts">
import ReportesShell from "@/components/layouts/ReportesShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
