<template>
  <section class="tk-contenido" :class="{ 'tk-lector': manualId }">
    <header v-if="!manualId" class="tk-barra">
      <h3>{{ esForo ? 'Comunicados del equipo' : 'Manuales de trabajo' }}</h3>
      <v-btn v-if="esAdmin" prepend-icon="mdi-plus" color="primary" @click="iniciarPublicacion()">
        {{ esForo ? 'Nuevo comunicado' : 'Nuevo manual' }}
      </v-btn>
    </header>
    <v-alert v-if="error && !editando" type="error" variant="tonal" class="my-3">{{ error }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate />
    <template v-if="detalle">
      <v-btn v-if="manualId" variant="text" prepend-icon="mdi-arrow-left" to="/apps/tk?contenido=MANUAL">Volver a manuales</v-btn>
      <v-btn v-else variant="text" prepend-icon="mdi-arrow-left" @click="volver">Volver</v-btn>
      <div class="tk-barra">
        <h1 v-if="manualId" class="text-h4 font-weight-bold">{{ detalle.titulo }}</h1>
        <h2 v-else>{{ detalle.titulo }}</h2>
        <div v-if="!esForo" class="d-flex flex-wrap ga-2">
          <v-btn v-if="!manualId" variant="text" prepend-icon="mdi-open-in-new" :to="enlaceManual">
            Abrir en página completa
          </v-btn>
          <v-btn variant="tonal" prepend-icon="mdi-link-variant" @click="copiarEnlace">Copiar enlace</v-btn>
        </div>
        <v-btn v-if="esAdmin && detalle.puede_ampliar" variant="tonal" prepend-icon="mdi-plus"
            @click="iniciarPublicacion(detalle.id)">Añadir páginas</v-btn>
      </div>
      <p v-if="detalle.autor" class="text-caption mb-3">{{ detalle.autor }}</p>
      <div v-if="!esForo && diapositivas.length" class="tk-barra mb-3">
        <v-btn-toggle v-model="lectura" mandatory density="comfortable" color="primary">
          <v-btn value="manual">Manual</v-btn>
          <v-btn value="diapositivas">Diapositivas</v-btn>
        </v-btn-toggle>
        <div v-if="lectura === 'diapositivas'" class="tk-barra" aria-label="Navegar diapositivas">
          <v-btn icon="mdi-chevron-left" variant="text" aria-label="Anterior" :disabled="diapositiva === 0" @click="diapositiva--" />
          <span aria-live="polite">{{ diapositiva + 1 }} de {{ diapositivas.length }}</span>
          <v-btn icon="mdi-chevron-right" variant="text" aria-label="Siguiente" :disabled="diapositiva >= diapositivas.length - 1" @click="diapositiva++" />
        </div>
      </div>
      <article v-for="pagina in paginasVisibles" :key="pagina.id"
          :class="['tk-pagina', { 'tk-diapositiva': lectura === 'diapositivas' }]">
        <h3 v-if="!esForo">{{ pagina.titulo }}</h3>
        <div class="tk-html" v-html="htmlPagina(pagina)" />
        <v-btn v-for="archivo in pagina.archivos.filter(a => !a.mime.startsWith('image/'))" :key="archivo.id"
            variant="text" prepend-icon="mdi-paperclip" @click="descargar(archivo)">{{ archivo.nombre }}</v-btn>
      </article>
      <p v-if="!detalle.paginas.length" class="tk-texto">{{ detalle.contenido }}</p>
      <section class="tk-comentarios">
        <h3>Comentarios</h3>
        <article v-for="respuesta in detalle.respuestas" :key="respuesta.id" class="tk-respuesta">
          <strong>{{ respuesta.autor || 'Usuario' }}</strong>
          <p class="tk-texto">{{ respuesta.mensaje }}</p>
          <template v-for="archivo in respuesta.archivos" :key="archivo.id">
            <img v-if="archivo.mime.startsWith('image/') && urls[archivo.id]" :src="urls[archivo.id]" :alt="archivo.nombre" />
            <v-btn v-else variant="text" prepend-icon="mdi-paperclip" @click="descargar(archivo)">{{ archivo.nombre }}</v-btn>
          </template>
        </article>
        <v-btn v-if="hayRespuestas" variant="text" @click="masRespuestas">Más comentarios</v-btn>
        <form class="mt-3" @submit.prevent="responder">
          <v-textarea v-model="mensaje" label="Escribe un comentario" maxlength="4000" rows="3" />
          <TkSelectorAudiencia :key="detalle.id" v-model="menciones" label="Mencionar a alguien" :tipo="tipo" :id="detalle.id" />
          <div class="tk-barra">
            <v-btn variant="tonal" prepend-icon="mdi-paperclip" :loading="subiendo" @click="elegir('comentario')">Adjuntar</v-btn>
            <v-btn type="submit" color="primary" :loading="guardando" :disabled="!mensaje.trim() || subiendo">Comentar</v-btn>
          </div>
          <v-chip v-for="a in adjuntosComentario" :key="a.id" closable class="ma-1"
              @click:close="adjuntosComentario = adjuntosComentario.filter(item => item.id !== a.id)">{{ a.nombre }}</v-chip>
        </form>
      </section>
    </template>
    <template v-else-if="!manualId">
      <form v-if="!esForo" class="tk-busqueda" @submit.prevent="buscarManuales">
        <v-text-field v-model="busqueda" label="Buscar manual por título" maxlength="160"
            density="comfortable" variant="outlined" hide-details />
        <v-btn type="submit" :disabled="cargando" variant="tonal" prepend-icon="mdi-magnify">Buscar</v-btn>
      </form>
      <v-list v-if="entradas.length">
        <v-list-item v-for="entrada in entradas" :key="entrada.id" :title="entrada.titulo" :subtitle="entrada.autor"
            :prepend-icon="esForo ? 'mdi-bullhorn-outline' : 'mdi-book-open-page-variant-outline'" @click="abrir(entrada.id)" />
      </v-list>
      <p v-else-if="!cargando && !error" class="my-4">{{ esForo ? 'Aún no hay comunicados para ti.' : filtro ? 'No se encontraron manuales.' : 'Aún no hay manuales para ti.' }}</p>
      <v-btn v-if="hayEntradas" variant="text" :loading="cargando" @click="cargar(true)">Ver más</v-btn>
    </template>

    <input ref="selector" type="file" :accept="modoArchivo === 'imagen' ? 'image/png,image/jpeg,image/webp' : aceptados"
        hidden @change="subirArchivo" />
    <v-dialog v-model="editando" :fullscreen="!esForo" :max-width="esForo ? 920 : undefined"
        :persistent="guardando || subiendo" scrollable>
      <v-card :class="{ 'tk-manual-editor': !esForo }"
          :title="ampliando ? 'Añadir páginas' : esForo ? 'Nuevo comunicado' : 'Nuevo manual'">
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-3">{{ error }}</v-alert>
          <v-text-field v-if="!ampliando" v-model="titulo" maxlength="160" label="Título de la publicación" />
          <v-select v-if="!ampliando && !esForo" v-model="visibilidad" :items="opcionesVisibilidad"
              label="Visibilidad" persistent-hint
              :hint="visibilidad === 'PUBLICO' ? 'Cualquier usuario con acceso a TK puede buscar y abrir este manual.' : 'Selecciona quién puede abrir este manual.'" />
          <TkSelectorAudiencia v-if="!ampliando && (esForo || visibilidad === 'PRIVADO')" v-model="usuarios" label="Usuarios con acceso" />
          <TkSelectorAudiencia v-if="esForo" v-model="grupos" label="Grupos con acceso" grupos />
          <div v-for="(pagina, indice) in borrador" :key="pagina.clave" class="tk-pagina">
            <div v-if="!esForo" class="tk-barra mb-2">
              <strong>Página {{ indice + 1 }}</strong>
              <div>
                <v-btn icon="mdi-chevron-up" size="small" variant="text" aria-label="Subir página" :disabled="indice === 0 || subiendo" @click="mover(indice, -1)" />
                <v-btn icon="mdi-chevron-down" size="small" variant="text" aria-label="Bajar página" :disabled="indice === borrador.length - 1 || subiendo" @click="mover(indice, 1)" />
                <v-btn icon="mdi-delete-outline" size="small" variant="text" aria-label="Quitar página" :disabled="borrador.length === 1 || subiendo" @click="borrador.splice(indice, 1)" />
              </div>
            </div>
            <v-text-field v-if="!esForo" v-model="pagina.titulo" maxlength="160" label="Título de la página" />
            <ClientOnly>
              <TkEditor :ref="el => registrarEditor(pagina.clave, el)" v-model="pagina.cuerpo" @imagen="elegir('imagen', pagina.clave)" />
            </ClientOnly>
            <div class="tk-barra pt-2">
              <v-switch v-if="!esForo" v-model="pagina.diapositiva" label="Mostrar también como diapositiva" density="compact" hide-details />
              <v-btn variant="text" prepend-icon="mdi-paperclip" :loading="subiendo" @click="elegir('documento', pagina.clave)">Adjuntar documento</v-btn>
            </div>
            <v-chip v-for="a in pagina.archivos.filter(a => !a.mime.startsWith('image/'))" :key="a.id" closable class="ma-1"
                @click:close="pagina.archivos = pagina.archivos.filter(item => item.id !== a.id)">{{ a.nombre }}</v-chip>
          </div>
          <v-btn v-if="!esForo" variant="tonal" prepend-icon="mdi-plus" class="mt-3" :disabled="borrador.length >= 30" @click="agregarPagina">Añadir página</v-btn>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="guardando || subiendo" @click="editando = false">Cancelar</v-btn>
          <v-btn color="primary" variant="flat" :loading="guardando"
              :disabled="!puedePublicar || subiendo" @click="publicar">{{ ampliando ? 'Guardar páginas' : 'Publicar' }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import TkEditor from './TkEditor.vue'
import TkSelectorAudiencia from './TkSelectorAudiencia.vue'
import { useUiStore } from '~/store/ui'

interface Persona { id: string; nombre: string }
interface Archivo { id: string; nombre: string; mime: string }
interface Entrada { id: string; titulo: string; autor: string | null }
interface Pagina { id: string; titulo: string; cuerpo: string; diapositiva: number | boolean; archivos: Archivo[] }
interface Respuesta { id: string; autor: string | null; mensaje: string; archivos: Archivo[] }
interface Detalle extends Entrada { contenido: string; paginas: Pagina[]; respuestas: Respuesta[]; puede_ampliar?: boolean }
interface Borrador { clave: number; titulo: string; cuerpo: string; diapositiva: boolean; archivos: Archivo[] }

const props = defineProps<{ tipo: 'FORO' | 'MANUAL'; esAdmin?: boolean; solicitudCreacion?: number; manualId?: string }>()
const { $api2 } = useNuxtApp()
const actual = useRoute()
const esForo = computed(() => props.tipo === 'FORO')
const ruta = computed(() => 'tk/contenido/' + props.tipo)
const entradas = ref<Entrada[]>([])
const detalle = ref<Detalle | null>(null)
const enlaceManual = computed(() => '/apps/tk/manuales/' + encodeURIComponent(detalle.value?.id ?? ''))
const ui = useUiStore()
async function copiarEnlace() {
  try {
    await navigator.clipboard.writeText(new URL(enlaceManual.value, window.location.origin).href)
    ui.notify('Enlace del manual copiado.', 'success')
  } catch {
    ui.notify('No se pudo copiar. Puedes copiar el enlace desde la barra de direcciones de la página completa.', 'error')
  }
}
const error = ref('')
const titulo = ref('')
const busqueda = ref('')
const filtro = ref('')
const visibilidad = ref<'PUBLICO' | 'PRIVADO'>('PRIVADO')
const opcionesVisibilidad = [
  { title: 'Privado', value: 'PRIVADO' },
  { title: 'Público', value: 'PUBLICO' },
]
const mensaje = ref('')
const usuarios = ref<Persona[]>([])
const grupos = ref<Persona[]>([])
const menciones = ref<Persona[]>([])
const editando = ref(false)
const ampliando = ref<string>()
const puedePublicar = computed(() => ampliando.value
  ? borrador.value.every(p => p.titulo.trim())
  : Boolean(titulo.value.trim() && (esForo.value
      ? usuarios.value.length || grupos.value.length
      : visibilidad.value === 'PUBLICO' || usuarios.value.length)))
const cargando = ref(false)
const guardando = ref(false)
const subiendo = ref(false)
const hayEntradas = ref(false)
const hayRespuestas = ref(false)
const lectura = ref<'manual' | 'diapositivas'>('manual')
const diapositiva = ref(0)
const diapositivas = computed(() => detalle.value?.paginas.filter(p => Boolean(p.diapositiva)) ?? [])
const paginasVisibles = computed(() => lectura.value === 'diapositivas' ? diapositivas.value.slice(diapositiva.value, diapositiva.value + 1) : detalle.value?.paginas ?? [])
const urls = ref<Record<string, string>>({})
const adjuntosComentario = ref<Archivo[]>([])
const selector = ref<HTMLInputElement>()
const modoArchivo = ref<'imagen' | 'documento' | 'comentario'>('comentario')
const aceptados = '.png,.jpg,.jpeg,.webp,.pdf,.docx,.xlsx,.pptx,.odt,.ods,.odp'
const borrador = ref<Borrador[]>([])
const editores = new Map<number, InstanceType<typeof TkEditor>>()
let paginaDestino: number | undefined
let consecutivo = 0
let version = 0

function agregarPagina() {
  borrador.value.push({ clave: ++consecutivo, titulo: '', cuerpo: '', diapositiva: true, archivos: [] })
}
agregarPagina()

function iniciarPublicacion(id?: string) {
  if (ampliando.value !== id) {
    borrador.value = []
    agregarPagina()
  }
  ampliando.value = id
  error.value = ''
  editando.value = true
}

function mover(indice: number, direccion: number) {
  const vecino = borrador.value[indice + direccion]
  const actual = borrador.value[indice]
  if (!actual || !vecino) return
  borrador.value[indice] = vecino
  borrador.value[indice + direccion] = actual
}

function registrarEditor(clave: number, componente: unknown) {
  if (componente) editores.set(clave, componente as InstanceType<typeof TkEditor>)
  else editores.delete(clave)
}

function elegir(modo: typeof modoArchivo.value, pagina?: number) {
  if (subiendo.value) return
  modoArchivo.value = modo
  paginaDestino = pagina
  void nextTick(() => selector.value?.click())
}

async function firmar(id: string) {
  const { data } = await $api2.get<{ url: string }>('tk/archivos/' + id)
  return data.url
}

async function subirArchivo(evento: Event) {
  const input = evento.target as HTMLInputElement
  const archivo = input.files?.[0]
  input.value = ''
  if (!archivo) return
  error.value = ''
  if (archivo.size > 8_000_000) { error.value = 'El límite es 8 MB por archivo.'; return }
  const pagina = borrador.value.find(p => p.clave === paginaDestino)
  const modo = modoArchivo.value
  const comentarioDe = detalle.value?.id
  subiendo.value = true
  try {
    const datos = new FormData()
    datos.append('archivo', archivo)
    const { data } = await $api2.post<Archivo>('tk/archivos', datos, { headers: { 'Content-Type': 'multipart/form-data' } })
    if (modo === 'comentario') {
      if (detalle.value?.id === comentarioDe) adjuntosComentario.value.push(data)
    } else if (pagina && editando.value) {
      pagina.archivos.push(data)
      if (modo === 'imagen' && data.mime.startsWith('image/')) {
        editores.get(pagina.clave)?.insertarImagen(data.id, data.nombre, await firmar(data.id))
      }
    }
  } catch {
    error.value = 'No se pudo adjuntar el archivo. Revisa el tipo y tamaño, e inténtalo otra vez.'
  } finally { subiendo.value = false }
}

async function cargar(mas = false) {
  if (cargando.value) return
  error.value = ''
  cargando.value = true
  try {
    const { data } = await $api2.get<Entrada[]>(ruta.value, {
      params: { antes: mas ? entradas.value.at(-1)?.id : undefined, q: filtro.value || undefined },
    })
    entradas.value = mas ? [...entradas.value, ...data] : data
    hayEntradas.value = data.length === 30
  } catch { error.value = 'No se pudo cargar esta sección.' }
  finally { cargando.value = false }
}

function buscarManuales() {
  if (cargando.value) return
  filtro.value = busqueda.value.trim()
  entradas.value = []
  hayEntradas.value = false
  void cargar()
}

async function imagenes(filas: { archivos: Archivo[] }[], solicitud: number) {
  const imagenes = filas.flatMap(f => f.archivos).filter(a => a.mime.startsWith('image/') && !urls.value[a.id])
  await Promise.allSettled(imagenes.map(async archivo => {
    const url = await firmar(archivo.id)
    if (solicitud === version) urls.value[archivo.id] = url
  }))
}

function htmlPagina(pagina: Pagina) {
  return pagina.cuerpo.replace(/src="tk-archivo:([1-9]\d*)"/g, (original, id: string) => {
    const url = urls.value[id]
    return url && pagina.archivos.some(a => a.id === id && a.mime.startsWith('image/'))
      ? 'src="' + url.replace(/[&"<>]/g, char => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' })[char]!) + '"'
      : 'loading="lazy"'
  })
}

async function abrir(id: string) {
  const solicitud = ++version
  error.value = ''
  cargando.value = true
  try {
    const { data } = await $api2.get<Detalle>(ruta.value + '/' + id)
    if (solicitud !== version) return
    urls.value = {}
    detalle.value = data
    lectura.value = 'manual'
    diapositiva.value = 0
    mensaje.value = ''
    menciones.value = []
    adjuntosComentario.value = []
    hayRespuestas.value = data.respuestas.length === 50
    await imagenes([...data.paginas, ...data.respuestas], solicitud)
  } catch {
    if (solicitud === version) error.value = 'No se pudo abrir la publicación para tu usuario.'
  } finally { if (solicitud === version) cargando.value = false }
}

function volver() {
  version++
  detalle.value = null
  error.value = ''
  cargando.value = false
  if (!entradas.value.length) void cargar()
}

async function masRespuestas() {
  const actual = detalle.value
  if (!actual || cargando.value) return
  const solicitud = version
  cargando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<Detalle>(ruta.value + '/' + actual.id, { params: { despues: actual.respuestas.at(-1)?.id } })
    if (solicitud !== version) return
    actual.respuestas = [...new Map([...actual.respuestas, ...data.respuestas].map(r => [r.id,r])).values()]
    hayRespuestas.value = data.respuestas.length === 50
    await imagenes(data.respuestas, solicitud)
  } catch { error.value = 'No se pudieron cargar los comentarios.' }
  finally { if (solicitud === version) cargando.value = false }
}

async function publicar() {
  if (guardando.value || !props.esAdmin) return
  guardando.value = true
  error.value = ''
  try {
    const destino = ampliando.value ? 'tk/manuales/' + ampliando.value + '/paginas' : ruta.value
    const { data } = await $api2.post<{ id: string }>(destino, {
      titulo: titulo.value,
      visibilidad: esForo.value ? undefined : visibilidad.value,
      usuarios: !esForo.value && visibilidad.value === 'PUBLICO' ? [] : usuarios.value.map(u => u.id),
      grupos: grupos.value.map(g => g.id),
      paginas: borrador.value.map(p => ({ titulo: p.titulo.trim() || titulo.value, cuerpo: p.cuerpo, diapositiva: p.diapositiva, archivos: p.archivos.map(a => a.id) })),
    })
    ampliando.value = undefined
    titulo.value = ''
    visibilidad.value = 'PRIVADO'
    usuarios.value = []
    grupos.value = []
    borrador.value = []
    agregarPagina()
    editando.value = false
    await cargar()
    await abrir(data.id)
  } catch (e) { informar(e, 'No se pudo publicar. Verifica tu permiso y los campos.') }
  finally { guardando.value = false }
}

async function responder() {
  const id = detalle.value?.id
  if (!id || !mensaje.value.trim() || guardando.value) return
  guardando.value = true
  try {
    await $api2.post(ruta.value + '/' + id + '/respuestas', {
      mensaje: mensaje.value, menciones: menciones.value.map(m => m.id), archivos: adjuntosComentario.value.map(a => a.id),
    })
    if (detalle.value?.id !== id) return
    mensaje.value = ''
    menciones.value = []
    adjuntosComentario.value = []
    await masRespuestas()
  } catch (e) { informar(e, 'No se pudo enviar el comentario.') }
  finally { guardando.value = false }
}

function informar(e: unknown, alternativa: string) {
  const respuesta = e as { response?: { data?: { message?: unknown } } }
  error.value = typeof respuesta.response?.data?.message === 'string' ? respuesta.response.data.message : alternativa
}

async function descargar(archivo: Archivo) {
  try {
    const url = await firmar(archivo.id)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.target = '_blank'
    enlace.rel = 'noopener noreferrer'
    enlace.click()
  } catch { error.value = 'No se pudo abrir el adjunto.' }
}

onMounted(() => {
  if (props.manualId) void abrir(props.manualId)
  else if (actual.query.contenido === props.tipo && typeof actual.query.publicacion === 'string') void abrir(actual.query.publicacion)
  else void cargar()
})
watch(() => actual.query.publicacion, id => {
  if (!props.manualId && actual.query.contenido === props.tipo && typeof id === 'string') void abrir(id)
})
onBeforeUnmount(() => { version++ })
const emit = defineEmits<{ (event: "creacion-abierta"): void }>()
watch(() => props.solicitudCreacion, (solicitud) => {
  if (!solicitud || !props.esAdmin) return
  iniciarPublicacion()
  emit("creacion-abierta")
}, { flush: 'post', immediate: true })
</script>

<style scoped>
.tk-contenido { padding: .75rem 0; }
.tk-barra { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .6rem; }
.tk-pagina, .tk-respuesta { border: 1px solid rgba(var(--v-theme-on-surface), .14); border-radius: 12px; padding: 1rem; margin: .75rem 0; }
.tk-diapositiva { min-height: 18rem; padding: clamp(1rem, 4vw, 3rem); }
.tk-html { overflow-wrap: anywhere; }
.tk-html :deep(:is(ol,ul)) { padding-left: 1.5rem; }
.tk-html :deep(img), .tk-respuesta img { display: block; max-width: 100%; max-height: 440px; }
.tk-lector .tk-pagina {
  padding: clamp(1rem, 4vw, 3rem);
  margin-block: 1.25rem;
  border-radius: 18px;
  background: rgb(var(--v-theme-surface));
}
.tk-lector .tk-pagina > h3 { margin-bottom: 1rem; font-size: clamp(1.2rem, 2vw, 1.6rem); }
.tk-lector .tk-html { line-height: 1.75; }
.tk-lector .tk-html :deep(img) { max-height: none; height: auto; margin-block: 1rem; border-radius: 8px; }
.tk-texto { white-space: pre-wrap; overflow-wrap: anywhere; }
.tk-comentarios { margin-top: 1.5rem; }
.tk-busqueda { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; margin: 1rem 0; max-width: 42rem; }
.tk-busqueda :deep(.v-input) { flex: 1 1 14rem; }
.tk-manual-editor :deep(.tiptap) { min-height: max(16rem, 38dvh); }
</style>
