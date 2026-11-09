
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNuxtApp } from '#app'

type EstadoDispositivo =
    | 'DETECTADO'
    | 'PENDIENTE'
    | 'AUTORIZADO'
    | 'SUSPENDIDO'
    | 'REVOCADO'

interface RespuestaInscripcion {
  success: boolean
  message?: string
  data?: {
    token?: string
    url?: string
    expira_at?: string | null
  }
}

const props = defineProps<{
  dispositivoUuid: string
  estadoDispositivo: EstadoDispositivo
  activo: boolean
}>()

const emit = defineEmits<{
  generado: []
}>()

const { $api } = useNuxtApp()

const generando = ref(false)
const enlace = ref('')
const expiracion = ref<string | null>(null)

const snackbar = ref(false)
const mensaje = ref('')
const colorMensaje = ref('success')

const autorizado = computed(
    () => props.estadoDispositivo === 'AUTORIZADO'
)

const puedeGenerar = computed(
    () =>
        autorizado.value &&
        !!props.dispositivoUuid &&
        !generando.value
)

const notificar = (
    texto: string,
    color = 'success'
) => {
  mensaje.value = texto
  colorMensaje.value = color
  snackbar.value = true
}

const formatearFecha = (valor: string | null) => {
  if (!valor) return 'No disponible'

  const fecha = new Date(valor)

  if (Number.isNaN(fecha.getTime())) {
    return valor
  }

  return fecha.toLocaleString('es-HN')
}

const generarEnlace = async () => {
  if (!puedeGenerar.value) return

  generando.value = true
  enlace.value = ''
  expiracion.value = null

  try {
    const respuesta = await $api.post<RespuestaInscripcion>(
        `v2.0/dispositivos/${encodeURIComponent(
            props.dispositivoUuid
        )}/inscripciones`,
        {}
    )

    const resultado = respuesta.data

    if (!resultado?.success || !resultado.data) {
      throw new Error(
          resultado?.message ||
          'No se pudo generar el enlace.'
      )
    }

    const token = resultado.data.token

    if (!token && !resultado.data.url) {
      throw new Error(
          'El servidor no devolvió un enlace válido.'
      )
    }

    const ruta = token
        ? `/surtilainez/herramientas/dispositivos/inscribir/${encodeURIComponent(token)}`
        : ''

    const url = resultado.data.url || ruta

    enlace.value = new URL(
        url,
        window.location.origin
    ).toString()

    expiracion.value =
        resultado.data.expira_at || null

    notificar('Enlace de inscripción generado.')
    emit('generado')

  } catch (error: any) {
    notificar(
        error?.response?.data?.message ||
        error?.message ||
        'No se pudo generar el enlace.',
        'error'
    )
  } finally {
    generando.value = false
  }
}

const copiarEnlace = async () => {
  if (!enlace.value) return

  try {
    await navigator.clipboard.writeText(enlace.value)
    notificar('Enlace copiado al portapapeles.')
  } catch {
    notificar(
        'No se pudo copiar el enlace.',
        'error'
    )
  }
}

const abrirEnlace = () => {
  if (!enlace.value) return

  window.open(
      enlace.value,
      '_blank',
      'noopener,noreferrer'
  )
}

watch(
    () => props.dispositivoUuid,
    () => {
      enlace.value = ''
      expiracion.value = null
    }
)
</script>

<template>
  <div class="inscripcion-panel">
    <v-card
        elevation="0"
        rounded="lg"
        class="inscripcion-card"
    >
      <div class="d-flex align-start ga-3 mb-4">
        <v-avatar
            color="blue-lighten-5"
            rounded="lg"
            size="52"
        >
          <v-icon
              icon="mdi-link-variant"
              color="primary"
              size="28"
          />
        </v-avatar>

        <div class="flex-grow-1">
          <h3 class="text-subtitle-1 font-weight-bold">
            Inscripción del dispositivo
          </h3>

          <p class="text-body-2 text-medium-emphasis mt-1">
            Genera un enlace seguro para solicitar
            el certificado desde el propio equipo.
          </p>
        </div>
      </div>

      <v-alert
          v-if="!autorizado"
          type="warning"
          variant="tonal"
          density="comfortable"
          class="mb-4"
      >
        Debes autorizar el dispositivo antes
        de generar un enlace de inscripción.
      </v-alert>

      <v-alert
          v-else
          type="info"
          variant="tonal"
          density="comfortable"
          class="mb-4"
      >
        El enlace debe abrirse desde el dispositivo
        que recibirá el certificado digital.
      </v-alert>

      <v-btn
          block
          color="primary"
          size="large"
          prepend-icon="mdi-link-plus"
          :loading="generando"
          :disabled="!puedeGenerar"
          @click="generarEnlace"
      >
        Generar enlace de inscripción
      </v-btn>

      <template v-if="enlace">
        <v-divider class="my-5" />

        <div class="d-flex align-center ga-2 mb-3">
          <v-icon
              icon="mdi-check-circle-outline"
              color="success"
          />
          <strong>Enlace generado</strong>
        </div>

        <v-textarea
            :model-value="enlace"
            label="Enlace de inscripción"
            variant="outlined"
            rows="3"
            readonly
            hide-details
            class="mb-3"
        />

        <div
            v-if="expiracion"
            class="text-caption text-medium-emphasis mb-4"
        >
          <v-icon icon="mdi-clock-outline" size="16" />
          Vence: {{ formatearFecha(expiracion) }}
        </div>

        <div class="d-flex flex-wrap ga-2">
          <v-btn
              color="primary"
              variant="outlined"
              prepend-icon="mdi-content-copy"
              @click="copiarEnlace"
          >
            Copiar enlace
          </v-btn>

          <v-btn
              color="primary"
              variant="tonal"
              prepend-icon="mdi-open-in-new"
              @click="abrirEnlace"
          >
            Abrir enlace
          </v-btn>
        </div>

        <v-alert
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-4"
        >
          El enlace es temporal y sensible.
          Compártelo únicamente con el colaborador autorizado.
        </v-alert>
      </template>
    </v-card>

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
.inscripcion-panel {
  width: 100%;
  min-width: 0;
}

.inscripcion-card {
  padding: 22px;
  background: #ffffff;
  border: 1px solid #e0e8f1;
}

@media (max-width: 600px) {
  .inscripcion-card {
    padding: 16px;
  }
}
</style>
