<script setup lang="ts">
import { computed, ref, watch } from 'vue'

interface Producto { slug: string; nombre: string; imagen: string | null }
interface Recurso { id?: string; nombre: string; titulo: string; tipo: 'foto' | 'pdf'; url?: string; archivo?: File }
interface Extras {
  recursos?: Recurso[]
  productos?: Producto[]
  ubicacion?: { nombre: string; latitud: number; longitud: number } | null
  comentarios_habilitados?: boolean
}
interface Comentario {
  id: string
  nombre: string
  mensaje: string
  estado: 'PENDIENTE' | 'APROBADO' | 'OCULTO'
}

const props = defineProps<{ inicial?: Extras; slug?: string }>()
const { $api2 } = useNuxtApp()
const recursos = ref<Recurso[]>([])
const productos = ref<Producto[]>([])
const nombre = ref('')
const latitud = ref('')
const longitud = ref('')
const comentariosHabilitados = ref(false)
const termino = ref('')
const encontrados = ref<Producto[]>([])
const buscando = ref(false)
const busquedaHecha = ref(false)
const error = ref('')
const comentarios = ref<Comentario[]>([])
const moderando = ref(false)
const errorComentarios = ref('')
const comentariosCargados = ref(false)
const activos = computed(() => recursos.value.length < 8)
const enlaceMapa = computed(() => {
  if (!latitud.value.trim() || !longitud.value.trim()) return ''
  const lat = Number(latitud.value)
  const lng = Number(longitud.value)
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return ''
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lat + ',' + lng)
})

watch(() => props.inicial, (datos) => {
  recursos.value = (datos?.recursos ?? []).map(item => ({ ...item }))
  productos.value = [...(datos?.productos ?? [])]
  nombre.value = datos?.ubicacion?.nombre ?? ''
  latitud.value = datos?.ubicacion ? String(datos.ubicacion.latitud) : ''
  longitud.value = datos?.ubicacion ? String(datos.ubicacion.longitud) : ''
  comentariosHabilitados.value = Boolean(datos?.comentarios_habilitados)
}, { immediate: true })

function adjuntar(event: Event) {
  const input = event.target as HTMLInputElement
  error.value = ''
  for (const archivo of Array.from(input.files ?? [])) {
    if (!activos.value) {
      error.value = 'Puedes adjuntar hasta ocho archivos.'
      break
    }
    if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(archivo.type) || archivo.size === 0 || archivo.size > 4 * 1024 * 1024) {
      error.value = 'Cada archivo debe ser JPG, PNG, WebP o PDF y pesar hasta 4 MB.'
      continue
    }
    recursos.value.push({ archivo, nombre: archivo.name, titulo: '', tipo: archivo.type === 'application/pdf' ? 'pdf' : 'foto' })
  }
  input.value = ''
}

function mover(indice: number, diferencia: number) {
  const otro = indice + diferencia
  if (otro < 0 || otro >= recursos.value.length) return
  const [item] = recursos.value.splice(indice, 1)
  if (item) recursos.value.splice(otro, 0, item)
}

async function buscar() {
  buscando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<{ data: Producto[] }>('/web/articulos', { params: { buscar: termino.value.trim() } })
    encontrados.value = data.data
    busquedaHecha.value = true
  } catch {
    error.value = 'No pudimos consultar los artículos.'
  } finally {
    buscando.value = false
  }
}

function agregarAlFormulario(form: FormData) {
  let ubicacion = null
  if (nombre.value.trim() || latitud.value.trim() || longitud.value.trim()) {
    if (!enlaceMapa.value) throw new Error('Ingresa una latitud y una longitud válidas para el pin.')
    ubicacion = { nombre: nombre.value.trim(), latitud: Number(latitud.value), longitud: Number(longitud.value) }
  }
  let indice = 0
  const lista = recursos.value.map(item => {
    if (item.archivo) {
      form.append('archivos_blog', item.archivo)
      return { indice: indice++, titulo: item.titulo }
    }
    return { id: item.id, titulo: item.titulo }
  })
  form.set('extras', JSON.stringify({ recursos: lista, productos: productos.value.map(item => item.slug), ubicacion, comentarios_habilitados: comentariosHabilitados.value }))
}

const urlModeracion = computed(() => '/online/publicaciones/' + encodeURIComponent(props.slug || '') + '/comentarios')
async function cargarComentarios() {
  moderando.value = true
  errorComentarios.value = ''
  try {
    const { data } = await $api2.get<{ data: Comentario[] }>(urlModeracion.value)
    comentarios.value = data.data
    comentariosCargados.value = true
  } catch {
    errorComentarios.value = 'No pudimos cargar los comentarios.'
  } finally {
    moderando.value = false
  }
}

async function moderar(comentario: Comentario, estado: 'APROBADO' | 'OCULTO') {
  moderando.value = true
  errorComentarios.value = ''
  try {
    await $api2.patch(urlModeracion.value + '/' + encodeURIComponent(comentario.id), { estado })
    comentario.estado = estado
  } catch {
    errorComentarios.value = 'No pudimos actualizar el comentario.'
  } finally {
    moderando.value = false
  }
}

defineExpose({ agregarAlFormulario })
</script>

<template>
  <v-card variant="flat" rounded="xl" class="mt-4 pa-4 pa-md-6 border">
    <h2 class="text-h6 font-weight-bold mb-4">Recursos de la publicación</h2>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <div class="blog-extras-grid">
      <section>
        <h3 class="text-subtitle-1 font-weight-bold">Galería y descargas</h3>
        <label class="d-block mt-2 text-body-2">
          Agregar fotos o PDF · Hasta 8 archivos de 4 MB cada uno
          <input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" :disabled="!activos" class="d-block mt-2 w-100" @change="adjuntar">
        </label>
        <div v-for="(item, indice) in recursos" :key="item.id || item.archivo?.name + '-' + indice" class="mt-3 pa-3 rounded-lg border">
          <div class="d-flex align-center flex-wrap ga-1">
            <v-icon :icon="item.tipo === 'foto' ? 'mdi-image-outline' : 'mdi-file-pdf-box'" />
            <span class="recurso-nombre text-body-2 flex-grow-1">{{ item.nombre }}</span>
            <v-btn variant="text" size="small" icon="mdi-arrow-up" aria-label="Subir posición" :disabled="indice === 0" @click="mover(indice, -1)" />
            <v-btn variant="text" size="small" icon="mdi-arrow-down" aria-label="Bajar posición" :disabled="indice === recursos.length - 1" @click="mover(indice, 1)" />
            <v-btn variant="text" size="small" icon="mdi-close" aria-label="Quitar archivo" @click="recursos.splice(indice, 1)" />
          </div>
          <v-text-field v-model="item.titulo" maxlength="160" :label="item.tipo === 'foto' ? 'Pie de foto' : 'Título de la descarga'" density="compact" variant="outlined" hide-details class="mt-2" />
        </div>
      </section>

      <section>
        <h3 class="text-subtitle-1 font-weight-bold">Artículos relacionados</h3>
        <div class="d-flex align-center ga-2 mt-2">
          <v-text-field v-model="termino" label="Nombre, modelo o marca" maxlength="100" density="compact" variant="outlined" hide-details @keydown.enter.prevent="buscar" />
          <v-btn variant="outlined" :loading="buscando" @click="buscar">Buscar</v-btn>
        </div>
        <p v-if="busquedaHecha && !encontrados.length" class="mt-2 text-body-2 text-medium-emphasis">No encontramos artículos visibles.</p>
        <div v-if="encontrados.length" class="mt-2 resultados-blog">
          <v-btn v-for="item in encontrados" :key="item.slug" variant="text" prepend-icon="mdi-plus" class="d-flex text-none w-100 justify-start" :disabled="productos.length >= 6 || productos.some(p => p.slug === item.slug)" @click="productos.push(item)">{{ item.nombre }}</v-btn>
        </div>
        <div class="d-flex flex-wrap ga-2 mt-3">
          <v-chip v-for="(item, indice) in productos" :key="item.slug" closable @click:close="productos.splice(indice, 1)">{{ item.nombre }}</v-chip>
        </div>

        <h3 class="mt-5 text-subtitle-1 font-weight-bold">Pin en Google Maps</h3>
        <v-text-field v-model="nombre" maxlength="160" label="Nombre del lugar" density="compact" variant="outlined" hide-details class="mt-2" />
        <div class="blog-coordenadas mt-2">
          <v-text-field v-model="latitud" label="Latitud" inputmode="decimal" density="compact" variant="outlined" hide-details />
          <v-text-field v-model="longitud" label="Longitud" inputmode="decimal" density="compact" variant="outlined" hide-details />
        </div>
        <a v-if="enlaceMapa" :href="enlaceMapa" target="_blank" rel="noopener noreferrer" class="d-inline-block mt-2">Comprobar pin en Google Maps ↗</a>
      </section>
    </div>
    <v-divider class="my-5" />
    <v-switch v-model="comentariosHabilitados" color="primary" hide-details label="Permitir comentarios con moderación" />
    <section v-if="slug" class="mt-3">
      <v-btn variant="outlined" :loading="moderando" @click="cargarComentarios">Revisar comentarios</v-btn>
      <v-alert v-if="errorComentarios" type="error" variant="tonal" class="mt-3">{{ errorComentarios }}</v-alert>
      <p v-if="comentariosCargados && !comentarios.length" class="mt-3 text-body-2">Todavía no hay comentarios.</p>
      <div v-for="comentario in comentarios" :key="comentario.id" class="mt-3 pa-3 border rounded-lg">
        <div class="d-flex justify-space-between flex-wrap ga-2">
          <strong>{{ comentario.nombre }}</strong><v-chip size="small">{{ comentario.estado }}</v-chip>
        </div>
        <p class="mt-1 recurso-nombre">{{ comentario.mensaje }}</p>
        <v-btn v-if="comentario.estado !== 'APROBADO'" variant="text" color="success" :disabled="moderando" @click="moderar(comentario, 'APROBADO')">Aprobar</v-btn>
        <v-btn v-if="comentario.estado !== 'OCULTO'" variant="text" :disabled="moderando" @click="moderar(comentario, 'OCULTO')">Ocultar</v-btn>
      </div>
    </section>
  </v-card>
</template>

<style scoped>
.blog-extras-grid, .blog-coordenadas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.blog-extras-grid { gap: 24px; }
.resultados-blog { max-height: 165px; overflow: auto; }
.recurso-nombre { overflow-wrap: anywhere; white-space: pre-wrap; }
@media (max-width: 700px) { .blog-extras-grid { grid-template-columns: 1fr; } }
</style>
