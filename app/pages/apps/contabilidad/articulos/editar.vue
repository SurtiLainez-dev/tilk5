<template>
  <v-container fluid class="mx-auto pa-4" style="max-width: 1440px">
    <div class="d-flex align-center ga-3 mb-5">
      <v-avatar color="primary" variant="tonal" rounded="lg"><v-icon icon="mdi-package-variant-closed" /></v-avatar>
      <h1 class="text-h5 font-weight-bold">Editar artículos</h1>
    </div>
    <v-card variant="outlined" rounded="lg">
      <v-form class="d-flex align-start flex-wrap ga-3 pa-4" @submit.prevent="buscar">
        <v-text-field v-model="consulta" label="Buscar en el catálogo" prepend-inner-icon="mdi-magnify"
          placeholder="Artículo, proveedor, marca, modelo o código" variant="outlined" density="comfortable" hide-details clearable />
        <v-btn type="submit" color="primary" variant="tonal">Buscar</v-btn>
      </v-form>
      <v-alert v-if="errorLista" type="error" variant="tonal" class="ma-4">{{ errorLista }}</v-alert>
      <v-data-table-server :headers="columnas" :items="articulos" :items-length="total" :items-per-page="30"
        :page="pagina" :loading="cargando" item-value="id" :items-per-page-options="[30]"
        no-data-text="No se encontraron artículos." @update:page="cambiarPagina" @click:row="abrirFila">
        <template #item.accion="{ item }">
          <v-btn v-if="item.slug" icon="mdi-pencil-outline" variant="text" color="primary"
            :aria-label="'Editar ' + item.nombre_articulo" @click.stop="abrir(item.slug)" />
          <span v-else class="text-caption">Sin slug</span>
        </template>
      </v-data-table-server>
    </v-card>
    <Teleport to="body">
      <v-navigation-drawer v-if="panel" v-model="panel" location="right" temporary
        :width="Math.min(ancho, 900)" aria-label="Editar artículo">
        <v-toolbar density="comfortable" color="primary">
          <v-toolbar-title>Editar artículo</v-toolbar-title>
          <v-btn icon="mdi-close" aria-label="Cerrar" :disabled="guardando" @click="panel = false" />
        </v-toolbar>
        <v-progress-linear v-if="cargandoDetalle" indeterminate />
        <v-alert v-if="errorDetalle" type="error" variant="tonal" class="ma-4">{{ errorDetalle }}</v-alert>
        <v-form v-if="detalle" class="pa-4 pa-md-6" @submit.prevent="guardar">
          <h2 class="text-h6">{{ detalle.nombre_articulo }}</h2>
          <p class="text-medium-emphasis mb-5">Código de sistema {{ detalle.codigo_sistema }}</p>
          <v-row dense>
            <v-col v-for="[campo, etiqueta, limite] in textos" :key="campo" cols="12" sm="6">
              <v-text-field v-model="form[campo]" :label="etiqueta" :maxlength="limite" variant="outlined"
                density="comfortable" :disabled="guardando" />
            </v-col>
            <v-col v-for="[campo, etiqueta, opciones] in relaciones" :key="campo" cols="12" sm="6">
              <v-autocomplete v-model="form[campo]" :items="opciones" item-value="id" item-title="etiqueta"
                :label="etiqueta" variant="outlined" density="comfortable" :disabled="guardando" />
            </v-col>
            <v-col v-for="[campo, etiqueta] in cantidades" :key="campo" cols="12" sm="4">
              <v-text-field v-model="form[campo]" :label="etiqueta" type="number" min="0" :step="campo === 'precio_costo' ? 'any' : 1"
                variant="outlined" density="comfortable" :disabled="guardando" />
            </v-col>
            <v-col v-for="[campo, etiqueta] in indicadores" :key="campo" cols="12" sm="6">
              <v-switch v-model="form[campo]" :label="etiqueta" color="primary" density="compact" hide-details :disabled="guardando" />
            </v-col>
          </v-row>
          <v-textarea v-model="form.colores" label="Colores (JSON)" variant="outlined" density="comfortable"
            auto-grow rows="2" class="mt-4" :disabled="guardando" />
          <div class="d-flex justify-end ga-2">
            <v-btn variant="text" :disabled="guardando" @click="panel = false">Cancelar</v-btn>
            <v-btn type="submit" color="primary" :loading="guardando" :disabled="!hayCambios">Guardar cambios</v-btn>
          </div>
        </v-form>
      </v-navigation-drawer>
    </Teleport>
    <v-snackbar v-model="aviso" color="success">Artículo actualizado.</v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'
type Fila = { id: string; slug: string | null; nombre_articulo: string; codigo_sistema: string }
type Opcion = { id: string; nombre: string; proveedor?: string; familia?: string }
type Campo = string | number | boolean | null
type Detalle = Fila & Record<string, Campo>
const { $api2 } = useNuxtApp()
const ancho = useDisplay().width
const endpoint = 'contabilidad/inventario/articulos'
const columnas = [
  { title: 'Artículo', key: 'nombre_articulo' }, { title: 'Proveedor', key: 'proveedor' },
  { title: 'Marca', key: 'marca' }, { title: 'Modelo', key: 'modelo' },
  { title: 'Código de sistema', key: 'codigo_sistema' }, { title: 'Código de barras', key: 'codigo_barras' },
  { title: '', key: 'accion' },
].map(c => ({ ...c, sortable: false }))
const textos = [
  ['nombre_articulo', 'Nombre del artículo', 50], ['modelo', 'Modelo', 50],
  ['codigo_barras', 'Código de barras', 80], ['codigo_proveedor', 'Código del proveedor', 50],
  ['referencia_fabricante', 'Referencia del fabricante', 80], ['descripcion_corta', 'Descripción corta', 100],
] as const
const cantidades = [['precio_costo', 'Precio de costo'], ['stock_minimo', 'Stock mínimo'], ['stock_maximo', 'Stock máximo']] as const
const indicadores = [
  ['requiere_codigo_barra', 'Requiere código de barras'], ['genera_codigo_barra', 'Genera código de barras'],
  ['is_compuesto', 'Artículo compuesto'], ['is_motocicleta', 'Motocicleta'], ['is_online', 'Visible en línea'],
] as const
const consulta = ref('')
const aplicada = ref('')
const pagina = ref(1)
const total = ref(0)
const cargando = ref(false)
const errorLista = ref('')
const errorDetalle = ref('')
const articulos = ref<Fila[]>([])
const panel = ref(false)
const cargandoDetalle = ref(false)
const guardando = ref(false)
const aviso = ref(false)
const detalle = ref<Fila>()
type Catalogos = { marcas: Opcion[]; subfamilias: Opcion[] }
const catalogos = ref<Catalogos>()
const relaciones = computed(() => [
  ['marca_id', 'Marca y proveedor', (catalogos.value?.marcas ?? []).map(m => ({ id: String(m.id), etiqueta: [m.proveedor, m.nombre].filter(Boolean).join(' · ') }))],
  ['sub_familia_articulo_id', 'Familia y subfamilia', (catalogos.value?.subfamilias ?? []).map(s => ({ id: String(s.id), etiqueta: [s.familia, s.nombre].filter(Boolean).join(' · ') }))],
] as const)
const form = ref<Record<string, Campo>>({})
let inicial: Record<string, Campo> = {}
let solicitudLista = 0
let solicitudDetalle = 0
const hayCambios = computed(() => Object.entries(form.value).some(([campo, valor]) => valor !== inicial[campo]))

function mensaje(error: unknown, alternativo: string) {
  const valor = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message
  return typeof valor === 'string' ? valor : alternativo
}
async function cargar() {
  const solicitud = ++solicitudLista
  cargando.value = true
  errorLista.value = ''
  try {
    const { data } = await $api2.get<{ articulos: Fila[]; total: number }>(endpoint, { params: { q: aplicada.value, pagina: pagina.value } })
    if (solicitud !== solicitudLista) return
    articulos.value = data.articulos
    total.value = data.total
  } catch (error) {
    if (solicitud === solicitudLista) errorLista.value = mensaje(error, 'No se pudo cargar el catálogo.')
  } finally {
    if (solicitud === solicitudLista) cargando.value = false
  }
}
function buscar() {
  aplicada.value = consulta.value?.trim() || ''
  pagina.value = 1
  void cargar()
}
function cambiarPagina(nueva: number) {
  if (pagina.value === nueva) return
  pagina.value = nueva
  void cargar()
}
function abrirFila(_evento: Event, fila: { item: Fila }) {
  if (fila.item.slug) void abrir(fila.item.slug)
}
async function cargarOpciones() {
  if (catalogos.value) return
  const { data } = await $api2.get<Catalogos>(endpoint + '/opciones')
  catalogos.value = data
}
function llenar(data: Detalle) {
  const valores: Record<string, Campo> = {}
  for (const [campo] of textos) valores[campo] = String(data[campo] ?? '')
  for (const [campo] of cantidades) valores[campo] = String(data[campo] ?? '')
  for (const [campo] of indicadores) valores[campo] = Number(data[campo]) === 1
  for (const [campo] of relaciones.value) valores[campo] = String(data[campo] ?? '')
  valores.colores = data.colores == null ? '' : JSON.stringify(data.colores, null, 2)
  inicial = valores
  form.value = { ...valores }
  detalle.value = data
}
async function abrir(slug: string) {
  if (guardando.value) return
  const solicitud = ++solicitudDetalle
  detalle.value = undefined
  errorDetalle.value = ''
  panel.value = true
  cargandoDetalle.value = true
  try {
    const [{ data }] = await Promise.all([$api2.get<Detalle>(endpoint + '/' + encodeURIComponent(slug)), cargarOpciones()])
    if (solicitud === solicitudDetalle && panel.value) llenar(data)
  } catch (error) {
    if (solicitud === solicitudDetalle) errorDetalle.value = mensaje(error, 'No se pudo abrir el artículo.')
  } finally {
    if (solicitud === solicitudDetalle) cargandoDetalle.value = false
  }
}
async function guardar() {
  const slug = detalle.value?.slug
  if (!slug || guardando.value || !hayCambios.value) return
  guardando.value = true
  errorDetalle.value = ''
  try {
    const cambios: Record<string, unknown> = Object.fromEntries(Object.entries(form.value).filter(([campo, valor]) => valor !== inicial[campo]))
    for (const [campo] of cantidades) {
      if (campo in cambios) cambios[campo] = cambios[campo] === '' || cambios[campo] == null ? null : Number(cambios[campo])
    }
    if ('colores' in cambios) cambios.colores = cambios.colores ? JSON.parse(String(cambios.colores)) : null
    const { data } = await $api2.patch<Detalle>(endpoint + '/' + encodeURIComponent(slug), cambios)
    llenar(data)
    aviso.value = true
    void cargar()
  } catch (error) {
    errorDetalle.value = error instanceof SyntaxError ? 'Escribe los colores como JSON válido.' : mensaje(error, 'No se pudo actualizar el artículo.')
  } finally {
    guardando.value = false
  }
}
onMounted(cargar)
</script>
