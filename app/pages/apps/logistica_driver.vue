<template>
  <div >
    <IndexLogisticaDriver/>
  </div>
</template>

<script setup lang="ts">
import IndexLogisticaDriver from  "~/components/logistica/driver/index.vue"
definePageMeta({
  layout: 'logistica-user'
})
defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
