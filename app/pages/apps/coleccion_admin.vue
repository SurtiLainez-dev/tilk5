<template>
  <ColeccionAdminShell>
    <NuxtPage />
  </ColeccionAdminShell>
</template>

<script setup lang="ts">
import ColeccionAdminShell from "@/components/layouts/Shellls/ColeccionAdminShell.vue"
defineProps<{
  tabId?: string;
  params?: Record<string, unknown>;
}>();
</script>
