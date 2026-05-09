<template>

</template>

<script setup lang="ts">
import { computed, watchEffect } from "vue";
import {useRoute} from "vue-router";
import { useTabsStore } from "@/store/tabs.store";
import { useTilkPestanasStore } from "@/store/tilk.store";


const route = useRoute();
const tabs = useTabsStore();
const tilk = useTilkPestanasStore();
const tabId = computed(() => tabs.activeId);
const id = computed(() => Number(route.params.venta));
const payload = computed(() => ({ id: id.value }));

const st = computed(() => tilk.getState(tabId.value, "venta_id", payload.value));
const Venta = computed(() => st.value.data);


watchEffect(() => {
  if (!tabId.value) return;
  if (!Number.isFinite(id.value) || id.value <= 0) return;

  tilk.fetchData(tabId.value, "perfiles_id", payload.value);
});

watchEffect(() => {
  if (!Venta.value) return;
  const title = `Venta #${Venta.value.cod ?? ""}`.trim();
  if (title) tabs.updateTitle(tabId.value, title);
});
</script>

<style scoped>

</style>
