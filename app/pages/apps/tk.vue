<template>
<!--  <TKShell style="margin-top: 20px" :tab-id="tabId">-->
<!--    <NuxtPage />-->
<!--  </TKShell>-->
  <v-row no-gutters>
    <v-col cols="1"></v-col>
    <v-col cols="10"><Inbox/></v-col>
    <v-col cols="1"></v-col>
  </v-row>
</template>

<script setup lang="ts">
import Inbox from "~/components/tasks/inbox.vue";
defineProps<{
  tabId: string;
  params?: Record<string, any>;
}>();
</script>
