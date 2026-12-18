<template>
  <div class="cuenta-page">
    <v-alert
        v-if="!Venta && st?.loading"
        type="info"
        variant="tonal"
        density="comfortable"
        class="ma-3"
    >
      Cargando información de la cuenta...
    </v-alert>

    <v-alert
        v-else-if="!Venta && st?.error"
        type="error"
        variant="tonal"
        density="comfortable"
        class="ma-3"
    >
      {{ st.error }}
    </v-alert>

    <template v-else-if="Venta">
      <CuentaHeader :venta="Venta" />

      <div v-if="!compacto" class="tabs-shell">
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
          <v-tab value="historial" prepend-icon="mdi-history">Historial de cuenta</v-tab>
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
        <v-window-item value="historial">
          <v-card variant="outlined" rounded="xl" class="pa-4">
            <h2 class="text-h6 mb-3">Historial de cuenta</h2>
            <v-progress-linear v-if="historial?.loading && historial.data == null" indeterminate />
            <v-alert v-else-if="historial?.error && historial.data == null" variant="tonal" type="error">No se pudo consultar el historial.</v-alert>
            <v-table v-else-if="historial?.data?.length" density="comfortable">
              <thead><tr><th>Recibo / fecha</th><th>Abono</th><th>Mora</th><th>Saldo anterior</th><th>Nuevo saldo</th></tr></thead>
              <tbody>
                <tr v-for="r in historial.data" :key="r.codigo">
                  <td><strong>{{ r.codigo }}</strong><br>{{ r.fecha?.slice(0, 10) }}</td>
                  <td>{{ moneda.format(r.total) }}</td>
                  <td>{{ moneda.format(r.total_mora) }}</td>
                  <td>{{ moneda.format(r.saldo_anterior) }}</td><td>{{ moneda.format(r.saldo_nuevo) }}</td>
                </tr>
              </tbody>
            </v-table>
            <p v-else>Esta cuenta no tiene movimientos registrados en recibos.</p>
          </v-card>
        </v-window-item>
      </v-window>
      <v-bottom-navigation v-if="compacto" v-model="tab" :mandatory="true" color="primary" class="cuenta-bottom">
        <v-btn value="resumen"><v-icon>mdi-view-dashboard-outline</v-icon><span>Resumen</span></v-btn>
        <v-btn value="pagos"><v-icon>mdi-calendar-check</v-icon><span>Pagos</span></v-btn>
        <v-btn value="documentos"><v-icon>mdi-file-document-outline</v-icon><span>Documentos</span></v-btn>
        <v-btn value="historial"><v-icon>mdi-history</v-icon><span>Historial</span></v-btn>
      </v-bottom-navigation>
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
import { computed, ref, watch, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { useDisplay } from "vuetify";
import { useTabsStore } from "~/store/tabs.store";
import { useTilkPestanasStore } from "~/store/tilk.store";

import CuentaHeader from "~/components/tilk/ventas/venta/CuentaHeader.vue";
import CuentaResumen from "~/components/tilk/ventas/venta/CuentaResumen.vue";
import CuentaPagos from "~/components/tilk/ventas/venta/CuentaPagos.vue";
import CuentaDocumentos from "~/components/tilk/ventas/venta/CuentaDocumentos.vue";

const route = useRoute();
const tabs = useTabsStore();
const tilk = useTilkPestanasStore();

const compacto = useDisplay().mdAndDown;
const tabId = ref(String(tabs.activeId || ""));
const seccionLocal = ref('resumen');
const cuentaTab = computed(() => tabs.tabs.find(t => t.id === tabId.value));
const tab = computed({
  get: () => cuentaTab.value?.params?.seccionCuenta || seccionLocal.value,
  set: (valor: string) => {
    seccionLocal.value = valor;
    if (cuentaTab.value) cuentaTab.value.params = { ...cuentaTab.value.params, seccionCuenta: valor };
  },
});

const ventaCod = computed(() => String(route.params.venta ?? ""));

const payload = computed(() => ({
  id: ventaCod.value,
}));

const st = computed(() =>
    tilk.getState(tabId.value, "venta_id", payload.value)
);

const Venta = computed(() => st.value?.data?.venta ?? null);
const datosHistorial = computed(() => ({ slug: Venta.value?.slug || ventaCod.value }));
const historial = computed(() => tabId.value && datosHistorial.value.slug
  ? tilk.getState(tabId.value, "venta_historial", datosHistorial.value) : null);
const moneda = new Intl.NumberFormat("es-HN", { style: "currency", currency: "HNL" });

watch([tab, datosHistorial, () => tabs.activeId], ([seccion, datos, activa]) => {
  if (tabId.value && activa === tabId.value && seccion === "historial" && datos.slug) {
    void tilk.fetchData(tabId.value, "venta_historial", datos, { ttlMs: 0 });
  }
}, { immediate: true });

watch([() => tabs.activeId, ventaCod], ([activa, codigo]) => {
  if (!tabId.value || activa !== tabId.value || !codigo) return;
  void tilk.fetchData(tabId.value, "venta_id", { id: codigo }, { ttlMs: 0 });
}, { immediate: true });

watchEffect(() => {
  if (!Venta.value) return;

  const title = `Cuenta ${Venta.value.cod ?? ventaCod.value}`;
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
.cuenta-bottom :deep(.v-btn) { min-width: 0; padding-inline: 5px; }
@media (max-width: 1279px) { .cuenta-page { padding-bottom: 64px; } }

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
