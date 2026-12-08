<template>
  <section aria-label="Solicitudes de dispositivos">
    <div class="d-flex align-center ga-3 mb-4">
      <v-select v-model="estado" :items="estados" label="Estado" variant="outlined" density="compact" hide-details />
      <v-btn icon="mdi-refresh" aria-label="Recargar solicitudes" variant="tonal" :loading="cargando" @click="cargar" />
    </div>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-3">{{ error }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate />
    <p v-else-if="!solicitudes.length" class="text-medium-emphasis">No hay solicitudes para este estado.</p>
    <v-card v-for="solicitud in solicitudes" :key="solicitud.uuid" variant="outlined" class="mb-3 pa-4">
      <div class="d-flex flex-wrap align-center justify-space-between ga-2">
        <div>
          <strong>{{ solicitud.dispositivo || 'Dispositivo' }}</strong>
          <div class="text-body-2">{{ solicitud.usuario }} · {{ fecha(solicitud.created_at) }}</div>
        </div>
        <v-chip size="small" variant="tonal">{{ solicitud.estado }}</v-chip>
      </div>
      <p v-if="solicitud.motivo" class="mt-2">{{ solicitud.motivo }}</p>
      <p v-if="solicitud.observacion_admin" class="mt-2 text-medium-emphasis">{{ solicitud.observacion_admin }}</p>
      <v-btn v-if="disponible(solicitud)" class="mt-3" size="small" color="primary" variant="tonal"
        @click="seleccionar(solicitud)">Revisar solicitud</v-btn>
    </v-card>
    <v-pagination v-if="paginas > 1" v-model="pagina" :length="paginas" :total-visible="5" />
    <v-dialog v-model="dialogo" max-width="480" :persistent="guardando">
      <v-card title="Revisar solicitud">
        <v-card-text>
          <p class="mb-3">{{ seleccion?.dispositivo }} · {{ seleccion?.usuario }}</p>
          <v-textarea v-model="observacion" label="Observación" variant="outlined" maxlength="250" counter />
          <v-alert v-if="errorRevision" type="error" variant="tonal">{{ errorRevision }}</v-alert>
        </v-card-text>
        <v-card-actions>
          <v-btn :disabled="guardando" @click="dialogo = false">Cerrar</v-btn>
          <v-spacer />
          <v-btn color="error" :disabled="guardando" @click="resolver('RECHAZAR')">Rechazar</v-btn>
          <v-btn color="primary" variant="flat" :disabled="guardando" @click="resolver('APROBAR')">Aprobar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { useDispositivoSolicitudesService, type EstadoSolicitud, type SolicitudDispositivo } from '~/services/admin/user/dispositivo_solicitudes.service'

const service = useDispositivoSolicitudesService()
const estados: EstadoSolicitud[] = ['PENDIENTE', 'APROBADA', 'RECHAZADA', 'CANCELADA', 'EXPIRADA']
const estado = ref<EstadoSolicitud>('PENDIENTE')
const solicitudes = ref<SolicitudDispositivo[]>([])
const pagina = ref(1)
const paginas = ref(1)
const cargando = ref(false)
const error = ref('')
const errorRevision = ref('')
const guardando = ref(false)
const dialogo = ref(false)
const seleccion = ref<SolicitudDispositivo | null>(null)
const observacion = ref('')
const fecha = (valor: string) => new Date(valor).toLocaleString('es-HN')
const disponible = (s: SolicitudDispositivo) => s.estado === 'PENDIENTE' && (!s.expira_at || Date.parse(s.expira_at) > Date.now())
let version = 0

async function cargar() {
  const actual = ++version
  cargando.value = true
  error.value = ''
  try {
    const resultado = await service.listar(estado.value, pagina.value)
    if (actual !== version) return
    solicitudes.value = resultado.data
    paginas.value = resultado.last_page
    if (pagina.value > paginas.value) pagina.value = paginas.value
  } catch (e: any) {
    if (actual === version) error.value = e?.response?.data?.message || e?.message || 'No se pudieron cargar las solicitudes.'
  } finally {
    if (actual === version) cargando.value = false
  }
}

function seleccionar(solicitud: SolicitudDispositivo) {
  seleccion.value = solicitud
  observacion.value = ''
  errorRevision.value = ''
  dialogo.value = true
}

async function resolver(accion: 'APROBAR' | 'RECHAZAR') {
  if (!seleccion.value || guardando.value) return
  guardando.value = true
  errorRevision.value = ''
  try {
    await service.resolver(seleccion.value.uuid, accion, observacion.value.trim())
    dialogo.value = false
    await cargar()
  } catch (e: any) {
    errorRevision.value = e?.response?.data?.message || e?.message || 'No se pudo revisar la solicitud.'
  } finally {
    guardando.value = false
  }
}

watch(estado, () => { pagina.value = 1 }, { flush: 'sync' })
watch([estado, pagina], cargar, { immediate: true })
</script>
