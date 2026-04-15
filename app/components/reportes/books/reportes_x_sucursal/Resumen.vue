<template>
  <div class="page resumen">
    <div class="title">Resumen</div>
    <div class="header">
      <div class="left">
        <div class="subtitle" style="text-align: justify">
          En esta sección se presenta una lectura rápida del período seleccionado y la comparación entre
          sucursales incluidas en el reporte. Los totales se calculan a partir del dataset del rango indicado.
        </div>
      </div>

      <div class="meta">
        <div class="line">
          <span class="label">Comparaciones:</span>
          <span class="value">{{ rowsTabla.length }}</span>
        </div>
      </div>
    </div>

    <!-- INTRO -->
    <div class="intro">
      <div class="intro-title">¿Cómo leer esta comparación?</div>
      <div class="intro-text" style="text-align: justify">
        La tabla siguiente muestra las sucursales que fueron incluidas para comparar su desempeño.
        Para cada sucursal se calcula: <b>Ventas sin impuesto</b>,
        <b>Ventas al contado (suma del total de las facturas)</b>  y <b>Total final</b> (Es la suma del total de las cuentas).
      </div>
    </div>

    <!-- TABLA -->
    <div class="table-block">
      <div class="table-head">
        <div class="table-title">Sucursales Mencionadas</div>
      </div>

      <div class="table-wrap">
        <table class="tbl">
          <thead>
          <tr>
            <th># Rango</th>
            <th style="width: 80%">Sucursal</th>
            <th class="num" >Abreviatura</th>
          </tr>
          </thead>

          <tbody>
          <tr v-for="(r, index) in rowsTabla" :key="r.key">
            <td class="num">{{index + 1}}</td>
            <td>
              <div class="suc">
                <span class="dot"></span>
                <div class="suc-name" style="font-size: 11px">{{ r.sucursal }}</div>
              </div>
            </td>
            <td class="num">{{r.abreviatura}}</td>
          </tr>

          <tr v-if="!rowsTabla.length">
            <td colspan="4" class="empty">
              No hay sucursales para comparar.
            </td>
          </tr>
          </tbody>
        </table>
      </div>

    </div>
    <br>
    <div class="table-block">
      <div class="table-head">
        <div class="table-title">Tabla de comparaciones</div>
      </div>

      <div class="table-wrap">
        <table class="tbl">
          <thead>
          <tr>
            <th style="width: 42%">Sucursal</th>
            <th class="num" >Rango</th>
            <th class="num">Ventas neta (SI)</th>
            <th class="num">Ventas neta</th>
            <th class="num">Total final</th>
          </tr>
          </thead>

          <tbody>
          <tr v-for="r in rowsTabla" :key="r.key">
            <td>
              <div class="suc">
                <span class="dot"></span>
                <div class="suc-name" style="font-size: 11px">{{ r.abreviatura }}</div>
              </div>
            </td>
            <td class="num"> de {{r.fi}} a {{r.ff}}</td>
            <td class="num">{{ money(r.totalSinImpuesto) }}</td>
            <td class="num">{{ money(r.totalContado) }}</td>
            <td class="num">{{ money(r.totalFinal) }}</td>
          </tr>

          <tr v-if="!rowsTabla.length">
            <td colspan="4" class="empty">
              No hay sucursales para comparar.
            </td>
          </tr>
          </tbody>

          <tfoot v-if="rowsTabla.length">
          <tr>
            <td class="tfoot-label" colspan="2">Totales</td>
            <td class="num tfoot-num">{{ money(totalesTabla.totalSinImpuesto) }}</td>
            <td class="num tfoot-num">{{ money(totalesTabla.totalContado) }}</td>
            <td class="num tfoot-num">{{ money(totalesTabla.totalFinal) }}</td>
          </tr>
          </tfoot>
        </table>
      </div>

      <div class="hint">
        <strong>Ventas neta(SI):</strong> Son las ventas sin impuesto. <strong>Ventas:</strong> El total de cada factura. <strong>Total final:</strong> Es el saldo final de las cuentas
      </div>
    </div>




    <!-- CARDS (MEJORES) -->
    <div class="cards-2" v-if="rowsTabla.length">
      <!-- Mejor ventas sin impuesto -->
      <div class="kpi-card">
        <div class="kpi-title">Mejor en ventas sin impuesto</div>

        <div class="kpi-amount">
          {{ money(bestSinImpuesto?.totalSinImpuesto ?? 0) }}
        </div>

        <div class="kpi-meta">
          <div><span class="kpi-label">Sucursal:</span> <b>{{ bestSinImpuesto?.sucursal }}</b></div>
          <div><span class="kpi-label">Rango:</span> <b>{{ fmtFecha(bestSinImpuesto?.fi) }} - {{ fmtFecha(bestSinImpuesto?.ff) }}</b></div>
        </div>
      </div>
      <br>

      <!-- Mejor ventas contado -->
      <div class="kpi-card">
        <div class="kpi-title">Mejor en ventas netas</div>

        <div class="kpi-amount">
          {{ money(bestContado?.totalContado ?? 0) }}
        </div>

        <div class="kpi-meta">
          <div><span class="kpi-label">Sucursal:</span> <b>{{ bestContado?.sucursal }}</b></div>
          <div><span class="kpi-label">Rango:</span> <b>{{ fmtFecha(bestContado?.fi) }} - {{ fmtFecha(bestContado?.ff) }}</b></div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-title">Mejor en Venta Final</div>

        <div class="kpi-amount">
          {{ money(bestTotalFinal?.totalFinal ?? 0) }}
        </div>

        <div class="kpi-meta">
          <div><span class="kpi-label">Sucursal:</span> <b>{{ bestTotalFinal?.sucursal }}</b></div>
          <div><span class="kpi-label">Rango:</span> <b>{{ fmtFecha(bestTotalFinal?.fi) }} - {{ fmtFecha(bestTotalFinal?.ff) }}</b></div>
        </div>
      </div>

      <div class="kpi-card" v-if="bestVendedor">
        <div class="kpi-title">Mejor vendedor (por ventas sin impuesto)</div>

        <div class="kpi-amount">{{ bestVendedor.nombre }}</div>

        <div class="kpi-meta">
          <div>
            <span class="kpi-label">Ventas sin impuesto:</span>
            <b>{{ money(bestVendedor.totalSinImpuesto) }}</b>
          </div>

          <div>
            <span class="kpi-label">Total final:</span>
            <b>{{ money(bestVendedor.totalFinal) }}</b>
          </div>
        </div>
      </div>

      <div class="kpi-card" v-else>
        <div class="kpi-title">Mejor vendedor</div>
        <div class="kpi-meta">No se encontró <b>venta.colaborador_id</b> en los datasets.</div>
      </div>
    </div>

    <div v-else class="hint">
      No hay datos suficientes para calcular los mejores resultados.
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

type ComparacionMeta = {
  tabId: string;
  fi: string; // "YYYY-MM-DD"
  ff: string; // "YYYY-MM-DD"
  sucursal_id: string | number;
  sucursal: string;
  abreviatura: string
};

type BestVendedor = {
  colaborador_id: number;
  nombre: string;           // si existe en dataset; si no, "ID: X"
  totalSinImpuesto: number; // suma de sub_total
  totalFinal: number;       // suma de total (opcional, pero útil)
  ventasCount: number;      // cuántas filas aportaron
};

type DatasetRow = {
  sub_total?: number; // ventas sin impuesto
  total?: number;     // total final
  venta?: {
    tipo_venta?: number; // define contado vs crédito
  };
};

const props = defineProps<{
  comparaciones: ComparacionMeta[];
  datasets: Record<string, DatasetRow[]>;
}>();


const getNombreVendedor = (row: any) => {
  const col =
      row?.venta?.colaborador ||
      row?.colaborador ||
      null;

  const nom = `${col?.nombres ?? ""} ${col?.apellidos ?? ""}`.trim();
  return nom || "";
};

/**
 * Ajusta esto si tu sistema usa otro valor para contado.
 * En tu screenshot parece tipo_venta: 1 (muy probable contado).
 */
const TIPO_CONTADO = 1;

/** Helpers */
const pad2 = (n: number) => String(n).padStart(2, "0");

const fmtFecha = (iso?: string) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${pad2(d)}/${pad2(m)}/${y}`;
};

const money = (n: number) => {
  const val = Number.isFinite(n) ? n : 0;
  return val.toLocaleString("es-HN", { style: "currency", currency: "HNL" });
};

const fiUse = computed(() => props.comparaciones?.[0]?.fi || "");
const ffUse = computed(() => props.comparaciones?.[0]?.ff || "");

const rangoFechas = computed(() => {
  const a = fmtFecha(fiUse.value) || "—";
  const b = fmtFecha(ffUse.value) || "—";
  return `${a} - ${b}`;
});

/**
 * Construimos las filas de la tabla tomando:
 * - nombre de sucursal desde comparaciones
 * - rows desde datasets[tabId]
 * - totales: sub_total (sin impuesto), total (final), contado: total cuando tipo_venta == TIPO_CONTADO
 */
const rowsTabla = computed(() => {
  const metas = props.comparaciones ?? [];
  const ds = props.datasets ?? {};

  return metas.map((m) => {
    const rows = ds[m.tabId] ?? [];

    let totalSinImpuesto = 0;
    let totalFinal = 0;
    let totalContado = 0;

    for (const r of rows) {
      const sinImp = Number(r.sub_total ?? 0);
      const tot = Number(r.total ?? 0);
      const total = Number(r.venta.total)
      totalSinImpuesto += sinImp;
      totalContado += tot;
      totalFinal += total;
    }

    return {
      key: `${m.sucursal_id}-${m.tabId}`,
      sucursal_id: m.sucursal_id,
      abreviatura: m.abreviatura,
      ff: m.ff,
      fi: m.fi,
      sucursal: m.sucursal,
      tabId: m.tabId,
      totalSinImpuesto,
      totalContado,
      totalFinal,
    };
  });
});

const totalesTabla = computed(() => {
  const list = rowsTabla.value;
  return {
    totalSinImpuesto: list.reduce((a, x) => a + (x.totalSinImpuesto ?? 0), 0),
    totalContado: list.reduce((a, x) => a + (x.totalContado ?? 0), 0),
    totalFinal: list.reduce((a, x) => a + (x.totalFinal ?? 0), 0),
  };
});


const bestSinImpuesto = computed(() => {
  const list = rowsTabla.value;
  if (!list.length) return null;

  return list.reduce((best, cur) =>
          Number(cur.totalSinImpuesto) > Number(best.totalSinImpuesto) ? cur : best
      , list[0]);
});

const bestContado = computed(() => {
  const list = rowsTabla.value;
  if (!list.length) return null;

  return list.reduce((best, cur) =>
          Number(cur.totalContado) > Number(best.totalContado) ? cur : best
      , list[0]);
});

const bestTotalFinal = computed(() => {
  const list = rowsTabla.value;
  if (!list.length) return null;

  return list.reduce((best, cur) =>
          Number(cur.totalFinal) > Number(best.totalFinal) ? cur : best
      , list[0]);
});

const bestVendedor = computed<BestVendedor | null>(() => {
  const metas = props.comparaciones ?? [];
  const ds = props.datasets ?? {};
  if (!metas.length) return null;

  // key: colaborador_id
  const map = new Map<number, BestVendedor>();

  for (const m of metas) {
    const rows = ds[m.tabId] ?? [];

    for (const r of rows) {
      const id = Number(r?.venta?.colaborador_id ?? 0);
      if (!id) continue;

      const sinImp = Number(r?.sub_total ?? 0);
      const tot = Number(r?.total ?? 0);

      const prev = map.get(id);
      if (!prev) {
        const nombre = getNombreVendedor(r);
        map.set(id, {
          colaborador_id: id,
          nombre: nombre || `ID: ${id}`,
          totalSinImpuesto: Number.isFinite(sinImp) ? sinImp : 0,
          totalFinal: Number.isFinite(tot) ? tot : 0,
          ventasCount: 1,
        });
      } else {
        prev.totalSinImpuesto += Number.isFinite(sinImp) ? sinImp : 0;
        prev.totalFinal += Number.isFinite(tot) ? tot : 0;
        prev.ventasCount += 1;

        // si antes no tenía nombre y ahora sí, lo seteamos
        if ((prev.nombre?.startsWith("ID:") || !prev.nombre) && getNombreVendedor(r)) {
          prev.nombre = getNombreVendedor(r);
        }
      }
    }
  }

  const all = [...map.values()];
  if (!all.length) return null;

  // “el que más vendió”: uso totalSinImpuesto como métrica principal.
  // Si prefieres totalFinal, dime y lo cambio.
  return all.reduce((best, cur) =>
          cur.totalSinImpuesto > best.totalSinImpuesto ? cur : best
      , all[0]);
});
</script>

<style >
/* Carta */
@page {
  size: Letter;
}
.page{
  width: 8.5in;
  min-height: 11in;
  height: auto;
  background: #fff;
  position: relative;

  page-break-after: always;
  break-after: page;
}



.resumen {
  padding: 56px 56px 40px 56px;
  box-sizing: border-box;
  font-family: Arial, Helvetica, sans-serif;
}

/* Header */
.header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 14px;
}

.left {
  flex: 1;
  min-width: 0;
}

.title {
  font-size: 26px;
  font-weight: 900;
  letter-spacing: 0.2px;
  color: #0f172a;
}

.subtitle {
  margin-top: 6px;
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
}

.meta {
  text-align: right;
  font-size: 12px;
  color: #425466;
  white-space: nowrap;
}
.meta .line {
  line-height: 1.5;
}
.meta .label {
  font-weight: 800;
  margin-right: 6px;
}
.meta .value {
  font-weight: 500;
}

/* Intro */
.intro {
  border: 1px solid #e6eaf0;
  border-radius: 5px;
  padding: 12px 14px;
  margin-bottom: 14px;
}

.intro-title {
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #2b3a4a;
  margin-bottom: 6px;
}

.intro-text {
  font-size: 12px;
  color: #334155;
  line-height: 1.45;
}

.intro-hint {
  margin-top: 8px;
  font-size: 11px;
  color: #64748b;
  line-height: 1.4;
}

/* Table block */
.table-block {
  border: 1px solid #e6eaf0;
  border-radius: 5px;
  padding: 14px;
}

.table-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.table-title {
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #2b3a4a;
}

.table-sub {
  font-size: 11px;
  color: #64748b;
}

.table-wrap {
  overflow: hidden;
  border-radius: 5px;
  border: 1px solid #edf2f7;
}

.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.tbl thead th {
  background: #f8fafc;
  color: #334155;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  padding: 10px 10px;
  border-bottom: 1px solid #edf2f7;
  font-size: 13px;
}

.tbl tbody td {
  padding: 10px 10px;
  border-bottom: 1px solid #f1f5f9;
  color: #0f172a;
  font-size: 11px;
}

.tbl tbody tr:last-child td {
  border-bottom: 0;
}

.num {
  text-align: right;
  white-space: nowrap;
}

.suc {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: #1d4ed8;
}

.suc-name {
  font-weight: 800;
  color: #0f172a;
}

.empty {
  text-align: center;
  color: #64748b;
  padding: 14px 10px;
}

tfoot td {
  background: #f8fafc;
  border-top: 1px solid #edf2f7;
  padding: 10px 10px;
}

.tfoot-label {
  font-weight: 900;
  color: #0f172a;
}

.tfoot-num {
  font-weight: 900;
  color: #0f172a;
}

.hint {
  margin-top: 8px;
  font-size: 11px;
  color: #64748b;
  line-height: 1.4;
}





.cards-2 {
  margin-top: 14px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.kpi-card {
  border: 1px solid #e6eaf0;
  border-radius: 5px;
  padding: 12px 14px;
  box-sizing: border-box;
}

.kpi-title {
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #2b3a4a;
  margin-bottom: 8px;
}

.kpi-amount {
  font-size: 20px;
  font-weight: 900;
  color: #0f172a;
  margin-bottom: 8px;
}

.kpi-meta {
  font-size: 11px;
  color: #334155;
  line-height: 1.45;
}

.kpi-label {
  font-weight: 800;
  color: #64748b;
  margin-right: 6px;
}

</style>
