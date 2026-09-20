<template>
  <OnlineSurtilainez :tab-id="tabId">
    <NuxtPage/>
  </OnlineSurtilainez>
</template>

<script setup lang="ts">
import OnlineSurtilainez from "~/components/layouts/Shellls/Online-surtilainezShell.vue";

defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>

<style scoped>

</style>
