<template>
<!--  <TKShell style="margin-top: 20px" :tab-id="tabId">-->
<!--    <NuxtPage />-->
<!--  </TKShell>-->
  <div style="background-color: #1ec31e">
    <Inbox/>
  </div>
</template>

<script setup lang="ts">
import Inbox from "~/components/tasks/inbox.vue";
definePageMeta({
  layout: 'tk'
})
defineProps<{
  tabId?: string;
  params?: Record<string, any>;
}>();
</script>
