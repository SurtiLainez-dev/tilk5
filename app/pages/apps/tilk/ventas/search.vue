<template>
  <div class="ventas-wrap">
    <div class="topbar">
      <div class="top-left">
        <div class="h1">Ventas por búsqueda global</div>
        <div class="h2">Estas son todas las ventas encontradas según la búsqueda realizada.</div>
      </div>

      <div class="top-right">
        <v-text-field
            v-model="search"
            variant="solo"
            density="comfortable"
            hide-details
            clearable
            class="search"
            placeholder="Buscar por cliente, identidad o código…"
            prepend-inner-icon="mdi-magnify"
            @keyup.enter="buscarVentas"
        />

        <v-btn
            class="btn-refresh"
            icon
            size="large"
            rounded="xl"
            @click="buscarVentas"
            :loading="state?.loading"
        >
          <v-icon>mdi-magnify</v-icon>
        </v-btn>
      </div>
    </div>

    <div class="stats">
      <v-card class="card" rounded="md" elevation="10">
        <div class="stat-inner">
          <div class="stat-ico">
            <v-icon size="22">mdi-magnify</v-icon>
          </div>

          <div class="stat-body">
            <div class="stat-title">Resultados</div>

            <div class="stat-main">
              <span class="stat-num">{{ stats.totalCount }}</span>
              <span class="stat-pill">Ventas</span>
            </div>
          </div>
        </div>
      </v-card>
    </div>

    <v-alert
        v-if="searchError"
        type="warning"
        variant="tonal"
        class="mb-3"
        density="comfortable"
    >
      {{ searchError }}
    </v-alert>

    <v-card class="card" rounded="md" elevation="10">
      <v-data-table
          class="text-caption"
          item-value="id"
          :items="rows"
          :items-per-page="15"
          hide-default-footer
          hover
          :headers="headers"
          @click:row="(e, { item }) => goInOrNew(e, {
            appKey: 'tilk',
            path: `/apps/tilk/ventas/${item.slug}`,
            title: `Venta ${item.codigo}`,
            icon: 'mdi-account',
            params: { ventaId: item.slug },
          })"
      >
        <template #item.cliente="{ item }">
          <div class="cliente">
            <div class="name">{{ item.cliente }}</div>
            <div class="sub">ID: {{ item.identidad || '—' }}</div>
          </div>
        </template>

        <template #item.total="{ item }">
          <div class="money">{{ money(item.total) }}</div>
        </template>

        <template #item.saldo="{ item }">
          <div class="saldo-pill" :class="item.estado === 2 ? 'mora' : 'aldia'">
            <div class="saldo-amount text-white">{{ money(item.saldo) }}</div>

            <div class="saldo-tag">
              <v-icon size="14">
                {{ item.estado === 2 ? 'mdi-alert-circle' : 'mdi-check-circle' }}
              </v-icon>

              <span class="text-white">
                {{ item.estado === 2 ? 'En mora' : 'Al día' }}
              </span>
            </div>
          </div>
        </template>

        <template #no-data>
          <div class="empty">
            <v-icon size="34">mdi-database-search-outline</v-icon>
            <div>Realiza una búsqueda para mostrar ventas.</div>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-snackbar v-model="toast" timeout="1600" color="success">
      Copiado ✅
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useTabsStore } from "@/store/tabs.store";
import { useVentasStore } from "@/store/ventas/ventas.store";
import { useGoInOrNew } from "@/composables/useGoInOrNew";

const { goInOrNew } = useGoInOrNew();

const tabs = useTabsStore();
const ventasStore = useVentasStore();

const search = ref("");
const searchError = ref("");
const toast = ref(false);

const tabId = computed(() => tabs.activeTab?.id || "");

const state = computed(() => {
  if (!tabId.value) return null;
  return ventasStore.ensure(tabId.value);
});

const rows = computed(() => {
  const st = state.value;
  if (!st) return [];

  const list = Array.isArray(st.data)
      ? st.data
      : (st.data as any)?.ventas ?? [];

  return (list ?? []).map((x: any) => ({
    id: x.id,
    cliente: `${x.nombres ?? ""} ${x.apellidos ?? ""}`.trim() || "—",
    identidad: x.identidad ?? "",
    codigo: x.cod ?? x.codigo ?? "",
    slug: x.slug ?? "",
    total: Number(x.total ?? 0),
    saldo: Number(x.saldo_actual ?? x.saldo ?? 0),
    estado: Number(x.estado ?? 1),
  }));
});

const stats = computed(() => {
  const list = rows.value;

  return {
    totalCount: list.length,
    totalSum: list.reduce((a, b) => a + (b.total || 0), 0),
    moraCount: list.filter(x => x.estado === 2).length,
    aldiaCount: list.filter(x => x.estado === 1).length,
  };
});

const headers = [
  { title: "Cliente", key: "cliente", sortable: true },
  { title: "Cuenta", key: "codigo", sortable: true, align: "start" },
  { title: "Saldo Inicial", key: "total", sortable: true, align: "end" },
  { title: "Saldo Actual", key: "saldo", sortable: true, align: "end" },
] as const;

function money(n: number) {
  return Number(n || 0).toLocaleString("es-HN", {
    style: "currency",
    currency: "HNL",
  });
}

async function buscarVentas() {
  if (!tabId.value) return;

  const value = search.value.trim();

  searchError.value = "";

  if (value.length < 3) {
    searchError.value = "Debes escribir al menos 3 caracteres para buscar.";
    return;
  }

  await ventasStore.fetchVentasSearch(
      tabId.value,
      value,
      {
        force: true,
        ttlMs: 30_000,
      }
  );
}

async function copiar(item: any) {
  try {
    await navigator.clipboard.writeText(String(item.codigo || item.id || ""));
    toast.value = true;
  } catch (e) {
    console.log(e);
  }
}
</script>

<style scoped>
.ventas-wrap {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  padding: clamp(10px, 2vw, 18px);
  overflow-x: hidden;
  box-sizing: border-box;
}

.topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 14px;
  width: 100%;
}

.top-left {
  min-width: 0;
}

.top-left .h1 {
  font-size: clamp(20px, 2.4vw, 28px);
  font-weight: 950;
  letter-spacing: 0.2px;
  line-height: 1.1;
  word-break: break-word;
}

.top-left .h2 {
  margin-top: 4px;
  font-size: clamp(12px, 1.6vw, 14px);
  font-weight: 700;
  opacity: 0.72;
}

.top-right {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(520px, 100%);
  min-width: 0;
}

.search {
  flex: 1;
  min-width: 0;
}

.btn-refresh {
  flex: 0 0 auto;
  background: linear-gradient(135deg, #0d6efd, #7a3df0);
  color: white;
  font-weight: 800;
  box-shadow: 0 10px 24px rgba(13, 110, 253, 0.25);
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.stat-inner {
  padding: 14px;
  display: flex;
  gap: 12px;
  align-items: center;
  min-width: 0;
}

.stat-ico {
  width: 46px;
  height: 46px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #0b1320;
  flex: 0 0 auto;
  background: rgba(13, 110, 253, 0.14);
}

.stat-body {
  flex: 1;
  min-width: 0;
}

.stat-title {
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  opacity: 0.75;
}

.stat-main {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-top: 2px;
  flex-wrap: wrap;
}

.stat-num {
  font-size: clamp(22px, 3vw, 28px);
  font-weight: 950;
}

.stat-pill {
  font-size: 12px;
  font-weight: 900;
  padding: 4px 10px;
  border-radius: 999px;
  opacity: 0.9;
  background: rgba(13, 110, 253, 0.16);
}

.card {
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);
  max-width: 100%;
}

.card :deep(.v-table__wrapper) {
  overflow-x: auto;
}

.card :deep(table) {
  min-width: 760px;
}

.card :deep(.v-data-table__th) {
  font-weight: 900 !important;
  letter-spacing: 0.2px;
  background: rgba(13, 110, 253, 0.06);
  white-space: nowrap;
}

.card :deep(.v-data-table__tr:hover) {
  background: rgba(13, 110, 253, 0.05);
}

.cliente {
  min-width: 180px;
}

.cliente .name {
  font-weight: 800;
  line-height: 1.2;
}

.cliente .sub {
  font-size: 12px;
  opacity: 0.75;
}

.money {
  font-weight: 900;
  white-space: nowrap;
}

.saldo-pill {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  padding: 7px 8px;
  min-width: 130px;
  border: 1px solid transparent;
}

.saldo-amount {
  font-weight: 950;
  white-space: nowrap;
}

.saldo-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 800;
  opacity: 0.95;
  white-space: nowrap;
}

.saldo-pill.aldia {
  background: #1ec31e;
}

.saldo-pill.mora {
  background: red;
}

.empty {
  padding: 26px;
  display: flex;
  align-items: center;
  gap: 10px;
  opacity: 0.8;
}

@media (max-width: 1100px) {
  .topbar {
    flex-direction: column;
    align-items: stretch;
  }

  .top-right {
    width: 100%;
  }

  .stats {
    grid-template-columns: repeat(3, minmax(180px, 1fr));
    overflow-x: auto;
    padding-bottom: 4px;
  }
}

@media (max-width: 700px) {
  .ventas-wrap {
    padding: 0;
  }

  .topbar {
    padding: 10px;
    margin-bottom: 10px;
  }

  .stats {
    grid-template-columns: 1fr;
    overflow-x: visible;
    padding: 0 10px;
    margin-bottom: 10px;
  }

  .top-right {
    gap: 8px;
  }

  .stat-inner {
    padding: 12px;
  }

  .stat-ico {
    width: 42px;
    height: 42px;
    border-radius: 14px;
  }

  .card {
    border-radius: 12px;
  }

  .card :deep(table) {
    min-width: 720px;
  }

  .saldo-pill {
    min-width: 120px;
  }
}

@media (max-width: 420px) {
  .top-right {
    flex-direction: row;
  }

  .btn-refresh {
    width: 46px;
    height: 46px;
  }

  .card :deep(table) {
    min-width: 680px;
  }
}
</style>
