<template>
  <v-container fluid class="pa-4">
    <!-- HEADER -->
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap gap-3 pa-1">
      <div class="d-flex align-center gap-3">
        <v-avatar size="40" class="bg-grey-lighten-4">
          <v-icon icon="mdi-chart-bar" />
        </v-avatar>

        <div>
          <div class="text-h6 font-weight-bold ml-2">Reporte de Ventas Global</div>
          <div class="text-caption text-medium-emphasis">
            Agrega comparaciones para comparar resultados (se agregan a la derecha).
          </div>
        </div>
      </div>
    </div>

    <!-- COMPARACIONES -->
    <v-card class="rounded-md" elevation="1">
      <v-card-text class="py-4">
        <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-3">
          <div>
            <div class="text-subtitle-2 font-weight-bold">Comparaciones</div>
            <div class="text-caption text-medium-emphasis">
              Agrega tantas como quieras; se irán a la derecha.
            </div>
          </div>

          <div class="d-flex align-center gap-2">
            <v-btn variant="tonal" color="green" @click="exportarExcel">
              <v-icon start icon="mdi-file-excel" /> Exportar a Excel
            </v-btn>
            <v-btn variant="tonal" color="red" @click="openPdfPreview">
              <v-icon start icon="mdi-file-pdf-box" /> Generar PDF
            </v-btn>
            <v-btn variant="tonal" @click="resetAll">
              <v-icon start icon="mdi-broom" /> Limpiar
            </v-btn>
          </div>
        </div>

        <!-- SCROLL HORIZONTAL (BLINDADO) -->
        <div class="compare-strip">
          <!-- TARJETAS -->
          <div v-for="(line, idx) in lines" :key="line.id" class="compare-card">
            <div class="d-flex align-center justify-space-between mb-2">
              <v-chip color="primary" variant="tonal" class="rounded-lg">
                <v-icon start icon="mdi-compare" />
                Comparación #{{ idx + 1 }}
              </v-chip>

              <v-btn
                  v-if="lines.length > 1"
                  icon
                  variant="text"
                  @click="removeLine(line.id)"
                  :title="'Quitar #' + (idx + 1)"
              >
                <v-icon icon="mdi-close" />
              </v-btn>
            </div>

            <!-- RANGO -->
            <div class="text-caption text-medium-emphasis mb-1">Rango</div>
            <v-menu v-model="line.menuDates" :close-on-content-click="false" location="bottom">
              <template #activator="{ props }">
                <v-text-field
                    v-bind="props"
                    variant="outlined"
                    density="comfortable"
                    readonly
                    :model-value="line.rangeLabel"
                    placeholder="Selecciona el rango"
                    prepend-inner-icon="mdi-calendar-range"
                />
              </template>

              <v-card class="rounded-xl" min-width="360">
                <v-card-text class="pa-2">
                  <v-date-picker v-model="line.range" multiple="range" show-adjacent-months />
                </v-card-text>
                <v-divider />
                <v-card-actions class="justify-end">
                  <v-btn variant="text" @click="line.menuDates = false">Listo</v-btn>
                </v-card-actions>
              </v-card>
            </v-menu>

            <div v-if="!line.rangeValid" class="text-caption text-error mb-2">
              Selecciona inicio y final.
            </div>

            <!-- SUCURSAL -->
            <div class="text-caption text-medium-emphasis mb-1">Sucursal</div>
            <v-autocomplete
                v-model="line.sucursalId"
                :items="useSucursal.sucursales"
                item-title="nombre"
                item-value="id"
                variant="outlined"
                density="comfortable"
                placeholder="Buscar sucursal..."
                prepend-inner-icon="mdi-store"
                clearable
                :loading="loadingSucursales"
                no-data-text="No hay sucursales"
            />

            <!-- ACCIONES -->
            <div class="d-flex align-center gap-2 mt-3">
              <v-btn
                  color="primary"
                  class="flex-grow-1"
                  :loading="line.loading"
                  :disabled="!line.rangeValid || !line.sucursalId"
                  @click="loadLine(line)"
              >
                <v-icon start icon="mdi-cloud-download-outline" />
                Cargar
              </v-btn>

              <v-btn
                  icon
                  variant="tonal"
                  @click="loadLine(line)"
                  :disabled="!line.rangeValid || !line.sucursalId"
                  :title="'Recargar #' + (idx + 1)"
              >
                <v-icon icon="mdi-refresh" />
              </v-btn>
            </div>

            <v-alert v-if="line.loaded" type="success" variant="tonal" density="compact" class="mt-3">
              Reporte cargado
            </v-alert>
          </div>

          <!-- CARD PARA AGREGAR -->
          <button class="compare-add" type="button" @click="addLine">
            <div class="add-inner">
              <v-icon icon="mdi-plus" size="28" />
              <div class="text-subtitle-2 font-weight-bold mt-1">Agregar</div>
              <div class="text-caption text-medium-emphasis">Nueva comparación</div>
            </div>
          </button>
        </div>
      </v-card-text>
    </v-card>

    <!-- RESULTADOS -->
    <div class="mt-6">
      <div class="text-subtitle-1 font-weight-medium mb-2">Datos del reporte</div>

      <v-card class="rounded-md" elevation="1">
        <v-card-text class="text-medium-emphasis">
          Cada comparación se muestra como una fila. Dentro irán varios gráficos/indicadores.
        </v-card-text>

        <v-divider />

        <div class="pa-4">
          <v-alert v-if="!lines.length" type="info" variant="tonal" density="comfortable">
            Agrega una comparación para comenzar.
          </v-alert>

          <!-- UNA FILA POR COMPARACIÓN -->
          <div v-for="(line, idx) in lines" :key="'row-' + line.id" class="mb-6">
            <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-3">
              <div class="d-flex align-center gap-2">
                <v-chip color="primary" variant="tonal" class="rounded-lg">
                  <v-icon start icon="mdi-compare" />
                  Comparación #{{ idx + 1 }}
                </v-chip>

                <v-chip v-if="line.rangeLabel" variant="tonal" class="rounded-lg">
                  <v-icon start icon="mdi-calendar-range" />
                  {{ line.rangeLabel }}
                </v-chip>

                <v-chip v-if="line.sucursalId" variant="tonal" class="rounded-lg">
                  <v-icon start icon="mdi-store" />
                  {{
                    useSucursal.sucursales.find((s: any) => Number(s.id) === Number(line.sucursalId))
                        ?.nombre ?? "Sucursal"
                  }}
                </v-chip>

                <v-chip v-if="line.loaded" color="success" variant="tonal" class="rounded-lg">
                  <v-icon start icon="mdi-check-circle-outline" />
                  Cargado
                </v-chip>

                <v-chip v-else color="grey" variant="tonal" class="rounded-lg">
                  <v-icon start icon="mdi-clock-outline" />
                  Pendiente
                </v-chip>
              </div>

              <div class="d-flex align-center gap-2">
                <v-btn v-if="line.loaded" variant="tonal" :loading="line.loading" @click="loadLine(line)">
                  <v-icon start icon="mdi-refresh" />
                  Recargar
                </v-btn>

                <v-btn variant="text" color="error" @click="removeLine(line.id)" v-if="lines.length > 1">
                  <v-icon start icon="mdi-close" />
                  Quitar
                </v-btn>
              </div>
            </div>

            <v-card class="rounded-lg" variant="outlined">
              <v-card-text>
                <v-alert
                    v-if="!line.loaded"
                    type="info"
                    variant="tonal"
                    density="comfortable"
                    class="rounded-lg"
                >
                  Carga esta comparación para ver sus gráficos.
                </v-alert>


                <div v-else class="kpi-strip">
                  <div class="kpi-col">
                    <DonutChart
                        v-if="line.chartTipoVenta?.datasets?.[0]?.data?.length"
                        :data="line.chartTipoVenta.datasets[0].data"
                        :labels="line.chartTipoVenta.labels"
                        title="Tipo de Ventas"
                        description="Distribución contado vs crédito sin imp."
                        currency="HNL"
                    />
                    <v-card v-else class="rounded-md" variant="tonal">
                      <v-card-text class="text-caption text-medium-emphasis">
                        Sin datos para Tipo de Ventas.
                      </v-card-text>
                    </v-card>
                  </div>

                  <div class="kpi-col">
                    <TopColaboradresChart
                        v-if="line.chartTopVendedores?.datasets?.[0]?.data?.length"
                        :labels="line.chartTopVendedores.labels"
                        :data="line.chartTopVendedores.datasets[0].data"
                        :rows="line.chartTopVendedores.rows ?? []"
                        title="Top Colaboradores"
                        description="Vendedores con mayor volumen de ventas"
                        currency="HNL"
                    />
                    <v-card v-else class="rounded-md" variant="tonal">
                      <v-card-text class="text-caption text-medium-emphasis">
                        Sin datos para Top Colaboradores.
                      </v-card-text>
                    </v-card>
                  </div>

                  <div class="kpi-col kpi-col--wide">
                    <TablaVentaGlobal
                        titulo="Datos del Reporte de Ventas"
                        :ventas="reportesStore.byTab[line.tabId]?.data?.data ?? []"
                        :impuesto="0.15"
                        :loading="line.loading"
                        :tab-id="line.tabId"
                        :sucursal-id="line.sucursalId"
                        :fecha_inicio="line.rangeLabel?.split('→')?.[0]?.trim()"
                        :fecha_final="line.rangeLabel?.split('→')?.[1]?.trim()"
                    />

                  </div>
                </div>
              </v-card-text>
            </v-card>

            <v-divider class="mt-6" />
          </div>
        </div>
      </v-card>
    </div>
  </v-container>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch, toRaw } from "vue";
import { useSucursalStore } from "@/store/sucursales.store";
import { useReportesStore } from "@/store/reportes/reportes.store";
import type { ReporteGlobalVentasRequest } from "@/types/request/reportes/ReportesRequest";
import DonutChart from "@/components/reportes/graficas/DonutChart.vue";
import TopColaboradresChart from "@/components/reportes/graficas/TopColaboradresChart.vue";
import { useReportesVentasGlobal } from "@/composables/reportes/useReportesVentasGlobal";
import TablaVentaGlobal from "@/components/reportes/tablas/TablaVentaGlobal.vue";

import {useUiStore} from "@/store/ui";
import {useExcelGeneral} from "~/composables/reportes/useExcelGeneral";
const { $api } = useNuxtApp()

const ui = useUiStore();
const useSucursal = useSucursalStore();
const reportesStore = useReportesStore();
const titulo = ref("")
const loadingSucursales = ref(false);
const { exportarExcelGeneral, makeExcelName } = useExcelGeneral()
type ChartTipoVenta = {
  labels: string[];
  datasets: Array<{ data: number[] }>;
};

type ChartTopVendedores = {
  labels: string[];
  datasets: Array<{ data: number[] }>;
  rows?: Array<{ vendedor: string; total: number }>;
};

type CompareLine = {
  id: string;
  range: any[];
  menuDates: boolean;
  sucursalId: number | string | null;
  loading: boolean;
  loaded: boolean;
  tabId: string;

  chartTipoVenta: ChartTipoVenta | null;
  chartTopVendedores: ChartTopVendedores | null;

  rangeValid: boolean;
  rangeLabel: string;
};

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toYMD(d: any): string {
  if (!d) return "";
  if (typeof d === "string") return d;
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

function buildLine(): CompareLine {
  return reactive({
    id: uid(),
    range: [],
    menuDates: false,
    sucursalId: null,
    loading: false,
    loaded: false,
    tabId: "",

    chartTipoVenta: null,
    chartTopVendedores: null,

    rangeValid: false,
    rangeLabel: "",
  }) as CompareLine;
}

const lines = reactive<CompareLine[]>([]);

function hydrateLine(line: CompareLine) {
  const update = () => {
    const r = Array.isArray(line.range) ? line.range : [];
    const dates = r.map((x) => toYMD(x)).filter(Boolean).sort();

    if (dates.length < 2) {
      line.rangeValid = false;
      line.rangeLabel = "";
      return;
    }

    line.rangeValid = true;
    line.rangeLabel = `${dates[0]} → ${dates[dates.length - 1]}`;
  };

  update();

  watch(
      () => line.range,
      () => update(),
      { deep: true }
  );
}

function init() {
  lines.splice(0, lines.length);
  const l1 = buildLine();
  l1.tabId = `reporte-ventas-global-${l1.id}`;
  lines.push(l1);
  hydrateLine(l1);
}

onMounted(() => {
  useSucursal.fetchSucursales();
  init();
});

function addLine() {
  const l = buildLine();
  l.tabId = `reporte-ventas-global-${l.id}`;
  lines.push(l);
  hydrateLine(l);
}

function removeLine(id: string) {
  const idx = lines.findIndex((x) => x.id === id);
  if (idx >= 0) lines.splice(idx, 1);
}

function resetAll() {
  init();
}

async function loadLine(line: CompareLine) {
  if (!line.rangeValid || !line.sucursalId) return;

  const dates = (Array.isArray(line.range) ? line.range : [])
      .map((x: any) => toYMD(x))
      .filter(Boolean)
      .sort();

  const inicio = dates[0];
  const final = dates[dates.length - 1];

  const payload: ReporteGlobalVentasRequest = {
    fecha_inicio: inicio,
    fecha_final: final,
    sucursal_id: Number(line.sucursalId),
    colaborador_id: null,
  };

  line.loading = true;
  try {
    await reportesStore.fetchReportes(line.tabId, "reporte_ventas_global", payload, {
      force: true,
      ttlMs: 30_000,
    });

    const ventas = reportesStore.byTab[line.tabId]?.data?.data ?? [];

    const { chartTipoVenta, chartTopVendedores } = useReportesVentasGlobal(() => ventas);

    line.chartTipoVenta = {
      labels: chartTipoVenta.value.labels ?? [],
      datasets: [{ data: chartTipoVenta.value.datasets?.[0]?.data ?? [] }],
    };

    line.chartTopVendedores = {
      labels: chartTopVendedores.value.labels ?? [],
      datasets: [{ data: chartTopVendedores.value.datasets?.[0]?.data ?? [] }],
      rows: (chartTopVendedores.value as any).rows ?? [],
    };

    line.loaded = true;
    line.menuDates = false;
  } finally {
    line.loading = false;
  }
}

function openPdfPreview() {
  if (!lines?.length) {
    ui.notify("No hay comparaciones", "warning");
    return;
  }

  const missingData: number[] = [];
  const missingParams: number[] = [];

  // 1) Validaciones por comparación
  lines.forEach((line: any, idx: number) => {
    // validar que la comparación esté cargada (store con data)
    const data = reportesStore.byTab?.[line.tabId]?.data?.data;
    const hasData = Array.isArray(data) ? data.length > 0 : !!data;
    if (!hasData) missingData.push(idx + 1);

    // validar params necesarios para re-cargar (fi, ff, sucursal)
    const hasRange = !!line.rangeLabel && String(line.rangeLabel).includes("→");
    const hasSucursal = line.sucursalId != null && String(line.sucursalId).trim() !== "";
    if (!hasRange || !hasSucursal) missingParams.push(idx + 1);
  });

  if (missingData.length) {
    const msg =
        missingData.length === 1
            ? `La comparación #${missingData[0]} aún no ha sido cargada.`
            : `Las comparaciones ${missingData.map(n => `#${n}`).join(", ")} aún no han sido cargadas.`;
    ui.notify(msg, "warning");
    return;
  }

  if (missingParams.length) {
    const msg =
        missingParams.length === 1
            ? `A la comparación #${missingParams[0]} le faltan parámetros (rango o sucursal).`
            : `A las comparaciones ${missingParams.map(n => `#${n}`).join(", ")} les faltan parámetros (rango o sucursal).`;
    ui.notify(msg, "warning");
    return;
  }

  // 2) Construir query: titulo + paquetes por comparación
  const q = new URLSearchParams();

  // titulo (string plano)
  if (typeof titulo === "string" && titulo.trim()) {
    q.set("titulo", titulo.trim());
  } else if ((titulo as any)?.value && typeof (titulo as any).value === "string") {
    // por si titulo te llega como ref/computed
    q.set("titulo", String((titulo as any).value).trim());
  }

  const token = localStorage.getItem("auth_token");
  q.set("auth", token);


  // c = "tabId|fi|ff|sucursalId"
  lines.forEach((line: any) => {
    const [fi, ff] = String(line.rangeLabel)
        .split("→")
        .map((x: string) => x.trim());

    const tabId = String(line.tabId).trim();
    const sucursalId = String(line.sucursalId).trim();
    const sucursal   = useSucursal.getSucursalById(line.sucursalId)

    // paquete por comparación (orden fijo)
    q.append("c", `${tabId}|${fi}|${ff}|${sucursalId}|${sucursal.nombre}|${sucursal.abreviatura}`);
  });

  const token_auth = localStorage.getItem("auth_token");
  if (!token_auth) {
    ui.notify("Sesión inválida", "warning");
    return;
  }
  q.set("auth", token_auth);
  q.set("api_base", $api.defaults.baseURL);

  const url = `/api/pdfs/reportes/venta_x_sucursal?${q.toString()}`;


  if ((window as any).tilkDB?.openPdf) {
    (window as any).tilkDB.openPdf(url);
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

const exportarExcel = async () => {
  try {
    const loadedLines = lines.filter((line: any) => {
      const ventas = reportesStore.byTab?.[line.tabId]?.data?.data ?? []
      return line.loaded && Array.isArray(ventas) && ventas.length > 0
    })

    if (!loadedLines.length) {
      ui.notify("No hay comparaciones cargadas para exportar", "warning")
      return
    }

    const data = loadedLines.map((line: any) => {
      const ventas = reportesStore.byTab?.[line.tabId]?.data?.data ?? []
      const rows = buildExcelRowsFromFacturas(ventas)

      try {
        return structuredClone(rows)
      } catch {
        return JSON.parse(JSON.stringify(rows))
      }
    })

    const filename = makeExcelName("Reporte_Ventas_Global")

    exportarExcelGeneral(data, {
      filename,
    })

    ui.notify("Se ha creado exitosamente el reporte", "success")
  } catch (e: any) {
    console.error("❌ exportarExcel error:", e)
    ui.notify(e?.message ?? "Error al exportar", "error")
  }
}


function makeExcelNameMs(prefix = "Reporte_Ventas") {
  const d = new Date();
  const stamp = d.toISOString().replace(/[:.]/g, "-");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}_${stamp}_${rand}.xlsx`;
}

const buildExcelRowsFromFacturas = (ventasSucursal: any[]) => {
  // Guarda qué #Factura ya imprimió totales (columna B)
  const printed = new Set<string>();

  const data = (ventasSucursal ?? []).flatMap((factura: any) => {
    const v = factura?.venta ?? null;

    const clienteNombre = [
      v?.cliente?.nombres ?? "",
      v?.cliente?.apellidos ?? "",
    ].join(" ").trim();

    const items = (v?.facturas_contados ?? factura?.facturas_contados ?? []) as any[];

    const vendedorNombre = [
      v?.colaborador?.nombres ?? "",
      v?.colaborador?.apellidos ?? "",
    ].join(" ").trim();

    const sucursalNombre =
        v?.sucursal?.nombre ??
        (typeof factura?.sucursal === "string" ? factura?.sucursal : "") ??
        "";

    // 🔑 En tu Excel la columna B (#Factura) es "contador"
    const key = String(factura?.contador ?? "").trim();
    const hasKey = key.length > 0;

    // ¿Esta #Factura ya imprimió totales antes?
    const canPrintTotals = hasKey ? !printed.has(key) : true;

    const base = {
      fecha: factura?.fecha ?? "",
      contador: factura?.contador ?? "",
      tipo_venta: v?.tipo_venta ?? null,
      cod_cuenta: v?.cod ?? "",
      cliente: clienteNombre,
      vendedor: vendedorNombre,
      sucursal: sucursalNombre,
    };

    const totals = {
      precio_s_i: Number(factura?.sub_total ?? 0),
      precio_contado: Number(factura?.total ?? 0),
      total_venta: Number(v?.total ?? 0),
    };

    // ✅ Caso sin items: es UNA fila, entonces si puede imprimir totales, se imprimen aquí
    if (!items?.length) {
      if (hasKey && canPrintTotals) printed.add(key);

      return [{
        ...base,
        ...(canPrintTotals ? totals : { precio_s_i: 0, precio_contado: 0, total_venta: 0 }),

        cant: 0,
        cod_sistema: "",
        marca: "",
        modelo: "",
        articulo: "",
      }];
    }

    // ✅ Caso con items: SOLO el primer item (idx=0) puede llevar totales (si es primera vez)
    const rows = items.map((f_c: any, idx: number) => {
      const art = f_c?.articulo ?? null;

      const showTotalsHere = canPrintTotals && idx === 0;

      return {
        ...base,
        ...(showTotalsHere ? totals : { precio_s_i: 0, precio_contado: 0, total_venta: 0 }),

        cant: Number(f_c?.cantidad ?? 0),
        cod_sistema: art?.codigo_sistema ?? "",
        marca: art?.marca?.nombre ?? "",
        modelo: art?.modelo ?? "",
        articulo: art?.nombre_articulo ?? "",
      };
    });

    // Marcamos como impreso SOLO una vez por #Factura
    if (hasKey && canPrintTotals) printed.add(key);

    return rows;
  });

  return data;
};


</script>

<style scoped>
.gap-2 { gap: 8px; }
.gap-3 { gap: 12px; }

/* SCROLL HORIZONTAL BLINDADO (comparaciones) */
.compare-strip {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  gap: 14px;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 6px 2px 10px;
  width: 100%;
}

.compare-card {
  flex: 0 0 360px;
  width: 360px;
  max-width: 360px;
  background: white;
  border: 1px solid rgba(0,0,0,.08);
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 6px 18px rgba(16, 24, 40, 0.06);
}

.compare-add {
  flex: 0 0 260px;
  width: 260px;
  border-radius: 14px;
  border: 2px dashed rgba(0,0,0,.18);
  background: rgba(0,0,0,.02);
  cursor: pointer;
  display: grid;
  place-items: center;
  padding: 14px;
  transition: .15s ease;
}
.compare-add:hover {
  background: rgba(0,0,0,.04);
  transform: translateY(-1px);
}

.add-inner {
  text-align: center;
  padding: 8px;
}

.compare-strip::-webkit-scrollbar { height: 10px; }
.compare-strip::-webkit-scrollbar-thumb {
  background: rgba(0,0,0,.18);
  border-radius: 999px;
}

/* ✅ SCROLL HORIZONTAL EN EL PADRE DE KPI (NO EN TABLA) */
.kpi-strip{
  display: flex;
  gap: 14px;
  overflow-x: auto;     /* ✅ scroll aquí */
  overflow-y: visible;  /* ✅ alto depende de tarjetas */
  padding-bottom: 10px;
  width: 100%;
}

.kpi-col{
  flex: 0 0 420px;
  min-width: 420px;
}

.kpi-col--wide{
  flex: 0 0 720px;
  min-width: 720px;
}

/* scrollbar suave */
.kpi-strip::-webkit-scrollbar{ height: 10px; }
.kpi-strip::-webkit-scrollbar-thumb{
  background: rgba(0,0,0,.18);
  border-radius: 999px;
}
</style>
