<template>
  <div >
    <TilkShell :tab-id="tabId">
      <NuxtPage />
    </TilkShell>
  </div>
</template>

<script setup lang="ts">
import TilkShell from "@/components/layouts/TilkShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
