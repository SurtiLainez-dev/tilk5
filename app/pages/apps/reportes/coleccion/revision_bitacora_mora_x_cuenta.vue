<template>
  <v-container fluid class="pa-4">
    <div class="d-flex align-center justify-space-between mb-4 flex-wrap gap-3 pa-1">
      <div class="d-flex align-center gap-3">
        <div>
          <div class="text-h6 font-weight-bold ml-2">Reporte de Bitacora de Mora por Cuenta</div>
          <div class="text-caption text-medium-emphasis">
            Este reporte muestra toda la mora aplicada a la cuenta seleccionada
          </div>
        </div>
      </div>
    </div>

    <!-- BUSCADOR / AUTOCOMPLETE -->
    <v-card class="pa-4" rounded="lg" variant="flat">
      <div class="d-flex flex-column flex-md-row gap-3 align-md-center">
        <v-autocomplete
            v-model="ventaSeleccionada"
            v-model:search="search"
            :items="ventas"
            :loading="loadSearch"
            item-title="cliente"
            item-value="cod_venta"
            hide-no-data
            no-filter
            variant="outlined"
            density="comfortable"
            label="Buscar cuenta"
            placeholder="Escribe código, identidad, nombre o apellido (mínimo 4 caracteres)"
            prepend-inner-icon="mdi-magnify"
            @update:search="fetchVentas"
            @update:model-value="onSelect"
        >
          <!-- cómo se ve cada resultado en la lista -->
          <template #item="{ props, item }">
            <v-list-item v-bind="props">
              <v-list-item-title class="font-weight-medium">
                {{ item.raw.cod_venta }} — {{ item.raw.cliente }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-caption">
                Identidad: {{ item.raw.identidad }}
              </v-list-item-subtitle>
            </v-list-item>
          </template>

          <!-- cómo se ve el seleccionado dentro del input -->
          <template #selection="{ item }">
            <span class="font-weight-medium">
              {{ item.raw.cod_venta }} — {{ item.raw.cliente }}
            </span>
          </template>
        </v-autocomplete>
      </div>

      <div v-if="selectedVenta" class="mt-6">
        <v-row dense>
          <!-- CARD: CUENTA -->
          <v-col cols="12" md="4">
            <v-card variant="outlined" rounded="lg" class="pa-4 h-100">
              <div class="d-flex align-center gap-3">
                <v-icon size="32" color="primary">mdi-credit-card-outline</v-icon>
                <div>
                  <div class="text-caption text-medium-emphasis">
                    Código de cuenta
                  </div>
                  <div class="text-h6 font-weight-bold">
                    {{ selectedVenta.cod_venta }}
                  </div>
                </div>
              </div>
            </v-card>
          </v-col>

          <!-- CARD: CLIENTE -->
          <v-col cols="12" md="4">
            <v-card variant="outlined" rounded="lg" class="pa-4 h-100">
              <div class="d-flex align-center gap-3">
                <v-icon size="32" color="success">mdi-account-outline</v-icon>
                <div>
                  <div class="text-caption text-medium-emphasis">
                    Cliente
                  </div>
                  <div class="text-subtitle-1 font-weight-medium">
                    {{ selectedVenta.cliente }}
                  </div>
                </div>
              </div>
            </v-card>
          </v-col>

          <!-- CARD: IDENTIDAD -->
          <v-col cols="12" md="4">
            <v-card variant="outlined" rounded="lg" class="pa-4 h-100">
              <div class="d-flex align-center gap-3">
                <v-icon size="32" color="info">mdi-card-account-details-outline</v-icon>
                <div>
                  <div class="text-caption text-medium-emphasis">
                    Identidad
                  </div>
                  <div class="text-subtitle-1 font-weight-medium">
                    {{ selectedVenta.identidad }}
                  </div>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </div>


      <!-- TABLA BITÁCORA AGRUPADA POR DÍA -->
      <v-card class="mt-6" rounded="lg" variant="flat">
        <div class="d-flex align-center justify-space-between px-4 pt-4">
          <div>
            <div class="text-subtitle-1 font-weight-bold">Bitácora de mora</div>
            <div class="text-caption text-medium-emphasis">
              Agrupado por días. Expande una fecha para ver los registros.
            </div>
          </div>
        </div>

        <v-divider class="mt-3" />

        <v-data-table
            :headers="headers"
            :items="itemsTabla"
            :group-by="groupBy"
            :loading="loadSearch"
            density="comfortable"
            class="elevation-0"
            hover
        >
          <!-- HEADER DE GRUPO (DÍA) -->
          <template #group-header="{ item, columns, toggleGroup, isGroupOpen }">
            <tr class="group-row" @click="toggleGroup(item)">
              <td :colspan="columns.length">
                <div class="d-flex align-center justify-space-between">
                  <div class="d-flex align-center gap-2">
                    <v-btn
                        icon
                        variant="text"
                        size="small"
                        @click.stop="toggleGroup(item)"
                    >
                      <v-icon>
                        {{ isGroupOpen(item) ? "mdi-chevron-down" : "mdi-chevron-right" }}
                      </v-icon>
                    </v-btn>

                    <div class="font-weight-bold">
                      {{ formatDia(item.value) }}
                    </div>

                    <v-chip size="small" variant="tonal" class="ml-2">
                      {{ item.items.length }} registros
                    </v-chip>
                  </div>

                  <!-- Totales por día (opcional pero útil) -->
                  <div class="d-flex align-center gap-2 text-caption text-medium-emphasis">
                    <span>Total mora:</span>
                    <b class="text-body-2">{{ fmtMoney(sumDay(item.items, "monto_mora")) }}</b>
                    <span class="mx-2">•</span>
                    <span>Mora hoy:</span>
                    <b class="text-body-2">{{ fmtMoney(sumDay(item.items, "mora_generada_hoy")) }}</b>
                  </div>
                </div>
              </td>
            </tr>
          </template>

          <template #item.created_at="{ item }">
            <span>{{formatFechaHoraDB(item.created_at, false)}}</span>
          </template>
          <template #item.monto_mora="{ item }">
            <span class="font-weight-medium">{{ fmtMoney(item.monto_mora) }}</span>
          </template>

          <template #item.mora_generada_hoy="{ item }">
            <span>{{ fmtMoney(item.mora_generada_hoy) }}</span>
          </template>

          <template #item.saldo_actual_mora_cuenta="{ item }">
            <span>{{ fmtMoney(item.saldo_actual_mora_cuenta) }}</span>
          </template>

          <template #item.nuevo_saldo_mora="{ item }">
            <span>{{ fmtMoney(item.nuevo_saldo_mora) }}</span>
          </template>

          <template #item.dias_mora="{ item }">
            <v-chip size="small" variant="tonal">{{ item.dias_mora }}</v-chip>
          </template>

          <template #item.total_dias_mora="{ item }">
            <v-chip size="small" variant="outlined">{{ item.total_dias_mora }}</v-chip>
          </template>

          <template #no-data>
            <div class="pa-6 text-center text-medium-emphasis">
              No hay registros. Selecciona una cuenta y carga la bitácora.
            </div>
          </template>

          <template #item="{ item, columns }">
            <tr style="cursor:pointer" @click="selectRow(item)">
              <td v-for="col in columns" :key="col.key">
                <!-- deja que los slots existentes sigan funcionando -->
                <slot :name="`item.${col.key}`" :item="item">
                  {{ item[col.key] }}
                </slot>
              </td>
            </tr>
          </template>

        </v-data-table>
      </v-card>

    </v-card>

    <v-dialog v-model="dialog" max-width="860">
      <v-card rounded="xl">
        <!-- HEADER -->
        <v-card-title class="d-flex align-center justify-space-between">
          <div class="d-flex flex-column">
            <div class="text-h6 font-weight-bold">Detalle de aplicación de mora</div>
            <div class="text-caption text-medium-emphasis" v-if="registroSeleccionado">
              {{ formatFechaHoraDB(registroSeleccionado.created_at, false) }} · Cuenta: {{ registroSeleccionado.cod_venta }}
            </div>
          </div>

          <v-btn icon variant="text" @click="dialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-divider />

        <v-card-text v-if="registroSeleccionado">
          <!-- RESUMEN RÁPIDO -->
          <v-row dense class="mb-2">
            <v-col cols="12" md="4">
              <v-card variant="outlined" rounded="lg" class="pa-3 h-100">
                <div class="text-caption text-medium-emphasis">Saldo capital (saldo_actual_mora)</div>
                <div class="text-subtitle-1 font-weight-bold">
                  {{ fmtMoney(registroSeleccionado.saldo_actual_mora) }}
                </div>
              </v-card>
            </v-col>

            <v-col cols="12" md="4">
              <v-card variant="outlined" rounded="lg" class="pa-3 h-100">
                <div class="text-caption text-medium-emphasis">Mora generada hoy (mora_generada_hoy)</div>
                <div class="text-subtitle-1 font-weight-bold">
                  {{ fmtMoney(registroSeleccionado.mora_generada_hoy) }}
                </div>
              </v-card>
            </v-col>

            <v-col cols="12" md="4">
              <v-card variant="outlined" rounded="lg" class="pa-3 h-100">
                <div class="text-caption text-medium-emphasis">Saldo mora cuenta (saldo_actual_mora_cuenta)</div>
                <div class="text-subtitle-1 font-weight-bold">
                  {{ fmtMoney(registroSeleccionado.saldo_actual_mora_cuenta) }}
                </div>
              </v-card>
            </v-col>
          </v-row>

           PASOS
          <v-card variant="flat" rounded="lg" class="pa-4 bg-grey-lighten-4">
            <div class="text-subtitle-2 font-weight-bold mb-3">
              Explicación del proceso (sin recalcular)
            </div>

            <!-- Paso 1 -->
            <div class="d-flex align-start gap-3 mb-4">
              <v-avatar size="26" color="primary" class="mt-1">
                <span class="text-caption font-weight-bold">1</span>
              </v-avatar>

              <div class="flex-1">
                <div class="font-weight-bold">Paso 1: Tomar saldo capital</div>
                <div class="text-body-2 text-medium-emphasis mt-1">
                  El sistema toma el saldo capital del pago:
                  <b>{{ fmtMoney(registroSeleccionado.saldo_actual_mora) }}</b>
                  (campo <code>saldo_actual_mora</code>).
                </div>
              </div>
            </div>

            <!-- Paso 2 -->
            <div class="d-flex align-start gap-3 mb-4">
              <v-avatar size="26" color="deep-purple" class="mt-1">
                <span class="text-caption font-weight-bold">2</span>
              </v-avatar>

              <div class="flex-1">
                <div class="font-weight-bold">Paso 2: Calcular mora del día</div>
                <div class="text-body-2 text-medium-emphasis mt-1">
                  Se calcula la mora con la tasa configurada (por ejemplo 0.5% mensual),
                  considerando los días en mora y si el pago ya tenía mora.
                </div>

                <v-alert
                    variant="tonal"
                    type="info"
                    rounded="lg"
                    class="mt-2"
                    density="compact"
                >
                  <div class="text-caption">
                    Mora generada hoy (resultado guardado):
                    <b>{{ fmtMoney(registroSeleccionado.mora_generada_hoy) }}</b>
                    · Días mora: <b>{{ registroSeleccionado.dias_mora }}</b>
                    · Total días mora: <b>{{ registroSeleccionado.total_dias_mora }}</b>
                  </div>
                </v-alert>
              </div>
            </div>

            <!-- Paso 3 -->
            <div class="d-flex align-start gap-3">
              <v-avatar size="26" color="green" class="mt-1">
                <span class="text-caption font-weight-bold">3</span>
              </v-avatar>

              <div class="flex-1">
                <div class="font-weight-bold">Paso 3: Actualizar saldo de mora</div>
                <div class="text-body-2 text-medium-emphasis mt-1">
                  Finalmente, el sistema suma la mora generada al saldo capital para obtener el saldo de mora de la cuenta.
                </div>

                <v-alert
                    variant="tonal"
                    type="success"
                    rounded="lg"
                    class="mt-2"
                    density="compact"
                >
                  <div class="text-caption">
                    Saldo final del pago (resultado guardado):
                    <b>{{ fmtMoney(registroSeleccionado.saldo_actual_mora_cuenta) }}</b>
                    · Nuevo saldo mora:
                    <b>{{ fmtMoney(registroSeleccionado.nuevo_saldo_mora) }}</b>
                  </div>
                </v-alert>
              </div>
            </div>
          </v-card>

          <!-- DETALLES EXTRA (opcional, pero útil para auditoría) -->
          <v-expansion-panels class="mt-4" variant="accordion">
            <v-expansion-panel rounded="lg">
              <v-expansion-panel-title>
                Ver datos del registro
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <v-row dense>
                  <v-col cols="12" md="12">
                    <pre>{{registroSeleccionado}}</pre>
                  </v-col>
                </v-row>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-card-text>

        <v-divider />

        <v-card-actions class="px-4 py-3">
          <v-spacer />
          <v-btn variant="flat" color="primary" @click="dialog = false">
            Cerrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-container>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useReporteBitacoraMoraXCuenta } from "@/composables/reportes/useReporteBitacoraMoraXCuenta";
import type {BitacoraMoraType} from "@/types/api/BitacoraMoraType";
import {fmtMoney, formatDia, formatFechaHoraDB} from "@/helpers/formatters"
const {
  search,
  ventas,
  fetchVentas,
  clearResults,
  loadSearch,
  selectedVenta,
  bitacoraMora,
  fetchBitacoraMoraXCod,
  selectVenta,
} = useReporteBitacoraMoraXCuenta();

const dialog = ref(false);
const registroSeleccionado = ref<BitacoraMoraType | null>(null)
const itemsTabla = computed(() => {
  return (bitacoraMora.value.data || []).map((x) => ({
    ...x,
    dia: (x.created_at || "").toString().slice(0, 10), // yyyy-mm-dd
  }));
});
const groupBy = [{ key: "dia", order: "desc" as const }];

const headers = [
  { title: "Fecha/hora", key: "created_at", sortable: true },
  { title: "Hora inicio", key: "hora_incio", sortable: false },
  { title: "Hora final", key: "hora_final", sortable: false },
  { title: "Días mora", key: "dias_mora", sortable: true },
  { title: "Total días", key: "total_dias_mora", sortable: true },
  { title: "Mora hoy", key: "mora_generada_hoy", sortable: true },
  { title: "Monto mora", key: "monto_mora", sortable: true },
  { title: "Saldo antes", key: "saldo_actual_mora_cuenta", sortable: true },
  { title: "Nuevo saldo", key: "nuevo_saldo_mora", sortable: true },
];

const selectRow = (data:BitacoraMoraType) =>{
  registroSeleccionado.value = data;
  dialog.value = true;
}

const sumDay = (items: any[], key: string) => {
  return (items || []).reduce((acc, it) => {
    const row = it?.raw ?? it;
    return acc + Number(row?.[key] ?? 0);
  }, 0);
};

const ventaSeleccionada:string | null = ref(null);

const onSelect = (val: string | null) => {
  selectVenta(val);
  fetchBitacoraMoraXCod(val)
};

</script>

<style scoped>
.gap-3 {
  gap: 12px;
}
</style>
