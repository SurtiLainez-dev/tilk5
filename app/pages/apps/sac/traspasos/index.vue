<template>
  <v-card>
    <v-tabs
        v-model="tab"
        align-tabs="center"
        color="deep-purple-accent-4"
    >
      <v-tab :value="1">Creados/Reenviados</v-tab>
      <v-tab :value="2">Listos para Lote</v-tab>
      <v-tab :value="3">Lotes Creados</v-tab>
      <v-tab :value="4">Enviados</v-tab>
      <v-tab :value="5">Retornados Exi.</v-tab>
      <v-tab :value="6">Casos en el IP</v-tab>
      <v-tab :value="7">Para Entrega</v-tab>
      <v-tab :value="8">Rechazados</v-tab>
    </v-tabs>

    <v-tabs-window v-model="tab">
      <v-tabs-window-item :value="1">
        <v-container fluid>
          <TraspasosRecibidos @open-row="goToTraspaso" @reload="loadData" :items="Traspasos || []"/>
        </v-container>
      </v-tabs-window-item>
      <v-tabs-window-item :value="2">
        <v-container fluid>
          <TraspasosListos  @crear-lote="crearLoteTraspasosPadre" @open-row="goToTraspaso" @reload="loadData" :items="Traspasos || []"/>
        </v-container>
      </v-tabs-window-item>
      <v-tabs-window-item  :value="3">
        <v-container fluid>
          <TraspasosLotes @open-row="goToTraspaso" @open-lote="goLote"/>
        </v-container>
      </v-tabs-window-item>
      <v-tabs-window-item :value="4">
        <v-container fluid>
          <TraspasosEnviados  @open-row="goToTraspaso" @reload="loadData" :items="Traspasos || []"/>
        </v-container>
      </v-tabs-window-item>
      <v-tabs-window-item :value="8">
        <v-container fluid>
          <TraspasosRechazados   @open-row="goToTraspaso" @reload="loadData" :items="Traspasos || []"/>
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
import TraspasosListos from "~/components/sac/traspasos/TraspasosListos.vue";
import TraspasosRechazados from "~/components/sac/traspasos/TraspasosRechazados.vue";
import { TraspasosService } from "~/services/sac/traspasos/traspasos.service"
import TraspasosEnviados from "~/components/sac/traspasos/TraspasosEnviados.vue";
import TraspasosLotes from "~/components/sac/traspasos/TraspasosLotes.vue"

const { crearLoteTraspasos, getDataLotesTraspasos } = TraspasosService()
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

const crearLoteTraspasosPadre = async (items: ProcesoTraspasoType[]) => {
  const ids = items
      .map((item: any) => Number(item.id))
      .filter(Boolean)

  if (!ids.length) return

  const res = await crearLoteTraspasos({
    traspasos: ids,
    comentario: '',
    fecha_enviado_bufete: null
  })

  if (res?.ok) {
    await loadData()
    tab.value = 4
  }
}

const goLote = (lote: any) => {
  console.log('Abrir lotes', lote)


  goInOrNew(null, {
    appKey: 'tilk',
    path: `/apps/sac/traspasos/lotes/${lote.id}`,
    title: `Lote ${lote.cod}`,
    icon: 'mdi-package-variant-closed',
    params: { loteId: lote.id },
  })
}
</script>

<style scoped>

</style>
