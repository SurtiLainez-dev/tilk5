
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNuxtApp } from '#app'
import DispositivoInscripcionPanel from '~/components/admin/user/dispositivos/DispositivoInscripcionPanel.vue'

type EstadoDispositivo =
    | 'DETECTADO'
    | 'PENDIENTE'
    | 'AUTORIZADO'
    | 'SUSPENDIDO'
    | 'REVOCADO'

type EstadoCertificado =
    | 'EMITIDO'
    | 'ACTIVO'
    | 'REVOCADO'
    | 'EXPIRADO'

interface Certificado {
  uuid: string
  serial: string
  fingerprint_sha256: string
  estado: EstadoCertificado
  emitido_at: string | null
  activado_at: string | null
  expira_at: string | null
  revocado_at: string | null
  motivo_revocacion: string | null
  created_at?: string | null
}

interface RespuestaCertificados {
  success: boolean
  message?: string
  data?: {
    dispositivo_uuid: string
    dispositivo_estado: string
    certificados: Certificado[]
  }
}

interface RespuestaOperacion {
  success: boolean
  message?: string
}

const props = defineProps<{
  dispositivoUuid: string
  estadoDispositivo: EstadoDispositivo
  activo: boolean
}>()

const { $api2 } = useNuxtApp()

const certificados = ref<Certificado[]>([])
const cargando = ref(false)
const error = ref('')
const procesando = ref(false)

const dialogoRevocar = ref(false)
const certificadoSeleccionado = ref<Certificado | null>(null)
const motivoRevocacion = ref('')

const snackbar = ref(false)
const mensaje = ref('')
const colorMensaje = ref('success')

let numeroCarga = 0

const urlBase = computed(() => {
  return `v2.0/usuarios/dispositivos/${encodeURIComponent(
      props.dispositivoUuid
  )}/certificados`
})

const certificadosOrdenados = computed(() => {
  return [...certificados.value].sort((a, b) => {
    const fechaA = a.emitido_at
        ? new Date(a.emitido_at).getTime()
        : 0

    const fechaB = b.emitido_at
        ? new Date(b.emitido_at).getTime()
        : 0

    return fechaB - fechaA
  })
})

const totalActivos = computed(() => {
  return certificados.value.filter(certificado =>
      certificado.estado === 'ACTIVO' ||
      certificado.estado === 'EMITIDO'
  ).length
})

const notificar = (
    texto: string,
    color = 'success'
) => {
  mensaje.value = texto
  colorMensaje.value = color
  snackbar.value = true
}

const fecha = (valor?: string | null) => {
  if (!valor) return 'Sin registro'

  const date = new Date(valor)

  if (Number.isNaN(date.getTime())) {
    return valor
  }

  return date.toLocaleString('es-HN')
}

const colorEstado = (estado: EstadoCertificado) => {
  switch (estado) {
    case 'ACTIVO':
      return 'success'

    case 'EMITIDO':
      return 'info'

    case 'REVOCADO':
      return 'error'

    case 'EXPIRADO':
      return 'warning'

    default:
      return 'grey'
  }
}

const iconoEstado = (estado: EstadoCertificado) => {
  switch (estado) {
    case 'ACTIVO':
      return 'mdi-shield-check-outline'

    case 'EMITIDO':
      return 'mdi-certificate-outline'

    case 'REVOCADO':
      return 'mdi-shield-off-outline'

    case 'EXPIRADO':
      return 'mdi-clock-alert-outline'

    default:
      return 'mdi-shield-outline'
  }
}

const cargar = async () => {
  if (!props.dispositivoUuid) {
    certificados.value = []
    return
  }

  const solicitud = ++numeroCarga

  cargando.value = true
  error.value = ''

  try {
    const respuesta = await $api2.get<RespuestaCertificados>(
        urlBase.value
    )

    if (solicitud !== numeroCarga) return

    const resultado = respuesta.data

    if (!resultado?.success) {
      throw new Error(
          resultado?.message ||
          'No se pudieron obtener los certificados.'
      )
    }

    certificados.value = Array.isArray(
        resultado.data?.certificados
    )
        ? resultado.data.certificados
        : []

  } catch (e: any) {
    if (solicitud !== numeroCarga) return

    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'No se pudieron cargar los certificados.'

  } finally {
    if (solicitud === numeroCarga) {
      cargando.value = false
    }
  }
}

const descargar = async (certificado: Certificado) => {
  try {
    const respuesta = await $api2.get(
        `${urlBase.value}/${encodeURIComponent(
            certificado.uuid
        )}/descargar`,
        {
          responseType: 'blob'
        }
    )

    const blob = new Blob(
        [respuesta.data],
        { type: 'application/x-pem-file' }
    )

    const url = URL.createObjectURL(blob)

    const elemento = document.createElement('a')

    elemento.href = url
    elemento.download = `tilk-device-${certificado.uuid}.crt`

    document.body.appendChild(elemento)
    elemento.click()
    elemento.remove()

    URL.revokeObjectURL(url)

    notificar('Certificado descargado correctamente.')

  } catch (e: any) {
    notificar(
        e?.response?.data?.message ||
        'No se pudo descargar el certificado.',
        'error'
    )
  }
}

const abrirRevocacion = (certificado: Certificado) => {
  certificadoSeleccionado.value = certificado
  motivoRevocacion.value = ''
  dialogoRevocar.value = true
}

const cerrarRevocacion = () => {
  if (procesando.value) return

  dialogoRevocar.value = false
  certificadoSeleccionado.value = null
  motivoRevocacion.value = ''
}

const confirmarRevocacion = async () => {
  if (!certificadoSeleccionado.value || procesando.value) {
    return
  }

  const motivo = motivoRevocacion.value.trim()

  if (motivo.length < 5) {
    notificar(
        'El motivo debe tener al menos 5 caracteres.',
        'warning'
    )
    return
  }

  procesando.value = true

  try {
    const respuesta = await $api2.put<RespuestaOperacion>(
        `${urlBase.value}/${encodeURIComponent(
            certificadoSeleccionado.value.uuid
        )}/revocar`,
        {
          motivo
        }
    )

    if (!respuesta.data?.success) {
      throw new Error(
          respuesta.data?.message ||
          'No se pudo revocar el certificado.'
      )
    }

    notificar(
        respuesta.data.message ||
        'Certificado marcado como revocado.'
    )

    dialogoRevocar.value = false
    certificadoSeleccionado.value = null
    motivoRevocacion.value = ''

    await cargar()

  } catch (e: any) {
    notificar(
        e?.response?.data?.message ||
        e?.message ||
        'No se pudo revocar el certificado.',
        'error'
    )

  } finally {
    procesando.value = false
  }
}

watch(
    () => [props.dispositivoUuid, props.activo],
    ([uuid, activo]) => {
      if (activo && uuid) {
        cargar()
      }
    },
    { immediate: true }
)

watch(
    () => props.dispositivoUuid,
    () => {
      numeroCarga++
      certificados.value = []
      error.value = ''
      dialogoRevocar.value = false
      certificadoSeleccionado.value = null
      motivoRevocacion.value = ''
    }
)
</script>

<template>
  <div class="certificados-panel">

    <!-- ENCABEZADO -->

    <div class="d-flex flex-wrap align-center ga-3 mb-5">
      <div class="flex-grow-1 min-width-0">
        <h3 class="panel-title">
          Certificados digitales
        </h3>

        <div class="text-body-2 text-medium-emphasis mt-1">
          Identidad criptográfica del dispositivo
        </div>
      </div>

      <v-btn
          color="primary"
          variant="outlined"
          prepend-icon="mdi-refresh"
          :loading="cargando"
          @click="cargar"
      >
        Recargar
      </v-btn>
    </div>

    <!-- INSCRIPCIÓN DEL DISPOSITIVO -->

    <DispositivoInscripcionPanel
        :dispositivo-uuid="dispositivoUuid"
        :estado-dispositivo="estadoDispositivo"
        :activo="activo"
        class="mb-5"
        @generado="cargar"
    />

    <!-- INFORMACIÓN DE SEGURIDAD -->

    <v-alert
        type="info"
        variant="tonal"
        density="comfortable"
        class="mb-5"
    >
      La emisión real de certificados todavía está
      deshabilitada en Tilk Signer.

      La revocación registrada en MySQL deberá
      integrarse con la validación de acceso
      para bloquear efectivamente un certificado.
    </v-alert>

    <!-- RESUMEN -->

    <div class="d-flex flex-wrap ga-2 mb-4">
      <v-chip
          color="primary"
          variant="tonal"
          prepend-icon="mdi-certificate-outline"
      >
        {{ certificados.length }} certificados
      </v-chip>

      <v-chip
          color="success"
          variant="tonal"
          prepend-icon="mdi-shield-check-outline"
      >
        {{ totalActivos }} emitidos o activos
      </v-chip>
    </div>

    <!-- ERROR -->

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        class="mb-4"
    >
      {{ error }}

      <div class="mt-3">
        <v-btn
            size="small"
            variant="outlined"
            @click="cargar"
        >
          Reintentar
        </v-btn>
      </div>
    </v-alert>

    <!-- CARGANDO -->

    <div
        v-if="cargando"
        class="text-center py-10"
    >
      <v-progress-circular
          indeterminate
          color="primary"
      />

      <div class="mt-3 text-medium-emphasis">
        Cargando certificados...
      </div>
    </div>

    <!-- SIN CERTIFICADOS -->

    <v-alert
        v-else-if="!error && !certificados.length"
        type="info"
        variant="outlined"
        icon="mdi-shield-key-outline"
        class="mb-4"
    >
      Este dispositivo todavía no tiene
      certificados registrados.
    </v-alert>

    <!-- LISTADO -->

    <div
        v-else-if="!error"
        class="certificados-lista"
    >
      <v-card
          v-for="certificado in certificadosOrdenados"
          :key="certificado.uuid"
          class="certificado-card pa-4 mb-3"
          elevation="0"
      >
        <div class="d-flex align-start ga-3">
          <v-avatar
              color="blue-lighten-5"
              rounded="lg"
              size="52"
          >
            <v-icon
                icon="mdi-certificate-outline"
                color="primary"
                size="27"
            />
          </v-avatar>

          <div class="flex-grow-1 min-width-0">
            <div class="font-weight-bold text-body-1">
              Certificado digital
            </div>

            <div class="text-caption text-medium-emphasis mt-1">
              Serie: {{ certificado.serial }}
            </div>

            <v-chip
                :color="colorEstado(certificado.estado)"
                :prepend-icon="iconoEstado(certificado.estado)"
                variant="tonal"
                size="small"
                class="mt-2"
            >
              {{ certificado.estado }}
            </v-chip>
          </div>
        </div>

        <v-divider class="my-4" />

        <div class="certificado-datos">
          <div class="dato-fila">
            <span>Emitido</span>
            <strong>
              {{ fecha(certificado.emitido_at) }}
            </strong>
          </div>

          <div class="dato-fila">
            <span>Vencimiento</span>
            <strong>
              {{ fecha(certificado.expira_at) }}
            </strong>
          </div>

          <div class="dato-fila">
            <span>Activado</span>
            <strong>
              {{ fecha(certificado.activado_at) }}
            </strong>
          </div>

          <div class="dato-fila">
            <span>Huella SHA-256</span>
            <code class="fingerprint">
              {{ certificado.fingerprint_sha256 }}
            </code>
          </div>

          <template v-if="certificado.estado === 'REVOCADO'">
            <div class="dato-fila">
              <span>Revocado</span>
              <strong>
                {{ fecha(certificado.revocado_at) }}
              </strong>
            </div>

            <div class="dato-fila">
              <span>Motivo</span>
              <strong>
                {{ certificado.motivo_revocacion || 'Sin motivo' }}
              </strong>
            </div>
          </template>
        </div>

        <v-divider class="my-4" />

        <div class="d-flex flex-wrap ga-2">
          <v-btn
              color="primary"
              variant="outlined"
              prepend-icon="mdi-download"
              @click="descargar(certificado)"
          >
            Descargar
          </v-btn>

          <v-btn
              v-if="
              certificado.estado === 'ACTIVO' ||
              certificado.estado === 'EMITIDO'
            "
              color="error"
              variant="outlined"
              prepend-icon="mdi-shield-off-outline"
              @click="abrirRevocacion(certificado)"
          >
            Revocar
          </v-btn>
        </div>
      </v-card>
    </div>

    <!-- DIÁLOGO DE REVOCACIÓN -->

    <v-dialog
        v-model="dialogoRevocar"
        max-width="520"
        persistent
    >
      <v-card rounded="lg">
        <v-card-title class="pa-5">
          <v-icon
              icon="mdi-shield-off-outline"
              color="error"
              class="mr-2"
          />
          Revocar certificado
        </v-card-title>

        <v-card-text>
          <v-alert
              type="warning"
              variant="tonal"
              class="mb-4"
          >
            Esta acción marcará el certificado
            como revocado en Tilk.

            El bloqueo TLS efectivo requiere
            integrar la comprobación de revocación
            en el servidor.
          </v-alert>

          <v-textarea
              v-model="motivoRevocacion"
              label="Motivo de revocación"
              placeholder="Explica por qué se revoca el certificado..."
              variant="outlined"
              rows="3"
              auto-grow
              maxlength="1000"
              counter
              :disabled="procesando"
          />
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="procesando"
              @click="cerrarRevocacion"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="error"
              :loading="procesando"
              :disabled="motivoRevocacion.trim().length < 5"
              @click="confirmarRevocacion"
          >
            Confirmar revocación
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- NOTIFICACIONES -->

    <v-snackbar
        v-model="snackbar"
        :color="colorMensaje"
        :timeout="4000"
    >
      {{ mensaje }}
    </v-snackbar>
  </div>
</template>

<style scoped>
.certificados-panel {
  width: 100%;
  min-width: 0;
}

.panel-title {
  font-size: 23px;
  font-weight: 800;
  color: #283541;
  line-height: 1.3;
}

.min-width-0 {
  min-width: 0;
}

.certificados-lista {
  width: 100%;
}

.certificado-card {
  background: #ffffff;
  border: 1px solid #e0e8f1;
  border-radius: 16px;
}

.certificado-datos {
  display: flex;
  flex-direction: column;
}

.dato-fila {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  padding: 11px 0;
  border-bottom: 1px solid #eef1f5;
}

.dato-fila:last-child {
  border-bottom: none;
}

.dato-fila span {
  color: #7b8da2;
  font-size: 13px;
}

.dato-fila strong {
  color: #35414d;
  font-size: 13px;
  text-align: right;
  overflow-wrap: anywhere;
}

.fingerprint {
  font-size: 11px;
  color: #1763a4;
  overflow-wrap: anywhere;
  word-break: break-all;
  max-width: 65%;
  text-align: right;
}

@media (max-width: 600px) {
  .panel-title {
    font-size: 20px;
  }

  .dato-fila {
    flex-direction: column;
    gap: 4px;
  }

  .dato-fila strong,
  .fingerprint {
    text-align: left;
    max-width: 100%;
  }
}
</style>
