<template>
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
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";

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
.menu-btn { text-transform: none; }
.menu-card { min-width: 200px; }
</style>
