<template>
  <div class="ventas-wrap">

    <div class="topbar">
      <div class="top-left">
        <div class="h1">Ventas abiertas</div>
        <div class="h2">Ventas de 6 meses atrás</div>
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
        />

        <v-btn
            class="btn-refresh"
            icon
            size="large"
            rounded="xl"
            @click="refresh"
            :loading="state?.loading"
        >
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </div>
    </div>

    <div class="stats">
      <v-card class="stat-card stat-all" rounded="xl" elevation="10">
        <div class="stat-inner">
          <div class="stat-ico">
            <v-icon size="22">mdi-format-list-bulleted</v-icon>
          </div>
          <div class="stat-body">
            <div class="stat-title">Cuentas</div>
            <div class="stat-main">
              <span class="stat-num">{{ stats.totalCount }}</span>
              <span class="stat-pill">Total</span>
            </div>
            <div class="stat-sub">
<!--              Total ventas: <b>{{ money(stats.totalSum) }}</b>-->
            </div>
          </div>
        </div>
      </v-card>

      <v-card class="stat-card stat-mora" rounded="xl" elevation="10">
        <div class="stat-inner">
          <div class="stat-ico">
            <v-icon size="22">mdi-alert-circle</v-icon>
          </div>
          <div class="stat-body">
            <div class="stat-title">En mora</div>
            <div class="stat-main">
              <span class="stat-num">{{ stats.moraCount }}</span>
              <span class="stat-pill">Cuentas</span>
            </div>
            <div class="stat-sub">
<!--              Total mora: <b>{{ money(stats.moraSum) }}</b>-->
            </div>
          </div>
        </div>
      </v-card>

      <!-- Al día -->
      <v-card class="stat-card stat-aldia" rounded="xl" elevation="10">
        <div class="stat-inner">
          <div class="stat-ico">
            <v-icon size="22">mdi-check-circle</v-icon>
          </div>
          <div class="stat-body">
            <div class="stat-title">Al día</div>
            <div class="stat-main">
              <span class="stat-num">{{ stats.aldiaCount }}</span>
              <span class="stat-pill">Cuentas</span>
            </div>
            <div class="stat-sub">
<!--              Total al día: <b>{{ money(stats.aldiaSum) }}</b>-->
            </div>
          </div>
        </div>
      </v-card>
    </div>

    <v-card class="card" rounded="md" elevation="10">
      <v-data-table
          class="text-caption"
          item-value="name"
          :items="rows"
          :items-per-page="15"
          hide-default-footer
          hover
          :search="search"
          :headers="headers">
        <template #item.cliente="{ item }">
          <div class="cliente">
            <div class="name">{{ item.cliente }}</div>
            <div class="sub">ID: {{ item.identidad || "—" }}</div>
          </div>
        </template>
        <template #item.total="{ item }">
          <div class="money">{{ money(item.total) }}</div>
        </template>
        <template #item.saldo="{ item }">

          <div class="saldo-pill" :class="item.estado === 2 ? 'mora' : 'aldia'">
            <div class="saldo-amount text-white"> {{ money(item.saldo) }}</div>
            <div class="saldo-tag">
              <v-icon size="14">
                {{ item.estado === 2 ? "mdi-alert-circle" : "mdi-check-circle" }}
              </v-icon>
              <span class="text-white">{{ item.estado === 2 ? "En mora" : "Al día" }}</span>
            </div>
          </div>
        </template>
      </v-data-table>
<!--      <v-data-table-->
<!--          :headers="headers"-->
<!--          :items="rows"-->
<!--          :search="search"-->
<!--          :items-per-page="12"-->
<!--          class="table"-->
<!--          fixed-header-->
<!--          height="600"-->
<!--          :loading="state?.loading"-->
<!--          loading-text="Cargando ventas..."-->
<!--      >-->
<!--        &lt;!&ndash; CLIENTE &ndash;&gt;-->
<!--        <template #item.cliente="{ item }">-->
<!--          <div class="cliente">-->
<!--            <div class="name">{{ item.cliente }}</div>-->
<!--            <div class="sub">ID: {{ item.identidad || "—" }}</div>-->
<!--          </div>-->
<!--        </template>-->

<!--        &lt;!&ndash; CODIGO &ndash;&gt;-->
<!--        <template #item.codigo="{ item }">-->
<!--          <v-chip size="small" rounded="lg" class="chip-code" label>-->
<!--            {{ item.codigo || "—" }}-->
<!--          </v-chip>-->
<!--        </template>-->

<!--        &lt;!&ndash; TOTAL &ndash;&gt;-->
<!--        <template #item.total="{ item }">-->
<!--          <div class="money">{{ money(item.total) }}</div>-->
<!--        </template>-->

<!--        &lt;!&ndash; SALDO &ndash;&gt;-->
<!--        <template #item.saldo="{ item }">-->
<!--          <div class="saldo-pill" :class="item.estado === 2 ? 'mora' : 'aldia'">-->
<!--            <div class="saldo-amount">{{ money(item.saldo) }}</div>-->
<!--            <div class="saldo-tag">-->
<!--              <v-icon size="14">-->
<!--                {{ item.estado === 2 ? "mdi-alert-circle" : "mdi-check-circle" }}-->
<!--              </v-icon>-->
<!--              <span>{{ item.estado === 2 ? "En mora" : "Al día" }}</span>-->
<!--            </div>-->
<!--          </div>-->
<!--        </template>-->

<!--        &lt;!&ndash; ESTADO CHIP &ndash;&gt;-->
<!--        <template #item.estado="{ item }">-->
<!--          <v-chip-->
<!--              size="small"-->
<!--              rounded="lg"-->
<!--              class="chip-status"-->
<!--              :class="item.estado === 2 ? 'chip-mora' : 'chip-aldia'"-->
<!--              label-->
<!--          >-->
<!--            <v-icon start size="14">-->
<!--              {{ item.estado === 2 ? "mdi-alert" : "mdi-check" }}-->
<!--            </v-icon>-->
<!--            {{ item.estado === 2 ? "Mora" : "Al día" }}-->
<!--          </v-chip>-->
<!--        </template>-->

<!--        &lt;!&ndash; ACCIONES &ndash;&gt;-->
<!--        <template #item.actions="{ item }">-->
<!--          <div class="acts">-->
<!--            <v-btn icon variant="text" size="small" @click="ver(item)">-->
<!--              <v-icon>mdi-eye-outline</v-icon>-->
<!--            </v-btn>-->
<!--            <v-btn icon variant="text" size="small" @click="copiar(item)">-->
<!--              <v-icon>mdi-content-copy</v-icon>-->
<!--            </v-btn>-->
<!--          </div>-->
<!--        </template>-->

<!--        <template #no-data>-->
<!--          <div class="empty">-->
<!--            <v-icon size="34">mdi-database-off-outline</v-icon>-->
<!--            <div>No hay ventas para mostrar.</div>-->
<!--          </div>-->
<!--        </template>-->
<!--      </v-data-table>-->
    </v-card>

    <v-snackbar v-model="toast" timeout="1600" color="success">
      Copiado ✅
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onActivated, watch, ref } from "vue";
import { useTabsStore } from "@/store/tabs.store";
import { useVentasStore } from "@/store/ventas/ventas.store";

const tabs = useTabsStore();
const ventasStore = useVentasStore();

const search = ref("");
const toast = ref(false);

const tabId = computed(() => tabs.activeTab?.id || "");

const stats = computed(() => {
  const list = rows.value;

  const totalCount = list.length;
  const totalSum = list.reduce((a, b) => a + (b.total || 0), 0);

  const mora = list.filter(x => x.estado === 2);
  const aldia = list.filter(x => x.estado === 1);

  const moraCount = mora.length;
  const aldiaCount = aldia.length;

  const moraSum = mora.reduce((a, b) => a + (b.saldo || 0), 0);
  const aldiaSum = aldia.reduce((a, b) => a + (b.saldo || 0), 0);

  return { totalCount, totalSum, moraCount, moraSum, aldiaCount, aldiaSum };
});

const state = computed(() => {
  if (!tabId.value) return null;
  return ventasStore.ensure(tabId.value);
});

// ✅ adapta tu respuesta real aquí (si tu API viene como { ventas: [...] })
const rows = computed(() => {
  const st = state.value;
  if (!st) return [];

  // si tu store guarda directo array:
  // const list = st.data;

  // si tu store guarda algo como { ventas: [...] }:
  const list = Array.isArray(st.data) ? st.data : (st.data as any)?.ventas ?? [];

  return (list ?? []).map((x: any) => ({
    id: x.id,
    cliente: `${x.nombres ?? ""} ${x.apellidos ?? ""}`.trim() || "—",
    identidad: x.identidad ?? "",
    codigo: x.cod ?? x.codigo ?? "",
    total: Number(x.total ?? 0),
    saldo: Number(x.saldo_actual ?? x.saldo ?? 0),
    // ✅ REGLA: estado 1 = al día, 2 = mora
    estado: Number(x.estado ?? 1),
  }));
});

const headers = [
  { title: "Cliente", key: "cliente", sortable: true },
  { title: "Cuenta", key: "codigo", sortable: true, align: "start" },
  { title: "Saldo Inicial", key: "total", sortable: true, align: "end" },
  { title: "Saldo Actual", key: "saldo", sortable: true, align: "end" },
  { title: "", key: "actions", sortable: false, align: "end" },
] as const;

function money(n: number) {
  return Number(n || 0).toLocaleString("es-HN", { style: "currency", currency: "HNL" });
}

async function load(force = false) {
  if (!tabId.value) return;
  await ventasStore.fetch(tabId.value, { force, ttlMs: 30_000 });
}

function refresh() {
  load(true);
}

function ver(item: any) {
  // aquí conectas tu modal o navegación
  console.log("ver", item);
}

async function copiar(item: any) {
  try {
    await navigator.clipboard.writeText(String(item.codigo || item.id || ""));
    toast.value = true;
  } catch (e) {
    console.log(e);
  }
}

onMounted(() => load(false));
onActivated(() => load(false));
watch(tabId, (n, o) => {
  if (!n || n === o) return;
  load(false);
});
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
