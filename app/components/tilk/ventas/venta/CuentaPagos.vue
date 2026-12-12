<template>
  <div class="pagos-wrap">
    <v-card class="section-card" elevation="0">
      <div class="section-title">
        <div>
          <h2>Pagos a la cuenta</h2>
          <p>{{ pagos.length }} pagos registrados en el contrato</p>
        </div>

        <div class="view-actions">
          <v-btn v-if="enlaceCalendario" :to="enlaceCalendario" variant="tonal" color="primary"
              prepend-icon="mdi-calendar-clock">
            Ajustar fechas o dividir pagos
          </v-btn>
          <v-btn
              icon
              rounded="lg"
              :variant="vista === 'lista' ? 'flat' : 'tonal'"
              color="primary"
              @click="vista = 'lista'"
          >
            <v-icon>mdi-format-list-bulleted</v-icon>
          </v-btn>

          <v-btn
              icon
              rounded="lg"
              :variant="vista === 'tabla' ? 'flat' : 'tonal'"
              color="primary"
              @click="vista = 'tabla'"
          >
            <v-icon>mdi-table</v-icon>
          </v-btn>

          <v-btn
              icon
              rounded="lg"
              :variant="vista === 'canva' ? 'flat' : 'tonal'"
              color="primary"
              @click="vista = 'canva'"
          >
            <v-icon>mdi-view-column-outline</v-icon>
          </v-btn>
        </div>
      </div>

      <!-- LISTA -->
      <div v-if="vista === 'lista'" class="pagos-list">
        <div
            v-for="pago in pagos"
            :key="pago.id"
            class="pago-card"
            :class="pagoClass(pago)"
        >
          <div class="pago-head">
            <div class="pago-left">
              <div class="pago-icon">
                <v-icon>{{ pagoIcon(pago) }}</v-icon>
              </div>

              <div class="pago-title">
                <h3>{{ pago.detalle || 'Pago de cuota' }}</h3>
                <p>Fecha de pago: <strong>{{ date(pago.fecha_pago) }}</strong></p>
              </div>
            </div>

            <div class="estado-pill" :class="pagoClass(pago)">
              {{ estadoTexto(pago) }}
            </div>
          </div>

          <div class="pago-values compact">
            <div>
              <span>Pago inicial</span>
              <strong>{{ money(pago.pago_inicial) }}</strong>
            </div>

            <div>
              <span>Total a pagar</span>
              <strong>{{ money(pago.total_pago) }}</strong>
            </div>

            <div>
              <span>Total abonado</span>
              <strong>{{ money(pago.total_abonado) }}</strong>
            </div>

            <div>
              <span>Saldo actual</span>
              <strong>{{ money(pago.saldo_actual) }}</strong>
            </div>

            <div>
              <span>Mora</span>
              <strong>{{ money(pago.mora) }}</strong>
            </div>

            <div>
              <span>Total mora</span>
              <strong>{{ money(pago.mora) }}</strong>
            </div>

            <div>
              <span>Saldo capital</span>
              <strong>{{ money(pago.saldo_capital) }}</strong>
            </div>

            <div>
              <span>Saldo capital mora</span>
              <strong>{{ money(pago.saldo_capital_mora) }}</strong>
            </div>

            <div>
              <span>Días mora</span>
              <strong>{{ pago.dias_mora ?? 0 }}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- TABLA FLEX -->
      <div v-else-if="vista === 'tabla'" class="flex-table">
        <div class="table-head">
          <span>Pago</span>
          <span>Fecha</span>
          <span>Total</span>
          <span>Abonado</span>
          <span>Saldo</span>
          <span>Mora</span>
          <span>Estado</span>
        </div>

        <div
            v-for="pago in pagos"
            :key="pago.id"
            class="table-row"
            :class="pagoClass(pago)"
        >
          <span>{{ pago.detalle }}</span>
          <span>{{ date(pago.fecha_pago) }}</span>
          <span>{{ money(pago.total_pago) }}</span>
          <span>{{ money(pago.total_abonado) }}</span>
          <span>{{ money(pago.saldo_actual) }}</span>
          <span>{{ money(pago.mora) }}</span>
          <span>
            <b class="mini-pill" :class="pagoClass(pago)">
              {{ estadoTexto(pago) }}
            </b>
          </span>
        </div>
      </div>

      <!-- CANVA -->
      <div v-else class="kanban">
        <div class="kanban-col mora">
          <h3>En mora</h3>

          <div v-if="!pagosMora.length" class="kanban-empty">
            Sin pagos en mora
          </div>

          <div
              v-for="pago in pagosMora"
              :key="pago.id"
              class="mini-card mora"
          >
            <strong>{{ pago.detalle }}</strong>
            <span>{{ date(pago.fecha_pago) }}</span>
            <b>{{ money(pago.saldo_actual) }}</b>
          </div>
        </div>

        <div class="kanban-col aldia">
          <h3>Al día</h3>

          <div v-if="!pagosAlDia.length" class="kanban-empty">
            Sin pagos al día
          </div>

          <div
              v-for="pago in pagosAlDia"
              :key="pago.id"
              class="mini-card aldia"
          >
            <strong>{{ pago.detalle }}</strong>
            <span>{{ date(pago.fecha_pago) }}</span>
            <b>{{ money(pago.saldo_actual) }}</b>
          </div>
        </div>

        <div class="kanban-col cancelado">
          <h3>Cancelados</h3>

          <div v-if="!pagosCancelados.length" class="kanban-empty">
            Sin pagos cancelados
          </div>

          <div
              v-for="pago in pagosCancelados"
              :key="pago.id"
              class="mini-card cancelado"
          >
            <strong>{{ pago.detalle }}</strong>
            <span>{{ date(pago.fecha_pago) }}</span>
            <b>{{ money(pago.total_abonado) }}</b>
          </div>
        </div>
      </div>

      <div v-if="!pagos.length" class="empty">
        No hay pagos registrados.
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useModulosStore } from '~/store/modulos.store'

const props = defineProps<{
  venta: any;
}>();

const vista = ref<"lista" | "tabla" | "canva">("lista");

const pagos = computed(() => props.venta?.pagos_contratos ?? []);
const modulos = useModulosStore()
const enlaceCalendario = computed(() => {
  const slug = props.venta?.slug
  if (!slug || Number(props.venta?.tipo_venta) === 1 ||
      !modulos.activos.some(modulo => modulo.params?.path?.replace(/^\/+|\/+$/g, '') === 'apps/facturacion')) return undefined
  return { path: '/apps/facturacion/ventas/' + encodeURIComponent(slug), query: { calendario: '1' } }
})

const pagosMora = computed(() =>
    pagos.value.filter((p: any) => Number(p.estado) === 2)
);

const pagosAlDia = computed(() =>
    pagos.value.filter((p: any) => Number(p.estado) === 1)
);

const pagosCancelados = computed(() =>
    pagos.value.filter((p: any) => Number(p.estado) === 3)
);

function pagoClass(pago: any) {
  const estado = Number(pago.estado ?? 1);

  if (estado === 1) return "aldia";
  if (estado === 2) return "mora";
  if (estado === 3) return "cancelado";

  return "aldia";
}

function pagoIcon(pago: any) {
  const estado = Number(pago.estado ?? 1);

  if (estado === 1) return "mdi-calendar-check";
  if (estado === 2) return "mdi-clock-alert";
  if (estado === 3) return "mdi-check-circle";

  return "mdi-calendar-clock";
}

function estadoTexto(pago: any) {
  const estado = Number(pago.estado ?? 1);

  if (estado === 1) return "Al día";
  if (estado === 2) return "En mora";
  if (estado === 3) return "Cancelado";

  return "Sin estado";
}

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
.pagos-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-card {
  background: #ffffff;
  border: 1px solid #e5e9ef;
  border-radius: 20px;
  overflow: hidden;
}

.section-title {
  padding: 18px;
  border-bottom: 1px solid #edf0f4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.section-title h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 950;
  color: #26313d;
}

.section-title p {
  margin: 5px 0 0;
  font-size: 13px;
  color: #667586;
}

.view-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.pagos-list {
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

/* CARD LISTA */
.pago-card {
  width: min(100%, 1180px);
  border: 2px solid #dbeafe;
  border-left-width: 7px;
  border-radius: 18px;
  padding: 15px;
  background: #ffffff;
}

.pago-card.aldia {
  border-color: #3b82f6;
  background: #f8fbff;
}

.pago-card.mora {
  border-color: #ef4444;
  background: #fff7f7;
}

.pago-card.cancelado {
  border-color: #22c55e;
  background: #f7fff9;
}

.pago-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.pago-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.pago-icon {
  width: 46px;
  height: 46px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: #eef5fc;
  color: #155a9c;
  flex-shrink: 0;
}

.pago-card.mora .pago-icon {
  background: #fee2e2;
  color: #b91c1c;
}

.pago-card.cancelado .pago-icon {
  background: #dcfce7;
  color: #15803d;
}

.pago-title {
  min-width: 0;
}

.pago-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 950;
  color: #26313d;
}

.pago-title p {
  margin: 6px 0 0;
  font-size: 15px;
  color: #506174;
}

.pago-title p strong {
  font-size: 17px;
  color: #26313d;
}

.estado-pill {
  padding: 6px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 900;
  white-space: nowrap;
}

.estado-pill.aldia {
  background: #dbeafe;
  color: #1d4ed8;
}

.estado-pill.mora {
  background: #fee2e2;
  color: #991b1b;
}

.estado-pill.cancelado {
  background: #dcfce7;
  color: #166534;
}

.pago-values {
  margin-top: 14px;
  display: grid;
  gap: 10px;
}

.pago-values.compact {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.pago-values div {
  background: #ffffff;
  border: 1px solid #edf0f4;
  border-radius: 14px;
  padding: 10px;
}

.pago-values span {
  display: block;
  font-size: 11px;
  font-weight: 900;
  color: #667586;
  margin-bottom: 6px;
}

.pago-values strong {
  font-size: 14px;
  font-weight: 950;
  color: #26313d;
}

/* TABLA FLEX */
.flex-table {
  padding: 16px;
  overflow-x: auto;
}

.table-head,
.table-row {
  min-width: 900px;
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr 1fr 1fr 110px;
  gap: 10px;
  align-items: center;
}

.table-head {
  padding: 12px 14px;
  background: #eef5fc;
  color: #26313d;
  font-size: 12px;
  font-weight: 950;
  text-transform: uppercase;
}

.table-row {
  padding: 12px 14px;
  border-bottom: 1px solid #edf0f4;
  background: #ffffff;
  font-size: 13px;
}

.table-row.aldia {
  border-left: 5px solid #3b82f6;
}

.table-row.mora {
  border-left: 5px solid #ef4444;
}

.table-row.cancelado {
  border-left: 5px solid #22c55e;
}

.mini-pill {
  display: inline-flex;
  padding: 5px 9px;
  border-radius: 999px;
  font-size: 11px;
}

.mini-pill.aldia {
  background: #dbeafe;
  color: #1d4ed8;
}

.mini-pill.mora {
  background: #fee2e2;
  color: #991b1b;
}

.mini-pill.cancelado {
  background: #dcfce7;
  color: #166534;
}

/* CANVA */
.kanban {
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.kanban-col {
  border: 1px solid #e5e9ef;
  border-radius: 18px;
  padding: 12px;
  background: #fafbfc;
  min-height: 320px;
}

.kanban-col h3 {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 950;
}

.kanban-col.mora h3 {
  color: #b91c1c;
}

.kanban-col.aldia h3 {
  color: #1d4ed8;
}

.kanban-col.cancelado h3 {
  color: #166534;
}

.kanban-empty {
  border: 1px dashed #d8dee6;
  border-radius: 14px;
  padding: 14px;
  color: #8a95a3;
  font-size: 13px;
  font-weight: 800;
  text-align: center;
}

.mini-card {
  border-radius: 14px;
  padding: 12px;
  margin-bottom: 10px;
  background: #ffffff;
  border: 1px solid #edf0f4;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.mini-card strong {
  font-size: 13px;
  color: #26313d;
}

.mini-card span {
  font-size: 12px;
  color: #667586;
}

.mini-card b {
  font-size: 14px;
}

.mini-card.mora {
  border-left: 5px solid #ef4444;
}

.mini-card.aldia {
  border-left: 5px solid #3b82f6;
}

.mini-card.cancelado {
  border-left: 5px solid #22c55e;
}

.empty {
  padding: 18px;
  color: #667586;
}

@media (max-width: 900px) {
  .pago-values.compact {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .kanban {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .section-card {
    border-radius: 0;
    border-left: 0;
    border-right: 0;
  }

  .section-title {
    flex-direction: column;
    align-items: stretch;
  }

  .view-actions {
    justify-content: flex-end;
  }

  .pagos-list {
    padding: 12px;
  }

  .pago-card {
    width: 100%;
    border-radius: 16px;
  }

  .pago-head {
    flex-direction: column;
  }

  .pago-values.compact {
    grid-template-columns: 1fr;
  }
}
</style>
