<template>
  <section class="pa-6">
    <div class="d-flex flex-wrap align-center justify-space-between mb-4 ga-3">
      <h1 class="text-h5">Notificaciones salientes</h1>
      <v-btn variant="tonal" prepend-icon="mdi-refresh" :loading="cargando" @click="cargar()">Actualizar</v-btn>
    </div>
    <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
    <v-alert v-if="confirmacion" type="success" class="mb-4">{{ confirmacion }}</v-alert>
    <v-table>
      <thead>
        <tr>
          <th>Fecha</th><th>Cliente y destino</th><th>Tipo y canal</th>
          <th>Responsable</th><th>Estado</th><th>Mensaje</th><th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="fila in filas" :key="fila.id">
          <td>{{ fecha(fila.creada_at) }}</td>
          <td>{{ fila.cliente }}<br><small>{{ fila.numero_destino }}</small></td>
          <td>{{ fila.tipo === 'PAGO' ? 'Pago' : 'Cobro' }} · {{ fila.canal === 'WHATSAPP' ? 'WhatsApp' : 'SMS' }}</td>
          <td>{{ fila.usuario || (fila.origen === 'SISTEMA' ? 'Sistema' : fila.usuario_id || 'Usuario sin identificar') }}</td>
          <td>
            {{ estados[fila.estado] || fila.estado }}
            <div v-if="fila.error_detalle" class="text-caption">{{ fila.error_detalle }}</div>
          </td>
          <td>
            <details v-if="fila.contenido">
              <summary>Ver mensaje</summary>
              <div class="mensaje">{{ fila.contenido }}</div>
            </details>
            <small v-if="fila.reenviada_de_id">Reenvío de #{{ fila.reenviada_de_id }}</small>
          </td>
          <td><v-btn v-if="fila.reenviable" size="small" variant="text" @click="elegir(fila)">Reenviar</v-btn></td>
        </tr>
        <tr v-if="!filas.length"><td colspan="7">{{ cargando ? 'Cargando…' : 'No hay notificaciones registradas.' }}</td></tr>
      </tbody>
    </v-table>
    <v-btn v-if="siguiente" class="mt-4" variant="tonal" :loading="cargando" @click="cargar(siguiente)">Cargar más</v-btn>

    <v-dialog :model-value="!!seleccion" :persistent="enviando" max-width="530" @update:model-value="!$event && cerrar()">
      <v-card title="Reenviar comprobante por WhatsApp">
        <v-card-text>
          <p class="mb-3">{{ seleccion?.cliente }}</p>
          <v-alert v-if="errorEnvio" type="error" class="mb-3">{{ errorEnvio }}</v-alert>
          <v-select v-model="telefono" label="Otro teléfono del cliente" :items="opciones"
                    item-title="titulo" item-value="id" :loading="cargandoDestinos" :disabled="enviando"
                    no-data-text="No hay otro teléfono disponible" />
          <v-checkbox v-if="requiereAutorizacion" v-model="autorizado" :disabled="enviando"
                      label="El cliente autorizó el envío a este teléfono." />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="enviando" @click="cerrar">Cancelar</v-btn>
          <v-btn color="primary" :loading="enviando" :disabled="!telefono || (requiereAutorizacion && !autorizado)"
                 @click="reenviar">Enviar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
type Fila = {
  id: string
  cliente: string
  usuario: string | null
  usuario_id: string | null
  numero_destino: string
  tipo: string
  canal: string
  origen: string
  estado: string
  contenido: string | null
  error_detalle: string | null
  creada_at: string
  reenviada_de_id: string | null
  reenviable: boolean
}
type Destino = { id: string; numero: string; detalle: string; requiere_autorizacion: boolean }

const { $api2 } = useNuxtApp()
const ruta = 'admin/notificaciones-salientes'
const filas = ref<Fila[]>([])
const siguiente = ref<string | null>(null)
const cargando = ref(false)
const error = ref('')
const confirmacion = ref('')
const estados: Record<string, string> = {
  PENDIENTE: 'Pendiente', EN_PROCESO: 'En proceso', ENVIADA: 'Enviada',
  ENTREGADA: 'Entregada', LEIDA: 'Leída', FALLIDA: 'Fallida',
  SIN_CONFIRMAR: 'Sin confirmar', CANCELADA: 'Cancelada',
}
const formato = new Intl.DateTimeFormat('es-HN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Tegucigalpa' })
const fecha = (valor: string) => {
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? valor : formato.format(fecha)
}
const mensajeError = (causa: unknown, respaldo: string) => {
  const mensaje = (causa as { response?: { data?: { message?: unknown } } })?.response?.data?.message
  return typeof mensaje === 'string' ? mensaje : respaldo
}

async function cargar(antes?: string | null) {
  cargando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<{ items: Fila[]; siguiente: string | null }>(ruta, { params: antes ? { antes } : {} })
    filas.value = antes ? [...filas.value, ...data.items] : data.items
    siguiente.value = data.siguiente
  } catch (causa) {
    error.value = mensajeError(causa, 'No se pudieron consultar los envíos.')
  } finally {
    cargando.value = false
  }
}

const seleccion = ref<Fila | null>(null)
const destinos = ref<Destino[]>([])
const telefono = ref<string | null>(null)
const autorizado = ref(false)
const operacion = ref('')
const cargandoDestinos = ref(false)
const enviando = ref(false)
const errorEnvio = ref('')
const opciones = computed(() => destinos.value.map(item => ({ ...item, titulo: [item.detalle, item.numero].filter(Boolean).join(' · ') })))
const requiereAutorizacion = computed(() => destinos.value.find(item => item.id === telefono.value)?.requiere_autorizacion)
watch(telefono, () => {
  autorizado.value = false
  operacion.value = crypto.randomUUID()
})

async function elegir(fila: Fila) {
  seleccion.value = fila
  telefono.value = null
  destinos.value = []
  errorEnvio.value = ''
  cargandoDestinos.value = true
  try {
    const { data } = await $api2.get<Destino[]>(ruta + '/' + fila.id + '/destinatarios')
    if (seleccion.value?.id === fila.id) destinos.value = data
  } catch (causa) {
    if (seleccion.value?.id === fila.id) errorEnvio.value = mensajeError(causa, 'No se pudo consultar la agenda.')
  } finally {
    if (seleccion.value?.id === fila.id) cargandoDestinos.value = false
  }
}

function cerrar() {
  if (!enviando.value) seleccion.value = null
}

async function reenviar() {
  if (enviando.value || !seleccion.value || !telefono.value) return
  enviando.value = true
  errorEnvio.value = ''
  confirmacion.value = ''
  try {
    await $api2.post(ruta + '/' + seleccion.value.id + '/reenviar', {
      telefono_id: telefono.value, autorizacion: autorizado.value, operacion_id: operacion.value,
    })
    seleccion.value = null
    confirmacion.value = 'Chatwoot aceptó el reenvío.'
  } catch (causa) {
    errorEnvio.value = mensajeError(causa, 'El reenvío quedó sin confirmar. Revisa el historial antes de intentarlo nuevamente.')
  } finally {
    enviando.value = false
    await cargar()
  }
}

onMounted(() => cargar())
</script>

<style scoped>
.mensaje { white-space: pre-wrap; min-width: 13rem; max-width: 26rem; padding-block: 0.5rem; }
</style>
