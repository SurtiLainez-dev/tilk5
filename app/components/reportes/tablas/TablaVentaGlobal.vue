<template>
  <v-card flat class="rounded-md" :loading="loading">
    <!-- HEADER -->
    <div class="d-flex align-center justify-space-between mb-2">
      <div>
        <div class="text-subtitle-1 font-weight-bold">{{ titulo }}</div>
        <div class="text-caption text-medium-emphasis">
          Mostrando {{ previewVentas.length }} de {{ ventas.length }} registros
        </div>
      </div>

      <div class="d-flex align-center ga-2">
        <v-chip v-if="ventas?.length" variant="tonal" class="rounded-lg">
          Registros: {{ ventas.length }}
        </v-chip>

        <v-btn
            size="small"
            variant="tonal"
            class="text-none"
            @click="drawer = true"
            :disabled="!ventas.length"
        >
          <v-icon start icon="mdi-open-in-new" />
          Ver completa
        </v-btn>
      </div>
    </div>

    <v-divider class="mb-3" />

    <!-- TABLA PREVIEW (10) -->
    <div class="table-wrap">
      <table class="tbl">
        <thead>
        <tr>
          <th v-for="h in headers" :key="h" class="th">{{ h }}</th>
        </tr>
        </thead>

        <tbody>
        <tr
            v-for="(item, i) in previewVentas"
            :key="i"
            class="tr"
            :class="{ borderContado: facturas(item).length > 1 }"
        >
          <td class="td num">{{ i + 1 }}</td>

          <td class="td center">
              <span
                  class="dot"
                  :class="tipoVenta(item) === 1 ? 'dot-contado' : tipoVenta(item) === 2 ? 'dot-credito' : 'dot-otro'"
              />
          </td>

          <td class="td nowrap">{{ item?.fecha }}</td>
          <td class="td nowrap">{{ item?.venta?.cod }}</td>

          <td class="td nowrap">
            {{ item?.venta?.cliente?.nombres }} {{ item?.venta?.cliente?.apellidos }}
          </td>

          <!-- Cant -->
          <td class="td">
            <template v-if="facturas(item).length > 1">
              <div class="stack">
                <div v-for="(f, k) in facturas(item)" :key="k" class="stack-row center">
                  {{ toNumber(f?.cantidad) }}
                </div>
                <div class="stack-sep center">—</div>
              </div>
            </template>
            <template v-else>1</template>
          </td>

          <!-- Precio -->
          <td class="td nowrap" :class="{ borderDescuento: hasDescuento(item) }">
            <template v-if="facturas(item).length === 1">
              {{ money(facturas(item)[0]?.precio) }}
            </template>
            <template v-else>
              <div class="stack">
                <div v-for="(f, k) in facturas(item)" :key="k" class="stack-row nowrap">
                  {{ money(f?.precio) }}
                </div>
                <div class="stack-sep center">—</div>
              </div>
            </template>
          </td>

          <!-- Precio S/I -->
          <td class="td nowrap">
            <template v-if="facturas(item).length > 1">
              <div class="stack">
                <div v-for="(f, k) in facturas(item)" :key="k" class="stack-row nowrap">
                  {{ money(precioSinImp(f)) }}
                </div>
                <div class="stack-line"></div>
              </div>
            </template>
            <span class="muted">{{ money(item?.sub_total) }}</span>
          </td>

          <!-- Precio Contado -->
          <td class="td nowrap">
            <template v-if="facturas(item).length > 1">
              <div class="stack">
                <div v-for="(f, k) in facturas(item)" :key="k" class="stack-row nowrap">
                  {{ money(toNumber(f?.precio) * toNumber(f?.cantidad)) }}
                </div>
                <div class="stack-line"></div>
              </div>
            </template>
            <span class="muted">{{ money(item?.total) }}</span>
          </td>

          <!-- Precio Final -->
          <td class="td nowrap strong">{{ money(item?.venta?.total) }}</td>

          <!-- Vendedor -->
          <td class="td nowrap">
            {{ item?.venta?.colaborador?.nombres }} {{ item?.venta?.colaborador?.apellidos }}
          </td>

          <!-- Marca/Modelo -->
          <td class="td">
            <div class="stack">
              <div v-for="(f, k) in facturas(item)" :key="k" class="stack-row nowrap">
                {{ f?.articulo?.marca?.nombre }} / {{ f?.articulo?.modelo }}
              </div>
            </div>
          </td>

          <!-- Artículo -->
          <td class="td">
            <div class="stack">
              <div v-for="(f, k) in facturas(item)" :key="k" class="stack-row nowrap">
                {{ f?.articulo?.descripcion_corta }}
              </div>
            </div>
          </td>

          <!-- Estado -->
          <td class="td center">
              <span
                  class="pill"
                  :class="estadoPill(item)"
                  :title="estadoLabel(item)"
              >
                {{ estadoLabel(item) }}
              </span>
          </td>
        </tr>

        <tr v-if="!previewVentas.length">
          <td class="td muted center" colspan="14">Sin datos</td>
        </tr>
        </tbody>
      </table>
    </div>

    <!-- FILA: Totales + Exportar -->
    <div class="totals-row">
      <v-card class="tot-card" variant="outlined">
        <div class="tot-label">Total S/I</div>
        <div class="tot-value">{{ money(totalSinImpuesto) }}</div>
      </v-card>

      <v-card class="tot-card" variant="outlined">
        <div class="tot-label">Total Contado</div>
        <div class="tot-value">{{ money(totalContado) }}</div>
      </v-card>

      <v-card class="tot-card" variant="outlined">
        <div class="tot-label">Total Final</div>
        <div class="tot-value">{{ money(totalFinal) }}</div>
      </v-card>
    </div>


    <v-overlay
        v-model="drawer"
        class="drawer-overlay"
        :z-index="50000"
        :scrim="true"
        opacity="0.30"
        persistent
    >
      <div class="drawer-panel">
        <!-- HEADER DRAWER -->
        <div class="drawer-header">
          <div>
            <div class="drawer-title">{{ titulo }}</div>
            <div class="drawer-sub">Registros: {{ ventas.length }}</div>
          </div>

          <v-btn variant="tonal" class="text-none" @click="drawer = false">
            <v-icon start icon="mdi-close" />
            Cerrar
          </v-btn>
        </div>

        <div class="totals-row">
          <v-card class="tot-card" variant="outlined">
            <div class="tot-label">Total S/I</div>
            <div class="tot-value">{{ money(totalSinImpuesto) }}</div>
          </v-card>

          <v-card class="tot-card" variant="outlined">
            <div class="tot-label">Total Contado</div>
            <div class="tot-value">{{ money(totalContado) }}</div>
          </v-card>

          <v-card class="tot-card" variant="outlined">
            <div class="tot-label">Total Final</div>
            <div class="tot-value">{{ money(totalFinal) }}</div>
          </v-card>

          <v-card class="tot-card" variant="outlined">
            <div class="tot-label">Exportar</div>

            <div class="export-actions">
              <v-tooltip text="Exportar PDF">
                <template #activator="{ props }">
                  <v-btn v-bind="props" icon variant="tonal" @click="dialogoTitulo = true" color="red">
                    <v-icon icon="mdi-file-pdf-box" />
                  </v-btn>
                </template>
              </v-tooltip>

              <v-tooltip text="Exportar Excel">
                <template #activator="{ props }">
                  <v-btn v-bind="props" icon variant="tonal" color="green" @click="exportExcel">
                    <v-icon icon="mdi-file-excel-box" />
                  </v-btn>
                </template>
              </v-tooltip>

              <v-tooltip text="Exportar HTML">
                <template #activator="{ props }">
                  <v-btn v-bind="props" icon variant="tonal" color="primary" @click="$emit('export-html')">
                    <v-icon icon="mdi-language-html5" />
                  </v-btn>
                </template>
              </v-tooltip>
            </div>
          </v-card>

        </div>

        <!-- TABLA COMPLETA (SCROLL INTERNO DEL DRAWER) -->
        <div class="drawer-body">
          <div class="table-wrap drawer-table">
            <table class="tbl">
              <thead>
              <tr>
                <th v-for="h in headers" :key="'d-' + h" class="th">{{ h }}</th>
              </tr>
              </thead>

              <tbody>
              <tr
                  v-for="(item, i) in ventas"
                  :key="'d-' + i"
                  class="tr"
                  :class="{ borderContado: facturas(item).length > 1 }"
              >
                <td class="td num">{{ i + 1 }}</td>

                <td class="td center">
                    <span
                        class="dot"
                        :class="tipoVenta(item) === 1 ? 'dot-contado' : tipoVenta(item) === 2 ? 'dot-credito' : 'dot-otro'"
                    />
                </td>

                <td class="td nowrap">{{ item?.fecha }}</td>
                <td class="td nowrap">{{ item?.venta?.cod }}</td>

                <td class="td nowrap">
                  {{ item?.venta?.cliente?.nombres }} {{ item?.venta?.cliente?.apellidos }}
                </td>

                <td class="td">
                  <template v-if="facturas(item).length > 1">
                    <div class="stack">
                      <div v-for="(f, k) in facturas(item)" :key="'dc-' + k" class="stack-row center">
                        {{ toNumber(f?.cantidad) }}
                      </div>
                      <div class="stack-sep center">—</div>
                    </div>
                  </template>
                  <template v-else>1</template>
                </td>

                <td class="td nowrap" :class="{ borderDescuento: hasDescuento(item) }">
                  <template v-if="facturas(item).length === 1">
                    {{ money(facturas(item)[0]?.precio) }}
                  </template>
                  <template v-else>
                    <div class="stack">
                      <div v-for="(f, k) in facturas(item)" :key="'dp-' + k" class="stack-row nowrap">
                        {{ money(f?.precio) }}
                      </div>
                      <div class="stack-sep center">—</div>
                    </div>
                  </template>
                </td>

                <td class="td nowrap">
                  <template v-if="facturas(item).length > 1">
                    <div class="stack">
                      <div v-for="(f, k) in facturas(item)" :key="'dsi-' + k" class="stack-row nowrap">
                        {{ money(precioSinImp(f)) }}
                      </div>
                      <div class="stack-line"></div>
                    </div>
                  </template>
                  <span class="muted">{{ money(item?.sub_total) }}</span>
                </td>

                <td class="td nowrap">
                  <template v-if="facturas(item).length > 1">
                    <div class="stack">
                      <div v-for="(f, k) in facturas(item)" :key="'dpc-' + k" class="stack-row nowrap">
                        {{ money(toNumber(f?.precio) * toNumber(f?.cantidad)) }}
                      </div>
                      <div class="stack-line"></div>
                    </div>
                  </template>
                  <span class="muted">{{ money(item?.total) }}</span>
                </td>

                <td class="td nowrap strong">{{ money(item?.venta?.total) }}</td>

                <td class="td nowrap">
                  {{ item?.venta?.colaborador?.nombres }} {{ item?.venta?.colaborador?.apellidos }}
                </td>

                <td class="td">
                  <div class="stack">
                    <div v-for="(f, k) in facturas(item)" :key="'dmm-' + k" class="stack-row nowrap">
                      {{ f?.articulo?.marca?.nombre }} / {{ f?.articulo?.modelo }}
                    </div>
                  </div>
                </td>

                <td class="td">
                  <div class="stack">
                    <div v-for="(f, k) in facturas(item)" :key="'dart-' + k" class="stack-row nowrap">
                      {{ f?.articulo?.descripcion_corta }}
                    </div>
                  </div>
                </td>

                <td class="td center">
                    <span class="pill" :class="estadoPill(item)">
                      {{ estadoLabel(item) }}
                    </span>
                </td>
              </tr>

              <tr v-if="!ventas.length">
                <td class="td muted center" colspan="14">Sin datos</td>
              </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </v-overlay>

    <v-dialog
        v-model="dialogoTitulo"
        max-width="420"
        persistent
    >
      <v-card>
        <v-card-title class="text-h6">
          Título del documento
        </v-card-title>

        <v-card-text>
          <v-text-field
              label="Título del documento"
              v-model="titulo"
              variant="outlined"
              density="comfortable"
              autofocus
          />
        </v-card-text>

        <v-card-actions class="justify-end">
          <v-btn
              variant="text"
              @click="dialogoTitulo = false"
          >
            Cerrar
          </v-btn>

          <v-btn
              color="primary"
              variant="elevated"
              @click="openPdfPreview"
          >
            Aceptar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-card>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import {useSucursalStore} from "@/store/sucursales.store";
import type {ReporteVentasRerponse} from "@/types/response/Reportes/ReporteVentasRerponse";
import {useUiStore} from "@/store/ui";

const useUi = useUiStore();
const titulo = ref('')
const dialogoTitulo = ref(false)
type Props = {
  titulo?: string;
  ventas: any[];
  impuesto?: number | string;
  loading?: boolean;

  tabId: string;
  sucursalId?: number | string | null;
  fecha_inicio?: string | null;
  fecha_final?: string | null;
  sucursal?: string | null,
  data?: ReporteVentasRerponse | null;
};

const props = withDefaults(defineProps<Props>(), {
  titulo: "Datos del Reporte",
  impuesto: 0,
  loading: false,
  sucursalId: null,
  fecha_inicio: null,
  fecha_final: null,
});

const sucursalName = computed(()=>{
  return useSucursalStore().getSucursalById(props.sucursalId)
})
function openPdfPreview() {
  if (!props.tabId) return;
  const q = new URLSearchParams();
  q.set("tabId", props.tabId);
  if (props.sucursalId != null) q.set("sucursalId", String(props.sucursalId));
  if (props.fecha_inicio) q.set("fecha_inicio", props.fecha_inicio.slice(0, 10));
  if (props.fecha_final) q.set("fecha_final", props.fecha_final.slice(0, 10));
  if (props.titulo) q.set("titulo", titulo.value)
  q.set("sucursal", sucursalName.value)


  const url = `/api/pdfs/reportes/venta_x_sucursal?${q.toString()}`;
  if ((window as any).tilkDB?.openPdf) {
    (window as any).tilkDB.openPdf(url);
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}


const drawer = ref(false);

const headers = [
  "#",
  "Tipo",
  "Fecha",
  "Cuenta",
  "Nombre Completo",
  "Cant.",
  "Precio",
  "Precio S/I",
  "Precio Contado",
  "Precio Final",
  "Vendedor",
  "Marca/Módelo",
  "Artículo",
  "Estado",
];

const toNumber = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const money = (v: any) => {
  const n = toNumber(v);
  return `L. ${n.toLocaleString("es-HN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const facturas = (item: any) => item?.venta?.facturas_contados ?? [];
const tipoVenta = (item: any) => toNumber(item?.venta?.tipo_venta);

const hasDescuento = (item: any) => {
  const f = facturas(item);
  if (f.length !== 1) return false;
  const precio = toNumber(f[0]?.precio);
  const total  = toNumber(item?.total);
  return precio !== total;
};

const precioSinImp = (f: any) => {
  const imp = toNumber(props.impuesto);
  const precio = toNumber(f?.precio);
  const cant = toNumber(f?.cantidad);
  return (precio / (1 + imp)) * cant;
};

const totalSinImpuesto = computed(() => {
  if (!props.ventas?.length) return 0;
  return props.ventas.reduce((acc, x) => acc + toNumber(x?.sub_total), 0);
});

const totalContado = computed(() => {
  if (!props.ventas?.length) return 0;
  return props.ventas.reduce((acc, x) => acc + toNumber(x?.total), 0);
});

const totalFinal = computed(() => {
  if (!props.ventas?.length) return 0;
  return props.ventas.reduce((acc, x) => acc + toNumber(x?.venta?.total), 0);
});

const previewVentas = computed(() => {
  return (props.ventas ?? []).slice(0, 10);
});

const estadoLabel = (item: any) => {
  const t = tipoVenta(item);
  if (t === 1) return "OK";
  const rev = toNumber(item?.venta?.revision_documentos);
  if (rev === 1) return "OK";
  if (rev === 0) return "Pend.";
  return "-";
};

const estadoPill = (item: any) => {
  const lbl = estadoLabel(item);
  if (lbl === "OK") return "pill-ok";
  if (lbl === "Pend.") return "pill-warn";
  return "pill-muted";
};


const exportExcel = async () => {
  const name = makeExcelNameMs();
  const data = [resData()]
  const res = await window.tilkDB.reportes.excelGeneral({
    data,
    options: { filename: name },
  });

  if (!res?.ok) {
    useUi.notify('Error en el back a generar el reporte','error')
  } else {
    useUi.notify('Se ha creado exitosamente el reporte','success');
  }
};

const resData = () => {
  const data = (props.ventas ?? []).flatMap((factura: any) => {
    const v = factura?.venta ?? null;

    const clienteNombre = [
      v?.cliente?.nombres ?? "",
      v?.cliente?.apellidos ?? "",
    ].join(" ").trim();

    const items = (v?.facturas_contados ?? factura?.facturas_contados ?? []) as any[];

    if (!items.length) {
      return [{
        fecha: factura?.fecha ?? "",
        contador: factura?.contador ?? "",
        tipo_venta: v?.tipo_venta ?? null,
        cod_cuenta: v?.cod ?? "",
        cliente: clienteNombre,
        precio_s_i: Number(factura?.sub_total ?? 0),
        precio_contado: Number(factura?.total ?? 0),
        total_venta: Number(v?.total ?? 0),
        cant: 0,
      }];
    }

    return items.map((f_c: any) => {
      const art = f_c?.articulo ?? null;
      const marca = art?.marca?.nombre ?? "";

      return {
        fecha: factura?.fecha ?? "",
        contador: factura?.contador ?? "",
        tipo_venta: v?.tipo_venta ?? null,
        cod_cuenta: v?.cod ?? "",
        cliente: clienteNombre,


        precio_s_i: Number(factura?.sub_total ?? 0),
        precio_contado: Number(factura?.total ?? 0),
        total_venta: Number(v?.total ?? 0),
        cant: Number(f_c?.cantidad ?? 0),
        cod_sistema: f_c?.articulo.codigo_sistema,
        marca: f_c?.articulo.marca.nombre,
        modelo: f_c?.articulo.modelo,
        articulo: f_c?.articulo.nombre_articulo,
        vendedor: v?.colaborador.nombres + ' '+v?.colaborador.apellidos,
        sucursal: v?.sucursal.nombre
      };
    });
  });
  return data;
}

function makeExcelNameMs(prefix = "Reporte_Ventas") {
  const d = new Date();
  const stamp = d.toISOString().replace(/[:.]/g, "-"); // 2026-02-01T17-45-12-123Z
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}_${stamp}_${rand}.xlsx`;
}

</script>

<style scoped>
/* PREVIEW TABLE WRAP */
.table-wrap{
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 8px;
}

/* MODERN TABLE */
.tbl{
  width: max-content;
  min-width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-family: "Open Sans", system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
}

.th{
  position: sticky;
  top: 0;
  z-index: 2;
  background: #f6f7fb;
  color: rgba(0,0,0,.65);
  font-weight: 700;
  font-size: 12px;
  text-transform: none;
  letter-spacing: .2px;
  border-bottom: 1px solid rgba(0,0,0,.08);
  padding: 10px 12px;
  white-space: nowrap;
}

.td{
  padding: 10px 12px;
  font-size: 12px;
  border-bottom: 1px solid rgba(0,0,0,.06);
  background: #fff;
  vertical-align: top;
}

.tr:hover .td{
  background: #f8fbff;
}

.tbl tbody tr:nth-child(even) .td{
  background: #fcfcfd;
}

.nowrap{ white-space: nowrap; }
.center{ text-align: center; }
.num{ width: 44px; color: rgba(0,0,0,.6); }
.strong{ font-weight: 800; }
.muted{ color: rgba(0,0,0,.62); }

/* DOTS */
.dot{
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 999px;
}
.dot-contado{ background: #3f51b5; }
.dot-credito{ background: #e91e63; }
.dot-otro{ background: #9e9e9e; }

/* stack mini */
.stack{ display: grid; gap: 4px; }
.stack-row{ line-height: 1.1; }
.stack-sep{ color: rgba(0,0,0,.35); }
.stack-line{ border-top: 1px solid rgba(0,0,0,.25); height: 6px; }

/* borders */
.borderContado{
  outline: 1px solid rgba(0, 183, 134, .45);
  outline-offset: -1px;
}
.borderDescuento{
  outline: 1px solid rgba(244, 67, 54, .55);
  outline-offset: -1px;
}

/* pills */
.pill{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
}
.pill-ok{ background: rgba(76, 175, 80, .14); color: #2e7d32; }
.pill-warn{ background: rgba(255, 152, 0, .16); color: #b26a00; }
.pill-muted{ background: rgba(0,0,0,.06); color: rgba(0,0,0,.55); }

/* ✅ totals always */
.totals-bar{
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
}
.tot-card.big{
  padding: 12px 14px;
}

/* DRAWER OVERLAY */
.drawer-overlay{
  position: fixed;
  inset: 0;
}

/* FULLSCREEN PANEL */
.drawer-panel{
  position: fixed;
  inset: 0;              /* ✅ 100% */
  width: 100vw;
  height: 100vh;
  background: #fff;
  border-radius: 0;
  box-shadow: 0 20px 60px rgba(0,0,0,.25);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* header */
.drawer-header{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid rgba(0,0,0,.08);
  background: #fff;
}
.drawer-title{
  font-size: 16px;
  font-weight: 900;
}
.drawer-sub{
  font-size: 12px;
  color: rgba(0,0,0,.6);
}

/* ✅ totals on top of drawer */
.drawer-totals{
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0,0,0,.08);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  background: #fff;
}

/* body scroll lives here */
.drawer-body{
  flex: 1;
  overflow: auto;        /* ✅ scroll del drawer, no de la tabla */
  padding: 12px 16px 16px;
  background: #fafbff;
}

/* table inside drawer: keep horizontal scroll, but vertical uses drawer */
.drawer-table{
  overflow-x: auto;
  overflow-y: hidden;
  background: #fff;
  border-radius: 14px;
  border: 1px solid rgba(0,0,0,.08);
}

/* responsive totals */
@media (max-width: 960px){
  .totals-bar{ grid-template-columns: 1fr; }
  .drawer-totals{ grid-template-columns: 1fr; }
}
.export-card{
  border-radius: 14px;
  padding: 10px 12px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfcff 100%);
  min-width: 180px;
}


.totals-row{
  display: flex;
  gap: 12px;
  align-items: stretch;
  flex-wrap: wrap;              /* si no cabe, baja bonito */
}

/* Los totales crecen */
.tot-card{
  flex: 1 1 240px;              /* 3 totales */
  border-radius: 14px;
  padding: 12px 14px;
  background: #fff;
}

/* Exportar NO debe ser gigante */
.export-card-side{
  flex: 0 0 220px;              /* ancho fijo para que no se vaya abajo */
  border-radius: 14px;
  padding: 12px 14px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfcff 100%);
}

.tot-label{
  font-size: 12px;
  font-weight: 700;
  color: rgba(0,0,0,.55);
  margin-bottom: 6px;
}

.tot-value{
  font-size: 22px;
  font-weight: 900;
  letter-spacing: .2px;
}

.export-header{
  display:flex;
  align-items:center;
  gap: 8px;
  font-size: 12px;
  font-weight: 800;
  color: rgba(0,0,0,.65);
  margin-bottom: 10px;
}

.export-actions{
  display:flex;
  gap: 10px;
  align-items:center;
}


</style>
