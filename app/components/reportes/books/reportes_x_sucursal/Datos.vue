<template>
  <div>
    <div class="h-title">Datos del Reporte</div>
    <div
        v-for="(pack, idx) in datasets"
        :key="pack.tabId || idx"
        class="page data-page"
    >
      <!-- Header del rango -->
      <div class="head">
        <div>
          <div class="h-sub">
            Sucursal: <b>{{ pack.sucursal }}</b>
            <span v-if="pack.abreviatura">({{ pack.abreviatura }})</span>
          </div>
          <div class="h-sub">
            Rango: <b>{{ fmtFecha(pack.fi) }}</b> - <b>{{ fmtFecha(pack.ff) }}</b>
          </div>
        </div>
<!---->
        <div class="h-right">
          <div class="chip">Registros: {{ pack.ventas?.length ?? 0 }}</div>
        </div>
      </div>

      <!-- Totales del rango -->
      <div class="cards-3">
        <div class="kpi">
          <div class="kpi-label">Venta Netas S/I</div>
          <div class="kpi-value">{{ money(totalSinImpuesto(pack.ventas)) }}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Ventas Netas</div>
          <div class="kpi-value">{{ money(totalContado(pack.ventas)) }}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Total Final</div>
          <div class="kpi-value">{{ money(totalFinal(pack.ventas)) }}</div>
        </div>
      </div>

      <!-- Tabla (misma idea de tu tabla, versión PDF) -->
      <div class="table-wrap">
        <table class="tbl">
          <thead>
          <tr>
            <th class="c-num" style="font-size: 8px !important;">#</th>
            <th class="c-fecha" style="font-size: 8px !important;">Fecha</th>
            <th class="c-cuenta" style="font-size: 8px !important;">Cuenta</th>
            <th  style="font-size: 8px !important;">Cliente</th>
            <th class="c-si num" style="font-size: 8px !important;">S/I</th>
            <th class="c-fact num" style="font-size: 8px !important;">Factura</th>
            <th class="c-final num" style="font-size: 8px !important;">Final</th>
          </tr>
          </thead>

          <tbody>
          <tr
              v-for="(item, i) in filasParaImprimir(pack, idx)"
              :key="i"
          >
            <td class="num" style="font-size: 8px !important;">{{ i + 1 }}</td>
            <td class="nowrap" style="font-size: 8px !important;">{{ item?.fecha }}</td>
            <td class="nowrap" style="font-size: 8px !important;">{{ item?.venta?.cod }}</td>
            <td  style="font-size: 8px !important;">
              {{ item?.venta?.cliente?.nombres }} {{ item?.venta?.cliente?.apellidos }}
            </td>
            <td class="num" style="font-size: 8px !important;">{{ money(item?.sub_total) }}</td>
            <td class="num" style="font-size: 8px !important;">{{ money(item?.total) }}</td>
            <td class="num strong" style="font-size: 8px !important;">{{ money(item?.venta?.total) }}</td>
          </tr>

          <tr v-if="!filasParaImprimir(pack, idx).length">
            <td colspan="8" class="empty">Sin datos</td>
          </tr>
          </tbody>
        </table>
      </div>

      <div class="block">
        <div class="block-title">Ventas por vendedor</div>

        <div class="table-wrap">
          <table class="tbl">
            <thead>
            <tr>
              <th style="width: 44%">Vendedor</th>
              <th class="num" style="width: 10%">Regs</th>
              <th class="num" style="width: 15%">S/I</th>
              <th class="num" style="width: 15%">Factura</th>
              <th class="num" style="width: 16%">Final</th>
            </tr>
            </thead>

            <tbody>
            <tr v-for="g in agrupadasPorVendedor(pack.ventas ?? [])" :key="g.vendedorId">
              <td class="nowrap">{{ g.vendedorNombre }}</td>
              <td class="num">{{ g.registros }}</td>
              <td class="num">{{ money(g.totalSI) }}</td>
              <td class="num">{{ money(g.totalFactura) }}</td>
              <td class="num strong">{{ money(g.totalFinal) }}</td>
            </tr>

            <tr v-if="!agrupadasPorVendedor(pack.ventas ?? []).length">
              <td colspan="5" class="empty">Sin datos</td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="block">
        <div class="block-title">Ventas al contado</div>

        <div class="table-wrap">
          <table class="tbl">
            <thead>
            <tr>
              <th class="c-num">#</th>
              <th class="c-fecha">Fecha</th>
              <th class="c-cuenta">Cuenta</th>
              <th class="c-cliente">Cliente</th>
              <th class="num" style="width: 90px">Tipo</th>
              <th class="num" style="width: 90px">Factura</th>
              <th class="num" style="width: 90px">Final</th>
            </tr>
            </thead>

            <tbody>
            <tr v-for="(item, i) in ventasContado(pack.ventas ?? [])" :key="'co-'+i">
              <td class="num">{{ i + 1 }}</td>
              <td class="nowrap">{{ item?.fecha }}</td>
              <td class="nowrap">{{ item?.venta?.cod }}</td>
              <td class="cliente-cell">
                {{ item?.venta?.cliente?.nombres }} {{ item?.venta?.cliente?.apellidos }}
              </td>
              <td class="num">{{ tipoVentaLabel(item?.venta?.tipo_venta) }}</td>
              <td class="num">{{ money(item?.total) }}</td>
              <td class="num strong">{{ money(item?.venta?.total) }}</td>
            </tr>

            <tr v-if="!ventasContado(pack.ventas ?? []).length">
              <td colspan="7" class="empty">Sin ventas al contado</td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="block">
        <div class="block-title">Ventas al crédito</div>

        <div class="table-wrap">
          <table class="tbl">
            <thead>
            <tr>
              <th class="c-num">#</th>
              <th class="c-fecha">Fecha</th>
              <th class="c-cuenta">Cuenta</th>
              <th class="c-cliente">Cliente</th>
              <th class="num" style="width: 90px">Tipo</th>
              <th class="num" style="width: 90px">Factura</th>
              <th class="num" style="width: 90px">Final</th>
            </tr>
            </thead>

            <tbody>
            <tr v-for="(item, i) in ventasCredito(pack.ventas ?? [])" :key="'cr-'+i">
              <td class="num">{{ i + 1 }}</td>
              <td class="nowrap">{{ item?.fecha }}</td>
              <td class="nowrap">{{ item?.venta?.cod }}</td>
              <td class="cliente-cell">
                {{ item?.venta?.cliente?.nombres }} {{ item?.venta?.cliente?.apellidos }}
              </td>
              <td class="num">{{ tipoVentaLabel(item?.venta?.tipo_venta) }}</td>
              <td class="num">{{ money(item?.total) }}</td>
              <td class="num strong">{{ money(item?.venta?.total) }}</td>
            </tr>

            <tr v-if="!ventasCredito(pack.ventas ?? []).length">
              <td colspan="7" class="empty">Sin ventas al crédito</td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ARTÍCULOS MÁS VENDIDOS -->
      <div class="block">
        <div class="block-title">
          Artículos más vendidos
        </div>

        <table class="tbl">
          <thead>
          <tr>
            <th>Artículo</th>
            <th class="nowrap">Modelo</th>
            <th class="nowrap">Marca</th>
            <th class="num">Cant.</th>
          </tr>
          </thead>

          <tbody>
          <tr
              v-for="a in articulosMasVendidos(pack.ventas)"
              :key="a.articulo_id"
          >
            <td>{{ a.nombre }}</td>
            <td class="nowrap">{{ a.modelo }}</td>
            <td class="nowrap">{{ a.marca }}</td>
            <td class="num strong">{{ a.cantidad }}</td>
          </tr>

          <tr v-if="!articulosMasVendidos(pack.ventas).length">
            <td colspan="4" class="empty">Sin datos</td>
          </tr>
          </tbody>
        </table>
      </div>


      <div class="note">
        * S/I = ventas sin impuesto (sub_total). Factura = total de la factura (total). Final = total de cuenta (venta.total).
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type DataPack = {
  tabId: string;
  fi: string;
  ff: string;
  sucursal_id: number;
  sucursal: string;
  abreviatura?: string;
  ventas: any[];
};

const props = defineProps<{
  datasets: DataPack[];
}>();

const pad2 = (n: number) => String(n).padStart(2, "0");

const fmtFecha = (iso?: string) => {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${pad2(d)}/${pad2(m)}/${y}`;
};

const toNumber = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const money = (v: any) => {
  const n = toNumber(v);
  return `L. ${n.toLocaleString("es-HN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const totalSinImpuesto = (ventas: any[] = []) => ventas.reduce((a, x) => a + toNumber(x?.sub_total), 0);
const totalContado    = (ventas: any[] = []) => ventas.reduce((a, x) => a + toNumber(x?.total), 0);
const totalFinal      = (ventas: any[] = []) => ventas.reduce((a, x) => a + toNumber(x?.venta?.total), 0);


const filasParaImprimir = (pack: any) => {
  return pack?.ventas ?? [];
};
const tipoVentaLabel = (t: any) => {
  const n = Number(t);
  if (n === 1) return "Contado";
  if (n === 2) return "Crédito";
  return "—";
};

const ventasContado = (ventas: any[] = []) =>
    ventas.filter(v => Number(v?.venta?.tipo_venta) === 1);

const ventasCredito = (ventas: any[] = []) =>
    ventas.filter(v => Number(v?.venta?.tipo_venta) === 2);

/**
 * Agrupa ventas por vendedor (colaborador_id)
 * Devuelve: [{ vendedorId, vendedorNombre, registros, totalFinal, totalContado, totalSI, ventas: [...] }]
 */
const agrupadasPorVendedor = (ventas: any[] = []) => {
  const map = new Map<string, any>();

  for (const row of ventas) {
    const v = row?.venta ?? {};
    const id = String(v?.colaborador_id ?? "0");
    const nombre =
        `${v?.colaborador?.nombres ?? ""} ${v?.colaborador?.apellidos ?? ""}`.trim() || "Sin vendedor";

    if (!map.has(id)) {
      map.set(id, {
        vendedorId: id,
        vendedorNombre: nombre,
        registros: 0,
        totalSI: 0,
        totalFactura: 0,
        totalFinal: 0,
        ventas: [],
      });
    }

    const g = map.get(id);
    g.registros += 1;
    g.totalSI += toNumber(row?.sub_total);
    g.totalFactura += toNumber(row?.total);
    g.totalFinal += toNumber(v?.total);
    g.ventas.push(row);
  }

  // ordenar por total final desc
  return Array.from(map.values()).sort((a, b) => (b.totalFinal ?? 0) - (a.totalFinal ?? 0));
};

type ArticuloRow = {
  articulo_id: number
  nombre: string
  modelo: string
  marca: string
  cantidad: number
}

const articulosMasVendidos = (ventas: any[] = []): ArticuloRow[] => {
  const map = new Map<number, ArticuloRow>()

  for (const v of ventas) {
    const facturas = v?.venta?.facturas_contados ?? []

    for (const f of facturas) {
      const art = f?.articulo
      if (!art?.id) continue

      const cant = Number(f?.cantidad ?? 1)

      if (!map.has(art.id)) {
        map.set(art.id, {
          articulo_id: art.id,
          nombre: art.descripcion_corta ?? art.nombre_articulo ?? "-",
          modelo: art.modelo ?? "-",
          marca: art.marca?.nombre ?? "-",
          cantidad: cant,
        })
      } else {
        map.get(art.id)!.cantidad += cant
      }
    }
  }

  // ordenar: más vendidos primero
  return Array.from(map.values())
      .sort((a, b) => b.cantidad - a.cantidad)
}

</script>


<style scoped>
@page {
  size: Letter;
}

.page{
  width: 8.5in;
  min-height: 11in;
  height: auto;
  background: #fff;

  page-break-after: always;
  break-after: page;
}

.data-page{
  padding: 14mm;
  box-sizing: border-box;
  font-family: Arial, Helvetica, sans-serif;
}

/* header */
.head{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap: 12px;
  margin-bottom: 10px;
}
.h-title{
  font-size: 18px;
  font-weight: 900;
  color:#0f172a;
}
.h-sub{
  font-size: 12px;
  color:#475569;
  margin-top: 2px;
}
.h-right .chip{
  border: 1px solid #e6eaf0;
  background:#f8fafc;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  color:#334155;
}

/* kpis */
.cards-3{
  display:grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 10px;
  margin-bottom: 10px;
}
.kpi{
  border: 1px solid #e6eaf0;
  border-radius: 8px;
  padding: 10px 12px;
}
.kpi-label{
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .4px;
  text-transform: uppercase;
  color:#64748b;
  margin-bottom: 6px;
}
.kpi-value{
  font-size: 16px;
  font-weight: 900;
  color:#0f172a;
}

/* table */
/* Tabla más compacta y que quepa */
.tbl{
  width: 100%;
  table-layout: fixed;          /* ✅ clave para que no se corte a la derecha */
  border-collapse: collapse;
  font-size: 9.5px;             /* ✅ más pequeño */
}

.tbl thead th{
  background:#f8fafc;
  padding: 6px 6px;             /* ✅ menos padding */
  border-bottom: 1px solid #e6eaf0;
  text-transform: uppercase;
  letter-spacing: .25px;
  font-weight: 900;
  color:#334155;
  white-space: nowrap;
  font-size: 9.5px;
}

.tbl tbody td{
  padding: 5px 6px;             /* ✅ menos padding */
  border-bottom: 1px solid #f1f5f9;
  color:#0f172a;
  vertical-align: top;
  font-size: 9.5px;
}

.num{ text-align:right; white-space:nowrap; }
.nowrap{ white-space:nowrap; }
.strong{ font-weight: 900; }

/* ✅ Column widths para que NO se pierda la última columna */
.c-num{ width: 22px; }
.c-fecha{ width: 62px; }
.c-cuenta{ width: 78px; }
.c-si{ width: 62px; }
.c-fact{ width: 62px; }
.c-final{ width: 62px; }
.c-vend{ width: 90px; }
.c-cliente{ width: auto; }

/* ✅ cortar texto largo sin romper layout */
.cliente-cell,
.vend-cell{
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}




.num{ text-align:right; white-space:nowrap; }
.nowrap{ white-space:nowrap; }
.strong{ font-weight: 900; }
.empty{
  text-align:center;
  color:#64748b;
  padding: 12px 8px;
}

/* evitar cortes feos en impresión */
tr, td, th{
  break-inside: auto;
  page-break-inside: auto;
}


.note{
  margin-top: 8px;
  font-size: 10px;
  color:#64748b;
}

</style>
