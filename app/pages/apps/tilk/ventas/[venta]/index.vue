<template>
  <div class="cuenta-page">
    <v-alert
        v-if="st?.loading"
        type="info"
        variant="tonal"
        density="comfortable"
        class="ma-3"
    >
      Cargando información de la cuenta...
    </v-alert>

    <v-alert
        v-else-if="st?.error"
        type="error"
        variant="tonal"
        density="comfortable"
        class="ma-3"
    >
      {{ st.error }}
    </v-alert>

    <template v-else-if="Venta">
      <CuentaHeader :venta="Venta" />

      <div class="tabs-shell">
        <v-tabs
            v-model="tab"
            grow
            class="cuenta-tabs"
        >
          <v-tab value="resumen">
            <v-icon start>mdi-view-dashboard-outline</v-icon>
            Resumen
          </v-tab>

          <v-tab value="pagos">
            <v-icon start>mdi-calendar-check</v-icon>
            Pagos
          </v-tab>

          <v-tab value="documentos">
            <v-icon start>mdi-file-document-outline</v-icon>
            Documentos
          </v-tab>
        </v-tabs>
      </div>

      <v-window v-model="tab" class="content-window">
        <v-window-item value="resumen">
          <CuentaResumen :venta="Venta" />
        </v-window-item>

        <v-window-item value="pagos">
          <CuentaPagos :venta="Venta" />
        </v-window-item>

        <v-window-item value="documentos">
          <CuentaDocumentos :venta="Venta" />
        </v-window-item>
      </v-window>
    </template>

    <v-alert
        v-else
        type="warning"
        variant="tonal"
        density="comfortable"
        class="ma-3"
    >
      No se encontró información de esta cuenta.
    </v-alert>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { useTabsStore } from "~/store/tabs.store";
import { useTilkPestanasStore } from "~/store/tilk.store";

import CuentaHeader from "~/components/tilk/ventas/venta/CuentaHeader.vue";
import CuentaResumen from "~/components/tilk/ventas/venta/CuentaResumen.vue";
import CuentaPagos from "~/components/tilk/ventas/venta/CuentaPagos.vue";
import CuentaDocumentos from "~/components/tilk/ventas/venta/CuentaDocumentos.vue";

const route = useRoute();
const tabs = useTabsStore();
const tilk = useTilkPestanasStore();

const tab = ref("resumen");


const tabId = computed(() => tabs.activeId);

const ventaCod = computed(() => String(route.params.venta ?? ""));

const payload = computed(() => ({
  id: ventaCod.value,
}));

const st = computed(() =>
    tilk.getState(tabId.value, "venta_id", payload.value)
);

const Venta = computed(() => st.value?.data?.venta ?? null);

watchEffect(() => {
  if (!tabId.value) return;
  if (!ventaCod.value) return;

  tilk.fetchData(tabId.value, "venta_id", payload.value);
});

watchEffect(() => {
  if (!Venta.value) return;

  const title = `Venta ${Venta.value.cod ?? ventaCod.value}`;
  tabs.updateTitle(tabId.value, title);
});
</script>

<style scoped>
.cuenta-page {
  width: 100%;
  min-height: 100vh;
  background: #f5f7fa;
  overflow-x: hidden;
}

.tabs-shell {
  background: #ffffff;
  border-bottom: 1px solid #e5e9ef;
  position: sticky;
  top: 0;
  z-index: 5;
}

.cuenta-tabs {
  color: #155a9c;
}

.content-window {
  padding: 18px;
}

@media (max-width: 700px) {
  .content-window {
    padding: 0;
  }

  .tabs-shell {
    position: sticky;
    top: 0;
  }

  .cuenta-tabs :deep(.v-tab) {
    font-size: 12px;
    min-width: 0;
    padding: 0 8px;
  }
}
</style>
