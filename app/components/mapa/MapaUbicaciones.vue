<template>
  <v-card variant="outlined"  class="pa-0">
    <v-toolbar density="comfortable" flat class="px-3">
      <div class="text-subtitle-1 font-weight-black">Direcciones • Pines</div>
      <v-spacer />

      <v-text-field
          v-model="q"
          density="compact"
          variant="outlined"
          hide-details
          prepend-inner-icon="mdi-magnify"
          label="Buscar pin / dirección"
          style="max-width: 340px"
      />

      <v-btn class="ms-2" variant="text" color="primary" prepend-icon="mdi-crosshairs-gps" @click="fitToAll">
        Centrar
      </v-btn>
    </v-toolbar>

    <v-divider />

    <div class="map-layout">
      <!-- LEFT -->
      <div class="left-pane pa-3">
        <div class="d-flex align-center justify-space-between mb-2">
          <div class="text-subtitle-2 font-weight-bold">
            Pines activos ({{ filteredPins.length }})
          </div>
        </div>

        <v-alert v-if="!filteredPins.length" type="info" variant="tonal" rounded="lg" icon="mdi-map-marker-off">
          No hay pines activos para mostrar.
        </v-alert>

        <div v-else class="list-scroll">
          <v-card
              v-for="p in filteredPins"
              :key="p.id"
              variant="outlined"
              rounded="xl"
              class="pa-3 mb-2 pin-item"
              :class="selectedId === p.id ? 'pin-item--active' : ''"
              @click="selectPin(p)"
          >
            <div class="d-flex align-center justify-space-between ga-3">
              <div class="d-flex align-center ga-3">
                <div class="pin-badge">{{ p.n }}</div>

                <div class="min-w-0">
                  <div class="font-weight-black text-truncate token-title">
                    {{ p.token || "—" }}
                  </div>
                  <div class="text-caption text-medium-emphasis text-truncate">
                    Dir #{{ p.dir_id }} • {{ p.etiqueta || "Sin etiqueta" }}
                  </div>
                </div>
              </div>

              <v-btn
                  icon
                  size="small"
                  variant="text"
                  @click.stop="$emit('abrir', { lat: p.lat, lon: p.lon, token: p.token, id: p.id })"
              >
                <v-icon>mdi-open-in-new</v-icon>
                <v-tooltip activator="parent" location="bottom">Abrir ubicación</v-tooltip>
              </v-btn>
            </div>

            <div class="mt-2 text-caption text-medium-emphasis">
              <b>Lat:</b> {{ p.lat }} &nbsp; <b>Lon:</b> {{ p.lon }}
            </div>
          </v-card>
        </div>
      </div>

      <!-- RIGHT -->
      <div class="map-pane pa-3">
        <MapaPines
            ref="mapRef"
            :direcciones="pinsForMap"
            :selected-id="selectedId"
            @select="onMapSelect"
        />
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import MapaPines from "@/components/mapa/MapaPines.vue";

type PinRaw = {
  id?: any;
  dir_id?: any;
  token?: any;
  etiqueta?: any;
  detalle?: any;
  lat?: any;
  lon?: any;
};

type PinNorm = {
  id: string | number;
  n: number;
  dir_id: string | number | null;
  token: string;
  etiqueta: string;
  lat: number;
  lon: number;
};

const props = defineProps<{
  pines: PinRaw[];
}>();

defineEmits<{
  (e: "abrir", payload: { lat: number; lon: number; token?: string; id: string | number }): void;
}>();

const q = ref("");
const selectedId = ref<string | number | null>(null);
const mapRef = ref<any>(null);

function toNum(v: any): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

const pinsNormalized = computed<PinNorm[]>(() => {
  const arr = Array.isArray(props.pines) ? props.pines : [];
  const out: PinNorm[] = [];

  arr.forEach((p, idx) => {
    const lat = toNum(p?.lat);
    const lon = toNum(p?.lon);
    if (lat == null || lon == null) return;

    out.push({
      id: p.id ?? `${p.dir_id || "dir"}-${p.token || idx}`,
      n: idx + 1,
      dir_id: p.dir_id ?? null,
      token: String(p.token ?? ""),
      etiqueta: String(p.etiqueta ?? p.detalle ?? ""),
      lat,
      lon,
    });
  });

  return out;
});

const filteredPins = computed(() => {
  const qq = (q.value || "").toLowerCase().trim();
  if (!qq) return pinsNormalized.value;

  return pinsNormalized.value.filter((p) =>
      p.token.toLowerCase().includes(qq) ||
      p.etiqueta.toLowerCase().includes(qq) ||
      String(p.dir_id ?? "").toLowerCase().includes(qq) ||
      String(p.n).includes(qq)
  );
});

const pinsForMap = computed(() => pinsNormalized.value);

function selectPin(p: PinNorm) {
  selectedId.value = p.id;
  mapRef.value?.centerTo?.(p.lat, p.lon);
}

function onMapSelect(pinId: string | number) {
  selectedId.value = pinId;
}

function fitToAll() {
  mapRef.value?.fitToAll?.();
}

onMounted(() => {
  if (pinsNormalized.value.length) selectedId.value = pinsNormalized.value[0].id;
});
</script>

<style scoped>
.map-layout{
  display: grid;
  grid-template-columns: 360px 1fr;
  height: calc(100vh - 220px); /* ajusta según tu header/tabs */
  min-height: 70vh;
}

.left-pane{
  background: #fff;
  border-right: 1px solid rgba(0,0,0,.08);
  overflow: hidden;
}

.list-scroll{
  height: 100%;
  overflow: auto;
  padding-right: 6px;
}

.map-pane{
  background: #fafafa;
}

.pin-item{
  cursor: pointer;
  transition: .12s ease;
}
.pin-item:hover{ transform: translateY(-1px); }

.pin-item--active{
  border-color: rgba(25,118,210,.55);
  box-shadow: 0 10px 22px rgba(15,23,42,.08);
}

.pin-badge{
  width: 30px;
  height: 30px;
  border-radius: 12px;
  display:flex;
  align-items:center;
  justify-content:center;
  font-weight: 900;
  color: rgb(25,118,210);
  background: rgba(25,118,210,.12);
  flex: 0 0 auto;
}

.token-title{ font-size: .9rem; }
.min-w-0{ min-width: 0; }

@media (max-width: 960px){
  .map-layout{
    grid-template-columns: 1fr;
    height: auto;
  }
  .left-pane{
    border-right: none;
    border-bottom: 1px solid rgba(0,0,0,.08);
  }
}
</style>
