<template>
  <div class="map-wrap">
    <div ref="mapEl" class="mapa"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch, nextTick } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Pin = {
  id: string | number;
  n?: number;
  dir_id?: number | string | null;
  token?: string | null;
  etiqueta?: string | null;
  lat: number | string | null;
  lon: number | string | null;
};

const props = defineProps<{
  direcciones: Pin[];
  selectedId: string | number | null;
}>();

const emit = defineEmits<{
  (e: "select", id: string | number): void;
}>();

const mapEl = ref<HTMLElement | null>(null);
let map: L.Map | null = null;
let pinsLayer: L.LayerGroup | null = null;
let lastBounds: [number, number][] = [];

function toNum(v: any): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function makeNumberIcon(n: number) {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width:28px;height:28px;
        border-radius:10px;
        background:rgba(25,118,210,.95);
        color:#fff;
        font-weight:900;
        font-size:12px;
        display:flex;
        align-items:center;
        justify-content:center;
        box-shadow:0 8px 18px rgba(0,0,0,.18);
        border:2px solid #fff;
      ">${n}</div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  });
}

function invalidate() {
  if (!map) return;
  nextTick(() => map?.invalidateSize(true));
}

function renderPins() {
  if (!map || !pinsLayer) return;

  pinsLayer.clearLayers();
  lastBounds = [];

  const arr = Array.isArray(props.direcciones) ? props.direcciones : [];

  arr.forEach((d, i) => {
    const lat = toNum(d.lat);
    const lon = toNum(d.lon);
    if (lat == null || lon == null) return;

    const num = d.n ?? (i + 1);

    const marker = L.marker([lat, lon], { icon: makeNumberIcon(num) }).addTo(pinsLayer!);

    const titulo = d.token ? `<b>${d.token}</b>` : `<b>Pin #${num}</b>`;
    const sub = d.etiqueta ? `<div style="opacity:.85">${d.etiqueta}</div>` : "";
    marker.bindPopup(`${titulo}${sub}`);

    marker.on("click", () => emit("select", d.id));

    lastBounds.push([lat, lon]);
  });

  nextTick(() => {
    invalidate();
    if (lastBounds.length) map?.fitBounds(lastBounds, { padding: [30, 30] });
  });

  highlightSelected();
}

function highlightSelected() {
  if (!map || props.selectedId == null) return;

  const arr = Array.isArray(props.direcciones) ? props.direcciones : [];
  const sel = arr.find((x) => x.id === props.selectedId);
  if (!sel) return;

  const lat = toNum(sel.lat);
  const lon = toNum(sel.lon);
  if (lat == null || lon == null) return;

  map.setView([lat, lon], Math.max(map.getZoom(), 15));
  invalidate();
}

function centerTo(lat: any, lon: any) {
  if (!map) return;
  const la = toNum(lat);
  const lo = toNum(lon);
  if (la == null || lo == null) return;
  map.setView([la, lo], 16);
  invalidate();
}

function fitToAll() {
  if (!map || !lastBounds.length) return;
  map.fitBounds(lastBounds, { padding: [30, 30] });
  invalidate();
}

// Expose para padre
defineExpose({ centerTo, fitToAll, invalidate });

onMounted(() => {
  if (!mapEl.value) return;

  // Fix icon paths (Vite/Electron)
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: new URL("leaflet/dist/images/marker-icon-2x.png", import.meta.url).toString(),
    iconUrl: new URL("leaflet/dist/images/marker-icon.png", import.meta.url).toString(),
    shadowUrl: new URL("leaflet/dist/images/marker-shadow.png", import.meta.url).toString(),
  });

  map = L.map(mapEl.value, { zoomControl: true, attributionControl: true }).setView([0, 0], 2);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap",
  }).addTo(map);

  pinsLayer = L.layerGroup().addTo(map);

  nextTick(() => {
    invalidate();
    renderPins();
  });
});

watch(
    () => props.direcciones,
    () => renderPins(),
    { deep: true }
);

watch(
    () => props.selectedId,
    () => highlightSelected()
);

onBeforeUnmount(() => {
  if (map) {
    map.remove();
    map = null;
    pinsLayer = null;
  }
});
</script>

<style scoped>
.map-wrap { width: 100%; height: 100%; }
.mapa{
  width: 100%;
  height: 100%;
  min-height: 520px;
  border-radius: 14px;
  background: #f2f2f2;
}
</style>
