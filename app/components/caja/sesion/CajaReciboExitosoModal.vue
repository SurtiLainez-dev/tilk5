
<script setup lang="ts">
import { computed } from 'vue'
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
  url_pdf: string | null
}

const props = defineProps<{
  modelValue: boolean
  recibo: ReciboConfirmado | null
  nombreCliente: string
  email?: string
  telefono?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  salir: []
}>()

const moneda = (valor: number) => new Intl.NumberFormat('es-HN', {
  style: 'currency',
  currency: 'HNL',
}).format(Number(valor) || 0)

// ==========================================
// URL DEL DOCUMENTO PDF
// ==========================================

const enlacePdf = computed(() =>
    props.recibo?.url_pdf?.trim() || ''
)

// ==========================================
// IMPRIMIR PDF
// ==========================================



const abrirPdf = async () => {
  if (!props.recibo?.codigo || generandoPdf.value) return

  try {
    await abrirDocumento('recibo', props.recibo.codigo);
    emit('salir')
  } catch (error) {
    console.error('[CAJA PDF] Error generando recibo', error)
  }
}




// ==========================================
// ENVIAR POR CORREO
// ==========================================
// Abre el programa de correo con los datos
// precargados.
//
// El envío automático requerirá un endpoint
// de correo en NestJS.
// ==========================================

const prepararEmail = () => {
  if (!props.email || !props.recibo || !enlacePdf.value) {
    return
  }

  const asunto = `Recibo de pago ${props.recibo.codigo}`

  const mensaje =
      `Estimado/a ${props.nombreCliente}:\n\n` +
      `Adjuntamos el enlace a su recibo de pago ` +
      `${props.recibo.codigo} por ${moneda(props.recibo.monto)}.\n\n` +
      `${enlacePdf.value}`

  window.location.href =
      `mailto:${encodeURIComponent(props.email)}` +
      `?subject=${encodeURIComponent(asunto)}` +
      `&body=${encodeURIComponent(mensaje)}`
}

// ==========================================
// ENVIAR POR WHATSAPP
// ==========================================

const abrirWhatsApp = () => {
  if (!props.telefono || !props.recibo || !enlacePdf.value) {
    return
  }

  const telefono = props.telefono.replace(/\D/g, '')

  if (!telefono) return

  const mensaje =
      `Hola ${props.nombreCliente}, ` +
      `este es su recibo ${props.recibo.codigo} ` +
      `por ${moneda(props.recibo.monto)}: ` +
      enlacePdf.value

  window.open(
      `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`,
      '_blank',
      'noopener,noreferrer'
  )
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

        <!-- PDF NO DISPONIBLE -->
        <v-alert
            v-if="!enlacePdf"
            type="info"
            variant="tonal"
            density="compact"
            class="mb-4 text-left"
        >
          El servidor todavía no devolvió una URL del PDF.
          El recibo está registrado, pero no se puede
          compartir el documento desde aquí.
        </v-alert>

        <!-- ACCIONES -->
        <v-row dense>

          <!-- IMPRIMIR -->
          <v-col cols="12" sm="6">
            <v-btn
                block
                color="primary"
                prepend-icon="mdi-printer"
                :loading="cargandoPdf"
                :disabled="!recibo?.codigo || cargandoPdf"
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
                :disabled="!email || !enlacePdf"
                @click="prepararEmail"
            >
              Enviar por email
            </v-btn>
          </v-col>

          <!-- WHATSAPP -->
          <v-col cols="12" sm="6">
            <v-btn
                block
                variant="outlined"
                color="success"
                prepend-icon="mdi-whatsapp"
                :disabled="!telefono || !enlacePdf"
                @click="abrirWhatsApp"
            >
              WhatsApp
            </v-btn>
          </v-col>

          <!-- SALIR -->
          <v-col cols="12" sm="6">
            <v-btn
                block
                variant="tonal"
                color="secondary"
                prepend-icon="mdi-exit-to-app"
                @click="emit('salir')"
            >
              Salir sin imprimir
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

        <!-- CORREO DEL CLIENTE -->
        <p
            v-if="email"
            class="text-caption text-medium-emphasis mt-4"
        >
          Correo del cliente: {{ email }}
        </p>

      </v-card-text>
    </v-card>
  </v-dialog>
</template>
