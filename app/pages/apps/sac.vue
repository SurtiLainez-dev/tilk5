<template>
  <SacShell :tab-id="tabId">
    <NuxtPage />
  </SacShell>
</template>

<script setup lang="ts">
import SacShell from "~/components/layouts/Shellls/SacShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
