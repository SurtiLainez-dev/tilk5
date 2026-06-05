<template>
  <div class="ventas-wrap">

    <div class="topbar">
      <div class="top-left">
        <div class="h1">Perfiles</div>
        <div class="h2">Todos los clientes registrados en Surtidora Lainez</div>
      </div>

      <div class="top-right">
        <v-text-field
            v-model="search"
            variant="solo"
            density="comfortable"
            hide-details
            clearable
            class="search"
            placeholder="Buscar por nombres, apellidos e identidad"
            prepend-inner-icon="mdi-magnify"
        />

        <v-btn
            class="btn-refresh"
            icon
            size="large"
            rounded="xl"
            @click="refresh"
            :loading="st?.loading"
        >
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </div>
    </div>

    <v-card class="card" rounded="md" elevation="10">
      <v-data-table
          class="text-caption"
          item-value="name"
          :items-per-page="15"
          hide-default-footer
          :items="rows"
          @click:row="(e, { item }) => goInOrNew(e, {
            appKey: 'tilk',
            path: `/apps/tilk/ventas/perfiles/perfil/${item.slug}`,
            title: `${item.nombres} ${item.apellidos}`,
            icon: 'mdi-account',
            params: { clienteId: item.slug },
          })"
          :search="search"
          :headers="headers">
      </v-data-table>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, computed, ref } from "vue";
import { useTilkPestanasStore } from "@/store/tilk.store";
import { useTabsStore } from "@/store/tabs.store";
import { useGoInOrNew } from "@/composables/useGoInOrNew";

const { goInOrNew } = useGoInOrNew();
const tilkStore = useTilkPestanasStore();
const tabs = useTabsStore();
const search = ref("");
const headers = [
  { title: "Identidad", key: "identidad", sortable: true },
  { title: "Nombres", key: "nombres", sortable: true, align: "start" },
  { title: "Apellidos", key: "apellidos", sortable: true, align: "start" },
]
const tabId = computed(() => tabs.activeId);

onMounted(() => {
  tilkStore.fetchData(tabId.value, "perfiles", null);
});

const st = computed(() => tilkStore.getState(tabId.value, "perfiles", null));
const rows = computed(()=>{
  return st?.value.data ?? []
})
const perfiles = computed(() => st.value.data?.data ?? []);

const refresh = ()=>{
  tilkStore.fetchData(tabId.value, "perfiles", null);
}


</script>

<style scoped>
.ventas-wrap {
  width: 100%;
  padding: 18px;
}

.ventas-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 14px;
}

.title {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(13, 110, 253, 0.16), rgba(111, 66, 193, 0.12));
  border: 1px solid rgba(13, 110, 253, 0.18);
}

.txt .h1 {
  font-size: 18px;
  font-weight: 900;
  letter-spacing: 0.2px;
}
.txt .h2 {
  font-size: 12px;
  opacity: 0.78;
}

.tools {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 520px;
}

.search {
  flex: 1;
  border-radius: 18px;
}

.btn-refresh {
  background: linear-gradient(135deg, #0d6efd, #7a3df0);
  color: white;
  font-weight: 800;
  letter-spacing: 0.3px;
  box-shadow: 0 10px 24px rgba(13, 110, 253, 0.25);
}

.card {
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.table :deep(.v-data-table__th) {
  font-weight: 900 !important;
  letter-spacing: 0.2px;
  background: rgba(13, 110, 253, 0.06);
}

.table :deep(.v-data-table__tr:hover) {
  background: rgba(13, 110, 253, 0.05);
}

.cliente .name {
  font-weight: 800;
}
.cliente .sub {
  font-size: 12px;
  opacity: 0.75;
}

.chip-code {
  background: rgba(111, 66, 193, 0.10);
  border: 1px solid rgba(111, 66, 193, 0.18);
  font-weight: 800;
}

.money {
  font-weight: 900;
}

.saldo-pill {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  padding: 6px 6px;
  min-width: 150px;
  border: 1px solid transparent;
}

.saldo-amount {
  font-weight: 950;
}

.saldo-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 800;
  opacity: 0.9;
}

.saldo-pill.aldia {
  background: #1ec31e;

}
.saldo-pill.mora {
  background: red;
}

.chip-status {
  font-weight: 900;
}
.chip-aldia {
  background: rgba(25, 135, 84, 0.14) !important;
  color: rgb(18, 120, 72) !important;
}
.chip-mora {
  background: red;
}

.acts {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
  opacity: 0.8;
}
.table :deep(.v-data-table__tr:hover) .acts {
  opacity: 1;
}

.empty {
  padding: 26px;
  display: flex;
  align-items: center;
  gap: 10px;
  opacity: 0.8;
}

/* responsive */
@media (max-width: 980px) {
  .ventas-head {
    flex-direction: column;
    align-items: stretch;
  }
  .tools {
    min-width: unset;
  }
}
@media (max-width: 1100px) {
  .topbar {
    flex-direction: column;
    align-items: stretch;
  }
  .top-right {
    min-width: unset;
  }
  .stats {
    grid-template-columns: 1fr;
  }
}
.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.stat-card {
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.stat-inner {
  padding: 14px 14px;
  display: flex;
  gap: 12px;
  align-items: center;
}

.stat-ico {
  width: 46px;
  height: 46px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #0b1320;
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
}

.stat-num {
  font-size: 24px;
  font-weight: 950;
  letter-spacing: 0.2px;
}

.stat-pill {
  font-size: 12px;
  font-weight: 900;
  padding: 4px 10px;
  border-radius: 999px;
  opacity: 0.9;
}

.stat-sub {
  margin-top: 6px;
  font-size: 13px;
  opacity: 0.8;
}

/* themes */
.stat-all {
  background: linear-gradient(135deg, rgba(13, 110, 253, 0.12), rgba(122, 61, 240, 0.10));
}
.stat-all .stat-ico {
  background: rgba(13, 110, 253, 0.18);
}
.stat-all .stat-pill {
  background: rgba(13, 110, 253, 0.16);
}

.stat-mora {
  background: linear-gradient(135deg, rgba(255, 193, 7, 0.16), rgba(220, 53, 69, 0.10));
}
.stat-mora .stat-ico {
  background: rgba(220, 53, 69, 0.16);
}
.stat-mora .stat-pill {
  background: rgba(220, 53, 69, 0.14);
}

.stat-aldia {
  background: linear-gradient(135deg, rgba(25, 135, 84, 0.16), rgba(32, 201, 151, 0.10));
}
.stat-aldia .stat-ico {
  background: rgba(25, 135, 84, 0.16);
}
.stat-aldia .stat-pill {
  background: rgba(25, 135, 84, 0.14);
}
.top-left .h2 {
  margin-top: 4px;
  font-size: 13px;
  font-weight: 700;
  opacity: 0.72;
}

.top-right {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 520px;
}

.search {
  flex: 1;
  border-radius: 18px;
}
.topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 14px;
}

.top-left .h1 {
  font-size: 24px;
  font-weight: 950;
  letter-spacing: 0.2px;
  line-height: 1.1;
}
</style>
