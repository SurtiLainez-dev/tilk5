<template>
  <v-card class="rounded-lg" elevation="1">
    <v-card-title class="py-4">
      <div class="text-subtitle-1 font-weight-bold">Revisión</div>
      <div class="text-caption text-medium-emphasis">
        Verifica la información antes de confirmar el ajuste.
      </div>
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-6">
      <div class="d-flex flex-column ga-6">
        <!-- SECCIÓN 1: RECIBO -->
        <v-card v-if="reciboId && reciboId > 0" variant="outlined" class="rounded-lg">
          <v-card-title class="py-3">
            <div class="text-subtitle-2 font-weight-bold">Recibo vinculado</div>
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-4">
            <v-alert
                v-if="!reciboId"
                type="info"
                variant="tonal"
                density="comfortable"
                class="rounded-lg"
            >
              No hay un recibo vinculado a este ajuste.
            </v-alert>

            <div v-else>
              <v-row class="align-center" no-gutters>
                <v-col cols="8" class="pr-4">
                  <div class="d-flex flex-column ga-1">
                    <div class="text-h6 font-weight-bold">
                      Recibo #{{ Recibo.codigo }}
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      {{ formatDia(Recibo.fecha) }}
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Cliente: <b>{{ Recibo.venta?.cliente.nombres }} {{Recibo.venta?.cliente.apellidos}}</b>
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Cuenta: <b>{{ Recibo.venta?.cod }}</b>
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Caja: <b>{{ Recibo.caja.codigo }}</b>
                    </div>
                  </div>
                </v-col>

                <v-col cols="4" class="text-right">
                  <v-chip color="primary" variant="tonal" class="mr-2">
                    Total Recibo: {{ fmtMoney(Recibo.total??0) }}
                  </v-chip>
                </v-col>
              </v-row>

              <v-divider class="my-4" />

              <div class="text-caption text-medium-emphasis mb-2">Pagos a Revertir</div>

              <v-data-table
                  :headers="headersPagos"
                  :items="Recibo.cuerpo_recibos"
                  density="compact"
                  class="rounded-lg"
                  :items-per-page="10"
              >
                <template #item.tipo="{ item }">
                  <v-chip
                      :color="item.tipo === 1 ? 'primary' : 'deep-orange'"
                      variant="tonal"
                      size="small"
                  >
                    {{ item.tipo === 1 ? "CAPITAL" : "MORA" }}
                  </v-chip>
                </template>

                <template #item.total="{ item }">
                  <span class="font-weight-medium">{{ fmtMoney(item.total) }}</span>
                </template>

                <template #item.total_mora="{ item }">
                  <span class="font-weight-medium">{{ fmtMoney(item.total_mora) }}</span>
                </template>

              </v-data-table>
            </div>
          </v-card-text>
        </v-card>

<!--        &lt;!&ndash; SECCIÓN 2: VENTA / CUENTA &ndash;&gt;-->
        <v-card v-if="ventaId" variant="outlined" class="rounded-lg">
          <v-card-title class="py-3">
            <div class="text-subtitle-2 font-weight-bold">Cuenta/Contrato </div>
            <v-alert
                title="Creación de Anticipo"
                type="success"
                variant="tonal"
                class="rounded-lg"
                v-if="form.tipo === 'NOTA_DEBITO'"
            >
              <div class="text-body-2" style="white-space: normal; overflow-wrap: anywhere; line-height: 1.4;">
                Como el tipo de ajuste es una nota de crédito, el sistema va a deducir el saldo de
                <b>{{ fmtMoney(form.total) }}</b>
                de la venta <b>{{ Recibo?.venta?.cod }}</b>
                y luego va a crear un anticipo al cliente
                <b>{{ Venta?.cliente?.nombres }} {{ Venta?.cliente?.apellidos }}</b>.
              </div>
            </v-alert>
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-4">
            <v-alert
                v-if="!ventaId"
                type="info"
                variant="tonal"
                density="comfortable"
                class="rounded-lg"
            >
              No hay una cuenta/venta vinculada a este ajuste.
            </v-alert>

            <div v-else>
              <v-row class="align-center" no-gutters>
                <v-col cols="8" class="pr-4">
                  <div class="d-flex flex-column ga-1">
                    <div class="text-h6 font-weight-bold">
                      Cuenta #{{ Venta.cod }}
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Cliente: <b>{{ Venta.cliente.nombres }} {{Venta.cliente.apellidos}}</b>
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Sucursal: <b>{{ Venta.sucursal.nombre }}</b>
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Estado: <b>{{ ventaEstadoLabel }}</b>
                    </div>
                  </div>
                </v-col>

                <v-col cols="4" class="text-right">
                  <v-chip color="primary" variant="tonal">
                    Saldo Actual: {{ fmtMoney(Venta.saldo_actual) }}
                  </v-chip>
                </v-col>
              </v-row>
            </div>
          </v-card-text>
        </v-card>

<!--        &lt;!&ndash; SECCIÓN 3: RESUMEN DEL AJUSTE &ndash;&gt;-->
        <v-card variant="outlined" class="rounded-lg">
          <v-card-title class="py-3">
            <div class="text-subtitle-2 font-weight-bold">Resumen del ajuste</div>
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-4">
            <v-row class="align-center" no-gutters>
              <v-col cols="12" class="d-flex flex-wrap ga-2">
                <v-chip color="primary" variant="tonal">
                  Tipo: {{ form.tipo }}
                </v-chip>
                <v-chip color="secondary" variant="tonal">
                  Motivo: {{ form.motivo }}
                </v-chip>
                <v-chip color="warning" variant="tonal">
                  Total: L. {{ fmtMoney(form.total) }}
                </v-chip>
                <v-chip v-if="form.is_transferencia_saldos" color="deep-orange" variant="tonal">
                  Transferencia de saldos de cuentas por medio de Nota de Debito a un recibo
                </v-chip>
              </v-col>
            </v-row>

            <v-alert
                v-if="form.is_transferencia_saldos"
                type="warning"
                variant="tonal"
                density="comfortable"
                class="mt-4 rounded-lg"
            >
              Este ajuste realizará una <b>transferencia</b>: se debitará el recibo en la cuenta original y se generará
              un <b>anticipo</b> para aplicarlo a la cuenta destino. Verifica cuidadosamente porque afecta
              <b>dos cuentas</b>.
            </v-alert>

            <v-divider class="my-4" />

            <v-text-field variant="outlined"
                          density="comfortable" v-model="ref" label="Referencia del Ajuste"></v-text-field>
            <v-textarea
                v-model="detalle"
                label="Descripción del ajuste"
                variant="outlined"
                density="comfortable"
                rows="4"
                auto-grow
                counter
                :maxlength="700"
                persistent-hint
                hint="Describe el problema inicial que originó el ajuste (qué ocurrió, por qué y qué se está corrigiendo)."
                placeholder="Ej: El recibo #0033 fue aplicado por error a la cuenta 000120. Se requiere trasladar el pago a la cuenta 000245 para que el saldo quede correcto..."
            />
          </v-card-text>
        </v-card>

        <div class="d-flex justify-end">
          <v-btn variant="tonal" class="mr-2" @click="$emit('back')">Volver</v-btn>
          <v-btn color="primary" @click="saveAjuste(form, tabs.activeId)">Registrar</v-btn>
        </div>
      </div>
    </v-card-text>

    <pre>{{form}}</pre>
  </v-card>
</template>

<script setup lang="ts">
import { computed, unref } from "vue"
import { useAjustesCuentasComposables } from "@/composables/contabilidad/ajustes_cuentas/useAjustesCuentasComposables"
import type { ReciboType } from "@apptypes/api/caja/ReciboType"
import {formatDia, fmtMoney} from "@/helpers/formatters"
import {FormAjusteCuentaType} from "@/composables/contabilidad/ajustes_cuentas/useAjustesCuentasComposables";
import type {VentaType} from "@apptypes/api/venta/VentaType";
import { useTabsStore } from "@/store/tabs.store";

defineEmits(["next", "back"])

const { formNewAjuste, Recibos, Ventas , saveAjuste} = useAjustesCuentasComposables() as any
const form:FormAjusteCuentaType = computed(() => unref(formNewAjuste) as any)
const reciboId = computed(() => form.value?.recibo_id ?? 0)
const ventaId = computed<number | null>(() => form.value?.venta_id ?? null)
const tabs = useTabsStore();

const total = computed<number>({
  get: ()=>form.value.total ?? 0,
  set:(v)=>(form.value.total = v ?? 0)
})
const detalle = computed<string>({
  get: () => form.value?.descripcion_motivo ?? "",
  set: (v) => (form.value.descripcion_motivo = v ?? ""),
})

const ref = computed<string>({
  get: () => form.value?.ref_pago ?? "",
  set: (v) => (form.value.ref_pago = v ?? ""),
})

const Recibo:ReciboType = computed(()=>{
  const recibo = Recibos.value.find((item:ReciboType)=> item.id === form.value?.recibo_id)
  total.value = recibo.total;
  return recibo
})

const Venta:VentaType = computed(()=>{
  const venta = Ventas.value.find((item:VentaType)=>item.id === form.value?.venta_id)
  return venta;
})

const headersPagos = [
  { title: "Detalle", key: "detalle", sortable: false },
  { title: "Tipo", key: "tipo", sortable: false },
  { title: "Detalle del Pago a Revertir", key: "pagos_contrato.detalle", sortable: false },
  { title: "Mora Abonado", key: "total_mora", sortable: false, align: "end" },
  { title: "Total Abonado", key: "total", sortable: false, align: "end" },
]

const ventaEstadoLabel = computed(() => {
  const estado = Number(Venta.value?.estado ?? 0)

  switch (estado) {
    case 1:
      return "AL DÍA"
    case 2:
      return "EN MORA"
    case 3:
      return "CANCELADA"
    default:
      return "DESCONOCIDO"
  }
})

const tipoLabel = computed(() => {
  const t = tipoValue.value
  if (t === "NOTA_DEBITO") return "Nota de Débito"
  if (t === "NOTA_CREDITO") return "Nota de Crédito"
  if (t === "DEDUCCION_MANUAL") return "Deducción Manual"
  return t ?? "-"
})

const motivoLabel = computed(() => {
  const m = motivoValue.value
  const map: Record<string, string> = {
    POS_NO_PROCESADO: "POS no procesado",
    ERROR_CAJERO: "Error de cajero",
    DEPOSITO_NO_PROCESADO: "Depósito no procesado",
    OTRO: "Otro",
    PAGO_PLANILLA: "Pago planilla",
    AJUSTE_MANUAL: "Ajuste manual",
  }
  return m ? map[m] ?? m : "-"
})

const estadoPagoLabel = (estado: number) => {
  if (estado === 1) return "AL DÍA"
  if (estado === 2) return "MORA"
  if (estado === 3) return "CANCELADA"
  return "N/D"
}

const estadoPagoColor = (estado: number) => {
  if (estado === 1) return "success"
  if (estado === 2) return "warning"
  if (estado === 3) return "primary"
  return "grey"
}

const money = (v: any) => {
  const n = Number(v ?? 0)
  return Number.isFinite(n) ? n.toFixed(2) : "0.00"
}
</script>
