<template>
  <div class="map-frame">
    <div ref="elemento" class="map" :class="{ editing: editando }" aria-label="Mapa del catálogo de direcciones"></div>
    <p v-if="errorTeselas" role="status" class="tile-message">
      El mapa base no está disponible. Aún puedes consultar el catálogo e ingresar coordenadas.
    </p>
  </div>
</template>

<script setup lang="ts">
import L from 'leaflet'
import type { Feature } from 'geojson'
import 'leaflet/dist/leaflet.css'

type Punto = [number, number]
const props = defineProps<{
  limite?: Feature
  pines: { id: string; nombre: string; punto: Punto }[]
  foco?: Punto
  borrador?: Punto
  editando: boolean
}>()
const emit = defineEmits<{
  ubicar: [punto: Punto]
  seleccionar: [id: string]
}>()

const { public: config } = useRuntimeConfig()
const elemento = ref<HTMLElement | null>(null)
const errorTeselas = ref(false)
const honduras: Punto = [14.85, -86.62]
let mapa: L.Map | undefined
let contorno: L.GeoJSON | undefined
let pines: L.LayerGroup | undefined
let borrador: L.CircleMarker | undefined
let resize: ResizeObserver | undefined

function mostrarLimite() {
  contorno?.clearLayers()
  if (props.limite) contorno?.addData(props.limite)
}

function centrar() {
  if (!mapa) return
  if (props.foco) {
    mapa.setView(props.foco, 15)
    return
  }
  const bounds = contorno?.getBounds()
  if (bounds?.isValid()) mapa.fitBounds(bounds, { padding: [24, 24], maxZoom: 13 })
  else mapa.setView(honduras, 7)
}

function mostrarPines() {
  if (!pines) return
  pines.clearLayers()
  for (const pin of props.pines) {
    const nombre = document.createElement('span')
    nombre.textContent = pin.nombre
    const marker = L.circleMarker(pin.punto, { radius: 8, color: '#fff', weight: 2, fillColor: '#007c93', fillOpacity: 1 })
    marker.bindTooltip(nombre)
    marker.on('click', () => emit('seleccionar', pin.id))
    marker.addTo(pines)
  }
}

function mostrarBorrador() {
  borrador?.remove()
  if (!mapa || !props.editando || !props.borrador) return
  borrador = L.circleMarker(props.borrador, { radius: 10, color: '#fff', weight: 3, fillColor: '#d35c10', fillOpacity: 1, interactive: false })
    .addTo(mapa)
}

onMounted(() => {
  if (!elemento.value) return
  mapa = L.map(elemento.value).setView(honduras, 7)
  L.tileLayer(config.direccionesTilesUrl, { attribution: config.direccionesTilesAttribution, maxZoom: 19 })
    .on('tileerror', () => { errorTeselas.value = true })
    .on('tileload', () => { errorTeselas.value = false })
    .addTo(mapa)
  contorno = L.geoJSON(undefined, { interactive: false, style: { color: '#00869e', weight: 2, fillOpacity: 0.06 } }).addTo(mapa)
  pines = L.layerGroup().addTo(mapa)
  mapa.on('click', ({ latlng }: L.LeafletMouseEvent) => {
    if (props.editando) emit('ubicar', [latlng.lat, latlng.wrap().lng])
  })
  resize = new ResizeObserver(() => mapa?.invalidateSize())
  resize.observe(elemento.value)
  mostrarLimite()
  mostrarPines()
  mostrarBorrador()
  centrar()
})

watch(() => [props.limite, props.foco, props.editando], () => { mostrarLimite(); centrar() })
watch(() => props.pines, mostrarPines)
watch(() => [props.borrador, props.editando], mostrarBorrador)
onBeforeUnmount(() => { resize?.disconnect(); mapa?.remove(); mapa = undefined })
</script>

<style scoped>
.map-frame { position: relative; }
.map { width: 100%; height: clamp(320px, 59vh, 630px); background: #e9f0f2; }
.editing { cursor: crosshair; }
.tile-message {
  position: absolute; z-index: 500; inset: auto 12px 26px; margin: 0 auto; width: fit-content;
  padding: 8px 12px; background: #fff4da; color: #533700; border-radius: 6px;
  font-size: .8rem; pointer-events: none;
}
</style>
