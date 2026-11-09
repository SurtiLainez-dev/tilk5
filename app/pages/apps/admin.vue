<template>
  <div >
    <AdminShell :tab-id="tabId">
      <NuxtPage />
    </AdminShell>
  </div>
</template>

<script setup lang="ts">


import AdminShell from "@app/components/layouts/Shellls/AdminShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
