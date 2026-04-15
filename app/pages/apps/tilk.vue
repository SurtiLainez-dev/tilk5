<template>
  <TilkShell :tab-id="tabId">
    <NuxtPage />
  </TilkShell>
</template>

<script setup lang="ts">
import TilkShell from "@/components/layouts/TilkShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
