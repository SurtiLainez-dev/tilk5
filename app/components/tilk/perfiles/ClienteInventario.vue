<template>
  <v-card class="inv-card rounded-xl" elevation="1">
    <v-card-title class="inv-header">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-warehouse" />
        <span class="text-subtitle-1 font-weight-bold">Inventario</span>
      </div>

      <v-text-field
          v-model="search"
          density="compact"
          variant="outlined"
          hide-details
          clearable
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar artículo..."
          class="inv-search"
      />
    </v-card-title>

    <v-divider />

    <!-- DESKTOP -->
    <div class="d-none d-md-block">
      <v-data-table
          :headers="headers"
          :items="InventarioFiltrado"
          :items-per-page="15"
          class="inv-table"
          fixed-header
          height="560"
          hover
          density="comfortable"
      >
        <template #item="{ item }">
          <tr class="inv-row" @click="abrirMenu($event, item)">
            <td>
              <div class="d-flex flex-column">
                <span class="font-weight-medium">
                  {{ item.nombre_articulo || "—" }}
                </span>
                <span class="text-caption text-medium-emphasis">
                  {{ item.descripcion_corta || "" }}
                </span>
              </div>
            </td>

            <td>{{ item.modelo || "—" }}</td>

            <td>
              <v-chip
                  v-if="item.codigo_sistema"
                  size="small"
                  variant="tonal"
                  class="text-mono"
              >
                {{ item.codigo_sistema }}
              </v-chip>
              <span v-else>—</span>
            </td>

            <td>{{ item.marca || "—" }}</td>

            <td>
              <div class="d-flex flex-column">
                <span>{{ item.familia || "—" }}</span>
                <span class="text-caption text-medium-emphasis">
                  {{ item.fam ? `FAM: ${item.fam}` : "" }}
                </span>
              </div>
            </td>
          </tr>
        </template>
      </v-data-table>
    </div>

    <!-- MOBILE -->
    <div
        ref="mobileListRef"
        class="d-md-none inv-mobile-list"
        @scroll.passive="onMobileScroll"
    >
      <v-card
          v-for="item in InventarioMobileVisible"
          :key="item.id || item.codigo_sistema"
          class="inv-item-card"
          elevation="0"
          @click="abrirMenu($event, item)"
      >
        <div class="d-flex justify-space-between align-start ga-3">
          <div class="min-w-0">
            <div class="font-weight-bold text-body-2">
              {{ item.nombre_articulo || "—" }}
            </div>

            <div class="text-caption text-medium-emphasis mt-1">
              {{ item.descripcion_corta || "Sin descripción" }}
            </div>
          </div>

          <v-btn
              icon="mdi-dots-vertical"
              variant="text"
              density="comfortable"
              @click.stop="abrirMenu($event, item)"
          />
        </div>

        <div class="inv-mobile-meta mt-3">
          <v-chip
              v-if="item.codigo_sistema"
              size="small"
              variant="tonal"
              class="text-mono"
          >
            {{ item.codigo_sistema }}
          </v-chip>

          <v-chip v-if="item.marca" size="small" variant="tonal">
            {{ item.marca }}
          </v-chip>

          <v-chip v-if="item.modelo" size="small" variant="tonal">
            {{ item.modelo }}
          </v-chip>
        </div>

        <div class="text-caption text-medium-emphasis mt-2">
          {{ item.familia || "Sin familia" }}
          <span v-if="item.fam"> · FAM: {{ item.fam }}</span>
        </div>
      </v-card>

      <div
          v-if="InventarioFiltrado.length === 0"
          class="pa-6 text-center text-medium-emphasis"
      >
        No hay datos para mostrar.
      </div>

      <div
          v-else-if="InventarioMobileVisible.length < InventarioFiltrado.length"
          class="pa-4 text-center text-caption text-medium-emphasis"
      >
        Cargando más artículos...
      </div>
    </div>

    <!-- MENÚ -->
    <v-menu
        v-model="menu.visible"
        :target="menu.target"
        location="bottom start"
        :close-on-content-click="false"
    >
      <v-card width="360" class="rounded-xl">
        <v-list density="comfortable">
          <v-list-item
              prepend-icon="mdi-eye-outline"
              title="Ver artículo"
              @click="verArticulo"
          />

          <v-list-item
              prepend-icon="mdi-cart-plus"
              title="Agregar a carrito nuevo"
              @click="agregarCarritoNuevo"
          />
        </v-list>

        <v-divider />

        <div class="px-4 py-3">
          <div class="text-caption font-weight-bold text-medium-emphasis mb-2">
            Carritos abiertos
          </div>

          <v-list density="compact" class="pa-0">
            <v-list-item
                v-for="carrito in carritosAbiertos"
                :key="carrito.id"
                class="rounded-lg carrito-option"
                prepend-icon="mdi-cart-outline"
                @click="agregarCarritoExistente(carrito)"
            >
              <v-list-item-title>
                Agregar a {{ carrito.nombre }}
              </v-list-item-title>

              <v-list-item-subtitle>
                {{ carrito.cantidad_articulos ?? 0 }} artículos ·
                L {{ money(carrito.total_neto) }}
              </v-list-item-subtitle>
            </v-list-item>

            <div
                v-if="carritosAbiertos.length === 0"
                class="py-3 text-caption text-medium-emphasis"
            >
              Este cliente no tiene carritos abiertos.
            </div>
          </v-list>
        </div>
      </v-card>
    </v-menu>

    <!-- MODAL NUEVO CARRITO -->
    <v-dialog v-model="dialogNuevoCarrito" max-width="420">
      <v-card class="rounded-xl">
        <v-card-title class="d-flex align-center ga-2">
          <v-icon icon="mdi-cart-plus" />
          <span>Nuevo carrito</span>
        </v-card-title>

        <v-card-text>
          <v-text-field
              v-model="nombreNuevoCarrito"
              label="Nombre del carrito"
              variant="outlined"
              density="comfortable"
              hide-details
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn variant="text" @click="dialogNuevoCarrito = false">
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              :disabled="!nombreNuevoCarrito"
              @click="confirmarCrearCarrito"
          >
            Crear y agregar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import { useInventarioStore } from "@/store/inventario.store";
import type { ClienteType } from "@apptypes/api/cliente/ClienteType";
import type { GetInventarioType } from "@apptypes/api/inventario/ArticuloType";

const useInventario = useInventarioStore();

const props = defineProps<{
  cliente: ClienteType | null;
  carritosAbiertos: any[];
}>();

const emit = defineEmits<{
  (e: "ver-articulo", articulo: any): void;

  (e: "agregar-carrito-nuevo", payload: {
    cliente: ClienteType | null;
    articulo: any;
    nombre: string;
  }): void;

  (e: "agregar-carrito-existente", payload: {
    cliente: ClienteType | null;
    articulo: any;
    carrito: any;
  }): void;
}>();

onMounted(() => {
  useInventario.getInventario();
});

const search = ref("");
const mobileListRef = ref<HTMLElement | null>(null);
const mobileLimit = ref(50);
const MOBILE_CHUNK = 50;

const dialogNuevoCarrito = ref(false);
const nombreNuevoCarrito = ref("");

const Inventario = computed<GetInventarioType>(() => {
  return useInventario.INVENTARIO;
});

const InventarioFiltrado = computed(() => {
  const q = search.value?.toLowerCase().trim();

  if (!q) return Inventario.value || [];

  return (Inventario.value || []).filter((item: any) => {
    return [
      item.nombre_articulo,
      item.descripcion_corta,
      item.modelo,
      item.codigo_sistema,
      item.marca,
      item.familia,
      item.fam,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
  });
});

const InventarioMobileVisible = computed(() => {
  return InventarioFiltrado.value.slice(0, mobileLimit.value);
});

watch(search, async () => {
  mobileLimit.value = 50;
  await nextTick();

  if (mobileListRef.value) {
    mobileListRef.value.scrollTop = 0;
  }
});

function onMobileScroll() {
  const el = mobileListRef.value;
  if (!el) return;

  const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 120;

  if (!nearBottom) return;
  if (mobileLimit.value >= InventarioFiltrado.value.length) return;

  mobileLimit.value += MOBILE_CHUNK;
}

const menu = reactive<{
  visible: boolean;
  target: HTMLElement | null;
  articulo: any | null;
}>({
  visible: false,
  target: null,
  articulo: null,
});

function abrirMenu(event: MouseEvent, item: any) {
  menu.articulo = item;
  menu.target = event.currentTarget as HTMLElement;
  menu.visible = true;
}

function cerrarMenu() {
  menu.visible = false;
}

function verArticulo() {
  if (!menu.articulo) return;

  emit("ver-articulo", menu.articulo);
  cerrarMenu();
}

function agregarCarritoNuevo() {
  if (!menu.articulo) return;

  nombreNuevoCarrito.value = sugerirNombreCarrito();
  dialogNuevoCarrito.value = true;
  cerrarMenu();
}

function confirmarCrearCarrito() {
  if (!menu.articulo) return;

  emit("agregar-carrito-nuevo", {
    cliente: props.cliente,
    articulo: menu.articulo,
    nombre: nombreNuevoCarrito.value,
  });

  dialogNuevoCarrito.value = false;
}

function agregarCarritoExistente(carrito: any) {
  if (!menu.articulo) return;

  emit("agregar-carrito-existente", {
    cliente: props.cliente,
    articulo: menu.articulo,
    carrito,
  });

  cerrarMenu();
}

function sugerirNombreCarrito() {
  const fecha = new Date().toLocaleDateString("es-HN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return `Carrito ${fecha}`;
}

function money(value: any) {
  return Number(value || 0).toLocaleString("es-HN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const headers = [
  { title: "Artículo", key: "nombre_articulo", sortable: true, width: 360 },
  { title: "Modelo", key: "modelo", sortable: true, width: 160 },
  { title: "Código", key: "codigo_sistema", sortable: true, width: 150 },
  { title: "Marca", key: "marca", sortable: true, width: 140 },
  { title: "Familia", key: "familia", sortable: true, width: 200 },
] as const;
</script>

<style scoped>
.inv-card {
  overflow: hidden;
}

.inv-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.inv-search {
  width: 100%;
  max-width: 430px;
}

.inv-row {
  cursor: pointer;
}

.inv-row:hover {
  background: rgba(var(--v-theme-primary), 0.05);
}

.inv-table :deep(.v-data-table__th) {
  font-weight: 700;
}

.inv-mobile-list {
  padding: 12px;
  max-height: 70vh;
  overflow-y: auto;
}

.inv-item-card {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 16px;
  padding: 14px;
  margin-bottom: 10px;
  background: rgb(var(--v-theme-surface));
  cursor: pointer;
}

.inv-item-card:hover {
  background: rgba(var(--v-theme-primary), 0.04);
}

.inv-mobile-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.carrito-option {
  margin-bottom: 4px;
}

.carrito-option:hover {
  background: rgba(var(--v-theme-primary), 0.05);
}

.min-w-0 {
  min-width: 0;
}

.text-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
  "Liberation Mono", "Courier New", monospace;
}

@media (max-width: 600px) {
  .inv-header {
    align-items: stretch;
  }

  .inv-search {
    max-width: 100%;
  }

  .inv-mobile-list {
    max-height: calc(100vh - 270px);
  }
}
</style>
