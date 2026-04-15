<template>
  <div class="tilk-topbar">
    <div class="tilk-container">
      <div class="tilk-topbar-inner">

        <div class="brand">
          <v-icon size="18" class="mr-2">mdi-view-dashboard</v-icon>
          <span class="brand-title">Reportes</span>
        </div>
        <div class="menus">
          <v-menu open-on-hover :close-on-content-click="false" offset="10">
            <template #activator="{ props }">
              <v-btn v-bind="props" variant="text" class="menu-btn text-white" density="comfortable">
                Ventas
                <v-icon size="16" class="ml-1">mdi-chevron-down</v-icon>
              </v-btn>
            </template>

            <v-card class="menu-card" elevation="12">
              <v-list density="compact">
                <v-list-item
                    title="General"
                    prepend-icon="mdi-account-group"
                    @click="open('reportes:ventas.sucursal')"
                />

                <v-divider class="my-1" />

                            <!-- Submenu Ventas -->
                <v-menu open-on-hover location="end" offset="10">
                  <template #activator="{ props }">
                    <v-list-item
                        v-bind="props"
                        title="Ventas"
                        prepend-icon="mdi-cart"
                        append-icon="mdi-chevron-right"
                    />
                  </template>

                  <v-card class="menu-card" elevation="12">
                    <v-list density="compact">
                      <v-list-item title="Fechas" prepend-icon="mdi-calendar" @click="open('reportes:ventas.sucursal')"/>
                    </v-list>
                  </v-card>
                </v-menu>

                            <!-- Submenu SDC -->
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
                                  <v-list-item
                                      title="SDC propias"
                                      prepend-icon="mdi-file-account"
                                      @click="open('sdc:propias')"
                                  />
                                  <v-list-item
                                      title="SDC de la sucursal"
                                      prepend-icon="mdi-store"
                                      @click="open('sdc:sucursal')"
                                  />
                                  <v-divider class="my-1" />
                                  <v-list-item
                                      title="Búsqueda de SDC"
                                      prepend-icon="mdi-magnify"
                                      @click="open('sdc:buscar')"
                                  />
                                </v-list>
                              </v-card>
                            </v-menu>
              </v-list>
            </v-card>
          </v-menu>

          <v-menu open-on-hover :close-on-content-click="false" offset="10">
            <template #activator="{ props }">
              <v-btn v-bind="props" variant="text" class="menu-btn text-white" density="comfortable">
                Articulos
                <v-icon size="16" class="ml-1">mdi-chevron-down</v-icon>
              </v-btn>
            </template>

            <v-card class="menu-card" elevation="12">
              <v-list density="compact">
                <v-list-item
                    title="Cardex"
                    prepend-icon="mdi-chart-box-outline"
                    @click="open('reportes:resumen')"
                />
                <v-list-item
                    title="Ventas"
                    prepend-icon="mdi-monitor-dashboard"
                    @click="open('reportes:dashboard')"
                />
              </v-list>
            </v-card>
          </v-menu>

          <v-menu open-on-hover :close-on-content-click="false" offset="10">
            <template #activator="{ props }">
              <v-btn v-bind="props" variant="text" class="menu-btn text-white" density="comfortable">
                Colección
                <v-icon size="16" class="ml-1">mdi-chevron-down</v-icon>
              </v-btn>
            </template>

            <v-card class="menu-card" elevation="12">
              <v-list density="compact">
                <v-list-item
                    title="Revisión de Bitacora de Mora x Cuenta"
                    @click="open('reportes:coleccion.revision_mora_x_cuenta')"
                />
              </v-list>
            </v-card>
          </v-menu>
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
import MenuVentas from "@/components/layouts/menu/MenuVentas.vue";
import { useRouter } from "vue-router";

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
