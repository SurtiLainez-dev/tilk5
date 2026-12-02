<script setup lang="ts">
import { etiquetasGarantia, errorPolitica, usePoliticasGarantia, type BloqueGarantia, type OpcionGarantia, type TipoBloque } from '~/composables/sac/usePoliticasGarantia'
import ConstanciasGarantia from '~/components/sac/politicas/ConstanciasGarantia.vue'

interface Politica { id: string; cod: string; nombre: string; proveedor: string; publicadas: number }
interface Version {
  id: string; numero: number; meses: number; aplica_desde: string; estado: string;
  nombre: string; pdf_proveedor: string | null; contenido: BloqueGarantia[]
}
interface Detalle {
  data: Politica & { proveedor_id: string; contacto_id: string; pdf_proveedor: string; tiempo_vigencia: string;
    pasos_solicitar_garantia?: unknown; recomendaciones?: unknown; contenido_articulo?: unknown; no_aplica_garantia?: unknown; biblioteca_files?: unknown };
  articulos: OpcionGarantia[];
  versiones: Version[];
}

const api = usePoliticasGarantia()
const route = useRoute()
const tab = ref('politicas')
const lista = ref<Politica[]>([])
const buscar = ref('')
const buscarProveedor = ref('')
const buscarArticulo = ref('')
const proveedores = ref<OpcionGarantia[]>([])
const opciones = ref<{ contactos: OpcionGarantia[]; articulos: OpcionGarantia[] }>({ contactos: [], articulos: [] })
const ocupado = ref(false)
const error = ref('')
const aviso = ref('')
const editor = ref(false)
const actual = ref<Detalle>()
const seleccionado = ref<Version>()
const plantilla = ref('')
const bloquesCopiados = ref<TipoBloque[]>(['PASO', 'CUIDADO'])
const tipos = Object.keys(etiquetasGarantia) as TipoBloque[]
const hoy = () => new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Tegucigalpa'}).format(new Date())
const vacio = () => ({ nombre: '', proveedor_id: '', contacto_id: '', meses: 12, aplica_desde: hoy(), pdf_proveedor: '', bloques: [] as BloqueGarantia[], articulos: [] as OpcionGarantia[] })
const form = ref(vacio())

async function ejecutar(accion: () => Promise<void>) {
  if (ocupado.value) return
  ocupado.value = true
  error.value = ''
  try { await accion() } catch (causa) { error.value = errorPolitica(causa) } finally { ocupado.value = false }
}

async function cargar() {
  lista.value = (await api.get<{ data: Politica[] }>('', { buscar: buscar.value })).data
}
async function cargarProveedores() {
  proveedores.value = (await api.get<{ data: OpcionGarantia[] }>('/proveedores', { buscar: buscarProveedor.value })).data
}
async function cargarOpciones() {
  opciones.value = form.value.proveedor_id
    ? await api.get('/proveedores/' + form.value.proveedor_id + '/opciones', { buscar: buscarArticulo.value })
    : { contactos: [], articulos: [] }
}
function textoLegado(valor: unknown): string[] {
  try { if (typeof valor === 'string') valor = JSON.parse(valor) } catch { return [String(valor)] }
  return Array.isArray(valor) ? valor.filter((item): item is string => typeof item === 'string' && !!item.trim()) : []
}
function abrir(detalle?: Detalle, duplicar = false) {
  aviso.value = ''
  actual.value = duplicar ? undefined : detalle
  seleccionado.value = undefined
  const v = detalle?.versiones[0]
  const anteriores = detalle?.data
  const bloquesLegados = anteriores ? ([
    ['PASO', anteriores.pasos_solicitar_garantia], ['CUIDADO', anteriores.recomendaciones],
    ['INCLUYE', anteriores.contenido_articulo], ['EXCLUYE', anteriores.no_aplica_garantia],
  ] as const).flatMap(([tipo, valor]) => textoLegado(valor).map(texto => ({ tipo, texto, imagenes: [] }))) : []
  form.value = {
    ...vacio(), nombre: duplicar ? (anteriores?.nombre ?? '') + ' (copia)' : anteriores?.nombre ?? '',
    proveedor_id: anteriores?.proveedor_id ?? '', contacto_id: anteriores?.contacto_id ?? '',
    meses: v?.meses ?? 12, aplica_desde: v?.estado === 'BORRADOR' && !duplicar ? v.aplica_desde : hoy(),
    pdf_proveedor: v?.pdf_proveedor || anteriores?.pdf_proveedor || '',
    bloques: structuredClone(v?.contenido ?? bloquesLegados),
    articulos: duplicar ? [] : [...(detalle?.articulos ?? [])],
  }
  if (anteriores && !proveedores.value.some(item => item.id === anteriores.proveedor_id)) {
    proveedores.value.push({ id: anteriores.proveedor_id, nombre: anteriores.proveedor })
  }
  editor.value = true
  buscarArticulo.value = ''
}
async function editar(id: string, duplicar = false) {
  abrir(await api.get<Detalle>('/' + id), duplicar)
  await cargarOpciones()
}
async function copiarSecciones() {
  if (!plantilla.value) return
  const origen = await api.get<Detalle>('/' + plantilla.value)
  const version = origen.versiones[0]
  if (!version) { aviso.value = 'La política seleccionada todavía no tiene secciones en el formato nuevo.'; return }
  form.value.bloques.push(...structuredClone(version.contenido.filter(b => bloquesCopiados.value.includes(b.tipo))))
  aviso.value = 'Se copiaron las secciones seleccionadas.'
}
async function guardar(publicar: boolean) {
  const p = form.value
  const ruta = actual.value ? '/' + actual.value.data.id : ''
  const res = await api.post<{ id: string }>(ruta, {
    nombre: p.nombre, proveedor_id: p.proveedor_id, contacto_id: p.contacto_id,
    meses: Number(p.meses), aplica_desde: p.aplica_desde, pdf_proveedor: p.pdf_proveedor,
    contenido: p.bloques.map(({ tipo, texto, imagenes }) => ({ tipo, texto, imagenes })),
    articulos: p.articulos.map(a => a.id), publicar,
  })
  await cargar()
  await editar(res.id)
  aviso.value = publicar ? 'Versión publicada.' : 'Borrador guardado.'
}
function moverDetalle(indice: number, direccion: -1 | 1) {
  const bloques = form.value.bloques
  const actual = bloques[indice]
  if (!actual) return
  const destino = bloques.findIndex((bloque, posicion) => direccion === 1 && posicion > indice && bloque.tipo === actual.tipo)
  const anterior = bloques.slice(0, indice).map(bloque => bloque.tipo).lastIndexOf(actual.tipo)
  const destinoFinal = direccion === 1 ? destino : anterior
  const vecino = bloques[destinoFinal]
  if (!vecino) return
  bloques[destinoFinal] = actual
  bloques[indice] = vecino
}

async function adjuntar(event: Event, bloque: BloqueGarantia) {
  const input = event.target as HTMLInputElement
  const archivo = input.files?.[0]
  input.value = ''
  if (!archivo) return
  const datos = new FormData()
  datos.append('archivo', archivo)
  const imagen = await api.subir<{ key: string; url: string }>('/imagenes', datos)
  bloque.imagenes.push(imagen.key)
  ;(bloque.archivos ??= []).push(imagen)
}
onMounted(() => ejecutar(async () => {
  await Promise.all([cargar(), cargarProveedores()])
  if (route.query.nueva === '1') abrir()
}))
watch(() => route.query.nueva, valor => { if (valor === '1' && !ocupado.value) abrir() })
</script>

<template>
  <section class="politicas-page">
    <header class="page-heading">
      <div class="heading-icon"><v-icon icon="mdi-shield-check-outline" /></div>
      <h1>Políticas de garantía</h1>
    </header>
    <v-tabs v-model="tab" color="primary" class="page-tabs">
      <v-tab value="politicas">Políticas</v-tab>
      <v-tab value="constancias">Constancias por venta</v-tab>
    </v-tabs>
    <v-alert v-if="error && (!editor || tab === 'constancias')" type="error" variant="tonal" class="mb-3">{{ error }}</v-alert>
    <v-alert v-if="aviso && (!editor || tab === 'constancias')" type="success" variant="tonal" class="mb-3">{{ aviso }}</v-alert>
    <ConstanciasGarantia v-if="tab === 'constancias'" />
    <template v-else-if="!editor">
      <div class="list-toolbar mb-4">
        <v-text-field v-model="buscar" label="Nombre, proveedor o código" variant="outlined" density="compact" hide-details @keydown.enter="ejecutar(cargar)" />
        <v-btn variant="outlined" :loading="ocupado" @click="ejecutar(cargar)">Buscar</v-btn>
        <v-btn color="primary" prepend-icon="mdi-plus" :disabled="ocupado" @click="abrir()">Nueva política</v-btn>
      </div>
      <v-alert v-if="!ocupado && !lista.length" type="info" variant="tonal">No hay políticas que coincidan.</v-alert>
      <v-card v-for="item in lista" :key="item.id" flat class="policy-panel mb-2">
        <div class="d-flex flex-wrap justify-space-between align-center ga-2">
          <div><strong>{{ item.nombre }}</strong><p class="text-body-2">{{ item.cod }} · {{ item.proveedor }} · {{ Number(item.publicadas) }} versiones publicadas</p></div>
          <div><v-btn variant="text" :disabled="ocupado" @click="ejecutar(() => editar(item.id))">Ver y editar</v-btn><v-btn variant="text" :disabled="ocupado" @click="ejecutar(() => editar(item.id, true))">Duplicar</v-btn></div>
        </div>
      </v-card>
    </template>

    <template v-else>
      <div class="editor-heading">
        <v-btn variant="text" prepend-icon="mdi-arrow-left" :disabled="ocupado" @click="editor = false; aviso = ''; error = ''">Volver al listado</v-btn>
        <h2>{{ actual ? `Editar política · ${actual.data.cod}` : 'Nueva política' }}</h2>
      </div>

      <v-defaults-provider :defaults="{ VTextField: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto' }, VSelect: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto' }, VTextarea: { variant: 'outlined', density: 'comfortable' } }">
      <div class="editor-grid">
      <v-card class="policy-panel" flat>
        <h3 class="panel-heading"><v-icon icon="mdi-file-document-outline" /> Datos de la política</h3>
        <div class="politica-grid">
          <v-text-field v-model="form.nombre" class="field-wide" label="Nombre de la política" maxlength="150" />
            <div v-if="!actual" class="search-row field-wide">
              <v-text-field v-model="buscarProveedor" label="Buscar proveedor" density="compact" hide-details @keydown.enter="ejecutar(cargarProveedores)" />
              <v-btn variant="outlined" :disabled="ocupado" @click="ejecutar(cargarProveedores)">Buscar</v-btn>
            </div>
            <v-select v-model="form.proveedor_id" :items="proveedores" item-title="nombre" item-value="id" label="Proveedor" :readonly="!!actual"
              @update:model-value="form.contacto_id = ''; form.articulos = []; ejecutar(cargarOpciones)" />
          <v-select v-model="form.contacto_id" :items="opciones.contactos" item-title="nombre" item-value="id" label="Contacto del proveedor" :disabled="!form.proveedor_id" />
          <v-text-field v-model.number="form.meses" type="number" min="1" max="240" label="Duración en meses" />
          <v-text-field v-model="form.aplica_desde" type="date" label="Aplica a ventas desde" />
          <v-text-field v-model="form.pdf_proveedor" class="field-wide" type="url" label="URL del PDF del proveedor" maxlength="255" />
        </div>
      </v-card>
      <v-card class="policy-panel" flat>
        <h3 class="panel-heading"><v-icon icon="mdi-package-variant-closed" /> Artículos del proveedor</h3>
        <p v-if="!form.proveedor_id" class="text-medium-emphasis text-body-2 mb-3">Selecciona un proveedor para buscar sus artículos.</p>
        <div class="search-row">
          <v-text-field v-model="buscarArticulo" label="Nombre, modelo o código" density="compact" hide-details :disabled="!form.proveedor_id" @keydown.enter="ejecutar(cargarOpciones)" />
          <v-btn variant="outlined" :disabled="!form.proveedor_id || ocupado" @click="ejecutar(cargarOpciones)">Buscar</v-btn>
        </div>
        <v-select class="mt-3" :items="opciones.articulos" item-title="nombre" return-object label="Agregar artículo" :model-value="null" :disabled="!form.proveedor_id"
          @update:model-value="item => { if (item && !form.articulos.some(a => a.id === item.id)) form.articulos.push(item) }" />
        <div v-if="form.articulos.length" class="d-flex flex-wrap ga-2 mt-3">
          <v-chip v-for="a in form.articulos" :key="a.id" :closable="!actual?.versiones.some(v => v.estado === 'PUBLICADA')" @click:close="form.articulos = form.articulos.filter(item => item.id !== a.id)">{{ a.nombre }}</v-chip>
        </div>
      </v-card>
      </div>

      <v-card class="policy-panel" flat>
        <h3 class="panel-heading"><v-icon icon="mdi-format-list-checks" /> Condiciones y ejemplos</h3>
        <div class="copy-panel">
        <div class="politica-grid">
          <v-select v-model="plantilla" :items="lista" item-title="nombre" item-value="id" label="Copiar desde otra política" />
          <v-select v-model="bloquesCopiados" :items="tipos.map(value => ({ value, title: etiquetasGarantia[value] }))" multiple label="Secciones a copiar" />
        </div>
        <v-btn variant="outlined" :disabled="!plantilla || ocupado" @click="ejecutar(copiarSecciones)">Copiar secciones</v-btn>
        </div>
        <section v-for="tipo in tipos" :key="tipo" class="condition-group">
          <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-2">
            <h4>{{ etiquetasGarantia[tipo] }}</h4>
            <v-btn size="small" variant="text" prepend-icon="mdi-plus" @click="form.bloques.push({ tipo, texto: '', imagenes: [], archivos: [] })">Agregar detalle</v-btn>
          </div>
          <template v-for="(bloque, indice) in form.bloques" :key="indice">
            <div v-if="bloque.tipo === tipo" class="pa-3 mb-2 rounded-lg border">
              <v-textarea v-model="bloque.texto" label="Detalle" rows="2" auto-grow maxlength="3000" hide-details />
              <div class="d-flex flex-wrap ga-2 mt-2">
                <div v-for="imagen in bloque.archivos" :key="imagen.key">
                  <a :href="imagen.url" target="_blank" rel="noopener noreferrer"><img :src="imagen.url" alt="Ejemplo de la condición" class="politica-foto"></a>
                  <v-btn size="small" variant="text" icon="mdi-close" aria-label="Quitar imagen" @click="bloque.archivos = bloque.archivos?.filter(a => a.key !== imagen.key); bloque.imagenes = bloque.imagenes.filter(key => key !== imagen.key)" />
                </div>
              </div>
              <div class="d-flex flex-wrap align-center justify-space-between ga-2 mt-2">
                <label v-if="bloque.imagenes.length < 8" class="text-body-2">Adjuntar imagen <input type="file" accept="image/jpeg,image/png,image/webp" :disabled="ocupado" @change="ejecutar(() => adjuntar($event, bloque))"></label>
                <v-btn size="small" variant="text" icon="mdi-arrow-up" aria-label="Mover detalle hacia arriba" :disabled="ocupado || !form.bloques.slice(0, indice).some(item => item.tipo === tipo)" @click="moverDetalle(indice, -1)" />
                <v-btn size="small" variant="text" icon="mdi-arrow-down" aria-label="Mover detalle hacia abajo" :disabled="ocupado || !form.bloques.slice(indice + 1).some(item => item.tipo === tipo)" @click="moverDetalle(indice, 1)" />
                <v-btn size="small" color="error" variant="text" :disabled="ocupado" @click="form.bloques.splice(indice, 1)">Quitar detalle</v-btn>
              </div>
            </div>
          </template>
        </section>
      </v-card>

      <v-card v-if="actual" class="policy-panel" flat>
        <h2 class="text-h6 mb-2">Versiones guardadas</h2>
        <v-btn v-for="v in actual.versiones" :key="v.id" size="small" variant="tonal" class="ma-1" @click="seleccionado = v">V{{ v.numero }} · {{ v.estado }} · {{ v.aplica_desde }}</v-btn>
        <div v-if="seleccionado" class="mt-3">
          <strong>{{ seleccionado.nombre }} · {{ seleccionado.meses }} meses</strong>
          <p v-for="(b, i) in seleccionado.contenido" :key="i" class="mt-2"><strong>{{ etiquetasGarantia[b.tipo] }}</strong> · {{ b.texto }}</p>
        </div>
        <details v-if="!actual.versiones.length" class="mt-3">
          <summary>Consultar datos anteriores</summary>
          <p class="my-2">{{ actual.data.tiempo_vigencia }}</p>
          <pre class="legacy">{{ JSON.stringify({ pasos: actual.data.pasos_solicitar_garantia, cuidados: actual.data.recomendaciones, cobertura: actual.data.contenido_articulo, exclusiones: actual.data.no_aplica_garantia, archivos: actual.data.biblioteca_files }, null, 2) }}</pre>
        </details>
      </v-card>
      </v-defaults-provider>
      <div class="editor-actions">
        <v-alert v-if="error" type="error" variant="tonal" density="compact" class="editor-feedback">{{ error }}</v-alert>
        <v-alert v-if="aviso" type="success" variant="tonal" density="compact" class="editor-feedback">{{ aviso }}</v-alert>
        <v-btn variant="outlined" :loading="ocupado" @click="ejecutar(() => guardar(false))">Guardar borrador</v-btn>
        <v-btn color="primary" variant="flat" :loading="ocupado" @click="ejecutar(() => guardar(true))">Publicar versión</v-btn>
      </div>
    </template>
  </section>
</template>

<style scoped>
.politicas-page {
  max-width: 1280px;
  margin-inline: auto;
  padding: clamp(12px, 3vw, 32px);
  --policy-border: rgba(var(--v-theme-on-surface), .12);
}
.page-heading, .panel-heading { display: flex; align-items: center; gap: 12px; }
.page-heading h1 { font-size: clamp(1.35rem, 3vw, 2rem); line-height: 1.2; }
.heading-icon {
  display: grid;
  place-items: center;
  flex: 0 0 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(var(--v-theme-primary), .12);
  color: rgb(var(--v-theme-primary));
}
.page-tabs { margin: 12px 0 20px; border-bottom: 1px solid var(--policy-border); }
.politicas-page :deep(.v-btn) { text-transform: none; letter-spacing: normal; }
.editor-heading { margin-bottom: 16px; }
.editor-heading h2 { font-size: clamp(1.25rem, 2.6vw, 1.65rem); overflow-wrap: anywhere; }
.editor-grid { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 16px; }
.policy-panel { min-width: 0; padding: clamp(14px, 2vw, 24px); margin-bottom: 16px; border: 1px solid var(--policy-border); border-radius: 14px; }
.panel-heading { font-size: 1.05rem; margin-bottom: 16px; }
.panel-heading :deep(.v-icon) { color: rgb(var(--v-theme-primary)); }
.politica-grid { display: grid; align-items: start; gap: 12px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.field-wide { grid-column: 1 / -1; }
.search-row, .list-toolbar { display: grid; gap: 8px; align-items: center; grid-template-columns: minmax(0, 1fr) auto; }
.list-toolbar { grid-template-columns: minmax(0, 1fr) auto auto; }
.copy-panel { padding: 14px; border-radius: 10px; background: rgba(var(--v-theme-on-surface), .04); }
.copy-panel > .v-btn { margin-top: 12px; }
.condition-group { border-top: 1px solid var(--policy-border); padding-top: 12px; margin-top: 12px; }
.condition-group input[type=file] { display: block; max-width: 100%; }
.policy-panel :deep(.v-chip) { max-width: 100%; }
.editor-actions {
  position: sticky;
  bottom: 0;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 0 calc(10px + env(safe-area-inset-bottom));
  background: rgb(var(--v-theme-surface));
  border-top: 1px solid var(--policy-border);
}
.editor-feedback { flex: 0 0 100%; }
@media (max-width: 960px) {
  .editor-grid { grid-template-columns: minmax(0, 1fr); gap: 0; }
}
@media (max-width: 600px) {
  .politica-grid { grid-template-columns: minmax(0, 1fr); }
  .list-toolbar { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .list-toolbar :deep(.v-input) { grid-column: 1 / -1; }
  .editor-actions > .v-btn { flex: 1 1 auto; }
  .page-tabs :deep(.v-tab) { padding-inline: 10px; font-size: .8rem; }
}
.politica-foto { width:90px; height:70px; object-fit:cover; border-radius:6px; }
.legacy { white-space:pre-wrap; overflow-wrap:anywhere; }
</style>
