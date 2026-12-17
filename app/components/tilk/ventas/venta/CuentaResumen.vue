<template>
  <div class="resumen-wrap">
    <v-card class="section-card" elevation="0">
      <div class="section-title">
        <v-icon>mdi-account-circle-outline</v-icon>
        Información general
      </div>

      <div class="info-list">
        <div class="info-row">
          <span>Tipo de cuenta</span>
          <strong>{{ tipoCuenta }}</strong>
        </div>

        <div class="info-row">
          <span>Código</span>
          <strong>{{ venta.cod }}</strong>
        </div>

        <div class="info-row">
          <span>Cliente</span>
          <strong>{{ clienteNombre }}</strong>
        </div>

        <div class="info-row">
          <span>Identidad</span>
          <strong>{{ venta.cliente?.identidad || "—" }}</strong>
        </div>

        <div class="info-row">
          <span>Vendedor</span>
          <strong>{{ vendedorNombre }}</strong>
        </div>

        <div class="info-row">
          <span>Sucursal</span>
          <strong>{{ sucursalNombre }}</strong>
        </div>

        <div class="info-row">
          <span>Fecha venta</span>
          <strong>{{ date(venta.created_at) }}</strong>
        </div>

        <div class="info-row">
          <span>Fecha vencimiento</span>
          <strong>{{ date(venta.fecha_vencimiento) }}</strong>
        </div>

        <div class="info-row">
          <span>Estado</span>
          <strong>
            <span class="mini-status" :class="estadoClass">
              {{ estadoTexto }}
            </span>
          </strong>
        </div>
      </div>
    </v-card>

    <v-card class="section-card" elevation="0">
      <div class="section-title">
        <v-icon>mdi-cash-multiple</v-icon>
        Valores de la cuenta
      </div>

      <div class="money-grid">
        <div>
          <span>Saldo inicial</span>
          <strong>{{ money(venta.total) }}</strong>
        </div>

        <div>
          <span>Saldo actual</span>
          <strong>{{ money(venta.saldo_actual) }}</strong>
        </div>

        <div>
          <span>Saldo capital</span>
          <strong>{{ money(venta.saldo_actual_cap) }}</strong>
        </div>

        <div>
          <span>Total abonado</span>
          <strong>{{ money(venta.total_abonado) }}</strong>
        </div>

        <div>
          <span>Mora</span>
          <strong>{{ money(venta.mora) }}</strong>
        </div>

        <div>
          <span>Cuota</span>
          <strong>{{ money(venta.cuota) }}</strong>
        </div>

        <div>
          <span>Prima</span>
          <strong>{{ money(venta.prima) }}</strong>
        </div>

        <div>
          <span>Saldo a financiar</span>
          <strong>{{ money(venta.saldo_financiar) }}</strong>
        </div>
      </div>
    </v-card>

    <v-card class="section-card full" elevation="0">
      <div class="section-title">
        <v-icon>mdi-sofa-outline</v-icon>
        Artículos
      </div>

      <div v-if="articulos.length" class="items-list">
        <div
            v-for="item in articulos"
            :key="item.id"
            class="item-card"
        >
          <div>
            <h3>{{ item.articulo?.nombre_articulo || "Artículo" }}</h3>
            <p>
              {{ item.articulo?.marca?.nombre || "Sin marca" }}
              <span>•</span>
              Modelo {{ item.articulo?.modelo || "—" }}
            </p>

            <p v-if="item.remision_articulo">
              Serie sistema: {{ item.remision_articulo?.serie_sistema || "—" }}
              <span>•</span>
              Serie fabricante: {{ item.remision_articulo?.serie_fabricante || "—" }}
            </p>
          </div>

          <strong>{{ money(item.total) }}</strong>
        </div>
      </div>

      <div v-else class="empty">
        No hay artículos registrados.
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  venta: any;
}>();

const clienteNombre = computed(() => {
  const c = props.venta?.cliente;
  return `${c?.nombres ?? ""} ${c?.apellidos ?? ""}`.trim() || "—";
});

const vendedorNombre = computed(() => {
  const c = props.venta?.colaborador;
  return `${c?.nombres ?? ""} ${c?.apellidos ?? ""}`.trim() || "—";
});

const sucursalNombre = computed(() => {
  return props.venta?.colaborador?.sucursal?.nombre || props.venta?.sucursal?.nombre || "—";
});

const tipoCuenta = computed(() => {
  return Number(props.venta?.tipo_venta) === 2 ? "Crédito" : "Contado";
});

const articulos = computed(() => props.venta?.facturas_contados ?? []);

const estadoTexto = computed(() => {
  const estado = Number(props.venta?.estado ?? 0);
  if (estado === 1) return "Al día";
  if (estado === 2) return "En mora";
  if (estado === 3) return "Cancelado";
  return "Sin estado";
});

const estadoClass = computed(() => {
  const estado = Number(props.venta?.estado ?? 0);
  if (estado === 1) return "ok";
  if (estado === 2) return "mora";
  if (estado === 3) return "cancelado";
  return "neutral";
});

function money(value: number) {
  return Number(value || 0).toLocaleString("es-HN", {
    style: "currency",
    currency: "HNL",
  });
}

function date(value: string) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("es-HN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}
</script>

<style scoped>
.resumen-wrap {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 16px;
}

.section-card {
  background: #ffffff;
  border: 1px solid #e5e9ef;
  border-radius: 20px;
  overflow: hidden;
}

.section-card.full {
  grid-column: 1 / -1;
}

.section-title {
  padding: 18px;
  border-bottom: 1px solid #edf0f4;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 750;
  color: #26313d;
}

.info-list {
  display: flex;
  flex-direction: column;
}

.info-row {
  display: grid;
  grid-template-columns: minmax(100px, 38%) minmax(0, 1fr);
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid #f0f2f5;
}

.info-row span {
  font-size: 13px;
  font-weight: 650;
  color: #667586;
}

.info-row strong {
  font-size: 14px;
  color: #26313d;
  word-break: break-word;
}

.money-grid {
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.money-grid div {
  border: 1px solid #edf0f4;
  border-radius: 16px;
  padding: 14px;
  background: #fafbfc;
}

.money-grid span {
  display: block;
  font-size: 12px;
  font-weight: 650;
  color: #667586;
  margin-bottom: 8px;
}

.money-grid strong {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  font-size: 18px;
  font-weight: 750;
  color: #26313d;
}

.mini-status {
  display: inline-flex;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 650;
}

.mini-status.ok {
  background: #dcfce7;
  color: #166534;
}

.mini-status.mora {
  background: #fee2e2;
  color: #991b1b;
}

.mini-status.cancelado {
  background: #e2e8f0;
  color: #334155;
}

.items-list {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.item-card {
  border: 1px solid #edf0f4;
  border-radius: 18px;
  padding: 15px;
  display: flex;
  justify-content: space-between;
  gap: 14px;
  background: #fafbfc;
}

.item-card h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
}

.item-card p {
  margin: 6px 0 0;
  font-size: 13px;
  color: #667586;
}

.item-card p span {
  margin: 0 6px;
}

.item-card strong {
  white-space: nowrap;
  font-size: 16px;
}

.empty {
  padding: 18px;
  color: #667586;
}

@media (max-width: 900px) {
  .resumen-wrap {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .resumen-wrap {
    gap: 10px;
  }

  .section-card {
    border-radius: 0;
    border-left: 0;
    border-right: 0;
  }

  .info-row {
    grid-template-columns: 1fr;
    gap: 5px;
    padding: 13px 14px;
  }

  .money-grid {
    grid-template-columns: 1fr;
    padding: 12px;
  }

  .item-card {
    flex-direction: column;
  }
}
</style>
