<template>
  <v-app-bar  app flat density="comfortable" class="tilk-topbar" :order="props.order ?? 0" height="56" style="z-index:49">
    <v-spacer />
    <div class="center-title">{{ title }}</div>
    <v-spacer />

    <v-btn icon size="small" variant="text">
      <v-icon>mdi-dots-vertical</v-icon>
    </v-btn>
  </v-app-bar>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { storeToRefs } from "pinia";
const props = defineProps<{ order?: number }>();

import { useTabsStore } from "@/store/tabs.store";
const tabsStore = useTabsStore();

const { activeTab } = storeToRefs(tabsStore);
const title = computed(() => activeTab.value?.title ?? "Tilk");
</script>

<style scoped>
.tilk-topbar {
  background: #ffffff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.center-title {
  font-size: 13px;
  font-weight: 600;
  opacity: 0.85;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
