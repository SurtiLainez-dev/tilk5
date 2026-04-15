<template>
  <v-dialog
      :model-value="modelValue"
      max-width="1200"
      persistent
      @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card class="rounded-xl">
      <v-card-title class="d-flex align-center justify-space-between">
        <div>
          <div class="text-h6 font-weight-bold">
            Ubicar colonia
          </div>
          <div class="text-body-2 text-medium-emphasis">
            {{ colonia?.nombres || colonia?.nombre || "Sin nombre" }}
          </div>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            @click="cerrar"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <v-row>
          <v-col cols="12" md="4">
            <v-card variant="outlined" class="rounded-xl">
              <v-card-title class="text-subtitle-1 font-weight-bold">
                Datos de la colonia
              </v-card-title>

              <v-divider />

              <v-card-text class="d-flex flex-column ga-3">

                <v-text-field
                    :model-value="lugarPadre?.nombres ?? lugarPadre?.nombre ?? ''"
                    label="Lugar padre"
                    variant="outlined"
                    density="comfortable"
                    disabled
                    readonly
                />

                <v-text-field
                    :model-value="latSeleccionada"
                    label="Latitud"
                    variant="outlined"
                    density="comfortable"
                    readonly
                />

                <v-text-field
                    :model-value="lngSeleccionada"
                    label="Longitud"
                    variant="outlined"
                    density="comfortable"
                    readonly
                />

                <v-alert
                    v-if="mensajeError"
                    type="error"
                    variant="tonal"
                    density="comfortable"
                >
                  {{ mensajeError }}
                </v-alert>

                <v-alert
                    v-else
                    type="info"
                    variant="tonal"
                    density="comfortable"
                >
                  Haz click en el mapa o arrastra el pin para ubicar la colonia.
                </v-alert>

                <v-btn
                    color="primary"
                    prepend-icon="mdi-crosshairs-gps"
                    variant="tonal"
                    @click="centrarMunicipio"
                >
                  Centrar municipio
                </v-btn>

                <v-btn
                    color="pink"
                    prepend-icon="mdi-check"
                    variant="tonal"
                    @click="verificar(Number(colonia.id))"
                >
                  Verificar con Pines Guardados
                </v-btn>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="8">
            <v-card variant="outlined" class="rounded-xl overflow-hidden">
              <v-card-title class="text-subtitle-1 font-weight-bold">
                Mapa del municipio seleccionado
              </v-card-title>

              <v-divider />

              <div class="map-wrapper">
                <div
                    ref="mapEl"
                    :key="mapRenderKey"
                    class="map-box"
                />
              </div>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>

      <v-divider />

      <v-card-actions class="px-4 py-3">
        <v-spacer />
        <v-btn
            variant="text"
            @click="cerrar"
        >
          Cancelar
        </v-btn>

        <v-btn
            color="primary"
            prepend-icon="mdi-content-save"
            :disabled="!puedeGuardar"
            @click="guardar"
        >
          Guardar ubicación
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import {useDireccionesStore} from "@/store/direcciones.store";

type ColoniaPin = {
  id: number | string
  nombre?: string
  nombres?: string
  lat?: number | string | null
  lng?: number | string | null
  lon?: number | string | null
  long?: number | string | null
}

type LugarPadreType = {
  id: number | string
  nombre?: string
  nombres?: string
  tipo?: string
  lat?: number | string | null
  lng?: number | string | null
  lon?: number | string | null
  long?: number | string | null
}

type ColoniaMapaType = {
  id: number | string
  nombre?: string
  nombres?: string
  lat?: number | string | null
  lng?: number | string | null
  lon?: number | string | null
  long?: number | string | null
}

type GeoFeature = {
  type: "Feature"
  properties?: Record<string, any>
  geometry?: {
    type: "Polygon" | "MultiPolygon"
    coordinates: any
  } | null
}

const props = defineProps<{
  modelValue: boolean
  colonia: ColoniaPin | null
  geoMunicipio: GeoFeature | null
  lugarPadre: LugarPadreType | null
  colonias?: ColoniaMapaType[]
}>()

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void
  (e: "save", payload: { id: number | string; lat: number; lon: number }): void
}>()

const mapEl = ref<HTMLElement | null>(null)
const mapRenderKey = ref(0)

let map: L.Map | null = null
let tileLayer: L.TileLayer | null = null
let municipioLayer: L.GeoJSON | null = null
let marker: L.Marker | null = null
let lugarPadreLayer: L.LayerGroup | null = null
let coloniasLayer: L.LayerGroup | null = null

const lat = ref<number | null>(null)
const lng = ref<number | null>(null)
const mensajeError = ref("")

const parseCoord = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null
  const limpio = String(value).trim().replace(",", ".")
  const num = Number(limpio)
  return Number.isFinite(num) ? num : null
}

const getNombre = (row: any): string => {
  return String(row?.nombres ?? row?.nombre ?? "")
}

const latSeleccionada = computed(() =>
    lat.value === null ? "" : Number(lat.value).toFixed(6)
)

const lngSeleccionada = computed(() =>
    lng.value === null ? "" : Number(lng.value).toFixed(6)
)

const puedeGuardar = computed(() => {
  return !!props.colonia && lat.value !== null && lng.value !== null && !mensajeError.value
})

function destroyMap() {
  if (marker && map) {
    map.removeLayer(marker)
  }
  marker = null

  if (municipioLayer && map) {
    map.removeLayer(municipioLayer)
  }
  municipioLayer = null

  if (lugarPadreLayer && map) {
    map.removeLayer(lugarPadreLayer)
  }
  lugarPadreLayer = null

  if (coloniasLayer && map) {
    map.removeLayer(coloniasLayer)
  }
  coloniasLayer = null

  if (map) {
    map.off()
    map.remove()
    map = null
  }

  tileLayer = null
}

function cerrar() {
  destroyMap()
  emit("update:modelValue", false)
}

function guardar() {
  if (!props.colonia || lat.value === null || lng.value === null || mensajeError.value) return

  emit("save", {
    id: props.colonia.id,
    lat: lat.value,
    lon: lng.value,
  })

  destroyMap()
  emit("update:modelValue", false)
}

function initMap() {
  if (!mapEl.value) return

  destroyMap()

  map = L.map(mapEl.value, {
    zoomControl: true,
    preferCanvas: true,
  })

  tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap",
  })

  tileLayer.addTo(map)

  map.on("click", (e: L.LeafletMouseEvent) => {
    colocarPin(e.latlng.lat, e.latlng.lng)
  })
}

function resetCapas() {
  if (municipioLayer && map) {
    map.removeLayer(municipioLayer)
    municipioLayer = null
  }

  if (marker && map) {
    map.removeLayer(marker)
    marker = null
  }

  if (lugarPadreLayer && map) {
    map.removeLayer(lugarPadreLayer)
    lugarPadreLayer = null
  }

  if (coloniasLayer && map) {
    map.removeLayer(coloniasLayer)
    coloniasLayer = null
  }
}

function renderMunicipio() {
  if (!map || !props.geoMunicipio?.geometry) return

  municipioLayer = L.geoJSON(props.geoMunicipio as any, {
    style: {
      color: "#0ea5e9",
      weight: 3,
      fillColor: "#38bdf8",
      fillOpacity: 0.18,
    },
  }).addTo(map)

  centrarMunicipio()
}

function renderLugarPadre() {
  if (!map || !props.lugarPadre) return

  const latPadre = parseCoord(props.lugarPadre.lat)
  const lngPadre =
      parseCoord(props.lugarPadre.lng) ??
      parseCoord(props.lugarPadre.lon) ??
      parseCoord(props.lugarPadre.long)

  if (latPadre === null || lngPadre === null) return

  lugarPadreLayer = L.layerGroup()

  const markerPadre = L.marker([latPadre, lngPadre], {
    icon: L.divIcon({
      className: "custom-selected-place-wrapper",
      html: `<div class="custom-selected-place-icon">📍</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
    }),
  })

  markerPadre.bindTooltip(
      `<strong>${getNombre(props.lugarPadre) || "-"}</strong><br>${props.lugarPadre.tipo ?? "Lugar padre"}`,
      {
        direction: "top",
        sticky: true,
      }
  )

  markerPadre.bindPopup(`
    <div>
      <strong>${getNombre(props.lugarPadre) || "-"}</strong><br>
      Tipo: ${props.lugarPadre.tipo ?? "-"}<br>
      ID: ${props.lugarPadre.id ?? "-"}
    </div>
  `)

  lugarPadreLayer.addLayer(markerPadre)
  lugarPadreLayer.addTo(map)
}

function renderColonias() {
  if (!map) return

  coloniasLayer = L.layerGroup()

  const colonias = Array.isArray(props.colonias) ? props.colonias : []
  const coloniaActualId = props.colonia?.id ?? null

  colonias.forEach((colonia) => {
    if (String(colonia.id) === String(coloniaActualId)) return

    const latCol = parseCoord(colonia.lat)
    const lngCol =
        parseCoord(colonia.lng) ??
        parseCoord(colonia.lon) ??
        parseCoord(colonia.long)

    if (latCol === null || lngCol === null) return

    const punto = L.circleMarker([latCol, lngCol], {
      radius: 5,
      color: "#6d28d9",
      weight: 2,
      fillColor: "#8b5cf6",
      fillOpacity: 0.95,
    })

    punto.bindTooltip(
        `<strong>${getNombre(colonia) || "-"}</strong><br>Colonia`,
        {
          direction: "top",
          sticky: true,
        }
    )

    punto.bindPopup(`
      <div>
        <strong>${getNombre(colonia) || "-"}</strong><br>
        Tipo: Colonia<br>
        ID: ${colonia.id ?? "-"}
      </div>
    `)

    coloniasLayer!.addLayer(punto)
  })

  coloniasLayer.addTo(map)
}

function centrarMunicipio() {
  if (!map || !municipioLayer) return
  const bounds = municipioLayer.getBounds()
  if (bounds.isValid()) {
    map.fitBounds(bounds, { padding: [20, 20] })
  }
}

function colocarPin(nuevaLat: number, nuevaLng: number) {
  lat.value = nuevaLat
  lng.value = nuevaLng

  validarPinDentroMunicipio()

  if (!map) return

  if (!marker) {
    marker = L.marker([nuevaLat, nuevaLng], {
      draggable: true,
    }).addTo(map)

    marker.on("dragend", () => {
      if (!marker) return
      const pos = marker.getLatLng()
      lat.value = pos.lat
      lng.value = pos.lng
      validarPinDentroMunicipio()
    })
  } else {
    marker.setLatLng([nuevaLat, nuevaLng])
  }
}

function validarPinDentroMunicipio() {
  if (lat.value === null || lng.value === null || !props.geoMunicipio?.geometry) {
    mensajeError.value = ""
    return
  }

  const dentro = pointInGeometry(lng.value, lat.value, props.geoMunicipio.geometry)

  mensajeError.value = dentro
      ? ""
      : "El pin quedó fuera del municipio seleccionado. Debes colocarlo dentro del área resaltada."
}

/* -------------------------------------------------------
   Point in polygon helpers
   Trabajan con coordenadas GeoJSON [lng, lat]
------------------------------------------------------- */

function pointInGeometry(
    lngValue: number,
    latValue: number,
    geometry: { type: "Polygon" | "MultiPolygon"; coordinates: any }
): boolean {
  if (geometry.type === "Polygon") {
    return pointInPolygonWithHoles([lngValue, latValue], geometry.coordinates)
  }

  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.some((polygon: any) =>
        pointInPolygonWithHoles([lngValue, latValue], polygon)
    )
  }

  return false
}

function pointInPolygonWithHoles(point: [number, number], polygonRings: number[][][]) {
  if (!polygonRings?.length) return false

  const outerRing = polygonRings[0]
  const inOuter = rayCast(point, outerRing)
  if (!inOuter) return false

  for (let i = 1; i < polygonRings.length; i++) {
    if (rayCast(point, polygonRings[i])) {
      return false
    }
  }

  return true
}

function rayCast(point: [number, number], ring: number[][]) {
  const [x, y] = point
  let inside = false

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0]
    const yi = ring[i][1]
    const xj = ring[j][0]
    const yj = ring[j][1]

    const intersect =
        yi > y !== yj > y &&
        x < ((xj - xi) * (y - yi)) / ((yj - yi) || Number.EPSILON) + xi

    if (intersect) inside = !inside
  }

  return inside
}

async function prepararModal() {
  mapRenderKey.value++
  await nextTick()
  await nextTick()

  initMap()
  if (!map) return

  resetCapas()
  renderMunicipio()
  renderLugarPadre()
  renderColonias()

  const initialLat = parseCoord(props.colonia?.lat) ?? null
  const initialLng =
      parseCoord(props.colonia?.lng) ??
      parseCoord(props.colonia?.lon) ??
      parseCoord(props.colonia?.long) ??
      null

  lat.value = initialLat
  lng.value = initialLng
  mensajeError.value = ""

  if (initialLat !== null && initialLng !== null) {
    colocarPin(initialLat, initialLng)
    map.setView([initialLat, initialLng], 14)
  } else if (props.lugarPadre) {
    const latPadre = parseCoord(props.lugarPadre.lat)
    const lngPadre =
        parseCoord(props.lugarPadre.lng) ??
        parseCoord(props.lugarPadre.lon) ??
        parseCoord(props.lugarPadre.long)

    if (latPadre !== null && lngPadre !== null) {
      map.setView([latPadre, lngPadre], 14)
    } else {
      centrarMunicipio()
    }
  } else {
    centrarMunicipio()
  }

  setTimeout(() => {
    map?.invalidateSize()
    centrarMunicipio()
  }, 300)

  setTimeout(() => {
    map?.invalidateSize()
  }, 700)
}

watch(
    () => props.modelValue,
    async (open) => {
      if (open) {
        await prepararModal()
      } else {
        destroyMap()
      }
    }
)

watch(
    () => props.geoMunicipio,
    async () => {
      if (!props.modelValue) return
      await prepararModal()
    },
    { deep: true }
)

watch(
    () => props.colonia,
    async () => {
      if (!props.modelValue) return
      await prepararModal()
    },
    { deep: true }
)

watch(
    () => props.lugarPadre,
    async () => {
      if (!props.modelValue) return
      await prepararModal()
    },
    { deep: true }
)

watch(
    () => props.colonias,
    async () => {
      if (!props.modelValue) return
      await prepararModal()
    },
    { deep: true }
)

onBeforeUnmount(() => {
  destroyMap()
})

const useDirecciones = useDireccionesStore();
const verificar = async (colonia:number)=>{
  await useDirecciones.getPinesColonia(colonia)
}
</script>

<style scoped>
.map-wrapper {
  width: 100%;
  min-height: 560px;
}

.map-box {
  width: 100%;
  height: 560px;
  min-height: 560px;
}

:deep(.custom-selected-place-wrapper) {
  background: transparent;
  border: none;
}

:deep(.custom-selected-place-icon) {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: #f59e0b;
  color: white;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 10px rgba(0,0,0,.3);
  border: 2px solid white;
}
</style>
