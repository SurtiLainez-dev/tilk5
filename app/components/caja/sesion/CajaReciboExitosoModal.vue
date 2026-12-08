
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import axios from 'axios'
import { CajaService } from '~/services/caja/caja.service'
import EnviarReciboWhatsapp from './EnviarReciboWhatsapp.vue'
import { useDocumentosPdf } from
      '@app/composables/documentos/useDocumentosPdf'

const {
  generandoPdf,
  errorPdf,
  abrirDocumento
} = useDocumentosPdf()

type ReciboConfirmado = {
  codigo: string
  monto: number
  saldo_nuevo: number
  whatsapp: { estado: string; mensaje?: string }
}

const props = defineProps<{
  modelValue: boolean
  recibo: ReciboConfirmado | null
  email?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  salir: []
}>()

const moneda = (valor: number) => new Intl.NumberFormat('es-HN', {
  style: 'currency',
  currency: 'HNL',
}).format(Number(valor) || 0)

const { $api2 } = useNuxtApp()
const caja = CajaService()
const opcionesManuales = computed(() => props.recibo?.whatsapp.estado === 'SIN_PRINCIPAL')
const enviandoCorreo = ref(false)
const correoSolicitado = ref(false)
const errorCorreo = ref('')

watch(() => props.recibo?.codigo, () => {
  correoSolicitado.value = false
  errorCorreo.value = ''
})

const abrirPdf = async () => {
  if (!props.recibo?.codigo || generandoPdf.value) return

  try {
    await abrirDocumento('recibo', props.recibo.codigo);
    emit('salir')
  } catch (error) {
    console.error('[CAJA PDF] Error generando recibo', error)
  }
}




const enviarCorreo = async () => {
  const codigo = props.recibo?.codigo
  if (!codigo || !props.email || !opcionesManuales.value || enviandoCorreo.value || correoSolicitado.value) return
  enviandoCorreo.value = true
  errorCorreo.value = ''
  try {
    await $api2.post('/caja/recibos/' + encodeURIComponent(codigo) + '/correo', {}, {
      headers: caja.headersSesionCaja(),
      timeout: 70000,
    })
    correoSolicitado.value = true
  } catch (error) {
    const detalle = axios.isAxiosError(error) ? error.response?.data?.message : null
    errorCorreo.value = typeof detalle === 'string' ? detalle : 'No se pudo confirmar el envío del correo.'
  } finally {
    enviandoCorreo.value = false
  }
}

</script>

<template>
  <v-dialog
      :model-value="modelValue"
      persistent
      max-width="530"
      scrollable
  >
    <v-card rounded="xl">
      <v-card-text class="pa-6 text-center">

        <!-- PAGO EXITOSO -->
        <v-icon
            icon="mdi-check-circle"
            color="success"
            size="64"
            class="mb-3"
        />

        <h2 class="text-h6 font-weight-bold mb-2">
          Pago registrado exitosamente
        </h2>

        <p class="text-body-2 text-medium-emphasis mb-5">
          El pago fue confirmado por el servidor.
        </p>

        <!-- INFORMACIÓN DEL RECIBO -->
        <v-sheet
            color="surface-variant"
            rounded="lg"
            class="pa-4 text-left mb-5"
        >
          <div class="d-flex justify-space-between mb-2">
            <span>Recibo</span>
            <strong>
              {{ recibo?.codigo || '—' }}
            </strong>
          </div>

          <div class="d-flex justify-space-between mb-2">
            <span>Abono</span>
            <strong>
              {{ moneda(recibo?.monto ?? 0) }}
            </strong>
          </div>

          <div class="d-flex justify-space-between">
            <span>Saldo nuevo</span>
            <strong>
              {{ moneda(recibo?.saldo_nuevo ?? 0) }}
            </strong>
          </div>
        </v-sheet>

        <v-alert v-if="!opcionesManuales" variant="tonal" density="compact" class="mb-4 text-left"
          :type="recibo?.whatsapp.mensaje ? 'warning' : 'info'">
          {{ recibo?.whatsapp.mensaje || (recibo?.whatsapp.estado === 'SOLICITADO'
            ? 'Chatwoot recibió la solicitud de envío al teléfono principal.'
            : recibo?.whatsapp.estado === 'PENDIENTE' ? 'El envío al teléfono principal está en proceso.'
              : 'No hay un estado de envío disponible para este recibo.') }}
        </v-alert>

        <v-row dense>
          <template v-if="opcionesManuales">
            <!-- IMPRIMIR -->
            <v-col cols="12" sm="6">
              <v-btn
                  block
                  color="primary"
                  prepend-icon="mdi-printer"
                  :loading="generandoPdf"
                  :disabled="!recibo?.codigo || generandoPdf"
                  @click="abrirPdf"
              >
                Imprimir PDF
              </v-btn>
            </v-col>

            <!-- EMAIL -->
            <v-col cols="12" sm="6">
              <v-btn
                  block
                  variant="outlined"
                  prepend-icon="mdi-email-outline"
                  :disabled="!email || correoSolicitado"
                  :loading="enviandoCorreo"
                  @click="enviarCorreo"
              >
                Enviar por correo
              </v-btn>
            </v-col>

            <v-col cols="12" sm="6">
              <EnviarReciboWhatsapp :codigo="recibo?.codigo" :disabled="generandoPdf" />
            </v-col>

          </template>

          <!-- SALIR -->
          <v-col cols="12" :sm="opcionesManuales ? 6 : 12">
            <v-btn
                block
                variant="tonal"
                color="secondary"
                prepend-icon="mdi-exit-to-app"
                @click="emit('salir')"
            >
              {{ opcionesManuales ? 'Salir sin imprimir' : 'Cerrar' }}
            </v-btn>
          </v-col>

        </v-row>

        <v-alert
            v-if="errorPdf"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3 text-left"
        >
          {{ errorPdf }}
        </v-alert>

        <v-alert v-if="correoSolicitado || errorCorreo" :type="errorCorreo ? 'error' : 'success'"
          variant="tonal" density="compact" class="mt-3 text-left">
          {{ errorCorreo || 'El servidor de correo aceptó el recibo para su entrega.' }}
        </v-alert>

        <!-- CORREO DEL CLIENTE -->
        <p
            v-if="opcionesManuales && email"
            class="text-caption text-medium-emphasis mt-4"
        >
          Correo del cliente: {{ email }}
        </p>

      </v-card-text>
    </v-card>
  </v-dialog>
</template>
