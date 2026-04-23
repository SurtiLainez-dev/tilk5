<template>
  <v-card>
    <v-tabs
        v-model="tab"
        align-tabs="center"
        color="deep-purple-accent-4"
    >
      <v-tab :value="1">Creados/Reenviados</v-tab>
      <v-tab :value="2">Enviados</v-tab>
      <v-tab :value="3">Retornados Exi.</v-tab>
      <v-tab :value="4">Casos en el IP</v-tab>
      <v-tab :value="5">Para Entrega</v-tab>
    </v-tabs>

    <v-tabs-window v-model="tab">
      <v-tabs-window-item :value="1">
        <v-container fluid>
          <TraspasosRecibidos @open-row="goToTraspaso" :items="Traspasos || []"/>
        </v-container>
      </v-tabs-window-item>
    </v-tabs-window>

  </v-card>
</template>

<script setup lang="ts">
import {computed, ref} from 'vue';
import { useTilkPestanasStore } from "~/store/tilk.store"
import { useTabsStore } from "~/store/tabs.store"
import TraspasosRecibidos from "~/components/sac/traspasos/TraspasosRecibidos.vue";
import { useGoInOrNew } from "~/composables/useGoInOrNew";
import {ProcesoTraspasoType} from "@apptypes/response/sac/ProcesoTraspasoResponse";

const { goInOrNew } = useGoInOrNew();
const tab = ref(null)
const tilkStore = useTilkPestanasStore();
const tabs = useTabsStore()
const tabId = computed(() => tabs.activeId)
onMounted( ()=>{
  loadData();
})

const loadData = ()=>{
  tilkStore.fetchData(tabId.value, "sac_traspasos", null);
}
const Traspasos = computed(() => {
  if (!tabId.value) return null;
  const st = tilkStore.getState(tabId.value, "sac_traspasos");
  return st?.data?.traspasos ?? [];
});
const goToTraspaso = (e:MouseEvent,item: ProcesoTraspasoType)=>{

  goInOrNew(e, {
    appKey: 'tilk',
    path: `/apps/sac/traspasos/${item.uuid}`,
    title: `Traspaso #${item.cod}`,
    icon: 'mdi-account',
    params: { traspasoId: item.uuid },
  })
}
</script>

<style scoped>

</style>
