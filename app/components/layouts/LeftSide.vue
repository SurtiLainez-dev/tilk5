<template>
  <v-navigation-drawer
      app
      :permanent="!smAndDown"
      :temporary="smAndDown"
      :model-value="true"
      :rail="!mostrarTitulos"
      :rail-width="railWidth"
      :width="drawerWidth"
      class="tilk-drawer"
      @update:model-value="cerrarSiCorresponde"
      @mouseenter="drawerHover = true"
      @mouseleave="drawerHover = false"
  >
    <v-list density="compact" nav>
      <!-- Tabs abiertas -->
      <v-list-subheader v-if="mostrarTitulos" class="tilk-subheader">
        Abierto
      </v-list-subheader>

      <v-list-item
          v-for="tab in tabs"
          :key="tab.id"
          :active="tab.id === activeId"
          class="tilk-item"
          @click="setActive(tab.id)"
      >
        <template #prepend>
          <v-tooltip v-if="!mostrarTitulos" location="right">
            <template #activator="{ props }">
              <v-icon v-bind="props">{{ tab.icon || 'mdi-application' }}</v-icon>
            </template>
            <span>{{ tab.title }}</span>
          </v-tooltip>

          <v-icon v-else>{{ tab.icon || "mdi-application" }}</v-icon>
        </template>

        <v-list-item-title>{{ tab.title }}</v-list-item-title>

        <template #append>
          <v-btn
              v-if="mostrarTitulos && tab.closable !== false"
              icon
              size="x-small"
              variant="text"
              @click.stop="closeTab(tab.id)"
          >
            <v-icon size="16">mdi-close</v-icon>
          </v-btn>
        </template>
      </v-list-item>

      <v-divider class="my-2" />

      <!-- Accesos fijos (opcional) -->
      <v-list-subheader v-if="mostrarTitulos" class="tilk-subheader">
        Opciones
      </v-list-subheader>

      <v-list-item class="tilk-item" @click="toggleLeftDrawer">
        <template #prepend>
          <v-tooltip v-if="!mostrarTitulos" location="right">
            <template #activator="{ props }">
              <v-icon v-bind="props">mdi-cog</v-icon>
            </template>
            <span>Configuración</span>
          </v-tooltip>
          <v-icon v-else>mdi-dock-left</v-icon>
        </template>
        <v-list-item-title>Esconder Menu</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useDisplay } from "vuetify";
import { storeToRefs } from "pinia";
import { useTabsStore } from "@/store/tabs.store";
import {useUiStore} from "~/store/ui";

const props = defineProps<{
  railWidth?: number;
  drawerWidth?: number;
  expanded?: boolean;
}>();

const railWidth = props.railWidth ?? 64;
const drawerWidth = props.drawerWidth ?? 220;

const { smAndDown } = useDisplay();
const drawerHover = ref(false);
const mostrarTitulos = computed(() => props.expanded || drawerHover.value);

const tabsStore = useTabsStore();
const { tabs, activeId } = storeToRefs(tabsStore);

function setActive(id: string) {
  tabsStore.setActive(id);
}

function closeTab(id: string) {
  tabsStore.closeTab(id);
}

const useUi = useUiStore();
const toggleLeftDrawer = () =>{
  useUi.setSide();
}

function cerrarSiCorresponde(abierto: boolean) {
  if (!abierto && useUi.side) useUi.setSide();
}

function openWelcome() {
  const existing = tabsStore.tabs.find((t) => t.appKey === "welcome");
  if (existing) tabsStore.setActive(existing.id);
  else
    tabsStore.openTab({
      appKey: "welcome",
      title: "Inicio",
      icon: "mdi-home",
      closable: false,
      keepAlive: true,
    });
}

function openSettings() {
  const existing = tabsStore.tabs.find((t) => t.appKey === "settings");
  if (existing) tabsStore.setActive(existing.id);
  else
    tabsStore.openTab(
        {
          appKey: "settings",
          title: "Configuración",
          icon: "mdi-dock-left",
          closable: true,
          keepAlive: true,
        },
        { reuse: true }
    );
}
</script>

<style scoped>
.tilk-drawer {
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

.tilk-subheader {
  opacity: 0.75;
}

/* items */
.tilk-item {
  margin: 4px 6px;
  border-radius: 12px;
}

/* activo */
.tilk-item.v-list-item--active {
  background: rgba(25, 118, 210, 0.10);
}
</style>
