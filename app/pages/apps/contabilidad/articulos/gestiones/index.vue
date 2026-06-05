<template>
  <v-card class="inventory-page" elevation="0">
    <!-- HEADER -->
    <div class="inventory-header">
      <div>
        <div class="title-row">
          <v-icon icon="mdi-warehouse" />
          <h2>Inventario</h2>
        </div>
        <p>
          {{ filteredInventario.length }} artículos encontrados
          <span v-if="isListView">
            · Mostrando {{ mobileItems.length }}
          </span>
        </p>
      </div>

      <v-text-field
          v-model="search"
          density="compact"
          variant="outlined"
          hide-details
          clearable
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar por artículo, modelo, marca, proveedor..."
          class="search-box"
      />
    </div>

    <v-divider />

    <!-- PC / TABLET GRANDE -->
    <v-data-table
        v-if="!isListView"
        :headers="headers"
        :items="filteredInventario"
        :items-per-page="25"
        fixed-header
        height="760"
        density="comfortable"
        class="inventory-table"
        hover
        @click:row="openMenu"
    >
      <template #item.nombre_articulo="{ item }">
        <div class="article-cell">
          <div class="article-icon">
            <v-icon icon="mdi-package-variant-closed" size="22" />
          </div>

          <div class="article-info">
            <strong>{{ item.nombre_articulo || 'Sin nombre' }}</strong>
            <small v-if="item.codigo_sistema">
              Código: {{ item.codigo_sistema }}
            </small>
          </div>
        </div>
      </template>

      <template #item.modelo="{ item }">
        <span>{{ item.modelo || '—' }}</span>
      </template>

      <template #item.marca="{ item }">
        <v-chip v-if="item.marca" size="small" variant="tonal">
          {{ item.marca }}
        </v-chip>
        <span v-else>—</span>
      </template>

      <template #item.proveedor="{ item }">
        <span>{{ item.proveedor || '—' }}</span>
      </template>

      <template #item.acciones="{ item }">
        <v-btn
            icon
            size="small"
            variant="text"
            @click.stop="openMenu($event, { item })"
        >
          <v-icon icon="mdi-dots-vertical" />
        </v-btn>
      </template>

      <template #no-data>
        <div class="pa-8 text-center text-medium-emphasis">
          No hay artículos para mostrar.
        </div>
      </template>
    </v-data-table>

    <!-- CELULAR / TABLET PEQUEÑA -->
    <div v-else class="mobile-list">
      <v-card
          v-for="item in mobileItems"
          :key="item.articulo"
          class="mobile-item"
          elevation="0"
          @click="openMenu($event, { item })"
      >
        <div class="mobile-icon">
          <v-icon icon="mdi-package-variant-closed" />
        </div>

        <div class="mobile-info">
          <strong>{{ item.nombre_articulo || 'Sin nombre' }}</strong>

          <div class="mobile-meta">
            <span v-if="item.codigo_sistema">
              Cod: {{ item.codigo_sistema }}
            </span>

            <span v-if="item.modelo">
              Modelo: {{ item.modelo }}
            </span>

            <span v-if="item.marca">
              Marca: {{ item.marca }}
            </span>

            <span v-if="item.proveedor">
              Proveedor: {{ item.proveedor }}
            </span>
          </div>
        </div>

        <v-icon icon="mdi-dots-vertical" class="mobile-dots" />
      </v-card>

      <div
          v-if="mobileItems.length < filteredInventario.length"
          v-intersect="{
          handler: onIntersect,
          options: { threshold: 0.1 }
        }"
          class="load-trigger"
      />

      <div
          v-if="mobileItems.length < filteredInventario.length"
          class="loading-more"
      >
        <v-progress-circular
            indeterminate
            size="22"
            width="2"
        />
        <span>Cargando más artículos...</span>
      </div>

      <div
          v-if="!filteredInventario.length"
          class="empty-box"
      >
        <v-icon icon="mdi-package-variant-remove" size="42" />
        <p>No hay artículos para mostrar.</p>
      </div>
    </div>

    <!-- MENÚ DE ACCIONES -->
    <v-menu
        v-model="menu.show"
        :style="menuStyle"
        absolute
        location="bottom start"
    >
      <v-card class="action-menu" min-width="270" elevation="10">
        <div class="menu-header">
          <strong>{{ selectedItem?.nombre_articulo || 'Artículo' }}</strong>
          <small>{{ selectedItem?.codigo_sistema || 'Sin código' }}</small>
        </div>

        <v-divider />

        <v-list density="comfortable">
          <v-list-item @click="cambiarPrecio">
            <template #prepend>
              <v-icon icon="mdi-cash-edit" color="primary" />
            </template>
            <v-list-item-title>Cambiar precio</v-list-item-title>
          </v-list-item>

          <v-list-item @click="verKardex">
            <template #prepend>
              <v-icon icon="mdi-clipboard-text-clock" color="deep-purple" />
            </template>
            <v-list-item-title>Kardex</v-list-item-title>
          </v-list-item>

          <v-list-item @click="verVentas">
            <template #prepend>
              <v-icon icon="mdi-chart-line" color="green" />
            </template>
            <v-list-item-title>Ventas</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-card>
    </v-menu>
  </v-card>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { useInventarioStore } from '@/store/inventario.store'
import { useGoInOrNew } from '@/composables/useGoInOrNew'
import { useTilkPestanasStore } from "~/store/tilk.store"
import { useTabsStore } from "~/store/tabs.store"

const tilkStore = useTilkPestanasStore();
const { mdAndDown } = useDisplay()
const { goInOrNew } = useGoInOrNew()
const useInventario = useInventarioStore()

const tabs = useTabsStore()
const tabId = computed(() => tabs.activeId)
const search = ref('')
const selectedItem = ref<any>(null)

const INITIAL_ITEMS = 100
const ITEMS_STEP = 50

const visibleItems = ref(INITIAL_ITEMS)

const menu = reactive({
  show: false,
  x: 0,
  y: 0,
})

onMounted(async () => {
  if (tabs.activeTab?.params?.modulo === 'precio_articulo') return
  loadData()
})

const loadData = () => {
  if (!tabId.value) return
  if (tabs.activeTab?.params?.modulo === 'precio_articulo') return

  tilkStore.fetchData(tabId.value, 'inventario', null)
}

const isListView = computed(() => mdAndDown.value)

const Inventario = computed<any[]>(() => {
  return useInventario.INVENTARIO || []
})

const filteredInventario = computed(() => {
  const q = search.value?.toLowerCase().trim()

  if (!q) return Inventario.value

  return Inventario.value.filter((item: any) => {
    return [
      item.nombre_articulo,
      item.codigo_sistema,
      item.modelo,
      item.marca,
      item.proveedor,
    ]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(q))
  })
})

const mobileItems = computed(() => {
  return filteredInventario.value.slice(0, visibleItems.value)
})

watch(search, () => {
  visibleItems.value = INITIAL_ITEMS
})

watch(isListView, () => {
  visibleItems.value = INITIAL_ITEMS
})

const headers = [
  { title: 'Artículo', key: 'nombre_articulo', sortable: true, width: 420 },
  { title: 'Modelo', key: 'modelo', sortable: true, width: 180 },
  { title: 'Marca', key: 'marca', sortable: true, width: 160 },
  { title: 'Proveedor', key: 'proveedor', sortable: true, width: 220 },
  { title: '', key: 'acciones', sortable: false, align: 'end', width: 70 },
] as const

const menuStyle = computed(() => ({
  position: 'fixed',
  left: `${menu.x}px`,
  top: `${menu.y}px`,
  zIndex: 9999,
}))

function openMenu(event: MouseEvent, row: any) {
  selectedItem.value = row.item

  const maxX = window.innerWidth - 290
  const maxY = window.innerHeight - 240

  menu.x = Math.max(12, Math.min(event.clientX, maxX))
  menu.y = Math.max(12, Math.min(event.clientY, maxY))

  menu.show = true
}

function onIntersect(isIntersecting: boolean) {
  if (!isIntersecting) return

  if (visibleItems.value >= filteredInventario.value.length) return

  visibleItems.value += ITEMS_STEP
}

function cambiarPrecio() {
  if (!selectedItem.value) return

  menu.show = false

  goInOrNew(null, {
    appKey: 'tilk',
    path: `/apps/contabilidad/articulos/precio/${selectedItem.value.codigo_sistema}`,
    title: `Precios - ${selectedItem.value.nombre_articulo}`,
    icon: 'mdi-cash-edit',
    forceNew: true,
    params: {
      modulo: 'precio_articulo',
      codigo_sistema: selectedItem.value.codigo_sistema,
      articuloId: selectedItem.value.articulo,
    },
  })
}

function verKardex() {
  if (!selectedItem.value) return

  menu.show = false

  // goInOrNew(null, {
  //   appKey: 'tilk',
  //   path: `/apps/contabilidad/articulos/${selectedItem.value.articulo}/kardex`,
  //   title: `Kardex - ${selectedItem.value.nombre_articulo}`,
  //   params: {
  //     articuloId: selectedItem.value.articulo,
  //   },
  // })
}

function verVentas() {
  if (!selectedItem.value) return

  menu.show = false

  // goInOrNew(null, {
  //   appKey: 'tilk',
  //   path: `/apps/contabilidad/articulos/${selectedItem.value.articulo}/ventas`,
  //   title: `Ventas - ${selectedItem.value.nombre_articulo}`,
  //   params: {
  //     articuloId: selectedItem.value.articulo,
  //   },
  // })
}
</script>

<style scoped>
.inventory-page {
  height: calc(100vh - 24px);
  border-radius: 18px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  background: #fff;
}

.inventory-header {
  padding: 16px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-row h2 {
  margin: 0;
  font-size: 19px;
  font-weight: 800;
}

.inventory-header p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #6b7280;
}

.search-box {
  max-width: 480px;
}

.inventory-table :deep(tbody tr) {
  cursor: pointer;
}

.inventory-table :deep(tbody tr:hover) {
  background: #f5fbfc !important;
}

.inventory-table :deep(.v-data-table__th) {
  font-weight: 800 !important;
  color: #374151 !important;
  background: #f9fafb !important;
}

.article-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.article-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: #eef8fa;
  color: #00acc1;
  display: grid;
  place-items: center;
}

.article-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.article-info strong {
  font-size: 14px;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.article-info small {
  color: #6b7280;
  font-size: 12px;
}

.mobile-list {
  height: calc(100vh - 130px);
  overflow-y: auto;
  padding: 10px;
  background: #f7f9fb;
}

.mobile-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 13px;
  border-radius: 16px;
  margin-bottom: 10px;
  border: 1px solid #e5e7eb;
  background: #fff;
  cursor: pointer;
  transition: all 0.16s ease;
}

.mobile-item:active {
  transform: scale(0.98);
  background: #f5fbfc;
}

.mobile-icon {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: #eef8fa;
  color: #00acc1;
}

.mobile-info {
  flex: 1;
  min-width: 0;
}

.mobile-info strong {
  display: block;
  font-size: 14px;
  color: #111827;
  line-height: 1.25;
}

.mobile-meta {
  margin-top: 6px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mobile-meta span {
  font-size: 11px;
  background: #f1f5f9;
  color: #475569;
  padding: 3px 7px;
  border-radius: 999px;
}

.mobile-dots {
  color: #6b7280;
  margin-top: 4px;
}

.load-trigger {
  height: 4px;
}

.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 18px;
  color: #64748b;
  font-size: 13px;
}

.empty-box {
  height: 280px;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 10px;
  color: #94a3b8;
  text-align: center;
}

.empty-box p {
  margin: 0;
  font-weight: 600;
}

.action-menu {
  border-radius: 16px;
  overflow: hidden;
}

.menu-header {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.menu-header strong {
  font-size: 14px;
  color: #111827;
}

.menu-header small {
  font-size: 12px;
  color: #6b7280;
}

@media (max-width: 960px) {
  .inventory-page {
    height: 100vh;
    border-radius: 0;
    border: none;
  }

  .inventory-header {
    flex-direction: column;
    align-items: stretch;
    padding: 12px;
  }

  .search-box {
    max-width: 100%;
  }

  .mobile-list {
    height: calc(100vh - 150px);
  }
}
</style>
