<template>
  <v-card class="rounded-lg" elevation="1">
    <v-card-title class="py-4">
      <div class="text-subtitle-1 font-weight-bold">Vincular Recibo</div>
      <div class="text-caption text-medium-emphasis">
        Busca el recibo y selecciónalo para ver el detalle antes de continuar.
      </div>
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-6">
      <v-row class="align-stretch" no-gutters>
        <v-col cols="7" class="pr-4">
          <v-text-field
              v-model="q"
              label="Buscar recibo"
              placeholder="Escribe el código del recibo y presiona Enter"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-magnify"
              hide-details
              @keydown.enter.prevent="onSearch"
          />

          <div class="text-caption text-medium-emphasis mt-2">
            Tip: puedes buscar por código de recibo (ej: 0033).
          </div>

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
            <template #item.codigo="{ item }">
              <div class="font-weight-medium">{{ item.codigo }}</div>
              <div class="text-caption text-medium-emphasis">
                {{ item.fecha }} {{ item.hora || "" }}
              </div>
            </template>

            <template #item.cliente="{ item }">
              <div class="text-body-2">{{ item.cliente }}</div>
              <div class="text-caption text-medium-emphasis">
                {{ item.cuenta || "-" }}
              </div>
            </template>

            <template #item.total="{ item }">
              <div class="font-weight-medium">L. {{ item.total }}</div>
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
                <div class="text-subtitle-2 font-weight-bold">Detalle del Recibo</div>
              </v-card-title>
              <v-divider />
              <v-card-text class="pa-4">
                <div v-if="selected">
                  <div class="d-flex align-center justify-space-between">
                    <div>
                      <div class="text-h6 font-weight-bold">{{ selected.codigo }}</div>
                      <div class="text-caption text-medium-emphasis">
                        {{ selected.fecha }} {{ selected.hora || "" }}
                      </div>
                    </div>

                    <v-chip color="primary" variant="tonal">
                      L. {{ selected.total }}
                    </v-chip>
                  </div>

                  <v-divider class="my-4" />

                  <div class="d-flex flex-column ga-2">
                    <div class="d-flex justify-space-between">
                      <span class="text-caption text-medium-emphasis">Cliente</span>
                      <span class="text-body-2 font-weight-medium">{{ selected.cliente }}</span>
                    </div>

                    <div class="d-flex justify-space-between">
                      <span class="text-caption text-medium-emphasis">Cuenta</span>
                      <span class="text-body-2 font-weight-medium">{{ selected.cuenta || "-" }}</span>
                    </div>

                    <div class="d-flex justify-space-between">
                      <span class="text-caption text-medium-emphasis">Capital</span>
                      <span class="text-body-2 font-weight-medium">L. {{ selected.total_capital ?? "-" }}</span>
                    </div>

                    <div class="d-flex justify-space-between">
                      <span class="text-caption text-medium-emphasis">Interés</span>
                      <span class="text-body-2 font-weight-medium">L. {{ selected.total_interes ?? "-" }}</span>
                    </div>

                    <div class="d-flex justify-space-between">
                      <span class="text-caption text-medium-emphasis">Mora</span>
                      <span class="text-body-2 font-weight-medium">L. {{ selected.total_mora ?? "-" }}</span>
                    </div>
                  </div>
                </div>

                <div v-else class="py-10 text-center text-medium-emphasis">
                  Selecciona un recibo de la tabla para ver el detalle.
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
import { computed, ref } from "vue"
import { useAjustesCuentasComposables } from "@/composables/contabilidad/ajustes_cuentas/useAjustesCuentasComposables"
import type { ReciboType } from "@apptypes/api/caja/ReciboType"
import type {FormAjusteCuentaType} from "@/composables/contabilidad/ajustes_cuentas/useAjustesCuentasComposables";

defineEmits(["next", "back"])

const { searchRecibos, Recibos, formNewAjuste } = useAjustesCuentasComposables()

const q = ref("")
const selectedId = ref<number | null>(null)

const headers = [
  { title: "Recibo", key: "codigo", sortable: false },
  { title: "Cliente / Cuenta", key: "cliente", sortable: false },
  { title: "Total", key: "total", sortable: false, align: "end" },
]

const rows = computed(() => {
  const r: ReciboType[] = (Recibos.value as any) ?? []
  return r.map((x: any) => ({
    id: x.id,
    codigo: x.codigo,
    fecha: x.fecha,
    hora: x.hora,
    total: x.total,
    total_capital: x.total_capital,
    total_interes: x.total_interes,
    total_mora: x.total_mora,
    cliente: `${x?.venta?.cliente?.nombres ?? ""} ${x?.venta?.cliente?.apellidos ?? ""}`.trim() || "-",
    cuenta: x?.venta?.cod ?? null,
    raw: x,
  }))
})

const selected = computed(() => {
  if (!selectedId.value) return null
  return rows.value.find((x) => x.id === selectedId.value) ?? null
})

const onSearch = async () => {
  const s = q.value.trim()
  if (s.length < 1) return
  await searchRecibos(s)
}

const onRowClick = (_e: any, payload: any) => {
  const raw = payload?.item?.raw ?? payload?.item?.selectable?.raw
  if (!raw) return

  const id = Number(raw.id)
  selectedId.value = id
  ;(formNewAjuste as any).value.recibo_id = id
}
</script>
