<template>
  <div class="perfiles-wrap">
    <div class="topbar">
      <div>
        <div class="title">Perfiles</div>
        <div class="subtitle">
          Clientes registrados en Surtidora Lainez
        </div>
      </div>

      <div class="actions">
        <v-text-field
            v-model="search"
            variant="solo"
            density="comfortable"
            hide-details
            clearable
            class="search"
            placeholder="Buscar cliente..."
            prepend-inner-icon="mdi-magnify"
        />

        <v-btn
            class="btn-refresh"
            icon
            rounded="xl"
            :loading="st?.loading"
            @click="refresh"
        >
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </div>
    </div>

    <v-card class="list-card" elevation="8" rounded="xl">
      <div class="counter" v-if="filteredRows.length">
        Mostrando {{ visibleRows.length }} de {{ filteredRows.length }}
      </div>

      <div v-if="visibleRows.length" class="clientes-list">
        <div
            v-for="item in visibleRows"
            :key="item.slug"
            class="cliente-row"
            @click="openCliente(item)"
        >
          <div class="avatar">
            {{ iniciales(item) }}
          </div>

          <div class="cliente-info">
            <div class="cliente-name">
              {{ item.nombres }} {{ item.apellidos }}
            </div>

            <div class="cliente-meta">
              <v-icon size="15">mdi-card-account-details-outline</v-icon>
              {{ item.identidad || 'Sin identidad' }}
            </div>
          </div>

          <v-icon class="arrow">mdi-chevron-right</v-icon>
        </div>

        <div ref="sentinel" class="sentinel"></div>

        <div
            v-if="visibleRows.length >= filteredRows.length"
            class="end-list"
        >
          No hay más clientes
        </div>
      </div>

      <div v-else class="empty">
        <v-icon size="38">mdi-account-search-outline</v-icon>
        <div>
          <strong>No hay clientes</strong>
          <p>No se encontraron perfiles con esa búsqueda.</p>
        </div>
      </div>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import {
  onMounted,
  onBeforeUnmount,
  computed,
  ref,
  watch,
  nextTick,
} from "vue";
import { useTilkPestanasStore } from "@/store/tilk.store";
import { useTabsStore } from "@/store/tabs.store";
import { useGoInOrNew } from "@/composables/useGoInOrNew";

const { goInOrNew } = useGoInOrNew();
const tilkStore = useTilkPestanasStore();
const tabs = useTabsStore();

const search = ref("");
const tabId = computed(() => tabs.activeId);

const INITIAL_LIMIT = 100;
const STEP_LIMIT = 10;

const visibleLimit = ref(INITIAL_LIMIT);
const sentinel = ref<HTMLElement | null>(null);

let observer: IntersectionObserver | null = null;

onMounted(async () => {
  tilkStore.fetchData(tabId.value, "perfiles", null);

  await nextTick();
  initObserver();
});

onBeforeUnmount(() => {
  observer?.disconnect();
});

const st = computed(() => {
  return tilkStore.getState(tabId.value, "perfiles", null);
});

const rows = computed(() => {
  return st.value?.data ?? [];
});

const filteredRows = computed(() => {
  const q = search.value?.toLowerCase().trim();

  if (!q) return rows.value;

  return rows.value.filter((item: any) => {
    return [
      item.nombres,
      item.apellidos,
      item.identidad,
    ]
        .join(" ")
        .toLowerCase()
        .includes(q);
  });
});

const visibleRows = computed(() => {
  return filteredRows.value.slice(0, visibleLimit.value);
});

const loadMore = () => {
  if (visibleLimit.value >= filteredRows.value.length) return;

  visibleLimit.value += STEP_LIMIT;
};

const initObserver = () => {
  observer?.disconnect();

  observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      {
        root: null,
        rootMargin: "120px",
        threshold: 0.1,
      }
  );

  if (sentinel.value) {
    observer.observe(sentinel.value);
  }
};

watch(search, async () => {
  visibleLimit.value = INITIAL_LIMIT;

  await nextTick();
  initObserver();
});

watch(rows, async () => {
  visibleLimit.value = INITIAL_LIMIT;

  await nextTick();
  initObserver();
});

const refresh = () => {
  visibleLimit.value = INITIAL_LIMIT;
  tilkStore.fetchData(tabId.value, "perfiles", null);
};

const iniciales = (item: any) => {
  const n = item.nombres?.charAt(0) ?? "";
  const a = item.apellidos?.charAt(0) ?? "";
  return `${n}${a}`.toUpperCase();
};

const openCliente = (item: any) => {
  goInOrNew(new MouseEvent("click"), {
    appKey: "tilk",
    path: `/apps/tilk/ventas/perfiles/perfil/${item.slug}`,
    title: `${item.nombres} ${item.apellidos}`,
    icon: "mdi-account",
    params: { clienteId: item.slug },
    forceNew: true,
    focus: true,
  });
};
</script>

<style scoped>
.perfiles-wrap {
  width: 100%;
  padding: 18px;
}

.topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.title {
  font-size: 26px;
  font-weight: 950;
  line-height: 1.1;
}

.subtitle {
  margin-top: 5px;
  font-size: 13px;
  font-weight: 700;
  opacity: 0.68;
}

.actions {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 520px;
}

.search {
  flex: 1;
}

.btn-refresh {
  background: linear-gradient(135deg, #0d6efd, #7a3df0);
  color: white;
  box-shadow: 0 10px 24px rgba(13, 110, 253, 0.24);
}

.list-card {
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.94);
}

.counter {
  padding: 10px 16px;
  font-size: 12px;
  font-weight: 850;
  opacity: 0.65;
  text-align: center;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.clientes-list {
  display: flex;
  flex-direction: column;
}

.cliente-row {
  display: grid;
  grid-template-columns: 48px 1fr 28px;
  align-items: center;
  gap: 14px;
  padding: 15px 18px;
  cursor: pointer;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  transition: 0.18s ease;
}

.cliente-row:last-child {
  border-bottom: none;
}

.cliente-row:hover {
  background: linear-gradient(
      135deg,
      rgba(13, 110, 253, 0.07),
      rgba(122, 61, 240, 0.05)
  );
}

.avatar {
  width: 46px;
  height: 46px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 950;
  color: #0d47a1;
  background: linear-gradient(
      135deg,
      rgba(13, 110, 253, 0.18),
      rgba(122, 61, 240, 0.13)
  );
  border: 1px solid rgba(13, 110, 253, 0.14);
}

.cliente-info {
  min-width: 0;
}

.cliente-name {
  font-size: 15px;
  font-weight: 900;
  color: #101828;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cliente-meta {
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  opacity: 0.65;
}

.arrow {
  opacity: 0.45;
}

.sentinel {
  height: 24px;
}

.end-list {
  padding: 12px;
  text-align: center;
  font-size: 12px;
  font-weight: 800;
  opacity: 0.55;
}

.empty {
  padding: 34px 22px;
  display: flex;
  align-items: center;
  gap: 14px;
  opacity: 0.75;
}

.empty p {
  margin: 2px 0 0;
  font-size: 13px;
}

@media (max-width: 1100px) {
  .topbar {
    flex-direction: column;
    align-items: stretch;
  }

  .actions {
    min-width: unset;
  }
}

@media (max-width: 600px) {
  .perfiles-wrap {
    padding: 12px;
  }

  .title {
    font-size: 22px;
  }

  .subtitle {
    font-size: 12px;
  }

  .actions {
    gap: 8px;
  }

  .cliente-row {
    grid-template-columns: 42px 1fr 22px;
    padding: 13px 12px;
    gap: 10px;
  }

  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 14px;
    font-size: 13px;
  }

  .cliente-name {
    font-size: 14px;
  }

  .cliente-meta {
    font-size: 11px;
  }
}
</style>
