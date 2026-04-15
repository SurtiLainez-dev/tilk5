<template>
  <v-card elevation="1">

    <!-- HEADER -->
    <v-card-title class="d-flex align-center ga-3">

      <span class="text-h6">Ajustes de Cuenta</span>

      <v-spacer />

      <!-- Buscador -->
      <v-text-field
          v-model="search"
          density="compact"
          variant="outlined"
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar ajuste..."
          hide-details
          style="max-width: 260px"
      />

      <v-btn
          icon
          color="primary"
          variant="tonal"
          @click="refresh"
      >
        <v-icon>mdi-refresh</v-icon>
      </v-btn>

    </v-card-title>

    <!-- TABLA -->
    <v-data-table
        :headers="headers"
        :items="ajustes"
        :search="search"
        :loading="st.loading"
        item-value="id"
        density="comfortable"
        class="elevation-0"
        @click:row="(e, { item }) => goInOrNew(e, {
            appKey: 'contabiliad',
            path: `/apps/contabilidad/cuentas/ajuste/${item.id}`,
            title: `Ajuste de Cuenta #${item.cod}`,
            params: { ajusteId: item.id },
          })"
    >

      <!-- Tipo -->
      <template #item.tipo="{ item }">
        <v-chip
            size="small"
            variant="tonal"
            :color="item.tipo === 'NOTA_DEBITO' ? 'error' : 'success'"
        >
          {{ item.tipo }}
        </v-chip>
      </template>

      <template #item.estado="{ item }">
        <v-chip
            size="small"
            variant="tonal"
            :color="item.estado === 1 ? 'warning' : 'success'"
        >
          {{ item.estado === 1 ? "Pendiente Revisión" : "Revisión Aplicada" }}
        </v-chip>
      </template>

      <template #item.ref_pago="{ item }">
        <span v-if="item.ref_pago">{{ item.ref_pago }}</span>
        <span v-else class="text-grey">—</span>
      </template>
      <template #item.descripcion_motivo="{ item }">
        {{ item.descripcion_motivo.slice(0,20) }} ...
      </template>

    </v-data-table>
  </v-card>
</template>


<script setup lang="ts">
import { computed, onMounted } from "vue"
import { useTabsStore } from "@/store/tabs.store"
import { useTilkPestanasStore } from "@/store/tilk.store"
import { useGoInOrNew } from "@/composables/useGoInOrNew";

const { goInOrNew } = useGoInOrNew();
const tabs = useTabsStore()
const tilkStore = useTilkPestanasStore()
const search = ref('')
const tabId = computed(() => tabs.activeId)

const st = computed(() => tilkStore.getState(tabId.value, "ajustes", null));

const ajustes = computed(() => {
  const st = tilkStore.getState(tabId.value, "ajustes");

  return st?.data ?? []
})

onMounted(()=>{
  refresh();
})
const headers = [
  { title: "Codigo", key: "cod", width: 160 },
  { title: "Tipo", key: "tipo" },
  { title: "Motivo", key: "motivo" },
  { title: "Descripción", key: "descripcion_motivo" },
  { title: "Ref Pago", key: "ref_pago" },
  { title: "Estado", key: "estado", width: 120 },
]

const refresh = ()=>{
  tilkStore.fetchData(tabId.value, "ajustes", null);
}
</script>
