<template>
  <div class="tilk-topbar">
    <div class="tilk-container">
      <div class="tilk-topbar-inner">
        <!-- Marca -->
        <div class="brand">
          <v-icon size="18" class="brand-icon">mdi-view-dashboard</v-icon>
          <span class="brand-title">Tilk</span>
        </div>

        <!-- Desktop -->
        <div class="menus menus-desktop">
          <MenuVentas :tab-id="tabId" />
        </div>

        <!-- Mobile -->
        <div class="menus-mobile">
          <v-menu location="bottom end" offset="12">
            <template #activator="{ props }">
              <v-btn
                  v-bind="props"
                  icon
                  variant="flat"
                  class="mobile-menu-btn"
              >
                <v-icon>mdi-menu</v-icon>
              </v-btn>
            </template>

            <v-card class="mobile-menu-card" rounded="xl" elevation="16">
              <v-list density="comfortable" class="py-2">
                <v-list-subheader class="text-primary font-weight-bold">
                  Ventas
                </v-list-subheader>

                <v-list-item
                    title="Inicio"
                    prepend-icon="mdi-home-outline"
                    @click="goTo('ventas:index')"
                />

                <v-list-item
                    title="Ventas canceladas"
                    prepend-icon="mdi-cancel"
                    @click="goTo('ventas:canceladas')"
                />

                <v-list-item
                    title="Búsqueda de venta"
                    prepend-icon="mdi-magnify"
                    @click="goTo('ventas:buscar')"
                />

                <v-list-item
                    title="Búsqueda por serie"
                    prepend-icon="mdi-barcode-scan"
                    @click="goTo('ventas:serie')"
                />

                <v-divider class="my-2" />

                <v-list-item
                    title="Perfiles"
                    prepend-icon="mdi-account-group"
                    @click="goTo('ventas:perfiles')"
                />

                <v-divider class="my-2" />

                <v-list-subheader class="text-primary font-weight-bold">
                  SDC
                </v-list-subheader>

                <v-list-item
                    title="SDC propias"
                    prepend-icon="mdi-file-account"
                    @click="goTo('sdc:propias')"
                />

                <v-list-item
                    title="SDC de la sucursal"
                    prepend-icon="mdi-store"
                    @click="goTo('sdc:sucursal')"
                />

                <v-list-item
                    title="Búsqueda de SDC"
                    prepend-icon="mdi-magnify"
                    @click="goTo('sdc:buscar')"
                />
              </v-list>
            </v-card>
          </v-menu>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import MenuVentas from "@/components/layouts/menu/MenuVentas.vue"
import { useRouter } from "vue-router"

defineProps<{ tabId: string }>()
const router = useRouter()

function open(key: string) {
  const map: Record<string, string> = {
    "ventas:index": "/apps/tilk/ventas",
    "ventas:canceladas": "/apps/tilk/ventas/canceladas",
    "ventas:buscar": "/apps/tilk/ventas/buscar",
    "ventas:serie": "/apps/tilk/ventas/serie",
    "ventas:perfiles": "/apps/tilk/perfiles",
    "sdc:propias": "/apps/tilk/sdc/propias",
    "sdc:sucursal": "/apps/tilk/sdc/sucursal",
    "sdc:buscar": "/apps/tilk/sdc/buscar",
  }

  const to = map[key]
  if (to) router.push(to)
}

function goTo(key: string) {
  open(key)
}
</script>

<style scoped>
.tilk-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  width: 100%;
  background: #0b4c8c;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08);
}

.tilk-container {
  width: min(1200px, calc(100% - 32px));
  margin: 0 auto;
}

.tilk-topbar-inner {
  min-height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  min-width: 140px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.94);
  font-weight: 700;
  letter-spacing: 0.2px;
  flex-shrink: 0;
}

.brand-icon {
  flex-shrink: 0;
}

.brand-title {
  font-size: 14px;
  line-height: 1;
}

.menus {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.menus-desktop {
  justify-content: flex-start;
}

.menus-mobile {
  display: none;
}

.mobile-menu-btn {
  width: 42px;
  height: 42px;
  min-width: 42px;
  color: white !important;
  background: rgba(255, 255, 255, 0.12) !important;
  box-shadow: none !important;
}

.mobile-menu-card {
  width: 280px;
  max-width: calc(100vw - 24px);
  overflow: hidden;
}

:deep(.v-btn--icon) {
  color: rgba(255, 255, 255, 0.92);
}

@media (max-width: 960px) {
  .tilk-container {
    width: calc(100% - 20px);
  }

  .tilk-topbar-inner {
    min-height: 52px;
    gap: 10px;
  }

  .brand {
    min-width: auto;
  }

  .brand-title {
    font-size: 13px;
  }
}

@media (max-width: 700px) {
  .tilk-container {
    width: calc(100% - 16px);
  }

  .tilk-topbar-inner {
    min-height: 50px;
    gap: 8px;
  }

  .menus-desktop {
    display: none;
  }

  .menus-mobile {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-shrink: 0;
  }

  .brand {
    flex: 1;
    min-width: 0;
  }

  .brand-title {
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
