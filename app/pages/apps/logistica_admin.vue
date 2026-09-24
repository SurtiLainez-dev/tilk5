<template>
  <LogisticaShell :tab-id="tabId">
    <NuxtPage/>
  </LogisticaShell>
</template>

<script setup lang="ts">
import LogisticaShell from "~/components/layouts/Shellls/LogisticaShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>

<style scoped>

</style>
