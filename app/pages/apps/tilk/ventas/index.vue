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
      <v-card class="card" rounded="md" elevation="10">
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
          @click:row="(e, { item }) => goInOrNew(e, {
            appKey: 'tilk',
            path: `/apps/tilk/ventas/${item.slug}`,
            title: `Venta ${item.cod}}`,
            icon: 'mdi-account',
            params: { ventaId: item.slug },
          })"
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
import { useGoInOrNew } from "@/composables/useGoInOrNew";


const { goInOrNew } = useGoInOrNew();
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
    slug: x.slug ?? "",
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
  max-width: 100%;
  min-width: 0;
  padding: clamp(10px, 2vw, 18px);
  overflow-x: hidden;
  box-sizing: border-box;
}

/* TOPBAR */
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

/* STATS */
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
}

.stat-sub {
  margin-top: 6px;
  font-size: 13px;
  opacity: 0.8;
}

/* STAT COLORS */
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

/* TABLE CARD */
.card {
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);
  max-width: 100%;
}

/* permite scroll horizontal solo en la tabla si no cabe */
.card :deep(.v-table__wrapper) {
  overflow-x: auto;
}

/* evita que la tabla rompa el layout */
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

.acts {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
  opacity: 0.8;
}

.card :deep(.v-data-table__tr:hover) .acts {
  opacity: 1;
}

.empty {
  padding: 26px;
  display: flex;
  align-items: center;
  gap: 10px;
  opacity: 0.8;
}

/* TABLET */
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

  .stat-card {
    min-width: 180px;
  }
}

/* MOBILE */
@media (max-width: 700px) {
  .ventas-wrap {
    padding: 0;
  }

  .topbar {
    padding: 10px;
    margin-bottom: 10px;
  }

  .stats {
    padding: 0 10px;
    margin-bottom: 10px;
  }

  .top-right {
    gap: 8px;
  }

  .stats {
    grid-template-columns: 1fr;
    overflow-x: visible;
  }

  .stat-card {
    min-width: 0;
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

/* MOBILE MUY PEQUEÑO */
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
