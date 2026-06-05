<template>
  <div class="tilk-topbar">
    <div class="tilk-container">
      <div class="tilk-topbar-inner">

        <div class="brand">
          <button
              type="button"
              class="hero-left hero-left--button"
              @click="toggleLeftDrawer"
              aria-label="Abrir menú lateral"
          >
            <v-icon size="18" class="mr-2">mdi-view-dashboard</v-icon>
          </button>
          <span class="brand-title">Contabilidad</span>
        </div>
        <div class="menus">
          <MenuContabilidad/>
        </div>

        <div class="actions">
          <v-btn icon variant="text" size="small" @click="open('help')">
            <v-icon>mdi-help-circle-outline</v-icon>
          </v-btn>
          <v-btn icon variant="text" size="small" @click="open('settings')">
            <v-icon>mdi-cog-outline</v-icon>
          </v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import MenuContabilidad from "@/components/layouts/menu/MenuContabilidad.vue";
import { useRouter } from "vue-router";
import {useUiStore} from "~/store/ui";

defineProps<{ tabId: string }>();
const router = useRouter();

function open(key: string) {
  const map: Record<string, string> = {
    "reportes:index": "/apps/reportes",
    "reportes:coleccion.revision_mora_x_cuenta": "/apps/reportes/coleccion/revision_bitacora_mora_x_cuenta",
    "reportes:ventas.sucursal": "/apps/reportes/ventas/ventas_x_sucursal",
  };

  const to = map[key];
  if (to) router.push(to);
}

const useUi = useUiStore();
const toggleLeftDrawer = () =>{
  useUi.setSide();
}
</script>

<style scoped>
.tilk-shell {
  width: 100%;
  min-height: 100%;
}
.tilk-topbar {
  position: sticky;
  top: calc(var(--tabs-height) + var(--top-header-height));
  z-index: 20;
  background: #0b4c8c;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08);
}

.tilk-topbar-inner {
  height: 56px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.brand {
  display: flex;
  align-items: center;
  color: rgba(255, 255, 255, 0.92);
  font-weight: 700;
  letter-spacing: 0.2px;
  min-width: 140px;
}

.brand-title {
  font-size: 14px;
}

.menus {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
}
.actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

:deep(.v-btn--icon) {
  color: rgba(255, 255, 255, 0.92);
}

.tilk-body {
  width: 100%;
  padding: 18px 0 28px;
}

.tilk-container {
  width: min(1200px, calc(100% - 48px));
  margin: 0 auto;
}

.tilk-content {
  padding-top: 18px;
}
</style>
