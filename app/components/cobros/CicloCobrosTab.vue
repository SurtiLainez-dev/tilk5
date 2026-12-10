<template>
  <PanelCicloCobros v-if="params?.id" :key="params.id" :id="String(params.id)" :admin="params.admin === true"
                    modo="ciclos" @cerrar="volver" />
</template>

<script setup lang="ts">
import PanelCicloCobros from './PanelCicloCobros.vue'
import { useTabsStore } from '@/store/tabs.store'

const props = defineProps<{ tabId: string; params?: { id?: string; admin?: boolean; origen?: string } }>()
const tabs = useTabsStore()
function volver() {
  if (props.params?.origen) tabs.setActive(props.params.origen)
  tabs.closeTab(props.tabId)
}
</script>
