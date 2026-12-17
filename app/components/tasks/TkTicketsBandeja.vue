<template>
  <section aria-label="Tickets de soporte" class="pa-3">
    <div class="d-flex align-center justify-space-between mb-2">
      <h2 class="text-subtitle-1 font-weight-bold">Tickets de soporte</h2>
      <v-btn icon="mdi-refresh" variant="text" size="small" aria-label="Actualizar tickets" :loading="cargando" @click="cargar" />
    </div>
    <p v-if="veCola && !esAgente" class="text-caption mb-3">
      Puedes consultar los tickets sin asignar. Solo un agente activo con auditor asignado puede tomarlos.
    </p>
    <v-alert v-if="error && !seleccion" type="error" density="compact" variant="tonal">{{ error }}</v-alert>
    <p v-else-if="!tickets.length && !cargando" class="text-body-2">{{ veCola ? 'No hay tickets en esta bandeja.' : 'Aquí aparecen los tickets que creaste, los que te asignaron y los que debes auditar.' }}</p>
    <v-list v-else density="compact" class="lista-tickets">
      <v-list-item v-for="ticket in tickets" :key="ticket.id" :title="ticket.titulo"
          :subtitle="estado(ticket)" prepend-icon="mdi-ticket-confirmation-outline"
          @click="abrir(ticket.id)" />
    </v-list>
    <v-dialog :model-value="!!seleccion" max-width="700" :persistent="guardando"
        @update:model-value="valor => { if (!valor) seleccion = null }">
      <v-card v-if="seleccion" :title="seleccion.titulo" :subtitle="estado(seleccion)">
        <v-card-text>
          <p class="text-caption mb-2">{{ seleccion.cod }}</p>
          <p class="detalle-ticket">{{ seleccion.detalle }}</p>
          <p v-if="seleccion.ruta_origen" class="text-caption mt-2">Origen {{ seleccion.ruta_origen }}</p>
          <v-img v-if="seleccion.captura" :src="'data:image/png;base64,' + seleccion.captura"
              alt="Captura del solicitante" max-height="350" class="mt-3" />
          <v-alert v-if="error" type="error" density="compact" variant="tonal" class="my-3">{{ error }}</v-alert>
          <template v-if="seleccion.puede_tomar">
            <v-select v-model="categoria" label="Categoría" :items="catalogos.categorias" item-title="nombre" item-value="id" class="mt-4" />
            <v-select v-model="prioridad" label="Prioridad" :items="catalogos.prioridades" item-title="nombre" item-value="id" />
            <v-select v-model="etiquetas" label="Etiquetas" :items="catalogos.etiquetas" item-title="nombre" item-value="id" multiple chips />
          </template>
          <v-textarea v-if="seleccion.puede_entregar || seleccion.puede_auditar" v-model="comentario"
              :label="seleccion.puede_auditar ? 'Decisión de auditoría' : 'Resultado del ticket'"
              maxlength="8000" rows="3" class="mt-4" />
          <v-list v-if="seleccion.actividad.length" density="compact">
            <v-list-subheader>Historial</v-list-subheader>
            <v-list-item v-for="(evento, indice) in seleccion.actividad" :key="indice" :subtitle="evento.detalle" />
          </v-list>
        </v-card-text>
        <v-card-actions class="flex-wrap">
          <v-spacer />
          <v-btn :disabled="guardando" @click="seleccion = null">Cerrar ficha</v-btn>
          <v-btn v-if="seleccion.puede_tomar" color="primary" variant="flat" :loading="guardando"
              :disabled="!categoria || !prioridad || !etiquetas.length" @click="guardar('tomar')">Tomar ticket</v-btn>
          <v-btn v-if="seleccion.puede_entregar" color="primary" variant="flat" :loading="guardando"
              :disabled="!comentario.trim()" @click="guardar('entregar')">Enviar a auditoría</v-btn>
          <template v-if="seleccion.puede_auditar">
            <v-btn :disabled="!comentario.trim() || guardando" @click="guardar('devolver')">Devolver</v-btn>
            <v-btn color="primary" variant="flat" :loading="guardando"
                :disabled="!comentario.trim()" @click="guardar('aprobar')">Aprobar y cerrar</v-btn>
          </template>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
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
  puede_tomar: boolean
  puede_entregar: boolean
  puede_auditar: boolean
  actividad: { detalle: string }[]
}
interface Opcion { id: string; nombre: string }
const { $api2 } = useNuxtApp()
const tickets = ref<Ticket[]>([])
const esAgente = ref(false)
const veCola = ref(false)
const seleccion = ref<DetalleTicket | null>(null)
const catalogos = ref<{ categorias: Opcion[]; prioridades: Opcion[]; etiquetas: Opcion[] }>({
  categorias: [], prioridades: [], etiquetas: [],
})
const categoria = ref<string | null>(null)
const prioridad = ref<string | null>(null)
const etiquetas = ref<string[]>([])
const comentario = ref('')
const error = ref('')
const cargando = ref(false)
const guardando = ref(false)
let versionDetalle = 0
let refresco: ReturnType<typeof setInterval> | undefined

function cargarVisible() {
  if (!document.hidden) void cargar()
}

function estado(ticket: Ticket) {
  if (!ticket.responsable_id) return 'Sin asignar'
  if (ticket.estado === 'CERRADA_POR_EL_USUARIO') return 'Por auditar'
  if (ticket.estado === 'COMPLETADA') return 'Completado'
  return ticket.estado === 'TRABAJANDO' ? 'En trabajo' : 'Asignado'
}

async function cargar() {
  if (cargando.value) return
  cargando.value = true
  try {
    const { data } = await $api2.get<{ tickets: Ticket[]; es_agente: boolean; ve_cola_soporte?: boolean }>('tk/tickets')
    tickets.value = data.tickets
    esAgente.value = data.es_agente
    veCola.value = data.ve_cola_soporte ?? data.es_agente
    if (!seleccion.value) error.value = ''
  } catch {
    error.value = 'No se pudo actualizar la bandeja de tickets.'
  } finally {
    cargando.value = false
  }
}

async function abrir(id: string) {
  const version = ++versionDetalle
  error.value = ''
  try {
    const { data } = await $api2.get<DetalleTicket>('tk/tickets/' + id)
    if (version !== versionDetalle) return
    categoria.value = null
    prioridad.value = null
    etiquetas.value = []
    comentario.value = ''
    seleccion.value = data
    if (data.puede_tomar) {
      const respuesta = await $api2.get<typeof catalogos.value>('tk/tickets/catalogos')
      if (version === versionDetalle) catalogos.value = respuesta.data
    }
  } catch {
    if (version === versionDetalle) error.value = 'No se pudo abrir el ticket o cargar su clasificación.'
  }
}

async function guardar(accion: 'tomar' | 'entregar' | 'aprobar' | 'devolver') {
  if (!seleccion.value || guardando.value) return
  const id = seleccion.value.id
  guardando.value = true
  error.value = ''
  try {
    if (accion === 'tomar') {
      await $api2.post('tk/tickets/' + id + '/tomar', { categoria: categoria.value, prioridad: prioridad.value, etiquetas: etiquetas.value })
    } else {
      await $api2.post('tk/tickets/' + id + '/decision', { accion, comentario: comentario.value })
    }
    await abrir(id)
    await cargar()
  } catch (e) {
    const respuesta = e as { response?: { status?: number } }
    if (respuesta.response?.status === 409) {
      seleccion.value = null
      await cargar()
      error.value = 'El ticket cambió. Abre el registro actualizado en la bandeja.'
    } else error.value = 'No se pudo guardar la acción. Revisa la información y vuelve a intentarlo.'
  } finally {
    guardando.value = false
  }
}

onMounted(() => {
  void cargar()
  window.addEventListener('tk:tickets-actualizados', cargar)
  document.addEventListener('visibilitychange', cargarVisible)
  refresco = setInterval(cargarVisible, 30_000)
})
onBeforeUnmount(() => {
  versionDetalle++
  window.removeEventListener('tk:tickets-actualizados', cargar)
  document.removeEventListener('visibilitychange', cargarVisible)
  clearInterval(refresco)
})
</script>

<style scoped>
.lista-tickets { max-height: 275px; overflow-y: auto; }
.detalle-ticket { white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
