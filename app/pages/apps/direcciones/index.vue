<template>
  <section class="direcciones">
    <header class="page-header">
      <div>
        <h1>Direcciones</h1>
        <p>Catálogo territorial de Honduras</p>
      </div>
      <v-btn v-if="!editor && !error" color="primary" prepend-icon="mdi-plus" :disabled="loading"
        @click="abrirAlta(vista === 'colonias' ? 'colonias' : 'localidades')">
        {{ vista === 'colonias' ? 'Nueva colonia' : 'Nueva localidad' }}
      </v-btn>
    </header>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
      <v-btn variant="text" @click="cargar">Reintentar</v-btn>
    </v-alert>
    <v-progress-linear v-if="loading" indeterminate color="primary" />
    <template v-else-if="!error">
      <v-tabs v-if="!editor" v-model="vista" color="primary" show-arrows class="mb-4">
        <v-tab value="municipios">Municipios</v-tab>
        <v-tab value="localidades">Localidades</v-tab>
        <v-tab value="colonias">Colonias</v-tab>
      </v-tabs>

      <div class="workspace">
        <div class="panel">
          <v-form v-if="editor" class="pa-4" @submit.prevent="guardar">
            <div class="d-flex align-center justify-space-between ga-2 mb-4">
              <h2>{{ editor.id ? 'Editar ubicación' : editor.tipo === 'localidades' ? 'Nueva localidad' : 'Nueva colonia' }}</h2>
              <v-btn icon="mdi-close" variant="text" size="small" aria-label="Cerrar formulario" :disabled="guardando" @click="editor = null" />
            </div>
            <template v-if="!editor.id">
              <v-text-field v-model="form.nombre" label="Nombre" maxlength="60" variant="outlined" density="compact" />
              <v-select v-if="editor.tipo === 'localidades'" v-model="form.tipo" label="Tipo" :items="tipos"
                variant="outlined" density="compact" />
              <v-autocomplete v-model="form.padreId" :items="opcionesPadre" item-title="etiqueta" item-value="id"
                :label="editor.tipo === 'localidades' ? 'Municipio' : 'Ciudad, aldea o caserío'"
                variant="outlined" density="compact" />
            </template>
            <p v-else class="mb-4">{{ editor.nombre }}</p>
            <p class="text-body-2 mb-3">
              {{ editor.id ? 'Selecciona el punto en el mapa o ingresa las coordenadas.' : 'El pin es opcional. Puedes agregarlo después.' }}
            </p>
            <div class="coordinates">
              <v-text-field v-model="form.lat" label="Latitud" inputmode="decimal" variant="outlined" density="compact" />
              <v-text-field v-model="form.lon" label="Longitud" inputmode="decimal" variant="outlined" density="compact" />
            </div>
            <v-alert v-if="errorGuardar" type="error" variant="tonal" density="compact" class="mb-4">{{ errorGuardar }}</v-alert>
            <div class="d-flex ga-2 justify-end">
              <v-btn variant="text" :disabled="guardando" @click="editor = null">Cancelar</v-btn>
              <v-btn color="primary" type="submit" :loading="guardando">Guardar</v-btn>
            </div>
          </v-form>

          <template v-else>
            <div class="pa-4 pb-0">
              <v-text-field v-model="busqueda" label="Buscar por nombre" prepend-inner-icon="mdi-magnify"
                clearable variant="outlined" density="compact" />
              <v-autocomplete v-model="departamentoId" :items="catalogo.departamentos" item-title="nombre" item-value="id"
                label="Departamento" clearable variant="outlined" density="compact" />
              <v-autocomplete v-if="vista !== 'municipios'" v-model="municipioId" :items="municipiosFiltrados"
                item-title="etiqueta" item-value="id" label="Municipio" clearable variant="outlined" density="compact" />
              <v-autocomplete v-if="vista === 'colonias'" v-model="localidadId" :items="localidadesFiltradas"
                item-title="etiqueta" item-value="id" label="Localidad" clearable variant="outlined" density="compact" />
            </div>
            <div class="results" aria-label="Resultados">
              <p v-if="!resultados.length" class="pa-4 text-medium-emphasis">No hay resultados.</p>
              <div v-for="fila in visibles" :key="fila.id" class="result" :class="{ selected: seleccionadoId === fila.id }">
                <button type="button" class="result-name" :aria-pressed="seleccionadoId === fila.id" @click="seleccionadoId = fila.id">
                  <strong>{{ fila.nombre }}</strong>
                  <span>{{ fila.detalle }}</span>
                </button>
                <v-btn v-if="vista !== 'municipios'" :icon="fila.pin ? 'mdi-map-marker-check' : 'mdi-map-marker-plus'"
                  :aria-label="fila.pin ? 'Editar pin de ' + fila.nombre : 'Agregar pin de ' + fila.nombre"
                  :title="fila.pin ? 'Editar pin' : 'Agregar pin'" variant="text" size="small" color="primary"
                  @click="abrirPin(fila)" />
              </div>
            </div>
            <div v-if="paginas > 1" class="d-flex align-center justify-space-between px-3 py-2">
              <v-btn icon="mdi-chevron-left" aria-label="Página anterior" size="small" variant="text" :disabled="pagina <= 1" @click="pagina--" />
              <span class="text-caption">Página {{ pagina }} de {{ paginas }}</span>
              <v-btn icon="mdi-chevron-right" aria-label="Página siguiente" size="small" variant="text" :disabled="pagina >= paginas" @click="pagina++" />
            </div>
          </template>
        </div>

        <div class="panel map-panel">
          <div class="map-heading">
            <div>
              <h2>{{ editor?.nombre || seleccionado?.nombre || municipioMapa?.nombre || 'Mapa de Honduras' }}</h2>
              <p>{{ editor ? 'Haz clic en el mapa para marcar la ubicación' : seleccionado?.detalle || 'Selecciona un registro para ubicarlo' }}</p>
            </div>
            <v-btn v-if="!editor && seleccionado && vista !== 'colonias'" variant="tonal" size="small"
              @click="navegar(seleccionado)">
              {{ vista === 'municipios' ? 'Ver localidades' : 'Ver colonias' }}
            </v-btn>
            <v-btn v-if="!editor && seleccionado && vista === 'localidades'" variant="text" size="small"
              prepend-icon="mdi-plus" @click="abrirAlta('colonias', seleccionado.id)">Colonia</v-btn>
          </div>
          <MapaCatalogo :limite="limite" :pines="pines" :foco="foco" :editando="!!editor"
            :borrador="pinFormulario ?? undefined" @ubicar="ubicar" @seleccionar="seleccionadoId = $event" />
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import axios from 'axios'
import type { Feature, FeatureCollection } from 'geojson'
import MapaCatalogo from '~/components/mapa/MapaCatalogo.vue'

type Id = string | number
type Punto = [number, number]
type Vista = 'municipios' | 'localidades' | 'colonias'
type TipoAlta = Exclude<Vista, 'municipios'>
type Lugar = { id: Id; lat: string | null; lon: string | null }
type Localidad = Omit<Lugar, 'id'> & { id: string; municipio_id: string; nombres: string; tipo: string | null }
type Colonia = Omit<Lugar, 'id'> & { id: string; ciudade_id: string; nombre: string }
type Municipio = { id: string; departamento_id: string; nombre: string; latitud?: string | null; longitud?: string | null }
type Catalogo = { departamentos: { id: string; nombre: string }[]; municipios: Municipio[]; localidades: Localidad[]; colonias: Colonia[] }
type Fila = { id: string; padreId: string; nombre: string; detalle: string; pin?: Punto }
type Editor = { tipo: TipoAlta; id?: string; nombre?: string }

const { $api2 } = useNuxtApp()
const ruta = 'direcciones/catalogo'
const catalogo = ref<Catalogo>({ departamentos: [], municipios: [], localidades: [], colonias: [] })
const vista = ref<Vista>('localidades')
const busqueda = ref<string | null>('')
const departamentoId = ref<string | null>(null)
const municipioId = ref<string | null>(null)
const localidadId = ref<string | null>(null)
const seleccionadoId = ref<string | null>(null)
const pagina = ref(1)
const tamanoPagina = 10
const loading = ref(true)
const error = ref('')
const editor = ref<Editor | null>(null)
const guardando = ref(false)
const errorGuardar = ref('')
const form = reactive({ nombre: '', tipo: 'Ciudad', padreId: null as string | null, lat: '', lon: '' })
const tipos = [{ title: 'Ciudad', value: 'Ciudad' }, { title: 'Aldea', value: 'Aldea' }, { title: 'Caserío', value: 'Caserio' }]
const limitesMunicipales = shallowRef<Feature[]>([])
const limitesDepartamentales = shallowRef<Feature[]>([])

function normalizar(valor: string) {
  return valor.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

function punto(lat: string | null, lon: string | null): Punto | null {
  if (!lat?.trim() || !lon?.trim()) return null
  const coord: Punto = [Number(lat.trim().replace(',', '.')), Number(lon.trim().replace(',', '.'))]
  return Number.isFinite(coord[0]) && Math.abs(coord[0]) <= 90 &&
    Number.isFinite(coord[1]) && Math.abs(coord[1]) <= 180 ? coord : null
}

const departamentos = computed(() => new Map(catalogo.value.departamentos.map(d => [d.id, d.nombre])))
const municipios = computed(() => new Map(catalogo.value.municipios.map(m => [m.id, m])))
const localidades = computed(() => new Map(catalogo.value.localidades.map(l => [l.id, l])))
const municipiosConEtiqueta = computed(() => catalogo.value.municipios.map(m => ({
  ...m, etiqueta: [m.nombre, departamentos.value.get(m.departamento_id)].filter(Boolean).join(' · '),
})))
const municipiosFiltrados = computed(() => municipiosConEtiqueta.value.filter(m => !departamentoId.value || m.departamento_id === departamentoId.value))
const localidadesConEtiqueta = computed(() => catalogo.value.localidades.map(l => ({
  ...l, etiqueta: [l.nombres, municipios.value.get(l.municipio_id)?.nombre].filter(Boolean).join(' · '),
})))
const localidadesFiltradas = computed(() => localidadesConEtiqueta.value.filter(l => {
  const municipio = municipios.value.get(l.municipio_id)
  return (!municipioId.value || l.municipio_id === municipioId.value) &&
    (!departamentoId.value || municipio?.departamento_id === departamentoId.value)
}))
const opcionesPadre = computed(() => editor.value?.tipo === 'localidades' ? municipiosConEtiqueta.value : localidadesConEtiqueta.value)

const filas = computed<Fila[]>(() => {
  if (vista.value === 'municipios') {
    return municipiosFiltrados.value.map(m => ({ id: m.id, nombre: m.nombre, detalle: departamentos.value.get(m.departamento_id) ?? '', padreId: m.departamento_id }))
  }
  if (vista.value === 'localidades') {
    return localidadesFiltradas.value.map(l => ({
      id: l.id, nombre: l.nombres, padreId: l.municipio_id, pin: punto(l.lat, l.lon) ?? undefined,
      detalle: [tipos.find(t => t.value === l.tipo)?.title || l.tipo, municipios.value.get(l.municipio_id)?.nombre].filter(Boolean).join(' · '),
    }))
  }
  const padres = new Set(localidadesFiltradas.value.map(l => l.id))
  return catalogo.value.colonias.filter(c => padres.has(c.ciudade_id) && (!localidadId.value || c.ciudade_id === localidadId.value))
    .map(c => ({ id: c.id, nombre: c.nombre, padreId: c.ciudade_id, pin: punto(c.lat, c.lon) ?? undefined, detalle: localidades.value.get(c.ciudade_id)?.nombres ?? '' }))
})
const resultados = computed(() => {
  const filtro = normalizar(busqueda.value ?? '')
  return filas.value.filter(f => normalizar(f.nombre + ' ' + f.detalle).includes(filtro))
})
const paginas = computed(() => Math.max(1, Math.ceil(resultados.value.length / tamanoPagina)))
const visibles = computed(() => resultados.value.slice((pagina.value - 1) * tamanoPagina, pagina.value * tamanoPagina))
const seleccionado = computed(() => resultados.value.find(f => f.id === seleccionadoId.value))
const pines = computed(() => {
  if (editor.value) return []
  const filasVisibles = [...visibles.value]
  if (seleccionado.value && !filasVisibles.some(f => f.id === seleccionado.value?.id)) {
    filasVisibles.push(seleccionado.value)
  }
  return filasVisibles.flatMap(f => f.pin ? [{ id: f.id, nombre: f.nombre, punto: f.pin }] : [])
})
const pinFormulario = computed(() => punto(form.lat, form.lon))

watch(vista, () => { seleccionadoId.value = null; busqueda.value = ''; pagina.value = 1 }, { flush: 'sync' })
watch(departamentoId, () => {
  if (!municipiosFiltrados.value.some(m => m.id === municipioId.value)) municipioId.value = null
}, { flush: 'sync' })
watch([municipioId, departamentoId], () => {
  if (!localidadesFiltradas.value.some(l => l.id === localidadId.value)) localidadId.value = null
}, { flush: 'sync' })
watch([busqueda, departamentoId, municipioId, localidadId], () => { pagina.value = 1 })
watch(paginas, total => { pagina.value = Math.min(pagina.value, total) })

const localidadMapa = computed(() => {
  if (editor.value) return editor.value.tipo === 'colonias' ? localidades.value.get(form.padreId ?? '') : undefined
  if (vista.value === 'colonias') return localidades.value.get(seleccionado.value?.padreId ?? localidadId.value ?? '')
  return undefined
})
const municipioMapa = computed(() => {
  if (editor.value?.tipo === 'localidades') return municipios.value.get(form.padreId ?? '')
  if (localidadMapa.value) return municipios.value.get(localidadMapa.value.municipio_id)
  if (!editor.value && seleccionado.value) {
    if (vista.value === 'municipios') return municipios.value.get(seleccionado.value.id)
    if (vista.value === 'localidades') return municipios.value.get(seleccionado.value.padreId)
  }
  return municipios.value.get(municipioId.value ?? '')
})
const limite = computed(() => {
  const municipio = municipioMapa.value
  const departamento = departamentos.value.get(municipio?.departamento_id ?? departamentoId.value ?? '') ?? ''
  const porDepartamento = (f: Feature) => normalizar(String(f.properties?.NAME_1 ?? '')) === normalizar(departamento)
  const municipal = municipio && limitesMunicipales.value.find(f =>
    porDepartamento(f) && normalizar(String(f.properties?.NAME_2 ?? '')) === normalizar(municipio.nombre))
  return municipal || limitesDepartamentales.value.find(porDepartamento)
})
const foco = computed(() => {
  if (editor.value?.id) return seleccionado.value?.pin
  if (!editor.value && seleccionado.value?.pin) return seleccionado.value.pin
  const lugar = localidadMapa.value
  const pinLocalidad = lugar && punto(lugar.lat, lugar.lon)
  if (pinLocalidad) return pinLocalidad
  const municipio = municipioMapa.value
  if (!limite.value && municipio) return punto(municipio.latitud ?? null, municipio.longitud ?? null) ?? undefined
  return undefined
})

async function cargar() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<Catalogo>(ruta)
    catalogo.value = {
      departamentos: data.departamentos.map(d => ({ ...d, id: String(d.id) })),
      municipios: data.municipios.map(m => ({ ...m, id: String(m.id), departamento_id: String(m.departamento_id) })),
      localidades: data.localidades.map(l => ({ ...l, id: String(l.id), municipio_id: String(l.municipio_id) })),
      colonias: data.colonias.map(c => ({ ...c, id: String(c.id), ciudade_id: String(c.ciudade_id) })),
    }
  } catch (e) {
    error.value = mensaje(e, 'No se pudo cargar el catálogo.')
  } finally {
    loading.value = false
  }
}

async function cargarLimites(archivo: string, destino: typeof limitesMunicipales) {
  try {
    const res = await fetch('/maps/' + archivo)
    if (res.ok) destino.value = ((await res.json()) as FeatureCollection).features
  } catch {
    // El mapa y los pines siguen disponibles si falla la capa de límites.
  }
}

onMounted(() => {
  void cargar()
  void cargarLimites('geo_mapa_municipios.json', limitesMunicipales)
  void cargarLimites('geo_mapa_departamentos.json', limitesDepartamentales)
})

function navegar(fila: Fila) {
  if (vista.value === 'municipios') {
    vista.value = 'localidades'
    departamentoId.value = fila.padreId
    municipioId.value = fila.id
  } else {
    vista.value = 'colonias'
    municipioId.value = fila.padreId
    localidadId.value = fila.id
  }
}

function abrirAlta(tipo: TipoAlta, padreId?: string) {
  errorGuardar.value = ''
  editor.value = { tipo }
  Object.assign(form, { nombre: '', tipo: 'Ciudad', padreId: padreId ?? (tipo === 'localidades' ? municipioId.value : localidadId.value), lat: '', lon: '' })
}

function abrirPin(fila: Fila) {
  if (vista.value === 'municipios') return
  seleccionadoId.value = fila.id
  errorGuardar.value = ''
  editor.value = { tipo: vista.value, id: fila.id, nombre: fila.nombre }
  Object.assign(form, { padreId: fila.padreId, lat: fila.pin?.[0].toString() ?? '', lon: fila.pin?.[1].toString() ?? '' })
}

function ubicar(coord: Punto) {
  if (guardando.value) return
  form.lat = coord[0].toFixed(7)
  form.lon = coord[1].toFixed(7)
}

function mensaje(e: unknown, fallback: string) {
  if (!axios.isAxiosError(e)) return fallback
  const detalle = e.response?.data?.message
  if (Array.isArray(detalle)) return detalle.join(' ')
  return typeof detalle === 'string' && detalle ? detalle : fallback
}

async function guardar() {
  const actual = editor.value
  if (!actual || guardando.value) return
  errorGuardar.value = ''
  const pin = pinFormulario.value
  if ((actual.id || form.lat.trim() || form.lon.trim()) && !pin) {
    errorGuardar.value = 'Ingresa una latitud y una longitud válidas o marca el punto en el mapa.'
    return
  }
  if (!actual.id && (!form.padreId || !form.nombre.trim())) {
    errorGuardar.value = 'Completa el nombre y selecciona el registro superior.'
    return
  }
  guardando.value = true
  const coords = pin ? { lat: pin[0], lon: pin[1] } : {}
  try {
    if (actual.id) {
      const { data } = await $api2.patch(ruta + '/' + actual.tipo + '/' + actual.id + '/pin', coords)
      const registro = catalogo.value[actual.tipo].find(r => r.id === actual.id)
      if (registro) Object.assign(registro, { lat: data.lat, lon: data.lon })
    } else {
      const payload = { nombre: form.nombre.trim(), padreId: form.padreId, ...coords }
      if (actual.tipo === 'localidades') {
        const { data } = await $api2.post<Localidad>(ruta + '/localidades', { ...payload, tipo: form.tipo })
        catalogo.value.localidades.push({ ...data, id: String(data.id), municipio_id: String(data.municipio_id) })
        vista.value = 'localidades'
        departamentoId.value = municipios.value.get(String(data.municipio_id))?.departamento_id ?? null
        municipioId.value = String(data.municipio_id)
        seleccionadoId.value = String(data.id)
      } else {
        const { data } = await $api2.post<Colonia>(ruta + '/colonias', payload)
        const padre = localidades.value.get(String(data.ciudade_id))
        catalogo.value.colonias.push({ ...data, id: String(data.id), ciudade_id: String(data.ciudade_id) })
        vista.value = 'colonias'
        departamentoId.value = municipios.value.get(padre?.municipio_id ?? '')?.departamento_id ?? null
        municipioId.value = padre?.municipio_id ?? null
        localidadId.value = String(data.ciudade_id)
        seleccionadoId.value = String(data.id)
      }
      busqueda.value = ''
      await nextTick()
      const indice = resultados.value.findIndex(f => f.id === seleccionadoId.value)
      pagina.value = Math.floor(Math.max(0, indice) / tamanoPagina) + 1
    }
    editor.value = null
  } catch (e) {
    errorGuardar.value = mensaje(e, 'No se pudo guardar el registro.')
  } finally {
    guardando.value = false
  }
}
</script>

<style scoped>
.page-header, .map-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.page-header { margin-bottom: 16px; }
h1 { font-size: clamp(1.65rem, 3vw, 2.15rem); letter-spacing: -.025em; }
h2 { font-size: 1.08rem; }
.page-header p, .map-heading p { color: rgba(var(--v-theme-on-surface), .7); font-size: .875rem; }
.workspace { display: grid; grid-template-columns: minmax(285px, .74fr) minmax(0, 1.5fr); gap: 16px; align-items: start; }
.panel { background: rgb(var(--v-theme-surface)); border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); border-radius: 16px; overflow: hidden; }
.map-heading { padding: 14px 16px; }
.results { max-height: 410px; overflow: auto; border-block: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.result { display: flex; align-items: center; padding-right: 8px; }
.result + .result { border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.result.selected, .result:hover { background: rgba(var(--v-theme-primary), .10); }
.result-name { min-width: 0; flex: 1; text-align: left; padding: 10px 14px; }
.result-name strong, .result-name span { display: block; overflow-wrap: anywhere; }
.result-name span { font-size: .8rem; color: rgba(var(--v-theme-on-surface), .7); }
.coordinates { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
@media (max-width: 850px) { .workspace { grid-template-columns: minmax(0, 1fr); } .results { max-height: 265px; } }
</style>
