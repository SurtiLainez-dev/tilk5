<template>
  <div >
    <AuditoriaShell :tab-id="tabId">
      <NuxtPage />
    </AuditoriaShell>
  </div>
</template>

<script setup lang="ts">
import AuditoriaShell from "~/components/layouts/Shellls/AuditoriaShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
