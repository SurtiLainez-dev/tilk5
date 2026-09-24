<template>
  <div >
    <IndexLogistica/>
  </div>
</template>

<script setup lang="ts">
import IndexLogistica from  "~/components/logistica/user/index.vue"
definePageMeta({
  layout: 'logistica-user'
})
defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
