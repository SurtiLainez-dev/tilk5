<template>
  <v-container fluid class="pa-4">
    <v-card rounded="lg" elevation="1">
      <div class="pa-4">
        <div v-if="!fileId" class="pa-10 text-center text-medium-emphasis">
          <v-icon size="40" class="mb-2">mdi-file-alert-outline</v-icon>
          <div class="text-subtitle-2 font-weight-bold">Sin URL </div>
          <div class="text-caption">No se envió la URL del PDF para previsualización.</div>
        </div>

        <PdfViewer v-else :url="fileId" />
      </div>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
import PdfViewer from "@/components/tilk/PdfViewer.vue";
import { useTabsStore } from "@/store/tabs.store";
import {useRoute} from "vue-router";
const tabs = useTabsStore();

const currentTab = computed(() => {
  const id = tabs.activeId
  if (!id) return null
  return tabs.tabs.find((t: any) => t.id === id) ?? null
})

const fileId = computed(() => currentTab.value?.params?.fileId ?? null)

</script>

<style scoped>

</style>
