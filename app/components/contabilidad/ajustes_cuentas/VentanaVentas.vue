<template>
  <v-card class="rounded-lg" elevation="1">
    <v-card-title class="py-4">
      <div class="text-subtitle-1 font-weight-bold">Seleccionar Cuenta</div>
      <div class="text-caption text-medium-emphasis">
        Selecciona la cuenta correcta donde se aplicará el ajuste.
      </div>
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-6">
      <v-alert
          v-if="isTransferenciaSaldos"
          type="warning"
          variant="tonal"
          density="comfortable"
          class="mb-4 rounded-lg"
      >
        <div class="font-weight-medium mb-1">Transferencia de saldo entre cuentas</div>
        <div class="text-body-2">
          El total del recibo seleccionado se <b>debitará</b> a la cuenta actual del recibo y se generará un
          <b>anticipo</b> para aplicarlo correctamente a la cuenta que selecciones aquí.
        </div>
        <div class="text-body-2 mt-2">
          <b>Importante:</b> este proceso impacta <b>dos cuentas</b>. Verifica cuidadosamente la cuenta destino antes
          de continuar.
        </div>
      </v-alert>

      <v-row class="align-stretch" no-gutters>
        <v-col cols="7" class="pr-4">
          <v-text-field
              v-model="q"
              label="Buscar cuenta / venta"
              placeholder="Escribe el código y presiona Enter"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-magnify"
              hide-details
              @keydown.enter.prevent="onSearch"
          />

          <div class="text-caption text-medium-emphasis mt-2">
            Busca por código de cuenta/venta (ej: 000123).
          </div>

          <v-alert
              v-if="errorMsg"
              type="error"
              variant="tonal"
              density="comfortable"
              class="mt-3 rounded-lg"
              closable
              @click:close="errorMsg = ''"
          >
            {{ errorMsg }}
          </v-alert>

          <v-divider class="my-4" />

          <v-data-table
              :headers="headers"
              :items="rows"
              item-key="id"
              density="compact"
              hover
              class="rounded-lg"
              :items-per-page="10"
              @click:row="onRowClick"
          >
            <template #item.cod="{ item }">
              <div class="font-weight-medium">{{ item.cod }}</div>
              <div class="text-caption text-medium-emphasis">
                {{ item.sucursal || "-" }}
              </div>
            </template>

            <template #item.cliente="{ item }">
              <div class="text-body-2">{{ item.cliente }}</div>
              <div class="text-caption text-medium-emphasis">
                {{ item.estado || "-" }}
              </div>
            </template>

            <template #item.saldo_actual="{ item }">
              <div class="font-weight-medium">L. {{ item.saldo_actual }}</div>
            </template>

            <template #no-data>
              <div class="py-8 text-center text-medium-emphasis">
                Escribe un código y presiona Enter para buscar.
              </div>
            </template>
          </v-data-table>
        </v-col>

        <v-col cols="5" class="pl-4" style="border-left: 1px solid rgba(2, 6, 23, 0.12)">
          <div class="d-flex flex-column ga-4">
            <v-card variant="outlined" class="rounded-lg">
              <v-card-title class="py-3">
                <div class="text-subtitle-2 font-weight-bold">Detalle de la Cuenta</div>
              </v-card-title>
              <v-divider />
              <v-card-text class="pa-4">
                <div v-if="selected">
                  <div class="d-flex align-center justify-space-between">
                    <div>
                      <div class="text-h6 font-weight-bold">{{ selected.cod }}</div>
                      <div class="text-caption text-medium-emphasis">
                        {{ selected.sucursal || "-" }}
                      </div>
                    </div>

                    <v-chip color="primary" variant="tonal">
                      L. {{ selected.saldo_actual }}
                    </v-chip>
                  </div>

                  <v-divider class="my-4" />

                  <div class="d-flex flex-column ga-2">
                    <div class="d-flex justify-space-between">
                      <span class="text-caption text-medium-emphasis">Cliente</span>
                      <span class="text-body-2 font-weight-medium">{{ selected.cliente }}</span>
                    </div>

                    <div class="d-flex justify-space-between">
                      <span class="text-caption text-medium-emphasis">Estado</span>
                      <span class="text-body-2 font-weight-medium">{{ selected.estado || "-" }}</span>
                    </div>

                    <div class="d-flex justify-space-between">
                      <span class="text-caption text-medium-emphasis">Sucursal</span>
                      <span class="text-body-2 font-weight-medium">{{ selected.sucursal || "-" }}</span>
                    </div>

                    <div v-if="reciboSeleccionado" class="mt-3">
                      <v-divider class="my-3" />
                      <div class="text-caption text-medium-emphasis mb-1">Recibo seleccionado</div>
                      <div class="d-flex justify-space-between">
                        <span class="text-body-2">Código</span>
                        <span class="text-body-2 font-weight-medium">{{ reciboSeleccionado.codigo }}</span>
                      </div>
                      <div class="d-flex justify-space-between">
                        <span class="text-body-2">Cuenta actual</span>
                        <span class="text-body-2 font-weight-medium">{{ reciboSeleccionado?.venta?.cod ?? "-" }}</span>
                      </div>
                      <div class="d-flex justify-space-between">
                        <span class="text-body-2">Total</span>
                        <span class="text-body-2 font-weight-medium">L. {{ reciboSeleccionado.total }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-else class="py-10 text-center text-medium-emphasis">
                  Selecciona una cuenta de la tabla para ver el detalle.
                </div>
              </v-card-text>
            </v-card>

            <div class="d-flex justify-end">
              <v-btn variant="tonal" class="mr-2" @click="$emit('back')">Volver</v-btn>
              <v-btn color="primary" :disabled="!selected" @click="$emit('next')">
                Continuar
              </v-btn>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref, unref } from "vue"
import { useAjustesCuentasComposables } from "@/composables/contabilidad/ajustes_cuentas/useAjustesCuentasComposables"
import type { ReciboType } from "@apptypes/api/caja/ReciboType"
// Si ya tienes VentaType, cámbialo por tu import real:
// import type { VentaType } from "@apptypes/api/venta/VentaType"

defineEmits(["next", "back"])

const {
  formNewAjuste,
  Recibos,
  searchVentas,  // <- si aún no existe, créalo en tu composable igual que searchRecibos
  Ventas,        // <- lista de ventas resultado de búsqueda
} = useAjustesCuentasComposables() as any

const form = computed(() => unref(formNewAjuste) as any)

const q = ref("")
const selectedId = ref<number | null>(null)
const errorMsg = ref("")

const isTransferenciaSaldos = computed(() => !!form.value?.is_transferencia_saldos)

const reciboSeleccionado = computed<ReciboType | null>(() => {
  const rid = form.value?.recibo_id
  if (!rid) return null
  const list: ReciboType[] = (Recibos?.value ?? []) as any
  return (list.find((r: any) => r.id === rid) as any) ?? null
})

const headers = [
  { title: "Cuenta", key: "cod", sortable: false },
  { title: "Cliente / Estado", key: "cliente", sortable: false },
  { title: "Saldo", key: "saldo_actual", sortable: false, align: "end" },
]

const rows = computed(() => {
  const v: any[] = (Ventas?.value ?? []) as any[]
  return v.map((x: any) => ({
    id: x.id,
    cod: x.cod ?? x.codigo ?? "-",
    saldo_actual: x.saldo_actual ?? x.saldo ?? 0,
    estado: x.estado ?? x.estado_cuenta ?? "-",
    sucursal: x?.sucursal?.nombre ?? x?.sucursal ?? "-",
    cliente: `${x?.cliente?.nombres ?? ""} ${x?.cliente?.apellidos ?? ""}`.trim() || "-",
    raw: x,
  }))
})

const selected = computed(() => {
  if (!selectedId.value) return null
  return rows.value.find((x) => x.id === selectedId.value) ?? null
})

const onSearch = async () => {
  errorMsg.value = ""
  const s = q.value.trim()
  if (!s) return
  await searchVentas(s)
}

const onRowClick = (_e: any, payload: any) => {
  errorMsg.value = ""

  const row = payload?.item?.raw ?? payload?.item
  const vid = row?.id as number | undefined
  if (!vid) return

  if (isTransferenciaSaldos.value) {
    const r = reciboSeleccionado.value
    const reciboVentaId = r?.venta?.id

    if (reciboVentaId && reciboVentaId === vid) {
      errorMsg.value =
          "No puedes seleccionar la misma cuenta del recibo. Para transferencia, elige una cuenta distinta como destino."
      return
    }
  }

  selectedId.value = vid
  form.value.venta_id = vid
}
</script>
