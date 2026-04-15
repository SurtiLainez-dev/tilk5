<template>
  <div ref="mapEl" class="mapa-departamento"></div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch, nextTick } from "vue"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

type GeoFeature = {
  type: "Feature"
  properties?: Record<string, any>
  geometry: {
    type: "Polygon" | "MultiPolygon"
    coordinates: any[]
  }
}

type LugarType = {
  id: number | string
  nombres?: string
  nombre?: string
  tipo?: string
  lat?: number | string | null
  lon?: number | string | null
  lng?: number | string | null
  long?: number | string | null
}

type ColoniaType = {
  id: number | string
  nombres?: string
  nombre?: string
  lat?: number | string | null
  lon?: number | string | null
  lng?: number | string | null
  long?: number | string | null
}

const props = defineProps<{
  feature: GeoFeature | null
  center?: [number, number]
  zoom?: number
  lugares?: LugarType[]
  lugarSeleccionado?: LugarType | null
  colonias?: ColoniaType[]
  focusOnSelectedPlace?: boolean
}>()

const mapEl = ref<HTMLElement | null>(null)

let map: L.Map | null = null
let tileLayer: L.TileLayer | null = null
let featureLayer: L.GeoJSON | null = null
let lugaresLayer: L.LayerGroup | null = null
let lugarSeleccionadoLayer: L.LayerGroup | null = null
let coloniasLayer: L.LayerGroup | null = null

const normalizarTexto = (value: unknown): string => {
  return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase()
}

const parseCoord = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null

  const limpio = String(value)
      .trim()
      .replace(",", ".")

  const num = Number(limpio)
  return Number.isFinite(num) ? num : null
}

const getLugarNombre = (lugar: LugarType): string => {
  return String(lugar.nombres ?? lugar.nombre ?? "")
}

const getColoniaNombre = (colonia: ColoniaType): string => {
  return String(colonia.nombres ?? colonia.nombre ?? "")
}

const getLugarLat = (lugar: LugarType): number | null => {
  return parseCoord(lugar.lat)
}

const getLugarLon = (lugar: LugarType): number | null => {
  return parseCoord(lugar.lon ?? lugar.lng ?? lugar.long)
}

const getColoniaLat = (colonia: ColoniaType): number | null => {
  return parseCoord(colonia.lat)
}

const getColoniaLon = (colonia: ColoniaType): number | null => {
  return parseCoord(colonia.lon ?? colonia.lng ?? colonia.long)
}

const destroyMap = () => {
  if (featureLayer && map) {
    map.removeLayer(featureLayer)
    featureLayer = null
  }

  if (lugaresLayer && map) {
    map.removeLayer(lugaresLayer)
    lugaresLayer = null
  }

  if (lugarSeleccionadoLayer && map) {
    map.removeLayer(lugarSeleccionadoLayer)
    lugarSeleccionadoLayer = null
  }

  if (coloniasLayer && map) {
    map.removeLayer(coloniasLayer)
    coloniasLayer = null
  }

  if (map) {
    map.off()
    map.remove()
    map = null
  }

  tileLayer = null
}

const drawFeature = (feature: GeoFeature | null) => {
  if (!map) return

  if (featureLayer) {
    map.removeLayer(featureLayer)
    featureLayer = null
  }

  if (!feature) return

  featureLayer = L.geoJSON(feature as any, {
    style: {
      color: "#1976d2",
      weight: 2,
      fillColor: "#1976d2",
      fillOpacity: 0.35,
    },
  })

  featureLayer.addTo(map)

  const bounds = featureLayer.getBounds()
  if (bounds.isValid() && !props.focusOnSelectedPlace) {
    map.fitBounds(bounds, { padding: [20, 20] })
  }
}

const makeCityIcon = (id: number | string) => {
  return L.divIcon({
    className: "custom-city-id-icon-wrapper",
    html: `<div class="custom-city-id-icon">${id}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

const makeAldeaIcon = (id: number | string) => {
  return L.divIcon({
    className: "custom-aldea-id-icon-wrapper",
    html: `<div class="custom-aldea-id-icon">${id}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

const makeCaserioIcon = (id: number | string) => {
  return L.divIcon({
    className: "custom-caserio-id-icon-wrapper",
    html: `<div class="custom-caserio-id-icon">${id}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

const makeSelectedPlaceIcon = () => {
  return L.divIcon({
    className: "custom-selected-place-wrapper",
    html: `<div class="custom-selected-place-icon">📍</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
  })
}

const makeColoniaIcon = (id: number | string) => {
  return L.divIcon({
    className: "custom-colonia-id-icon-wrapper",
    html: `<div class="custom-colonia-id-icon">${id}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

const focusSelectedPlace = () => {
  if (!map || !props.focusOnSelectedPlace || !props.lugarSeleccionado) return

  const lat = getLugarLat(props.lugarSeleccionado)
  const lon = getLugarLon(props.lugarSeleccionado)

  if (lat === null || lon === null) return

  map.setView([lat, lon], 14)
}

const drawLugares = () => {
  if (!map) return

  if (lugaresLayer) {
    map.removeLayer(lugaresLayer)
    lugaresLayer = null
  }

  lugaresLayer = L.layerGroup()

  const lugares = Array.isArray(props.lugares) ? props.lugares : []

  lugares.forEach((lugar) => {
    const lat = getLugarLat(lugar)
    const lon = getLugarLon(lugar)

    if (lat === null || lon === null) return

    const tipo = normalizarTexto(lugar.tipo)
    const nombre = getLugarNombre(lugar)

    const popupHtml = `
      <div>
        <strong>${nombre || "-"}</strong><br>
        Tipo: ${lugar.tipo ?? "-"}<br>
        ID: ${lugar.id ?? "-"}
      </div>
    `

    if (tipo === "ciudad") {
      const marker = L.marker([lat, lon], {
        icon: makeCityIcon(lugar.id),
      })

      marker.bindTooltip(
          `<strong>${nombre || "-"}</strong><br>Ciudad`,
          {
            direction: "top",
            sticky: true,
          }
      )

      marker.bindPopup(popupHtml)
      lugaresLayer.addLayer(marker)
      return
    }

    if (tipo === "aldea") {
      const marker = L.marker([lat, lon], {
        icon: makeAldeaIcon(lugar.id),
      })

      marker.bindTooltip(
          `<strong>${nombre || "-"}</strong><br>Aldea`,
          {
            direction: "top",
            sticky: true,
          }
      )

      marker.bindPopup(popupHtml)
      lugaresLayer.addLayer(marker)
      return
    }

    if (tipo === "caserio" || tipo === "caserío") {
      const marker = L.marker([lat, lon], {
        icon: makeCaserioIcon(lugar.id),
      })

      marker.bindTooltip(
          `<strong>${nombre || "-"}</strong><br>Caserío`,
          {
            direction: "top",
            sticky: true,
          }
      )

      marker.bindPopup(popupHtml)
      lugaresLayer.addLayer(marker)
      return
    }

    const marker = L.circleMarker([lat, lon], {
      radius: 6,
      color: "#6b7280",
      weight: 2,
      fillColor: "#9ca3af",
      fillOpacity: 0.9,
    })

    marker.bindTooltip(
        `<strong>${nombre || "-"}</strong><br>${lugar.tipo ?? "Lugar"}`,
        {
          direction: "top",
          sticky: true,
        }
    )

    marker.bindPopup(popupHtml)
    lugaresLayer.addLayer(marker)
  })

  lugaresLayer.addTo(map)
}

const drawLugarSeleccionado = () => {
  if (!map) return

  if (lugarSeleccionadoLayer) {
    map.removeLayer(lugarSeleccionadoLayer)
    lugarSeleccionadoLayer = null
  }

  lugarSeleccionadoLayer = L.layerGroup()

  const lugar = props.lugarSeleccionado
  if (!lugar) return

  const lat = getLugarLat(lugar)
  const lon = getLugarLon(lugar)

  if (lat === null || lon === null) return

  const nombre = getLugarNombre(lugar)

  const marker = L.marker([lat, lon], {
    icon: makeSelectedPlaceIcon(),
  })

  marker.bindTooltip(
      `<strong>${nombre || "-"}</strong><br>${lugar.tipo ?? "Lugar seleccionado"}`,
      {
        direction: "top",
        sticky: true,
      }
  )

  marker.bindPopup(`
    <div>
      <strong>${nombre || "-"}</strong><br>
      Tipo: ${lugar.tipo ?? "-"}<br>
      ID: ${lugar.id ?? "-"}
    </div>
  `)

  lugarSeleccionadoLayer.addLayer(marker)
  lugarSeleccionadoLayer.addTo(map)

  if (props.focusOnSelectedPlace) {
    map.setView([lat, lon], 14)
  }
}

const drawColonias = () => {
  if (!map) return

  if (coloniasLayer) {
    map.removeLayer(coloniasLayer)
    coloniasLayer = null
  }

  coloniasLayer = L.layerGroup()

  const colonias = Array.isArray(props.colonias) ? props.colonias : []

  colonias.forEach((colonia) => {
    const lat = getColoniaLat(colonia)
    const lon = getColoniaLon(colonia)

    if (lat === null || lon === null) return

    const nombre = getColoniaNombre(colonia)

    const marker = L.marker([lat, lon], {
      icon: makeColoniaIcon(colonia.id),
    })

    marker.bindTooltip(
        `<strong>${nombre || "-"}</strong>`,
        {
          direction: "top",
          sticky: true,
        }
    )

    marker.bindPopup(`
      <div>
        <strong>${nombre || "-"}</strong><br>
        Tipo: Colonia<br>
        ID: ${colonia.id ?? "-"}
      </div>
    `)

    coloniasLayer.addLayer(marker)
  })

  coloniasLayer.addTo(map)
}

const initMap = () => {
  if (!mapEl.value) return

  destroyMap()

  map = L.map(mapEl.value, {
    zoomControl: true,
  }).setView(props.center ?? [14.8, -86.2], props.zoom ?? 7)

  tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap",
  })

  tileLayer.addTo(map)

  drawFeature(props.feature)
  drawLugares()
  drawLugarSeleccionado()
  drawColonias()
  focusSelectedPlace()

  setTimeout(() => {
    map?.invalidateSize()
    if (props.focusOnSelectedPlace) {
      focusSelectedPlace()
    }
  }, 180)
}

onMounted(async () => {
  await nextTick()
  initMap()
})

watch(
    () => props.feature,
    async (val) => {
      await nextTick()

      if (!map) {
        initMap()
        return
      }

      drawFeature(val)
      drawLugares()
      drawLugarSeleccionado()
      drawColonias()
      focusSelectedPlace()

      setTimeout(() => {
        map?.invalidateSize()
        if (props.focusOnSelectedPlace) {
          focusSelectedPlace()
        }
      }, 100)
    },
    { deep: true }
)

watch(
    () => props.lugares,
    async () => {
      await nextTick()

      if (!map) {
        initMap()
        return
      }

      drawLugares()
    },
    { deep: true, immediate: true }
)

watch(
    () => props.lugarSeleccionado,
    async () => {
      await nextTick()

      if (!map) {
        initMap()
        return
      }

      drawLugarSeleccionado()
      if (props.focusOnSelectedPlace) {
        focusSelectedPlace()
      }
    },
    { deep: true, immediate: true }
)

watch(
    () => props.colonias,
    async () => {
      await nextTick()

      if (!map) {
        initMap()
        return
      }

      drawColonias()
      if (props.focusOnSelectedPlace) {
        focusSelectedPlace()
      }
    },
    { deep: true, immediate: true }
)

watch(
    () => props.focusOnSelectedPlace,
    async () => {
      await nextTick()

      if (!map) {
        initMap()
        return
      }

      if (props.focusOnSelectedPlace) {
        focusSelectedPlace()
      } else {
        drawFeature(props.feature)
      }
    },
    { immediate: true }
)

onBeforeUnmount(() => {
  destroyMap()
})
</script>

<style scoped>
.mapa-departamento {
  width: 100%;
  height: 100%;
  min-height: 420px;
  border-radius: 16px;
  overflow: hidden;
}

:deep(.custom-city-id-icon-wrapper) {
  background: transparent;
  border: none;
}

:deep(.custom-city-id-icon) {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #2e7d32;
  color: white;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  border: 2px solid white;
}

:deep(.custom-aldea-id-icon-wrapper) {
  background: transparent;
  border: none;
}

:deep(.custom-aldea-id-icon) {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #2196f3;
  color: white;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  border: 2px solid white;
}

:deep(.custom-caserio-id-icon-wrapper) {
  background: transparent;
  border: none;
}

:deep(.custom-caserio-id-icon) {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #f44336;
  color: white;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  border: 2px solid white;
}

:deep(.custom-selected-place-wrapper) {
  background: transparent;
  border: none;
}

:deep(.custom-selected-place-icon) {
  width: 36px;
  height: 36px;
  border-radius: 999px;
  background: #f59e0b;
  color: white;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
  border: 2px solid white;
}

:deep(.custom-colonia-id-icon-wrapper) {
  background: transparent;
  border: none;
}

:deep(.custom-colonia-id-icon) {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #22c55e;
  color: white;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  border: 2px solid white;
}
</style>
