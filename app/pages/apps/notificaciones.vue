<template>
  <NotificacionesShell :tab-id="tabId">
    <NuxtPage />
  </NotificacionesShell>
</template>

<script setup lang="ts">
import NotificacionesShell from "~/components/layouts/Shellls/NotificacionesShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
