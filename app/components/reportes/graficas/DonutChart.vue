<template>
  <v-card class="rounded-md" elevation="1">
    <v-card-title class="card-head">
      <div class="head-left">
        <v-icon v-if="icon" :icon="icon" class="head-icon" />
        <div class="head-text">
          <div class="head-title">{{ title }}</div>
          <div v-if="description" class="head-desc">
            {{ description }}
          </div>
        </div>
      </div>

      <br>
      <v-chip
          v-if="totalSum > 0"
          color="primary"
          variant="flat"
          class="total-chip"
      >
        <v-icon start icon="mdi-cash-multiple" />
        <span class="total-label">Total</span>
        <span class="total-value">{{ formatMoney(totalSum) }}</span>
      </v-chip>
    </v-card-title>

    <v-divider />

    <v-card-text>
      <div :style="{ height: height + 'px', position: 'relative' }">
        <Doughnut v-if="hasData" :data="chartData" :options="options" />
        <div v-else class="text-medium-emphasis">
          No hay datos para graficar.
        </div>
      </div>
    </v-card-text>
    <v-divider class="my-4" />

    <div class="d-flex flex-column ga-2">
      <div class="text-subtitle-2 font-weight-medium ml-2">Resumen</div>

      <v-list density="compact" class="py-0">
        <v-list-item
            v-for="(row, i) in rows"
            :key="row.label"
            class="px-2"
        >
          <template #prepend>
            <v-avatar size="26" class="bg-grey-lighten-4">
              <span class="text-caption font-weight-bold">{{ i + 1 }}</span>
            </v-avatar>
          </template>

          <v-list-item-title class="text-body-2 font-weight-medium">
            {{ row.label }}
          </v-list-item-title>

          <v-list-item-subtitle class="text-caption text-medium-emphasis">
            {{ row.pct }}%
          </v-list-item-subtitle>

          <template #append>
            <div class="text-body-2 font-weight-bold">
              {{ formatMoney(row.value) }}
            </div>
          </template>
        </v-list-item>

        <v-list-item v-if="!rows" class="px-2">
          <v-list-item-title class="text-caption text-medium-emphasis">
            Sin datos
          </v-list-item-title>
        </v-list-item>
      </v-list>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Doughnut } from "vue-chartjs";
import ChartDataLabels from "chartjs-plugin-datalabels";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, ArcElement, Tooltip, Legend, ChartDataLabels);

type Props = {
  labels: string[];
  data: number[];
  title?: string;
  description?: string;
  icon?: string;
  height?: number;
  currency?: string;
  locale?: string;
  showTotal?: boolean;
};

function makeColors(n: number) {
  const base = [
    "#00B8D9",
    "#0052CC",
    "#36B37E",
    "#FFAB00",
    "#FF5630",
    "#6554C0",
    "#4C9AFF",
    "#00C7E6",
    "#FFC400",
    "#57D9A3",
  ];
  return Array.from({ length: n }, (_, i) => base[i % base.length]);
}

const props = withDefaults(defineProps<Props>(), {
  title: "Gráfico",
  description: "",
  icon: "mdi-chart-donut",
  height: 280,
  currency: "HNL",
  locale: "es-HN",
  showTotal: true,
});

const totalSum = computed(() => props.data.reduce((acc, n) => acc + Number(n || 0), 0));
const hasData = computed(() => props.data.some((n) => Number(n) > 0));

function formatMoney(n: number) {
  return n.toLocaleString(props.locale, { style: "currency", currency: props.currency });
}

const colors = computed(() => makeColors(props.data.length)); // ✅

const chartData = computed<ChartData<"doughnut">>(() => ({
  labels: props.labels,
  datasets: [
    {
      data: props.data.map((n) => Number(n || 0)),
      backgroundColor: colors.value, // ✅
      borderColor: "#ffffff",
      borderWidth: 2,
      hoverOffset: 8,
    },
  ],
}));

const options = computed<ChartOptions<"doughnut">>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "bottom" },
    datalabels: {
      color: "#FFF",
      font: {
        weight: "600",
        size: 10,
      },
      formatter: (value: number, ctx) => {
        if (!value || value <= 0) return "";

        const total = totalSum.value || 1;
        const pct = ((value / total) * 100).toFixed(1);

        // Muestra: L 12,345 (34.5%)
        return `${formatMoney(value)}\n${pct}%`;
      },
      anchor: "center",
      align: "center",
      textAlign: "center",
      clamp: true,
    },
    tooltip: {
      callbacks: {
        label: (ctx: any) => {
          const label = ctx.label ?? "";
          const value = Number(ctx.raw ?? 0);
          const total = totalSum.value || 1;
          const pct = ((value / total) * 100).toFixed(1);
          return `${label}: ${formatMoney(value)} (${pct}%)`;
        },
      },
    },
  },
}));
const rows = computed(() => {
  const total = totalSum.value || 1;

  return props.labels.map((label, i) => {
    const value = Number(props.data[i] ?? 0);
    const pct = ((value / total) * 100).toFixed(1);
    return { label, value, pct };
  });
});

function findIndex(labelWanted: string) {
  return props.labels.findIndex((l) => l.toLowerCase().includes(labelWanted.toLowerCase()));
}
</script>


<style scoped>
.card-head{
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 12px;
}

.head-left{
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0; /* clave para truncar */
}

.head-icon{
  flex: 0 0 auto;
}

.head-text{
  min-width: 0;
}

.head-title{
  font-weight: 800;
  font-size: 1rem;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.head-desc{
  font-size: .78rem;
  opacity: .8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.total-chip{
  flex: 0 0 auto;
  padding: 0 12px;
  height: 32px;
  border-radius: 12px;
  font-weight: 800;
}

.total-label{
  opacity: .85;
  margin-right: 6px;
  font-size: .8rem;
}

.total-value{
  font-size: .9rem;
}

</style>
