<template>
  <button v-if="inHeader || !abierto" :aria-expanded="abierto" type="button" class="chat-launcher" :class="{ 'chat-launcher--header': inHeader }" aria-label="Abrir chat interno" @click="abierto = true">
    <v-icon icon="mdi-message-text-outline" size="21" />
    <span>Chat</span>
    <span v-if="pendientes" class="chat-launcher-count">{{ pendientes > 99 ? '99+' : pendientes }}</span>
  </button>

  <v-dialog v-model="abierto" eager :width="ancho" :z-index="3200" aria-label="Chat interno"
    content-class="tilk-chat-drawer" transition="slide-x-reverse-transition">
    <v-sheet class="chat-panel">
      <header class="chat-header">
        <v-btn v-if="actual" icon="mdi-arrow-left" variant="text" aria-label="Volver a conversaciones"
          title="Volver" @click="actual = null" />
        <div v-if="actual" class="chat-avatar chat-avatar-header" aria-hidden="true">{{ iniciales(actual.nombre) }}</div>
        <div v-else class="chat-brand-icon" aria-hidden="true"><v-icon icon="mdi-message-text-outline" size="27" /></div>
        <h2>{{ titulo }}</h2>
        <v-btn icon="mdi-close" variant="text" aria-label="Cerrar chat" title="Cerrar chat" @click="abierto = false" />
      </header>

      <div v-if="aviso" class="chat-error" role="alert">
        <v-icon icon="mdi-alert-circle-outline" size="19" />
        <span>{{ aviso }}</span>
        <button type="button" aria-label="Cerrar aviso" @click="error = ''; errorConexion = ''; errorDirectorio = ''">
          <v-icon icon="mdi-close" size="17" />
        </button>
      </div>

      <template v-if="!actual">
        <nav class="chat-nav" aria-label="Vistas del chat">
          <v-tabs v-model="tab" grow class="chat-tabs" hide-slider>
            <v-tab value="conversaciones" prepend-icon="mdi-forum-outline">Conversaciones</v-tab>
            <v-tab value="usuarios" prepend-icon="mdi-account-group-outline">Todos los usuarios</v-tab>
          </v-tabs>
        </nav>
        <div v-if="tab === 'usuarios'" class="chat-search">
          <v-text-field v-model="busqueda" label="Buscar usuario" prepend-inner-icon="mdi-magnify"
            variant="outlined" density="comfortable" hide-details clearable autocomplete="off" spellcheck="false" />
        </div>
        <v-list class="chat-scroll chat-list" lines="two">
          <template v-if="tab === 'conversaciones'">
            <v-progress-linear v-if="cargandoBuzon" indeterminate color="primary" aria-label="Cargando conversaciones" />
            <v-list-item v-for="chat in conversaciones" :key="chat.id" :title="chat.nombre"
              :subtitle="chat.ultimo || 'Conversación nueva'" class="chat-list-item"
              :class="{ 'chat-list-unread': Number(chat.pendientes) > 0 }" @click="seleccionar(chat)">
              <template #prepend><span class="chat-avatar" aria-hidden="true">{{ iniciales(chat.nombre) }}</span></template>
              <template #append>
                <span v-if="Number(chat.pendientes)" class="chat-unread" :aria-label="chat.pendientes + ' sin leer'">{{ chat.pendientes }}</span>
                <v-icon v-else icon="mdi-chevron-right" size="18" />
              </template>
            </v-list-item>
            <div v-if="buzonCargado && !cargandoBuzon && !conversaciones.length && !error && !errorConexion" class="chat-empty">
              <span class="chat-empty-icon"><v-icon icon="mdi-forum-outline" size="30" /></span>
              <h3>Aún no tienes conversaciones</h3>
              <v-btn variant="flat" class="chat-primary" prepend-icon="mdi-message-plus-outline" @click="tab = 'usuarios'">
                Iniciar conversación
              </v-btn>
            </div>
            <v-btn v-if="errorConexion" variant="text" class="ma-2" prepend-icon="mdi-refresh"
              :disabled="cargandoBuzon" @click="refrescar">Actualizar buzón</v-btn>
          </template>
          <template v-else>
            <v-progress-linear v-if="cargandoUsuarios" indeterminate color="primary" aria-label="Cargando usuarios" />
            <v-list-item v-for="usuario in usuarios" :key="usuario.id" :title="usuario.nombre_completo || usuario.nombre"
              :subtitle="usuario.nombre_completo ? usuario.nombre : undefined" class="chat-list-item" @click="iniciar(usuario.id)">
              <template #prepend><span class="chat-avatar" aria-hidden="true">{{ iniciales(usuario.nombre) }}</span></template>
              <template #append><v-icon icon="mdi-message-plus-outline" size="20" /></template>
            </v-list-item>
            <p v-if="!cargandoUsuarios && !usuarios.length && !errorDirectorio" class="pa-4 text-medium-emphasis">
              {{ busqueda ? 'No se encontraron usuarios.' : 'No hay usuarios disponibles.' }}
            </p>
            <v-btn v-if="errorDirectorio" variant="text" class="ma-2" prepend-icon="mdi-refresh"
              :disabled="cargandoUsuarios" @click="cargarUsuarios()">Reintentar directorio</v-btn>
            <v-btn v-if="masUsuarios" variant="text" class="ma-2" :disabled="cargandoUsuarios"
              @click="cargarUsuarios(true)">Ver más usuarios</v-btn>
          </template>
        </v-list>
      </template>

      <template v-else>
        <div ref="historial" class="chat-scroll chat-mensajes" @scroll.passive="confirmarVisibles">
          <v-btn v-if="masMensajes" variant="text" size="small" prepend-icon="mdi-history" @click="cargarAnteriores">
            Ver mensajes anteriores
          </v-btn>
          <v-progress-linear v-if="!historialCargado && !error && !errorConexion" indeterminate color="primary" aria-label="Cargando mensajes" />
          <div v-if="historialCargado && !mensajes.length && !envioVisible && !error && !errorConexion" class="chat-empty">
            <span class="chat-empty-icon"><v-icon icon="mdi-message-outline" size="30" /></span>
            <h3>Todavía no hay mensajes</h3>
          </div>
          <article v-for="mensaje in mensajes" :key="mensaje.id" :data-mensaje="mensaje.id"
            class="chat-mensaje" tabindex="-1" :class="{ propio: mensaje.autor_id === yo, 'chat-destacado': destacado === mensaje.id }">
            <button v-if="mensaje.respuesta_id" type="button" class="chat-cita chat-cita-enlace"
              aria-label="Ir al mensaje original" :disabled="buscandoCita" @click="irAlMensaje(mensaje.respuesta_id)">
              <strong>{{ autorCita(mensaje.respuesta_autor_id, 'Tú') }}</strong>
              <span>{{ mensaje.respuesta_texto || 'Foto adjunta' }}</span>
            </button>
            <button v-if="mensaje.imagen" type="button" class="chat-foto-abrir"
              aria-label="Ampliar foto adjunta" @click="abrirVisor(mensaje.id)">
              <img :src="mensaje.imagen" class="chat-foto" alt="Foto adjunta" loading="lazy" />
              <span class="chat-foto-ampliar" aria-hidden="true"><v-icon icon="mdi-arrow-expand" size="18" /></span>
            </button>
            <div v-if="mensaje.contenido">{{ mensaje.contenido }}</div>
            <div class="chat-message-meta">
              <button type="button" class="chat-responder" aria-label="Responder mensaje" title="Responder"
                @click="prepararRespuesta(mensaje)">
                <v-icon icon="mdi-reply" size="17" />
              </button>
              <time v-if="mensaje.created_at" :datetime="mensaje.created_at">{{ horaMensaje.format(new Date(mensaje.created_at)) }}</time>
              <span v-if="mensaje.autor_id === yo" class="chat-receipt" :class="{ 'chat-receipt-read': mensaje.leido_at }">
                <v-icon :icon="mensaje.recibido_at ? 'mdi-check-all' : 'mdi-check'" size="15" />
                {{ mensaje.leido_at ? 'Leído' : mensaje.recibido_at ? 'Recibido' : 'Enviado' }}
              </span>
            </div>
          </article>
          <article v-if="envioVisible" class="chat-mensaje propio chat-mensaje-pendiente" :aria-busy="enviando">
            <blockquote v-if="envioVisible.cita" class="chat-cita">
              <strong>{{ autorCita(envioVisible.cita.autor_id, 'Tú') }}</strong>
              <span>{{ envioVisible.cita.contenido || 'Foto adjunta' }}</span>
            </blockquote>
            <img v-if="envioVisible.foto" :src="envioVisible.foto.url" class="chat-foto" alt="Foto pendiente de envío" />
            <div v-if="envioVisible.texto">{{ envioVisible.texto }}</div>
            <div class="chat-message-meta" role="status">
              <span v-if="enviando"><v-icon icon="mdi-clock-outline" size="15" /> Enviando…</span>
              <button v-else type="button" class="chat-reintentar" @click="enviar(true)">
                <v-icon icon="mdi-refresh" size="15" /> Reintentar envío
              </button>
            </div>
          </article>
        </div>
        <div v-if="cita" class="chat-respuesta-previa">
          <blockquote class="chat-cita">
            <strong>Respondiendo a {{ autorCita(cita.autor_id) }}</strong>
            <span>{{ cita.contenido || 'Foto adjunta' }}</span>
          </blockquote>
          <v-btn icon="mdi-close" variant="text" size="small" aria-label="Cancelar respuesta" @click="cita = null" />
        </div>
        <div v-if="foto" class="chat-foto-previa">
          <img :src="foto.url" alt="Vista previa de la foto" />
          <span>Foto lista para enviar</span>
          <v-btn icon="mdi-close" variant="text" size="small" aria-label="Quitar foto" @click="quitarFoto" />
        </div>
        <form class="chat-compositor" @submit.prevent="enviar()" @paste="pegarFoto">
          <v-textarea ref="compositor" v-model="borrador" aria-label="Mensaje" placeholder="Escribe un mensaje…" auto-grow rows="1"
            max-rows="5" maxlength="4000" density="comfortable" variant="outlined" hide-details :readonly="enviando" />
          <v-btn type="submit" icon="mdi-send" aria-label="Enviar mensaje" title="Enviar mensaje" class="chat-primary"
            :loading="enviando" :disabled="enviando || !!envioVisible || (!borrador.trim() && !foto)" />
        </form>
      </template>
    </v-sheet>
    <v-dialog v-model="visorAbierto" fullscreen :z-index="3300" aria-label="Visor de foto adjunta">
      <div class="chat-visor">
        <header class="chat-visor-header">
          <h2>Foto adjunta</h2>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar visor" title="Cerrar visor"
            @click="visorAbierto = false" />
        </header>
        <div class="chat-visor-contenido">
          <img v-if="fotoAmpliada && !errorVisor" :src="fotoAmpliada" alt="Foto adjunta ampliada"
            @error="errorVisor = true" />
          <p v-else role="status">No se pudo cargar la foto.</p>
        </div>
      </div>
    </v-dialog>
  </v-dialog>
</template>

<script setup lang="ts">
defineProps<{ inHeader?: boolean }>()
import { useDisplay } from 'vuetify'
import { useAuthStore } from '~/store/auth.store'

interface Persona { id: string; nombre: string; nombre_completo?: string | null }
interface Conversacion extends Persona { ultimo?: string; ultimo_id?: string | null; pendientes?: number | string }
interface Mensaje { id: string; autor_id: string; contenido: string | null; created_at: string; recibido_at: string | null; leido_at: string | null; imagen?: string | null; respuesta_id?: string | null; respuesta_autor_id?: string | null; respuesta_texto?: string | null }
interface Foto { archivo: File; url: string }

const { $api2 } = useNuxtApp()
const { width } = useDisplay()
const ancho = computed(() => width.value < 600 ? width.value : Math.min(480, Math.max(400, Math.round(width.value * .34))))
const { abierto } = useChatInterno()
const titulo = computed(() => actual.value?.nombre ?? 'Chat interno')
const horaMensaje = new Intl.DateTimeFormat('es-HN', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Tegucigalpa' })

function iniciales(nombre: string) {
  return nombre.trim().split(/\s+/).slice(0, 2).map(palabra => Array.from(palabra)[0] ?? '').join('').toUpperCase()
}
const tab = ref('conversaciones')
const actual = ref<Conversacion | null>(null)
const conversaciones = ref<Conversacion[]>([])
const usuarios = ref<Persona[]>([])
const mensajes = ref<Mensaje[]>([])
const visorAbierto = ref(false)
const fotoSeleccionada = ref<string>()
const errorVisor = ref(false)
const fotoAmpliada = computed(() => mensajes.value.find(mensaje => mensaje.id === fotoSeleccionada.value)?.imagen)

function abrirVisor(id: string) {
  fotoSeleccionada.value = id
  errorVisor.value = false
  visorAbierto.value = true
}

watch(fotoAmpliada, () => { errorVisor.value = false })
const pendientes = computed(() => conversaciones.value.filter(chat => Number(chat.pendientes) > 0).length)
const busqueda = ref('')
const borrador = ref('')
const enviando = ref(false)
const historial = ref<HTMLElement>()
const yo = ref(String(useAuthStore().idUser ?? ''))
const error = ref('')
const errorConexion = ref('')
const cargandoBuzon = ref(false)
const buzonCargado = ref(false)
const errorDirectorio = ref('')
const cargandoUsuarios = ref(false)
const aviso = computed(() => error.value || (tab.value === 'usuarios' && !actual.value ? errorDirectorio.value : errorConexion.value))
const masUsuarios = ref(false)
const masMensajes = ref(false)
const historiales = new Map<string, { mensajes: Mensaje[]; anteriores: boolean; consultado: number }>()
const consultasHistorial = new Set<string>()
const foto = shallowRef<Foto>()
const cita = ref<Pick<Mensaje, 'id' | 'autor_id' | 'contenido'> | null>(null)
const compositor = ref<{ focus: () => void } | null>(null)
watch(() => actual.value?.id, () => { cita.value = null })

function autorCita(autor?: string | null, propio = 'ti') {
  return autor === yo.value ? propio : actual.value?.nombre || 'Participante'
}

async function prepararRespuesta(mensaje: Mensaje) {
  cita.value = { id: mensaje.id, autor_id: mensaje.autor_id, contenido: mensaje.contenido?.slice(0, 160) ?? null }
  await nextTick()
  compositor.value?.focus()
}

const pendientesEnvio = reactive(new Map<string, { texto: string; uuid: string; fecha: string; foto?: Foto; cita?: NonNullable<typeof cita.value> }>())
const envioVisible = computed(() => actual.value ? pendientesEnvio.get(actual.value.id) : undefined)
const historialCargado = ref(false)
let refrescando = false
let confirmando = false
let timer: ReturnType<typeof setInterval>
let timerBusqueda: ReturnType<typeof setTimeout>
let solicitudDirectorio: AbortController | undefined
let precargando = false

function quitarFoto() {
  if (foto.value) URL.revokeObjectURL(foto.value.url)
  foto.value = undefined
}

function pegarFoto(evento: ClipboardEvent) {
  const archivo = Array.from(evento.clipboardData?.files ?? []).find(item => item.type.startsWith('image/'))
  if (!archivo) return
  evento.preventDefault()
  if (enviando.value || envioVisible.value) return
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(archivo.type) || archivo.size > 8_000_000) {
    error.value = 'Pega una foto PNG, JPG o WebP de hasta 8 MB.'
    return
  }
  quitarFoto()
  foto.value = { archivo, url: URL.createObjectURL(archivo) }
  error.value = ''
}

async function cargarUsuarios(mas = false) {
  solicitudDirectorio?.abort()
  const solicitud = new AbortController()
  solicitudDirectorio = solicitud
  const q = (busqueda.value ?? '').trim()
  const cursor = mas ? usuarios.value.at(-1)?.id : undefined
  cargandoUsuarios.value = true
  errorDirectorio.value = ''
  try {
    const { data } = await $api2.get<Persona[]>('/chat-interno/usuarios', {
      params: { q, despues: cursor },
      signal: solicitud.signal,
    })
    if (solicitud.signal.aborted) return
    const pagina = data.map(usuario => ({ ...usuario, id: String(usuario.id) }))
    usuarios.value = mas ? [...usuarios.value, ...pagina] : pagina
    masUsuarios.value = data.length === 50
  } catch {
    if (!solicitud.signal.aborted) errorDirectorio.value = 'No se pudo cargar el directorio.'
  } finally {
    if (solicitudDirectorio === solicitud) cargandoUsuarios.value = false
  }
}

async function confirmarVisibles() {
  const chat = actual.value
  const panel = historial.value
  if (!abierto.value || document.hidden || !chat || !panel || confirmando) return
  const limites = panel.getBoundingClientRect()
  const visibles = new Set([...panel.querySelectorAll<HTMLElement>('[data-mensaje]')]
    .filter(el => {
      const rect = el.getBoundingClientRect()
      return rect.bottom > limites.top && rect.top < limites.bottom
    }).map(el => el.dataset.mensaje))
  const ids = mensajes.value.filter(m => m.autor_id !== yo.value && !m.leido_at && visibles.has(m.id)).slice(-50).map(m => m.id)
  if (!ids.length) return
  confirmando = true
  try {
    await $api2.post('/chat-interno/conversaciones/' + chat.id + '/confirmar', { ids, leido: true })
    if (actual.value?.id === chat.id) {
      const ahora = new Date().toISOString()
      for (const mensaje of mensajes.value) {
        if (ids.includes(mensaje.id)) {
          mensaje.recibido_at ||= ahora
          mensaje.leido_at ||= ahora
        }
      }
    }
  } catch {
    // El siguiente refresco vuelve a intentar confirmar.
  } finally {
    confirmando = false
  }
}

async function cargarMensajes(chat: string, antes?: string, bajar = false) {
  if (consultasHistorial.has(chat)) return
  consultasHistorial.add(chat)
  try {
    const panel = historial.value
    const altura = panel?.scrollHeight ?? 0
    const cercaDelFinal = !panel || panel.scrollHeight - panel.scrollTop - panel.clientHeight < 80
    const { data } = await $api2.get<{ usuario_id: string; mensajes: Mensaje[] }>('/chat-interno/conversaciones/' + chat + '/mensajes', { params: { antes } })
    yo.value = String(data.usuario_id)
    const nuevos = data.mensajes.map(m => ({ ...m, id: String(m.id), autor_id: String(m.autor_id) }))
    const anterior = historiales.get(chat)
    const unidoActivo = actual.value?.id === chat
    const unidos = new Map((unidoActivo ? mensajes.value : anterior?.mensajes ?? []).map(m => [m.id, m]))
    for (const mensaje of nuevos) {
      const previo = unidos.get(mensaje.id)
      mensaje.recibido_at ||= previo?.recibido_at ?? null
      mensaje.leido_at ||= previo?.leido_at ?? null
      unidos.set(mensaje.id, mensaje)
    }
    const lista = [...unidos.values()].sort((a, b) => BigInt(a.id) < BigInt(b.id) ? -1 : 1)
    const anteriores = antes || !anterior ? nuevos.length === 50 : anterior.anteriores
    historiales.set(chat, { mensajes: lista, anteriores, consultado: Date.now() })
    if (!unidoActivo) return
    mensajes.value = lista
    masMensajes.value = anteriores
    historialCargado.value = true
    await nextTick()
    if (panel && antes) panel.scrollTop += panel.scrollHeight - altura
    else if (historial.value && (bajar || cercaDelFinal)) historial.value.scrollTop = historial.value.scrollHeight
    if (abierto.value && !document.hidden) {
      const recibidos = nuevos.filter(m => m.autor_id !== yo.value && !m.recibido_at).map(m => m.id)
      void confirmarVisibles().then(async () => {
        const seleccion = historiales.get(chat)?.mensajes
        const sinConfirmar = recibidos.filter(id => !seleccion?.find(m => m.id === id)?.recibido_at)
        if (!sinConfirmar.length) return
        await $api2.post('/chat-interno/conversaciones/' + chat + '/confirmar', { ids: sinConfirmar, leido: false })
        const ahora = new Date().toISOString()
        for (const m of seleccion ?? []) if (sinConfirmar.includes(m.id)) m.recibido_at ||= ahora
      }).catch(() => { /* Se vuelve a intentar al sincronizar. */ })
    }
  } finally {
    consultasHistorial.delete(chat)
  }
}

const destacado = ref<string | null>(null)
const buscandoCita = ref(false)
let quitarDestacado: ReturnType<typeof setTimeout> | undefined

async function irAlMensaje(id: string) {
  const chat = actual.value?.id
  if (!chat || buscandoCita.value) return
  buscandoCita.value = true
  try {
    while (consultasHistorial.has(chat) && actual.value?.id === chat && abierto.value) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    while (actual.value?.id === chat && abierto.value && !mensajes.value.some(m => m.id === id) && masMensajes.value) {
      const primero = mensajes.value[0]?.id
      if (!primero || BigInt(primero) <= BigInt(id)) break
      await cargarMensajes(chat, primero)
      if (mensajes.value[0]?.id === primero) break
    }
    if (actual.value?.id !== chat || !abierto.value) return
    await nextTick()
    const original = historial.value?.querySelector<HTMLElement>('[data-mensaje="' + CSS.escape(id) + '"]')
    if (!original) {
      error.value = 'No se encontró el mensaje original en el historial.'
      return
    }
    destacado.value = id
    clearTimeout(quitarDestacado)
    quitarDestacado = setTimeout(() => { destacado.value = null }, 2200)
    original.focus({ preventScroll: true })
    original.scrollIntoView({ block: 'center', behavior: 'auto' })
  } catch {
    if (actual.value?.id === chat) error.value = 'No se pudo cargar el mensaje original. Intenta de nuevo.'
  } finally {
    buscandoCita.value = false
  }
}

async function cargarAnteriores() {
  if (!actual.value || !mensajes.value[0] || refrescando) return
  refrescando = true
  try {
    await cargarMensajes(actual.value.id, mensajes.value[0].id)
  } catch {
    error.value = 'No se pudo cargar el historial anterior.'
  } finally {
    refrescando = false
  }
}

async function refrescar() {
  if (refrescando || document.hidden) return
  refrescando = true
  cargandoBuzon.value = !buzonCargado.value
  try {
    const { data } = await $api2.get<Conversacion[]>('/chat-interno/conversaciones')
    conversaciones.value = data
    buzonCargado.value = true
    errorConexion.value = ''
    void precargarPendientes(data)
  } catch {
    errorConexion.value = 'Sin conexión con el chat.'
  } finally {
    cargandoBuzon.value = false
    refrescando = false
  }
}

async function precargarPendientes(lista: Conversacion[]) {
  if (precargando) return
  precargando = true
  try {
    for (const chat of lista.filter(item => Number(item.pendientes) > 0).slice(0, 3)) {
      if (!chat.ultimo_id || historiales.get(chat.id)?.mensajes.some(m => m.id === chat.ultimo_id)) continue
      await cargarMensajes(chat.id).catch(() => {})
    }
  } finally {
    precargando = false
  }
}

async function sincronizarHistorial() {
  const chat = actual.value
  if (!abierto.value || document.hidden || !chat) return
  if (Date.now() - (historiales.get(chat.id)?.consultado ?? 0) < 4000) return
  try {
    await cargarMensajes(chat.id)
    if (actual.value?.id === chat.id && error.value === 'No se pudieron cargar los mensajes.') error.value = ''
  } catch {
    if (actual.value?.id === chat.id) error.value = 'No se pudieron cargar los mensajes.'
  }
}

function actualizarChat() {
  void refrescar()
  void sincronizarHistorial()
}

function programarActualizacion() {
  clearInterval(timer)
  timer = setInterval(() => {
    if (abierto.value && actual.value) void sincronizarHistorial()
    else void refrescar()
  }, abierto.value ? 5000 : 30000)
}

async function seleccionar(chat: Conversacion) {
  actual.value = chat
  const guardado = historiales.get(chat.id)
  mensajes.value = guardado?.mensajes ?? []
  borrador.value = ''
  quitarFoto()
  masMensajes.value = guardado?.anteriores ?? false
  historialCargado.value = !!guardado
  error.value = ''
  await nextTick()
  if (historial.value) historial.value.scrollTop = historial.value.scrollHeight
  if (guardado && (chat.ultimo_id ? guardado.mensajes.some(m => m.id === chat.ultimo_id) : Date.now() - guardado.consultado < 4000)) {
    void confirmarVisibles()
    return
  }
  try {
    await cargarMensajes(chat.id, undefined, true)
  } catch {
    if (actual.value?.id === chat.id) error.value = 'No se pudieron cargar los mensajes.'
  }
}

async function iniciar(usuario_id: string) {
  try {
    const { data } = await $api2.post<Conversacion>('/chat-interno/conversaciones', { usuario_id })
    await seleccionar(data)
  } catch {
    error.value = 'No se pudo abrir la conversación.'
  }
}

async function enviar(reintentar = false) {
  const chat = actual.value
  const texto = borrador.value.trim()
  if (!chat || enviando.value) return
  if (!reintentar && (envioVisible.value || (!texto && !foto.value))) return
  const envio = reintentar ? envioVisible.value : { texto, uuid: crypto.randomUUID(), fecha: new Date().toISOString(), foto: foto.value, cita: cita.value ?? undefined }
  if (!envio) return
  pendientesEnvio.set(chat.id, envio)
  enviando.value = true
  if (!reintentar) {
    borrador.value = ''
    foto.value = undefined
    cita.value = null
  }
  error.value = ''
  await nextTick()
  if (historial.value) historial.value.scrollTop = historial.value.scrollHeight
  try {
    const cuerpo = {
      contenido: envio.texto, envio_uuid: envio.uuid, respuesta_id: envio.cita?.id,
    }
    const formulario = envio.foto ? new FormData() : undefined
    if (formulario && envio.foto) {
      formulario.append('contenido', cuerpo.contenido)
      formulario.append('envio_uuid', cuerpo.envio_uuid)
      if (cuerpo.respuesta_id) formulario.append('respuesta_id', cuerpo.respuesta_id)
      formulario.append('imagen', envio.foto.archivo)
    }
    const { data } = await $api2.post<{ id: string; imagen?: string }>('/chat-interno/conversaciones/' + chat.id + '/mensajes',
      formulario ?? cuerpo, formulario ? { headers: { 'Content-Type': undefined } } : undefined)
    const guardado = historiales.get(chat.id)
    const lista = actual.value?.id === chat.id ? mensajes.value : guardado?.mensajes ?? []
    const id = String(data.id)
    if (!lista.some(m => m.id === id)) {
      lista.push({ id, autor_id: yo.value, contenido: envio.texto, created_at: envio.fecha, recibido_at: null, leido_at: null, imagen: data.imagen,
        respuesta_id: envio.cita?.id, respuesta_autor_id: envio.cita?.autor_id, respuesta_texto: envio.cita?.contenido })
      lista.sort((a, b) => BigInt(a.id) < BigInt(b.id) ? -1 : 1)
    }
    const fila = conversaciones.value.find(item => item.id === chat.id)
    conversaciones.value = [{ ...chat, ...fila, ultimo_id: id, ultimo: envio.texto || 'Foto' }, ...conversaciones.value.filter(item => item.id !== chat.id)]
    if (envio.foto) URL.revokeObjectURL(envio.foto.url)
    pendientesEnvio.delete(chat.id)
    if (actual.value?.id === chat.id) errorConexion.value = ''
  } catch {
    if (actual.value?.id === chat.id) error.value = 'No se confirmó el envío.'
  } finally {
    enviando.value = false
  }
}

watch([abierto, tab, busqueda], ([visible, vista], anterior) => {
  clearTimeout(timerBusqueda)
  solicitudDirectorio?.abort()
  solicitudDirectorio = undefined
  if (!visible || vista !== 'usuarios') return
  if (anterior[2] !== busqueda.value) {
    usuarios.value = []
    masUsuarios.value = false
    cargandoUsuarios.value = true
    timerBusqueda = setTimeout(() => void cargarUsuarios(), 250)
  } else {
    void cargarUsuarios()
  }
})
watch(abierto, valor => {
  programarActualizacion()
  if (!valor) {
    visorAbierto.value = false
    return
  }
  error.value = ''
  if (!actual.value) void refrescar()
  else void nextTick(confirmarVisibles)
})
onMounted(() => {
  void refrescar()
  programarActualizacion()
  document.addEventListener('visibilitychange', actualizarChat)
  window.addEventListener('online', actualizarChat)
  window.addEventListener('focus', actualizarChat)
})
onBeforeUnmount(() => {
  clearTimeout(quitarDestacado)
  quitarFoto()
  for (const envio of pendientesEnvio.values()) if (envio.foto) URL.revokeObjectURL(envio.foto.url)
  document.removeEventListener('visibilitychange', actualizarChat)
  window.removeEventListener('online', actualizarChat)
  window.removeEventListener('focus', actualizarChat)
  abierto.value = false
  clearInterval(timer)
  clearTimeout(timerBusqueda)
  solicitudDirectorio?.abort()
})
</script>

<style scoped>
.chat-launcher {
  position: fixed;
  inset-inline-end: max(28px, env(safe-area-inset-right));
  bottom: calc(106px + env(safe-area-inset-bottom));
  z-index: 3000;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid #ffffff30;
  border-radius: 24px;
  background: #07546d;
  color: #fff;
  font-size: .875rem;
  font-weight: 750;
  box-shadow: 0 5px 14px #082f4c40;
  transition: background-color .18s, box-shadow .18s;
}
.chat-launcher.chat-launcher--header {
  position: static;
  height: 36px;
  padding-inline: 10px;
  border: 1px solid #ffffff40;
  background: #ffffff14;
  box-shadow: none;
}
.chat-launcher:hover { background: #086784; box-shadow: 0 7px 18px #082f4c55; }
.chat-launcher:focus-visible { outline: 3px solid #22d3ee; outline-offset: 3px; }
.chat-launcher-count { min-width: 19px; padding: 1px 5px; border-radius: 10px; background: #d6f6ff; color: #084b60; text-align: center; }
:global(.tilk-chat-drawer.v-overlay__content) {
  position: absolute;
  inset: 0 0 0 auto;
  margin: 0;
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
}
.chat-panel {
  --chat-ink: #183048;
  --chat-muted: #4c657c;
  --chat-accent: #07546d;
  --chat-border: #dce7ee;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 18px 0 0 18px;
  background: #fbfdff;
  color: var(--chat-ink);
  box-shadow: -14px 0 55px #081b2f38;
}
.chat-header {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 12px;
  padding: 15px 14px 15px 20px;
  min-height: 78px;
  background: linear-gradient(110deg, #102c45, #0c586e);
  color: #fff;
}
.chat-header h2 {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 1.2rem;
  font-weight: 750;
  letter-spacing: -.02em;
}
.chat-brand-icon, .chat-avatar {
  display: inline-grid;
  flex: 0 0 auto;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: #e4f4f8;
  color: #10607b;
  font-size: .82rem;
  font-weight: 800;
}
.chat-brand-icon, .chat-avatar-header { background: #96ebff26; color: #e8fbff; border: 1px solid #e8fbff38; }
.chat-error {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
  margin: 10px 14px 0;
  padding: 5px 8px 5px 10px;
  border: 1px solid #f1d1d1;
  border-radius: 9px;
  background: #fff3f3;
  color: #963232;
  font-size: .82rem;
  line-height: 1.4;
}
.chat-error span { flex: 1; }
.chat-error button { display: grid; flex: 0 0 28px; height: 28px; place-items: center; }
.chat-nav { padding: 14px 14px 10px; }
.chat-tabs { border: 1px solid #e1eaf0; border-radius: 13px; background: #ecf2f6; }
.chat-tabs :deep(.v-slide-group__content) { gap: 3px; padding: 4px; }
.chat-tabs :deep(.v-tab) {
  flex: 1 1 0;
  min-width: 0;
  padding-inline: 5px;
  border-radius: 9px;
  text-transform: none;
  letter-spacing: 0;
  font-weight: 720;
  font-size: clamp(.72rem, 2.8vw, .85rem);
  color: var(--chat-muted);
}
.chat-tabs :deep(.v-tab .v-btn__prepend) { margin-inline-end: 5px; }
.chat-tabs :deep(.v-tab--selected) { background: #fff; color: var(--chat-accent); box-shadow: 0 1px 4px #16374b26; }
.chat-scroll { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.chat-search { padding: 1px 14px 10px; }
.chat-list { padding: 2px 12px 14px; background: transparent; }
.chat-list-item { margin-bottom: 4px; border-radius: 12px; color: var(--chat-ink); }
.chat-list-item :deep(.v-list-item-title) { font-weight: 720; }
.chat-list-item :deep(.v-list-item-subtitle) { color: var(--chat-muted); opacity: 1; }
.chat-list-item :deep(.v-list-item__prepend) { margin-inline-end: 12px; }
.chat-list-item :deep(.v-list-item__append) { color: var(--chat-accent); margin-inline-start: 8px; }
.chat-list-unread { background: #eaf6fa; }
.chat-unread { min-width: 22px; padding: 2px 6px; border-radius: 20px; background: var(--chat-accent); color: #fff; text-align: center; font-size: .75rem; font-weight: 800; }
.chat-empty { display: grid; justify-items: center; gap: 13px; padding: 42px 12px; text-align: center; }
.chat-empty-icon { display: grid; place-items: center; width: 62px; height: 62px; border-radius: 20px; background: #e4f4f8; color: #12647d; }
.chat-empty h3 { font-size: .98rem; font-weight: 700; }
.chat-primary { background: var(--chat-accent); color: #fff; text-transform: none; letter-spacing: 0; }
.chat-mensajes {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background-color: #f0f5f8;
  background-image: radial-gradient(#b8cbd54d 1px, transparent 1px);
  background-size: 17px 17px;
}
.chat-mensaje {
  align-self: flex-start;
  max-width: 88%;
  border: 1px solid var(--chat-border);
  border-radius: 4px 14px 14px;
  padding: 10px 12px 7px;
  background: #fff;
  box-shadow: 0 1px 2px #18304812;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: .92rem;
}
.chat-mensaje.propio { align-self: flex-end; border-color: #c4e3ec; border-radius: 14px 4px 14px 14px; background: #def3f8; }
.chat-cita {
  border-inline-start: 3px solid #16868c;
  border-radius: 6px;
  background: #154f6c10;
  padding: 5px 8px;
  margin: 0 0 6px;
}
.chat-cita-enlace { display: block; width: 100%; text-align: start; cursor: pointer; }
.chat-cita-enlace:hover, .chat-cita-enlace:focus-visible { background: #16868c25; }
.chat-destacado { outline: 2px solid #087981; outline-offset: 3px; }
.chat-cita strong, .chat-cita span { display: block; }
.chat-cita strong { font-size: .74rem; color: #09595c; }
.chat-cita span { font-size: .79rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chat-respuesta-previa { display: flex; align-items: center; padding: 6px 12px 0; gap: 8px; }
.chat-respuesta-previa .chat-cita { flex: 1; min-width: 0; }
.chat-responder { display: inline-grid; place-items: center; min-width: 25px; min-height: 25px; color: inherit; border-radius: 5px; }
.chat-responder:hover, .chat-responder:focus-visible { background: #154f6c18; }
.chat-message-meta { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 3px 8px; margin-top: 3px; color: var(--chat-muted); font-size: .72rem; }
.chat-receipt { display: inline-flex; align-items: center; gap: 3px; }
.chat-receipt-read { color: #07546d; font-weight: 750; }
.chat-mensaje.propio.chat-mensaje-pendiente { background: #e4eaee; border-color: #d3dde4; color: #4c657c; }
.chat-reintentar { color: #07546d; font-weight: 700; }
.chat-foto { display: block; max-width: 100%; max-height: 320px; object-fit: contain; border-radius: 8px; }
.chat-foto-abrir { position: relative; display: block; max-width: 100%; cursor: zoom-in; border-radius: 8px; }
.chat-foto-abrir:focus-visible { outline: 2px solid #07546d; outline-offset: 3px; }
.chat-foto-ampliar {
  position: absolute;
  right: 7px;
  bottom: 7px;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: #fff;
  background: #142d40da;
}
.chat-visor { height: 100dvh; display: grid; grid-template-rows: auto minmax(0, 1fr); background: #091622; color: #f1f7fc; }
.chat-visor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) 8px max(20px, env(safe-area-inset-left));
  border-bottom: 1px solid #ffffff24;
}
.chat-visor-header h2 { font-size: 1rem; font-weight: 700; }
.chat-visor-contenido { display: grid; place-items: center; min-width: 0; padding: 12px 12px max(12px, env(safe-area-inset-bottom)); }
.chat-visor-contenido img { width: 100%; height: 100%; min-height: 0; object-fit: contain; }
.chat-foto-previa { display: flex; align-items: center; gap: 10px; padding: 8px 14px; background: #fff; }
.chat-foto-previa img { width: 56px; height: 48px; object-fit: cover; border-radius: 6px; }
.chat-foto-previa span { flex: 1; font-size: .85rem; }
.chat-compositor {
  display: flex;
  gap: 9px;
  align-items: end;
  padding: 12px 14px calc(12px + env(safe-area-inset-bottom));
  background: #fff;
  border-top: 1px solid var(--chat-border);
}
.chat-compositor :deep(.v-field) { border-radius: 13px; background: #f6f9fb; }
.chat-compositor .v-btn { border-radius: 13px; }
@media (max-width: 600px) {
  .chat-launcher { inset-inline-end: max(16px, env(safe-area-inset-right)); bottom: calc(88px + env(safe-area-inset-bottom)); }
  .chat-panel { border-radius: 0; }
  .chat-header { padding-inline: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .chat-launcher { transition: none; }
}
</style>
