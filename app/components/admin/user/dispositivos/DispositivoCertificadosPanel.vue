
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import {
  useDispositivoCertificadosService,
  type CertificadoDispositivo
} from '~/services/admin/user/dispositivo_certificados.service'

import DispositivoInscripcionPanel from '~/components/admin/user/dispositivos/DispositivoInscripcionPanel.vue'

const props = defineProps<{
  dispositivoUuid: string
  estadoDispositivo?: string | null
  activo?: boolean
}>()

const service = useDispositivoCertificadosService()

const certificados = ref<CertificadoDispositivo[]>([])
const cargando = ref(false)
const procesando = ref(false)
const error = ref('')
const mensaje = ref('')
const snackbar = ref(false)

const confirmarRevocacion = ref(false)
const seleccionado = ref<CertificadoDispositivo | null>(null)
const motivo = ref('')

let secuencia = 0

const autorizado = computed(
    () => props.estadoDispositivo === 'AUTORIZADO'
)

const fecha = (valor?: string | null) => {
  if (!valor) return '—'

  const d = new Date(valor.replace(' ', 'T'))

  return Number.isNaN(d.getTime())
      ? valor
      : d.toLocaleString('es-HN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'America/Tegucigalpa'
      })
}

const colorEstado = (estado: string) => ({
  ACTIVO: 'success',
  EMITIDO: 'info',
  REVOCADO: 'error',
  EXPIRADO: 'warning'
} as Record<string, string>)[estado] || 'secondary'

const obtenerError = (e: any) =>
    e?.response?.data?.message ||
    e?.message ||
    'Ocurrió un error inesperado.'

const cargar = async () => {
  if (!props.dispositivoUuid) return

  const actual = ++secuencia

  cargando.value = true
  error.value = ''

  try {
    const data = await service.listar(props.dispositivoUuid)

    if (actual !== secuencia) return

    certificados.value = data.certificados || []
  } catch (e) {
    if (actual === secuencia) {
      error.value = obtenerError(e)
    }
  } finally {
    if (actual === secuencia) {
      cargando.value = false
    }
  }
}

watch(
    () => [props.dispositivoUuid, props.activo],
    ([uuid, activo]) => {
      if (uuid && activo !== false) {
        cargar()
      } else {
        secuencia++
        certificados.value = []
        cargando.value = false
      }
    },
    { immediate: true }
)

const descargar = async (
    certificado: CertificadoDispositivo
) => {
  procesando.value = true
  error.value = ''

  try {
    await service.descargar(
        props.dispositivoUuid,
        certificado.uuid
    )
  } catch (e) {
    error.value = obtenerError(e)
  } finally {
    procesando.value = false
  }
}

const pedirRevocacion = (
    certificado: CertificadoDispositivo
) => {
  seleccionado.value = certificado
  motivo.value = ''
  confirmarRevocacion.value = true
}

const revocar = async () => {
  if (
      !seleccionado.value ||
      motivo.value.trim().length < 5 ||
      procesando.value
  ) {
    return
  }

  procesando.value = true
  error.value = ''

  try {
    await service.revocar(
        props.dispositivoUuid,
        seleccionado.value.uuid,
        motivo.value.trim()
    )

    confirmarRevocacion.value = false
    seleccionado.value = null
    motivo.value = ''

    mensaje.value = 'Certificado marcado como revocado en Tilk.'
    snackbar.value = true

    await cargar()
  } catch (e) {
    error.value = obtenerError(e)
  } finally {
    procesando.value = false
  }
}
</script>

<template>
  <section class="pa-4 pa-md-6">

    <!-- ENCABEZADO -->

    <div
        class="d-flex align-center justify-space-between flex-wrap ga-2 mb-4"
    >
      <div>
        <div class="text-h6 font-weight-bold">
          Certificados digitales
        </div>

        <div class="text-body-2 text-medium-emphasis">
          Identidad criptográfica del dispositivo
        </div>
      </div>

      <v-btn
          variant="outlined"
          color="primary"
          prepend-icon="mdi-refresh"
          :loading="cargando"
          @click="cargar"
      >
        Recargar
      </v-btn>
    </div>

    <!-- ERRORES -->

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        closable
        class="mb-4"
        @click:close="error = ''"
    >
      {{ error }}
    </v-alert>

    <!-- ADVERTENCIA DE AUTORIZACIÓN -->

    <v-alert
        v-if="!autorizado"
        type="warning"
        variant="tonal"
        class="mb-4"
    >
      Este dispositivo debe estar AUTORIZADO
      antes de solicitar una inscripción.
    </v-alert>

    <!-- INSCRIPCIÓN -->

    <DispositivoInscripcionPanel
        :dispositivo-uuid="dispositivoUuid"
        :estado-dispositivo="estadoDispositivo as any"
        :activo="activo !== false"
        class="mb-5"
        @generado="cargar"
    />

    <!-- INFORMACIÓN DE SEGURIDAD -->

    <v-alert
        type="info"
        variant="tonal"
        class="mb-4"
        density="comfortable"
    >
      La emisión del certificado depende de la disponibilidad de Tilk Signer.

      La revocación registrada en MySQL no
      bloquea por sí sola un certificado TLS:
      falta integrar su comprobación en el acceso.
    </v-alert>

    <!-- LISTADO DE CERTIFICADOS -->

    <div class="d-flex align-center ga-2 mb-3">
      <v-icon
          icon="mdi-certificate-outline"
          color="primary"
      />

      <div class="font-weight-bold">
        Certificados registrados
      </div>

      <v-chip
          size="small"
          color="primary"
          variant="tonal"
      >
        {{ certificados.length }}
      </v-chip>
    </div>

    <v-skeleton-loader
        v-if="cargando"
        type="article, article"
    />

    <v-alert
        v-else-if="!certificados.length"
        type="info"
        variant="outlined"
        icon="mdi-shield-key-outline"
    >
      Este dispositivo todavía no tiene
      certificados registrados.
    </v-alert>

    <div
        v-else
        class="d-flex flex-column ga-3"
    >
      <v-card
          v-for="certificado in certificados"
          :key="certificado.uuid"
          variant="outlined"
          rounded="lg"
      >
        <v-card-text>

          <div
              class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3"
          >
            <div class="d-flex align-center ga-2">
              <v-icon
                  icon="mdi-certificate-outline"
                  color="primary"
                  size="28"
              />

              <span class="font-weight-bold">
                Certificado del dispositivo
              </span>
            </div>

            <v-chip
                :color="colorEstado(certificado.estado)"
                size="small"
                variant="tonal"
            >
              {{ certificado.estado }}
            </v-chip>
          </div>

          <v-row dense>
            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">
                Emitido
              </div>

              <div>
                {{ fecha(certificado.emitido_at) }}
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="text-caption text-medium-emphasis">
                Vencimiento
              </div>

              <div>
                {{ fecha(certificado.expira_at) }}
              </div>
            </v-col>

            <v-col cols="12">
              <div class="text-caption text-medium-emphasis">
                Número de serie
              </div>

              <div class="text-body-2 text-break">
                {{ certificado.serial }}
              </div>
            </v-col>

            <v-col cols="12">
              <div class="text-caption text-medium-emphasis">
                Huella SHA-256
              </div>

              <div class="text-body-2 text-break">
                {{ certificado.fingerprint_sha256 }}
              </div>
            </v-col>

            <v-col
                v-if="certificado.revocado_at"
                cols="12"
            >
              <div class="text-caption text-medium-emphasis">
                Revocado
              </div>

              <div>
                {{ fecha(certificado.revocado_at) }}
                ·
                {{ certificado.motivo_revocacion }}
              </div>
            </v-col>
          </v-row>

          <div class="d-flex ga-2 mt-4 flex-wrap">
            <v-btn
                variant="outlined"
                prepend-icon="mdi-download"
                :disabled="procesando"
                @click="descargar(certificado)"
            >
              Descargar PEM
            </v-btn>

            <v-btn
                v-if="
                certificado.estado !== 'REVOCADO' &&
                certificado.estado !== 'EXPIRADO'
              "
                variant="outlined"
                color="error"
                prepend-icon="mdi-shield-off-outline"
                :disabled="procesando"
                @click="pedirRevocacion(certificado)"
            >
              Revocar
            </v-btn>
          </div>

        </v-card-text>
      </v-card>
    </div>

    <!-- CONFIRMAR REVOCACIÓN -->

    <v-dialog
        v-model="confirmarRevocacion"
        max-width="480"
    >
      <v-card rounded="lg">
        <v-card-title class="pt-5 px-5">
          Revocar certificado
        </v-card-title>

        <v-card-text>
          <p class="mb-4">
            Esta operación marcará el certificado
            como revocado en Tilk.
            No se puede deshacer desde esta pantalla.
          </p>

          <v-textarea
              v-model="motivo"
              label="Motivo obligatorio (mínimo 5 caracteres)"
              variant="outlined"
              rows="3"
              counter="1000"
              maxlength="1000"
          />
        </v-card-text>

        <v-card-actions class="px-5 pb-5">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="procesando"
              @click="confirmarRevocacion = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="error"
              :loading="procesando"
              :disabled="motivo.trim().length < 5"
              @click="revocar"
          >
            Confirmar revocación
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- NOTIFICACIONES -->

    <v-snackbar
        v-model="snackbar"
        color="success"
        :timeout="3500"
    >
      {{ mensaje }}
    </v-snackbar>

  </section>
</template>
