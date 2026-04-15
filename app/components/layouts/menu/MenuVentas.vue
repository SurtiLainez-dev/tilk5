<template>
  <v-menu open-on-hover :close-on-content-click="false" offset="10">
    <template #activator="{ props }">
      <v-btn v-bind="props" variant="text" class="menu-btn" density="comfortable">
        Ventas
        <v-icon size="16" class="ml-1">mdi-chevron-down</v-icon>
      </v-btn>
    </template>

    <v-card class="menu-card" elevation="12">
      <v-list density="compact">
        <v-list-item title="Perfiles" prepend-icon="mdi-account-group" @click="open('ventas:perfiles')" />
        <v-divider class="my-1" />

        <v-menu open-on-hover location="end" offset="10">
          <template #activator="{ props }">
            <v-list-item v-bind="props" title="Ventas" prepend-icon="mdi-cart" append-icon="mdi-chevron-right" />
          </template>

          <v-card class="menu-card" elevation="12">
            <v-list density="compact">
              <v-list-item title="Ventas" prepend-icon="mdi-calendar" @click="open('ventas:index')" />
              <v-list-item title="Ventas canceladas" prepend-icon="mdi-cancel" @click="open('ventas:canceladas')" />
              <v-divider class="my-1" />
              <v-list-item title="Búsqueda de venta" prepend-icon="mdi-magnify" @click="open('ventas:buscar')" />
              <v-list-item title="Búsqueda por serie" prepend-icon="mdi-barcode-scan" @click="open('ventas:serie')" />
            </v-list>
          </v-card>
        </v-menu>

        <v-menu open-on-hover location="end" offset="10">
          <template #activator="{ props }">
            <v-list-item
                v-bind="props"
                title="SDC"
                prepend-icon="mdi-file-document-outline"
                append-icon="mdi-chevron-right"
            />
          </template>

          <v-card class="menu-card" elevation="12">
            <v-list density="compact">
              <v-list-item title="SDC propias" prepend-icon="mdi-file-account" @click="open('sdc:propias')" />
              <v-list-item title="SDC de la sucursal" prepend-icon="mdi-store" @click="open('sdc:sucursal')" />
              <v-divider class="my-1" />
              <v-list-item title="Búsqueda de SDC" prepend-icon="mdi-magnify" @click="open('sdc:buscar')" />
            </v-list>
          </v-card>
        </v-menu>
      </v-list>
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { useTabsStore } from "@/store/tabs.store";

const router = useRouter();
const tabsStore = useTabsStore();

const props = defineProps<{ tabId: string }>();

function open(key: string) {
  const map: Record<string, { to: string; title: string }> = {
    "ventas:index":      { to: "/apps/tilk/ventas",            title: "Tilk Ventas" },
    "ventas:canceladas": { to: "/apps/tilk/ventas/canceladas", title: "Ventas canceladas" },
    "ventas:buscar":     { to: "/apps/tilk/ventas/buscar",     title: "Buscar ventas" },
    "ventas:serie":      { to: "/apps/tilk/ventas/serie",      title: "Ventas por serie" },
    "ventas:perfiles":   { to: "/apps/tilk/ventas/perfiles",   title: "Perfiles" },

    "sdc:propias":       { to: "/apps/tilk/sdc/propias",       title: "SDC propias" },
    "sdc:sucursal":      { to: "/apps/tilk/sdc/sucursal",      title: "SDC sucursal" },
    "sdc:buscar":        { to: "/apps/tilk/sdc/buscar",        title: "Buscar SDC" },
  };

  const item = map[key];
  if (!item) return;

  router.push(item.to);
  tabsStore.updateTitle(props.tabId, item.title);
}
</script>

<style scoped>
.menu-btn {
  color: rgba(255, 255, 255, 0.9) !important;
  text-transform: none;
  font-weight: 600;
  border-radius: 10px;
}
.menu-btn:hover {
  background: rgba(255, 255, 255, 0.12);
}
.menu-card {
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  min-width: 260px;
}
:deep(.v-btn--icon) {
  color: rgba(255, 255, 255, 0.92);
}
</style>
