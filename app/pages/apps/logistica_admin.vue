<template>
  <LogisticaShell :tab-id="tabId">
    <PanelLogistica/>
  </LogisticaShell>
</template>

<script setup lang="ts">
import LogisticaShell from "~/components/layouts/Shellls/LogisticaShell.vue";
import PanelLogistica from "~/pages/apps/logistica/admin/index.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>

<style scoped>

</style>
