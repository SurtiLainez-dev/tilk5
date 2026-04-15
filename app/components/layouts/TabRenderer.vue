<template>
  <component
      :is="innerComponent"
      :tab-id="tab.id"
      :params="tab.params"
  />
</template>

<script setup lang="ts">
defineProps<{
  tab: { id: string; appKey: string; params?: Record<string, any> };
  innerComponent: any;
}>();
</script>
