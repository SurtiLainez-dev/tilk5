<template>
  <v-card v-if="ajuste" variant="outlined" class="rounded-lg">
    <!-- HEADER -->
    <v-card-title class="d-flex align-center justify-space-between ga-3 flex-wrap">
      <div class="d-flex align-center ga-2">
        <v-icon size="20">mdi-file-document-outline</v-icon>
        <div class="text-subtitle-1 font-weight-bold">Ajuste de Cuenta #{{ajuste.cod}}</div>

        <v-chip
            :color="isSubido ? 'success' : 'warning'"
            variant="flat"
            class="ml-2"
            density="comfortable"
        >
          <v-icon start size="16">
            {{ isSubido ? "mdi-cloud-check-outline" : "mdi-cloud-upload-outline" }}
          </v-icon>
          {{ isSubido ? "Documento Cargado" : "Documento no Cargado" }}
        </v-chip>
      </div>

      <div class="d-flex align-center ga-2">
        <v-btn
            variant="tonal"
            size="small"
            prepend-icon="mdi-printer-outline"
            @click="solicitarClave"
        >
          Imprimir
        </v-btn>
      </div>
    </v-card-title>

    <v-divider />

    <v-card-text class="pt-4">
      <v-alert
          v-if="showTransferMsg"
          type="warning"
          variant="tonal"
          class="mb-4"
          density="comfortable"
          icon="mdi-swap-horizontal"
      >
        <div class="font-weight-bold mb-1">Transferencia de saldos (Nota de Débito)</div>
        <div class="text-body-2">
          Este ajuste realizó una <b>deducción</b> del monto
          <b>{{ fmtMoney(ajuste.total) }}</b> desde el <b>recibo #{{ ajuste.recibo?.codigo || ajuste.recibo_id }}</b>
          para <b>trasladarlo</b> a la <b>venta seleccionada #{{ ajuste.venta?.cod}}</b>.
          <br />
          En resumen: <b>se debitó el recibo</b> y se generaron los movimientos para reflejar el cambio.
        </div>
      </v-alert>

      <!-- RESUMEN AJUSTE -->
      <v-row dense>
        <v-col cols="12" md="4">
          <v-sheet class="pa-3 rounded-lg" border>
            <div class="text-caption text-medium-emphasis">Código</div>
            <div class="text-subtitle-2 font-weight-bold">{{ ajuste.cod }}</div>
          </v-sheet>
        </v-col>

        <v-col cols="12" md="4">
          <v-sheet class="pa-3 rounded-lg" border>
            <div class="text-caption text-medium-emphasis">Tipo / Motivo</div>
            <div class="text-subtitle-2 font-weight-bold">
              {{ ajuste.tipo }} · {{ ajuste.motivo }}
            </div>
          </v-sheet>
        </v-col>

        <v-col cols="12" md="4">
          <v-sheet class="pa-3 rounded-lg" border>
            <div class="text-caption text-medium-emphasis">Total</div>
            <div class="text-subtitle-2 font-weight-bold">
              {{ fmtMoney(ajuste.total) }}
            </div>
          </v-sheet>
        </v-col>

        <v-col cols="12" md="9">
          <v-sheet class="pa-3 rounded-lg" border>
            <div class="text-caption text-medium-emphasis">Descripción</div>
            <div class="text-body-2">
              {{ ajuste.descripcion_motivo }}
            </div>
          </v-sheet>
        </v-col>

        <v-col cols="12" md="3">
          <v-sheet class="pa-3 rounded-lg" border>
            <div class="text-caption text-medium-emphasis">Fecha</div>
            <div class="text-body-2">
              {{ formatFechaHoraDB(ajuste.created_at) }}
            </div>
          </v-sheet>
        </v-col>
      </v-row>

      <!-- MOVIMIENTOS -->
      <div v-if="movimientos.length > 0" class="d-flex align-center justify-space-between mt-6 mb-2">
        <div class="text-subtitle-2 font-weight-bold">
          Movimientos ({{ movimientos.length }})
        </div>
<!---->
        <v-chip v-if="movimientos.length" variant="tonal" density="comfortable">
          Total movs: <b class="ml-1">{{ fmtMoney(totalMovs) }}</b>
        </v-chip>
      </div>

      <v-data-table
          :items="movimientos"
          :headers="headers"
          density="compact"
          class="rounded-lg"
          item-key="id"
          :items-per-page="10"
      >
        <template #item.tipo_pago="{ item }">
          <v-chip
              :color="item.tipo_pago === 'MORA' ? 'deep-orange' : 'primary'"
              variant="tonal"
              density="comfortable"
          >
            {{ item.tipo_pago }}
          </v-chip>
        </template>

        <template #item.naturaleza="{ item }">
          <v-chip
              :color="item.naturaleza === 'DEBITO' ? 'red' : 'green'"
              variant="tonal"
              density="comfortable"
          >
            {{ item.naturaleza }}
          </v-chip>
        </template>

        <template #item.total="{ item }">
          <b>{{ fmtMoney(item.total) }}</b>
        </template>

        <template #item.pago_contrato.venta.cod="{ item }">
          # <strong>{{ item.pago_contrato.venta.cod }}</strong>
        </template>

        <template #bottom />
      </v-data-table>
    </v-card-text>

    <v-divider></v-divider>
    <br>
    <v-card v-if="ajuste.recibo"  class="rounded-lg">
      <!-- HEADER -->
      <v-card-title class="d-flex align-center justify-space-between ga-3 flex-wrap">
        <div class="d-flex align-center ga-2">
          <v-icon size="20">mdi-receipt-text-outline</v-icon>
          <div class="text-subtitle-1 font-weight-bold">Recibo origen</div>

          <v-chip
              v-if="recibo"
              :color="recibo.total === 0 ? 'warning' : 'primary'"
              variant="tonal"
              density="comfortable"
          >
            <v-icon start size="16">
              {{ recibo.total === 0 ? "mdi-alert-circle-outline" : "mdi-check-circle-outline" }}
            </v-icon>
            {{ recibo.total === 0 ? "Revertido / en cero" : "Activo" }}
          </v-chip>
        </div>

        <div class="d-flex align-center ga-2">
          <v-chip v-if="recibo?.codigo" variant="flat" color="primary" density="comfortable">
            #{{ recibo.codigo }}
          </v-chip>
        </div>
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <v-alert
            v-if="showTransferMsg"
            type="info"
            variant="tonal"
            class="mb-4"
            density="comfortable"
            icon="mdi-information-outline"
        >
          Este es el <b>recibo origen</b> del cual se dedujo el monto del ajuste para transferirlo a la venta destino.
          En este caso el recibo quedó en <b>cero</b> (total/mora/capital/interés).
        </v-alert>

        <v-row dense>
          <!-- RESUMEN NÚMEROS -->
          <v-col cols="12" md="3">
            <v-sheet class="pa-3 rounded-lg" border>
              <div class="text-caption text-medium-emphasis">Total</div>
              <div class="text-subtitle-2 font-weight-bold">{{ fmtMoney(recibo?.total) }}</div>
            </v-sheet>
          </v-col>
          <v-col cols="12" md="3">
            <v-sheet class="pa-3 rounded-lg" border>
              <div class="text-caption text-medium-emphasis">Capital</div>
              <div class="text-subtitle-2 font-weight-bold">{{ fmtMoney(recibo?.total_capital) }}</div>
            </v-sheet>
          </v-col>
          <v-col cols="12" md="3">
            <v-sheet class="pa-3 rounded-lg" border>
              <div class="text-caption text-medium-emphasis">Interés</div>
              <div class="text-subtitle-2 font-weight-bold">{{ fmtMoney(recibo?.total_interes) }}</div>
            </v-sheet>
          </v-col>
          <v-col cols="12" md="3">
            <v-sheet class="pa-3 rounded-lg" border>
              <div class="text-caption text-medium-emphasis">Mora</div>
              <div class="text-subtitle-2 font-weight-bold">{{ fmtMoney(recibo?.total_mora) }}</div>
            </v-sheet>
          </v-col>

          <!-- DETALLES -->
          <v-col cols="12" md="6">
            <v-sheet class="pa-3 rounded-lg" border>
              <div class="text-caption text-medium-emphasis">Fecha / Hora</div>
              <div class="text-body-2">
                <b>{{ recibo?.fecha || "-" }}</b> · {{ recibo?.hora || "-" }}
              </div>

              <div class="text-caption text-medium-emphasis mt-3">Observación</div>
              <div class="text-body-2">
                {{ recibo?.observacion || "-" }}
              </div>
            </v-sheet>
          </v-col>

          <v-col cols="12" md="6">
            <v-sheet class="pa-3 rounded-lg" border>
              <div class="text-caption text-medium-emphasis">Venta del recibo</div>
              <div class="text-body-2">
                <div>
                  <b># {{ recibo?.venta?.cod || recibo?.venta_id || "-" }}</b>
                  <v-chip
                      v-if="recibo?.venta?.estado != null"
                      class="ml-2"
                      density="comfortable"
                      variant="tonal"
                  >
                    {{ ventaEstadoLabel(recibo?.venta?.estado) }}
                  </v-chip>
                </div>
                <div class="text-caption text-medium-emphasis mt-1">
                  Saldo actual: <b>{{ fmtMoney(recibo?.venta?.saldo_actual) }}</b> ·
                  Mora: <b>{{ fmtMoney(recibo?.venta?.mora) }}</b>
                </div>
              </div>

              <v-divider class="my-3" />

              <div class="text-caption text-medium-emphasis">Caja / Sucursal</div>
              <div class="text-body-2">
                <div>
                  <b>{{ recibo?.caja?.codigo || "Caja #" + (recibo?.caja_id ?? "-") }}</b>
                  <span class="text-medium-emphasis"> · </span>
                  <b>{{ recibo?.sucursal?.abreviatura || "Sucursal #" + (recibo?.sucursal_id ?? "-") }}</b>
                </div>
                <div class="text-caption text-medium-emphasis mt-1">
                  {{ recibo?.sucursal?.nombre || "" }}
                </div>
              </div>
            </v-sheet>
          </v-col>
        </v-row>

        <div class="text-subtitle-2 font-weight-bold mt-6 mb-2">Usuario</div>
        <v-sheet class="pa-3 rounded-lg" border>
          <div class="d-flex align-center ga-3 flex-wrap">
            <v-avatar size="40">
              <v-icon >mdi-account-circle-outline</v-icon>
            </v-avatar>

            <div class="flex-1-1-auto">
              <div class="font-weight-bold">
                {{recibo?.user?.usuario || "—" }}
              </div>
              <div class="text-caption text-medium-emphasis">
                {{ recibo?.user?.email || "" }}
              </div>
            </div>

            <v-chip v-if="recibo?.user_id" variant="tonal" density="comfortable">
              Colaborador: <b class="ml-1">{{ recibo.user.colaborador.nombres }} {{recibo.user.colaborador.apellidos}}</b>
            </v-chip>
          </div>
        </v-sheet>

        <div class="d-flex align-center justify-space-between mt-6 mb-2 flex-wrap ga-2">
          <div class="text-subtitle-2 font-weight-bold">
            Detalle del recibo ({{ recibo.cuerpo_recibos.length }})
          </div>
        </div>

        <v-data-table
            :items="recibo.cuerpo_recibos"
            :headers="headersCuerpo"
            density="compact"
            class="rounded-lg"
            item-key="id"
            :items-per-page="10"
        >
          <template #item.detalle="{ item }">
            <div class="text-body-2 font-weight-medium">{{ item.detalle }}</div>
            <div class="text-caption text-medium-emphasis">
              Pago contrato: <b>#{{ item.pagos_contrato_id }}</b>
              <span v-if="item.pagos_contrato?.dias_mora != null">
              · Días mora: <b>{{ item.pagos_contrato.dias_mora }}</b>
            </span>
            </div>
          </template>

          <template #item.tipo="{ item }">
            <v-chip
                :color="Number(item.tipo) === 2 ? 'deep-orange' : 'primary'"
                variant="tonal"
                density="comfortable"
            >
              {{ Number(item.tipo) === 2 ? "MORA" : "PAGO" }}
            </v-chip>
          </template>

          <template #item.total="{ item }">
            <b>{{ fmtMoney(item.total) }}</b>
          </template>

          <template #item.total_mora="{ item }">
            {{ fmtMoney(item.total_mora) }}
          </template>

          <template #bottom />
        </v-data-table>
      </v-card-text>
    </v-card>

    <v-card v-if="ajuste.venta_id" class="rounded-lg">
      <v-card-title class="d-flex align-center justify-space-between ga-3 flex-wrap">
        <div class="d-flex align-center ga-2">
          <v-icon size="20">mdi-file-document-outline</v-icon>
          <div class="text-subtitle-1 font-weight-bold">Venta / Cuenta destino</div>

          <v-chip
              v-if="venta"
              :color="ventaEstadoVentaLabel(venta.estado)"
              variant="tonal"
              density="comfortable"
          >
            <v-icon start size="16">mdi-information-outline</v-icon>
            {{ ventaEstadoLabel(venta.estado) }}
          </v-chip>
        </div>

        <div class="d-flex align-center ga-2">
          <v-chip v-if="venta?.cod" variant="flat" color="primary" density="comfortable">
            #{{ venta.cod }}
          </v-chip>
        </div>
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4">
        <v-alert
            v-if="!venta"
            type="warning"
            variant="tonal"
            density="comfortable"
            icon="mdi-alert-circle-outline"
        >
          No hay una venta/cuenta vinculada al ajuste (<b>venta_id</b> está vacío).
        </v-alert>

        <template v-else>
          <!-- TOP RESUMEN -->
          <v-row dense class="mb-2">
            <v-col cols="12" md="3">
              <v-sheet class="pa-3 rounded-lg" border>
                <div class="text-caption text-medium-emphasis">Saldo actual</div>
                <div class="text-subtitle-2 font-weight-bold">{{ fmtMoney(venta.saldo_actual) }}</div>
              </v-sheet>
            </v-col>

            <v-col cols="12" md="3">
              <v-sheet class="pa-3 rounded-lg" border>
                <div class="text-caption text-medium-emphasis">Saldo capital</div>
                <div class="text-subtitle-2 font-weight-bold">{{ fmtMoney(venta.saldo_actual_cap) }}</div>
              </v-sheet>
            </v-col>

            <v-col cols="12" md="3">
              <v-sheet class="pa-3 rounded-lg" border>
                <div class="text-caption text-medium-emphasis">Mora</div>
                <div class="text-subtitle-2 font-weight-bold">{{ fmtMoney(venta.mora) }}</div>
              </v-sheet>
            </v-col>

            <v-col cols="12" md="3">
              <v-sheet class="pa-3 rounded-lg" border>
                <div class="text-caption text-medium-emphasis">Pagando</div>
                <div class="text-subtitle-2 font-weight-bold">{{ fmtMoney(venta.pagando) }}</div>
              </v-sheet>
            </v-col>
          </v-row>

          <v-row dense>
            <!-- CLIENTE -->
            <v-col cols="12" md="6">
              <v-sheet class="pa-3 rounded-lg" border>
                <div class="text-caption text-medium-emphasis">Cliente</div>
                <div class="text-body-2 font-weight-bold">
                  {{ venta.cliente.nombres }} {{venta.cliente.apellidos}}
                </div>
                <div class="text-caption text-medium-emphasis mt-1">
                  ID Cliente: <b>{{ venta.cliente.identidad ?? "-" }}</b>
                </div>
              </v-sheet>
            </v-col>

            <!-- SUCURSAL -->
            <v-col cols="12" md="6">
              <v-sheet class="pa-3 rounded-lg" border>
                <div class="text-caption text-medium-emphasis">Sucursal</div>
                <div class="text-body-2 font-weight-bold">
                  {{ venta?.sucursal?.nombre || "—" }}
                </div>
                <div class="text-caption text-medium-emphasis mt-1">
                  {{ venta?.sucursal?.abreviatura || "" }}
                </div>
              </v-sheet>
            </v-col>
          </v-row>
        </template>
      </v-card-text>
    </v-card>
  </v-card>

  <span v-else>Cargando datos .....</span>
</template>

<script lang="ts" setup>
import {useRoute} from "vue-router";
import {computed, watchEffect} from "vue";
import { useTabsStore } from "@/store/tabs.store";
import { useTilkPestanasStore } from "@/store/tilk.store";
import type {AjusteCuentaType, AjusteMovimientoType} from "@/services/ventas/ajustes.service";
import {fmtMoney, formatFechaHoraDB} from "@/helpers/formatters";
import {ReciboType} from "@apptypes/api/caja/ReciboType";
import {VentaType} from "@apptypes/api/venta/VentaType";
import {useUiStore} from "@/store/ui";
import {documentosReqType, DocumentosRoutes} from "@apptypes/routes/documentos";
import {useAuthStore} from "@/store/auth.store";
import { useGoInOrNew } from "@/composables/useGoInOrNew";

const {solicitarTokenDocumento, notify, leerDocumentoS3} = useUiStore();

const route = useRoute();
const tabs = useTabsStore();
const tilk = useTilkPestanasStore();

const tabId = computed(() => tabs.activeId);
const id = computed(() => Number(route.params.id));
const payload = computed(() => ({ id: id.value }));
const st = computed(() => tilk.getState(tabId.value, "ajuste_id", payload.value));
const ajuste:AjusteCuentaType = computed(() => st.value.data);
const recibo:ReciboType = computed(()=> st.value.data.recibo ?? []);
const venta:VentaType = computed(()=>st.value.data.venta ?? []);
const movimientos:AjusteMovimientoType[] = computed(() => ajuste.value.ajuste_movimientos ?? []);

const { $api } = useNuxtApp()
const isSubido = computed(() => !!ajuste.value.file);
const {goInOrNew} = useGoInOrNew();
const showTransferMsg = computed(() => {
  const isTransfer = !!ajuste.value.is_transferencia_saldos;
  const isDebito = ajuste.value.tipo === "NOTA_DEBITO";
  // por si en movimientos viene naturaleza DEBITO
  const hasDebitoMov = ajuste.value.ajuste_movimientos.some((m) => m.naturaleza === "DEBITO");
  return isTransfer && isDebito && hasDebitoMov;
});
const totalMovs = computed(() =>
    movimientos.value.reduce((acc, m) => acc + toNum(m.total), 0)
);

watchEffect(() => {
  if (!tabId.value) return;
  if (!Number.isFinite(id.value) || id.value <= 0) return;

  tilk.fetchData(tabId.value, "ajuste_id", payload.value);
});

watchEffect(() => {
  if (!ajuste.value) return;
  const title = `Ajuste de Cuenta #${ajuste.value.cod ?? ""}`.trim();
  if (title) tabs.updateTitle(tabId.value, title);
});

const headers = [
  { title: "Pago/Tipo", key: "tipo_pago", width: 120 },
  { title: "Naturaleza", key: "naturaleza", width: 130 },
  { title: "Vinculado la Cuenta", key: "pago_contrato.venta.cod", width: 140 },
  { title: "Total", key: "total", align: "end", width: 140 },
];
const headersCuerpo = [
  { title: "ID", key: "id", width: 90 },
  { title: "Tipo", key: "tipo", width: 110 },
  { title: "Detalle", key: "detalle", minWidth: 320 },
  { title: "Mora", key: "total_mora", align: "end", width: 140 },
  { title: "Total", key: "total", align: "end", width: 140 },
];

const onPrint = ()=>{

}

const toNum = (v: any)=> {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n) ? n : 0;
}

const ventaEstadoLabel = (estado?: number | null)=> {
  if (estado == null) return "—";
  // AJUSTA a tu catálogo real si ya lo tienes
  const map: Record<number, string> = {
    0: "Inactiva",
    1: "Al día",
    2: "En mora",
    3: "Cancelada",
  };
  return map[estado] ?? `Estado ${estado}`;
}

const ventaEstadoVentaLabel = (estado?: number | null)=> {
  if (estado == null) return "—";
  const map: Record<number, string> = {
    1: "Al día",
    2: "En mora",
    3: "Cancelada",
  };
  return map[estado] ?? `Estado ${estado}`;
}

const solicitarClave = async ()=>{
  const token = await solicitarTokenDocumento()
  const payload:documentosReqType = {
    usuario: useAuthStore().usuario,
    token: token
  }
  const fullPath = $api.defaults.baseURL+'/'+DocumentosRoutes.pdf_ajuste_veta(payload, ajuste.value.cod);

  goInOrNew(null,{
    appKey: 'tilk',
    path: '/apps/pdf/'+token,
    title: `Ajuste de venta ${ajuste.value.cod}`,
    icon: 'mdi-file-pdf-box',
    forceNew: true,
    params: {fileId: fullPath}
  })
}
</script>

<style scoped>

</style>
