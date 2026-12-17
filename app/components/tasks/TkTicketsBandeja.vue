<template>
  <section aria-label="Tickets de soporte" class="pa-3">
    <div class="d-flex align-center justify-space-between mb-2">
      <h2 class="text-subtitle-1 font-weight-bold">Tickets de soporte</h2>
      <v-btn icon="mdi-refresh" variant="text" size="small" aria-label="Actualizar tickets" :loading="cargando" @click="cargar" />
    </div>
    <v-alert v-if="error && !seleccion" type="error" density="compact" variant="tonal">{{ error }}</v-alert>
    <p v-else-if="!tickets.length && !cargando" class="text-body-2">
      {{ veCola ? 'No hay tickets en esta bandeja.' : 'Aquí aparecen tus tickets y los que te asignaron.' }}
    </p>
    <v-list v-else density="compact" class="lista-tickets">
      <v-list-item v-for="ticket in tickets" :key="ticket.id" :title="ticket.titulo"
        :subtitle="estado(ticket)" prepend-icon="mdi-ticket-confirmation-outline" @click="abrir(ticket.id, true)" />
    </v-list>

    <v-dialog :model-value="!!seleccion" max-width="1040" scrollable :persistent="guardando"
      @update:model-value="valor => { if (!valor) cerrar() }">
      <v-card v-if="seleccion" class="ficha-ticket">
        <header class="ticket-header">
          <div>
            <span class="ticket-kicker"><v-icon icon="mdi-ticket-confirmation-outline" size="17" /> Ticket de soporte</span>
            <h2>{{ seleccion.titulo }}</h2>
            <div class="ticket-meta"><span>{{ seleccion.cod }}</span><v-chip size="small" variant="tonal">{{ estado(seleccion) }}</v-chip></div>
          </div>
          <v-btn variant="text" icon="mdi-close" aria-label="Cerrar ficha" :disabled="guardando" @click="cerrar" />
        </header>

        <v-tabs v-model="vista" class="ticket-tabs" color="teal-darken-3" aria-label="Secciones del ticket">
          <v-tab value="inicio" prepend-icon="mdi-view-dashboard-outline">Inicio</v-tab>
          <v-tab value="comentarios" prepend-icon="mdi-comment-multiple-outline">Comentarios</v-tab>
          <v-tab value="documentos" prepend-icon="mdi-file-document-outline">Documentos</v-tab>
          <v-tab value="cierre" prepend-icon="mdi-clipboard-check-outline">Cierre</v-tab>
        </v-tabs>

        <v-card-text class="ticket-body">
          <v-alert v-if="error" type="error" density="compact" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <template v-if="vista === 'inicio'">
            <div class="ticket-grid">
              <section class="ticket-panel">
                <h3>Detalle</h3>
                <p class="detalle-ticket">{{ seleccion.detalle }}</p>
                <dl class="ticket-datos">
                  <template v-if="seleccion.ruta_origen"><dt>Origen</dt><dd>{{ seleccion.ruta_origen }}</dd></template>
                  <template v-if="seleccion.fecha_inicio"><dt>Fecha de inicio</dt><dd>{{ seleccion.fecha_inicio }}</dd></template>
                </dl>
              </section>
              <section class="ticket-panel">
                <h3>Etiquetas</h3>
                <div v-if="seleccion.etiquetas.length" class="ticket-chips">
                  <v-chip v-for="etiqueta in seleccion.etiquetas" :key="etiqueta.id" size="small" variant="tonal">{{ etiqueta.nombre }}</v-chip>
                </div>
                <p v-else class="ticket-muted">Sin etiquetas.</p>
                <template v-if="seleccion.puede_etiquetar && !seleccion.puede_tomar">
                  <v-autocomplete v-model="etiquetas" :items="catalogos.etiquetas" label="Editar etiquetas" item-title="nombre" item-value="id"
                    multiple chips closable-chips variant="outlined" density="compact" class="mt-3" />
                  <v-btn variant="tonal" color="teal-darken-3" :loading="guardando" @click="guardarEtiquetas">Guardar etiquetas</v-btn>
                </template>
              </section>
            </div>
            <section v-if="seleccion.puede_tomar" class="ticket-panel mt-4">
              <h3>Asignación</h3>
              <v-btn-toggle v-if="seleccion.puede_asignar" v-model="modo" mandatory variant="outlined" divided density="compact" class="mb-4">
                <v-btn value="tomar" prepend-icon="mdi-hand-okay">Tomar ticket</v-btn>
                <v-btn value="asignar" prepend-icon="mdi-account-arrow-right-outline">Asignar a otra persona</v-btn>
              </v-btn-toggle>
              <div class="ticket-form-grid">
                <v-autocomplete v-if="modo === 'asignar'" v-model="responsable" label="Responsable" :items="responsables"
                  item-title="nombre" item-value="id" variant="outlined" density="compact" />
                <v-text-field v-if="autoauditoria" :model-value="'Mi usuario'" label="Auditor"
                  variant="outlined" density="compact" readonly />
                <v-autocomplete v-else-if="seleccion.puede_asignar" v-model="auditor" label="Auditor" :items="auditores"
                  item-title="nombre" item-value="id" variant="outlined" density="compact" />
                <v-select v-model="categoria" label="Categoría" :items="catalogos.categorias" item-title="nombre" item-value="id" variant="outlined" density="compact" />
                <v-select v-model="prioridad" label="Prioridad" :items="catalogos.prioridades" item-title="nombre" item-value="id" variant="outlined" density="compact" />
                <v-autocomplete v-model="etiquetas" label="Etiquetas" :items="catalogos.etiquetas" item-title="nombre" item-value="id" multiple chips closable-chips variant="outlined" density="compact" />
              </div>
              <v-btn color="teal-darken-3" variant="flat" :loading="guardando" :disabled="!asignacionValida"
                @click="guardar('tomar')">{{ modo === 'asignar' ? 'Asignar ticket' : 'Tomar ticket' }}</v-btn>
            </section>
          </template>

          <template v-else-if="vista === 'comentarios'">
            <v-progress-linear v-if="cargandoSeccion" indeterminate />
            <ProjectComments v-else :key="comentariosVersion" :comments="comentarios" @save-comment="comentar" />
          </template>

          <template v-else-if="vista === 'documentos'">
            <v-progress-linear v-if="cargandoSeccion" indeterminate />
            <template v-else>
              <TaskDocuments :task="tareaDocumentos" :guardar-ticket="adjuntar" />
              <section v-if="seleccion.captura" class="ticket-panel mt-4">
                <h3>Captura original</h3>
                <v-img :src="'data:image/png;base64,' + seleccion.captura" alt="Captura del solicitante" max-height="420" />
              </section>
            </template>
          </template>

          <template v-else>
            <section class="ticket-panel">
              <h3>Resolución y cierre</h3>
              <p class="ticket-muted">{{ estado(seleccion) }}</p>
              <v-textarea v-if="seleccion.puede_entregar || seleccion.puede_auditar" v-model="comentario"
                :label="seleccion.puede_auditar ? 'Decisión de auditoría' : 'Resultado del ticket'"
                maxlength="8000" rows="3" variant="outlined" class="mt-3" />
              <div class="d-flex flex-wrap ga-2">
                <v-btn v-if="seleccion.puede_entregar" color="teal-darken-3" variant="flat" :loading="guardando"
                  :disabled="!comentario.trim()" @click="guardar('entregar')">Enviar a auditoría</v-btn>
                <template v-if="seleccion.puede_auditar">
                  <v-btn :disabled="!comentario.trim() || guardando" @click="guardar('devolver')">Devolver</v-btn>
                  <v-btn color="teal-darken-3" variant="flat" :loading="guardando"
                    :disabled="!comentario.trim()" @click="guardar('aprobar')">Aprobar y cerrar</v-btn>
                </template>
              </div>
            </section>
            <section class="ticket-panel mt-4">
              <h3>Historial</h3>
              <v-list v-if="seleccion.actividad.length" density="compact">
                <v-list-item v-for="(evento, indice) in seleccion.actividad" :key="indice" :title="evento.detalle" :subtitle="evento.created_at" />
              </v-list>
              <p v-else class="ticket-muted">Sin actividad registrada.</p>
            </section>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import type { TKTaskAttachemntsType, TKTaskCommentType } from '@apptypes/tk/TKType'
import ProjectComments from '~/components/tasks/chat/project/ProjectComments.vue'
import TaskDocuments from '~/components/tasks/chat/task/TaskDocuments.vue'

interface Ticket {
  id: string
  cod: string
  titulo: string
  estado: string
  responsable_id: string | null
}
interface DetalleTicket extends Ticket {
  detalle: string
  ruta_origen: string | null
  captura: string | null
  fecha_inicio: string | null
  usuario_id: string
  puede_asignar: boolean
  autoauditoria_al_tomar: boolean
  puede_tomar: boolean
  puede_entregar: boolean
  puede_auditar: boolean
  puede_etiquetar: boolean
  etiquetas: Opcion[]
  actividad: { detalle: string; created_at?: string }[]
}
interface Opcion { id: string; nombre: string }
interface Catalogos {
  categorias: Opcion[]
  prioridades: Opcion[]
  etiquetas: Opcion[]
  participantes: Opcion[]
  auditor_predeterminado: string | null
}
type Vista = 'inicio' | 'comentarios' | 'documentos' | 'cierre'
const { $api2 } = useNuxtApp()
const base = 'tk/tickets'
const tickets = ref<Ticket[]>([])
const seleccion = ref<DetalleTicket | null>(null)
const catalogos = ref<Catalogos>({ categorias: [], prioridades: [], etiquetas: [], participantes: [], auditor_predeterminado: null })
const vista = ref<Vista>('inicio')
const modo = ref<'tomar' | 'asignar'>('tomar')
const responsable = ref<string | null>(null)
const auditor = ref<string | null>(null)
const categoria = ref<string | null>(null)
const prioridad = ref<string | null>(null)
const etiquetas = ref<string[]>([])
const comentario = ref('')
const comentarios = ref<TKTaskCommentType[]>([])
const documentos = ref<TKTaskAttachemntsType[]>([])
const comentariosVersion = ref(0)
const error = ref('')
const cargando = ref(false)
const cargandoSeccion = ref(false)
const guardando = ref(false)
const veCola = ref(false)
let versionDetalle = 0
let versionSeccion = 0
let refresco: ReturnType<typeof setInterval> | undefined

const responsableElegido = computed(() => modo.value === 'asignar' ? responsable.value : seleccion.value?.usuario_id)
const responsables = computed(() => catalogos.value.participantes.filter(item => item.id !== seleccion.value?.usuario_id))
const autoauditoria = computed(() => modo.value === 'tomar' && Boolean(seleccion.value?.autoauditoria_al_tomar))
const auditores = computed(() => catalogos.value.participantes.filter(item => item.id !== responsableElegido.value))
const asignacionValida = computed(() => !!(categoria.value && prioridad.value && etiquetas.value.length
  && responsableElegido.value && (!seleccion.value?.puede_asignar || autoauditoria.value || (auditor.value && auditor.value !== responsableElegido.value))))
const tareaDocumentos = computed(() => ({ id: Number(seleccion.value?.id), attachments: documentos.value }))

function estado(ticket: Ticket) {
  if (!ticket.responsable_id) return 'Sin asignar'
  if (ticket.estado === 'CERRADA_POR_EL_USUARIO') return 'Por auditar'
  if (ticket.estado === 'COMPLETADA') return 'Completado'
  return ticket.estado === 'TRABAJANDO' ? 'En trabajo' : 'Asignado'
}

function cerrar() {
  if (guardando.value) return
  versionDetalle++
  versionSeccion++
  seleccion.value = null
  error.value = ''
}

function mensajeError(causa: unknown, fallback: string) {
  const contenido = (causa as { response?: { data?: { message?: unknown } } }).response?.data?.message
  return typeof contenido === 'string' ? contenido : fallback
}

async function cargar() {
  if (cargando.value) return
  cargando.value = true
  try {
    const { data } = await $api2.get<{ tickets: Ticket[]; es_agente: boolean; ve_cola_soporte?: boolean }>(base)
    tickets.value = data.tickets
    veCola.value = data.ve_cola_soporte ?? data.es_agente
    if (!seleccion.value) error.value = ''
  } catch {
    if (!seleccion.value) error.value = 'No se pudo actualizar la bandeja de tickets.'
  } finally {
    cargando.value = false
  }
}

async function abrir(id: string, nueva = false) {
  const version = ++versionDetalle
  error.value = ''
  try {
    const { data } = await $api2.get<DetalleTicket>(base + '/' + id)
    if (version !== versionDetalle) return
    if (nueva) {
      vista.value = 'inicio'
      modo.value = 'tomar'
      responsable.value = null
      categoria.value = null
      prioridad.value = null
      comentarios.value = []
      documentos.value = []
    }
    etiquetas.value = data.etiquetas.map(etiqueta => etiqueta.id)
    comentario.value = ''
    seleccion.value = data
    if (data.puede_tomar || data.puede_etiquetar) {
      const respuesta = await $api2.get<Catalogos>(base + '/catalogos', { params: { ticket: id } })
      if (version !== versionDetalle) return
      catalogos.value = respuesta.data
      if (nueva) auditor.value = respuesta.data.auditor_predeterminado
    }
  } catch (causa) {
    if (version === versionDetalle) error.value = mensajeError(causa, 'No se pudo abrir el ticket.')
  }
}

async function cargarSeccion(seccion: Vista) {
  const id = seleccion.value?.id
  if (!id || (seccion !== 'comentarios' && seccion !== 'documentos')) return
  const version = ++versionSeccion
  cargandoSeccion.value = true
  try {
    if (seccion === 'comentarios') {
      const { data } = await $api2.get<TKTaskCommentType[]>(base + '/' + id + '/comentarios')
      if (version === versionSeccion) comentarios.value = data
    } else {
      const { data } = await $api2.get<TKTaskAttachemntsType[]>(base + '/' + id + '/documentos')
      if (version === versionSeccion) documentos.value = data
    }
  } catch (causa) {
    if (version === versionSeccion) error.value = mensajeError(causa, 'No se pudo cargar esta sección.')
  } finally {
    if (version === versionSeccion) cargandoSeccion.value = false
  }
}

async function comentar(payload: { comentario: string; parent_id: number | null }) {
  const id = seleccion.value?.id
  if (!id) return
  try {
    await $api2.post(base + '/' + id + '/comentarios', payload)
    if (seleccion.value?.id === id && vista.value === 'comentarios') await cargarSeccion('comentarios')
  } catch (causa) {
    if (seleccion.value?.id !== id) return
    comentariosVersion.value++
    error.value = mensajeError(causa, 'No se pudo guardar el comentario.')
  }
}

async function adjuntar(file: File, detalle: string | null) {
  const id = seleccion.value?.id
  if (!id) return
  const datos = new FormData()
  datos.append('file', file)
  if (detalle) datos.append('detalle', detalle)
  await $api2.post(base + '/' + id + '/documentos', datos, { headers: { 'Content-Type': undefined } })
  if (seleccion.value?.id === id) await cargarSeccion('documentos')
}

async function guardarEtiquetas() {
  const id = seleccion.value?.id
  if (!id || guardando.value) return
  guardando.value = true
  error.value = ''
  try {
    await $api2.put(base + '/' + id + '/etiquetas', { etiquetas: etiquetas.value })
    await abrir(id)
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudieron guardar las etiquetas.')
  } finally {
    guardando.value = false
  }
}

async function guardar(accion: 'tomar' | 'entregar' | 'aprobar' | 'devolver') {
  const ticket = seleccion.value
  if (!ticket || guardando.value) return
  guardando.value = true
  error.value = ''
  try {
    if (accion === 'tomar') {
      await $api2.post(base + '/' + ticket.id + '/tomar', {
        categoria: categoria.value, prioridad: prioridad.value, etiquetas: etiquetas.value,
        ...(ticket.puede_asignar ? { responsable_id: responsableElegido.value, auditor_id: autoauditoria.value ? responsableElegido.value : auditor.value } : {}),
      })
    } else {
      await $api2.post(base + '/' + ticket.id + '/decision', { accion, comentario: comentario.value })
    }
    if (accion === 'tomar' && modo.value === 'asignar') {
      seleccion.value = null
      versionDetalle++
      versionSeccion++
    } else {
      await abrir(ticket.id)
    }
    await cargar()
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudo guardar la acción.')
  } finally {
    guardando.value = false
  }
}

watch(vista, seccion => {
  versionSeccion++
  error.value = ''
  void cargarSeccion(seccion)
})
watch(responsableElegido, id => { if (id === auditor.value) auditor.value = null })
onMounted(() => {
  void cargar()
  refresco = setInterval(() => { if (!document.hidden) void cargar() }, 20_000)
})
onBeforeUnmount(() => clearInterval(refresco))
</script>

<style scoped>
.ficha-ticket { border-radius: 18px; }
.ticket-header { background: #133749; color: #fff; padding: 18px 24px; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.ticket-header h2 { margin: 6px 0; font-size: 1.55rem; overflow-wrap: anywhere; }
.ticket-kicker { display: inline-flex; align-items: center; gap: 7px; color: #b9e8e5; font-size: .8rem; }
.ticket-meta { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; font-size: .78rem; overflow-wrap: anywhere; }
.ticket-tabs { border-bottom: 1px solid #dce6eb; padding-inline: 12px; }
.ticket-body { background: #f6f9fa; }
.ticket-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 12px; }
.ticket-panel { border: 1px solid #dce6eb; background: #fff; border-radius: 13px; padding: 16px; }
.ticket-panel h3 { font-size: 1rem; margin-bottom: 10px; color: #183c4d; }
.detalle-ticket { white-space: pre-wrap; overflow-wrap: anywhere; }
.ticket-datos { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 12px; font-size: .85rem; margin-top: 10px; }
.ticket-datos dt, .ticket-muted { color: #586d7d; }
.ticket-datos dd { overflow-wrap: anywhere; }
.ticket-chips { display: flex; gap: 5px; flex-wrap: wrap; }
.ticket-form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 205px), 1fr)); gap: 4px 12px; }
@media (max-width: 640px) {
  .ticket-grid { grid-template-columns: 1fr; }
  .ticket-header { padding-inline: 15px; }
}
</style>
