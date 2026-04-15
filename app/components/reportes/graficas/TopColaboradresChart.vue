<template>
  <v-card class="rounded-md" elevation="1">
    <!-- HEADER -->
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

    <!-- CHART -->
    <v-card-text>
      <div :style="{ height: height + 'px', position: 'relative' }">
        <Bar v-if="hasData" :data="chartData" :options="options" />
        <div v-else class="text-medium-emphasis">
          No hay datos para graficar.
        </div>
      </div>
    </v-card-text>

    <v-divider class="my-2" />

    <!-- RESUMEN (V-LIST) - TOP 3 -->
    <v-card-text class="pt-2">
      <div class="text-subtitle-2 font-weight-medium mb-2">Resumen</div>

      <v-list density="compact" class="py-0">
        <v-list-item
            v-for="(row, i) in top3"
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

        <v-list-item v-if="!top3.length" class="px-2">
          <v-list-item-title class="text-caption text-medium-emphasis">
            Sin datos
          </v-list-item-title>
        </v-list-item>
      </v-list>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Bar } from "vue-chartjs";
import ChartDataLabels from "chartjs-plugin-datalabels";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from "chart.js";

ChartJS.register(
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend,
    ChartDataLabels
);

const props = withDefaults(
    defineProps<{
      labels: string[];
      data: number[];
      title?: string;
      description?: string;
      height?: number;
      currency?: string;
      locale?: string;
    }>(),
    {
      title: "Top Colaboradores",
      description: "Vendedores con mayor volumen de ventas",
      height: 300,
      currency: "HNL",
      locale: "es-HN",
    }
);

function formatMoney(n: number) {
  return n.toLocaleString(props.locale, {
    style: "currency",
    currency: props.currency,
  });
}

const totalSum = computed(() =>
    props.data.reduce((acc, n) => acc + Number(n || 0), 0)
);

const hasData = computed(() =>
    props.data.some((n) => Number(n) > 0)
);

const chartData = computed<ChartData<"bar">>(() => ({
  labels: props.labels,
  datasets: [
    {
      data: props.data,
      backgroundColor: "#0052CC",
      borderRadius: 6,
      barThickness: 18,
    },
  ],
}));

const options = computed<ChartOptions<"bar">>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  indexAxis: "y",
  plugins: {
    legend: { display: false },
    datalabels: {
      color: "#000",
      anchor: "end",
      align: "end",
      formatter: (value: number) => formatMoney(value),
      font: { size: 11, weight: "600" },
    },
    tooltip: {
      callbacks: {
        label: (ctx: any) => formatMoney(Number(ctx.raw ?? 0)),
      },
    },
  },
  scales: {
    x: {
      ticks: {
        callback: (v: any) => formatMoney(Number(v)),
      },
    },
  },
}));

const top3 = computed(() => {
  const total = totalSum.value || 1;

  return props.labels
      .map((label, i) => {
        const value = Number(props.data[i] ?? 0);
        return {
          label,
          value,
          pct: ((value / total) * 100).toFixed(1),
        };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
});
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
