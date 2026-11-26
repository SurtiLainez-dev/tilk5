<template>
  <div class="egreso-formulario">
    <!-- INFORMACIÓN DEL REGISTRO -->
    <div class="formulario-encabezado">
      <div class="formulario-titulo">
        <div class="titulo-icono">
          <v-icon icon="mdi-bank-transfer-out" size="25" />
        </div>

        <div>
          <h3>Información del egreso</h3>
          <p>
            Completa los datos del depósito bancario
            y adjunta su comprobante.
          </p>
        </div>
      </div>

      <v-chip
          :color="esOtroDia ? 'orange-darken-2' : 'success'"
          variant="tonal"
          size="small"
      >
        <v-icon
            :icon="esOtroDia
            ? 'mdi-calendar-clock'
            : 'mdi-calendar-check'"
            start
        />

        {{ esOtroDia ? 'Otro día' : 'Hoy' }}
      </v-chip>
    </div>

    <!-- MENSAJES -->
    <v-alert
        v-if="mensajeError"
        type="error"
        variant="tonal"
        closable
        class="mb-4"
        @click:close="mensajeError = ''"
    >
      {{ mensajeError }}
    </v-alert>

    <v-alert
        v-if="mensajeExito"
        type="success"
        variant="tonal"
        closable
        class="mb-4"
        @click:close="mensajeExito = ''"
    >
      {{ mensajeExito }}
    </v-alert>

    <!-- DATOS DE FECHA -->
    <div class="fecha-panel">
      <div class="fecha-icono">
        <v-icon icon="mdi-calendar-month-outline" size="24" />
      </div>

      <div class="fecha-informacion">
        <span>{{ esOtroDia ? 'Fecha del cierre' : 'Fecha del egreso' }}</span>
        <strong>{{ fechaFormateada }}</strong>

        <small v-if="esOtroDia">
          Correspondiente a un cierre de caja anterior
        </small>

        <small v-else>
          Movimiento correspondiente al día actual
        </small>
      </div>

      <v-chip
          v-if="esOtroDia && cierreValido"
          size="small"
          color="primary"
          variant="tonal"
      >
        Cierre seleccionado
      </v-chip>
    </div>

    <v-alert
        v-if="esOtroDia && !cierreValido"
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-4"
    >
      Debes seleccionar un cierre de caja antes
      de registrar este egreso.
    </v-alert>

    <!-- FORMULARIO -->
    <v-form
        ref="formRef"
        @submit.prevent="solicitarConfirmacion"
    >
      <v-row dense>
        <v-col v-if="esOtroDia" cols="12" md="6">
          <v-text-field v-model="fechaDeposito" label="Fecha real del depósito" type="date"
                        :min="fechaEgreso" :max="fechaActualHonduras()" variant="outlined"
                        density="comfortable" :disabled="guardando" :rules="reglasFechaDeposito" required />
        </v-col>
        <v-col v-if="esOtroDia && cierreValido" cols="12" md="6">
          <v-alert type="info" variant="tonal" density="compact">
            Saldo pendiente: {{ formatearDinero(Number(saldoDisponible)) }}
          </v-alert>
        </v-col>
        <!-- IMPORTE -->
        <v-col cols="12" md="6">
          <v-text-field
              v-model="form.total"
              label="Importe del egreso"
              placeholder="0.00"
              prefix="L"
              type="number"
              min="0.01"
              step="0.01"
              :max="esOtroDia ? saldoDisponible ?? undefined : undefined"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-cash-minus"
              :rules="reglasTotal"
              :disabled="guardando"
              required
          />
        </v-col>

        <!-- REFERENCIA -->
        <v-col cols="12" md="6">
          <v-text-field
              v-model="form.referencia"
              label="Referencia bancaria"
              placeholder="Número de depósito o transferencia"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-pound"
              maxlength="150"
              counter
              :rules="reglasReferencia"
              :disabled="guardando"
              required
          />
        </v-col>

        <!-- OBSERVACIÓN -->
        <v-col cols="12">
          <v-textarea
              v-model="form.observacion"
              label="Observación"
              placeholder="Describe el depósito, banco de destino o cualquier información importante..."
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-text-box-outline"
              rows="3"
              auto-grow
              :maxlength="esOtroDia ? maximoObservacion : 1000"
              counter
              :rules="reglasObservacion"
              :disabled="guardando"
              required
          />
        </v-col>
      </v-row>

      <!-- DOCUMENTO -->
      <div class="documento-contenedor">
        <div class="documento-encabezado">
          <div class="documento-titulo">
            <v-icon
                icon="mdi-file-document-outline"
                color="primary"
                size="23"
            />

            <div>
              <h4>Comprobante del egreso</h4>
              <p>
                Adjunta el comprobante bancario en formato PDF.
              </p>
            </div>
          </div>

          <v-chip
              color="red-darken-1"
              variant="tonal"
              size="small"
          >
            PDF obligatorio
          </v-chip>
        </div>

        <!-- SIN DOCUMENTO -->
        <template v-if="!documentoPdf">
          <div class="documento-vacio">
            <div class="documento-vacio-icono">
              <v-icon
                  icon="mdi-file-pdf-box"
                  size="43"
                  color="red-darken-1"
              />
            </div>

            <strong>Adjuntar comprobante</strong>

            <p>
              Puedes seleccionar un PDF existente
              o escanear un documento con la cámara.
            </p>

            <div class="documento-acciones">
              <v-btn
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-file-upload-outline"
                  :disabled="guardando"
                  @click="seleccionarPdf"
              >
                Cargar PDF
              </v-btn>

              <v-btn
                  color="teal-darken-1"
                  variant="tonal"
                  prepend-icon="mdi-camera"
                  :disabled="guardando"
                  @click="abrirEscaner"
              >
                Escanear documento
              </v-btn>
            </div>
          </div>
        </template>

        <!-- DOCUMENTO CARGADO -->
        <template v-else>
          <div class="documento-cargado">
            <div class="pdf-icono">
              <v-icon
                  icon="mdi-file-pdf-box"
                  color="red-darken-1"
                  size="36"
              />
            </div>

            <div class="pdf-informacion">
              <strong>{{ documentoPdf.name }}</strong>

              <span>
                {{ formatearTamano(documentoPdf.size) }}
                · Documento PDF
              </span>

              <v-chip
                  color="success"
                  variant="tonal"
                  size="x-small"
                  prepend-icon="mdi-check-circle"
              >
                Listo para enviar
              </v-chip>
            </div>

            <div class="pdf-opciones">
              <v-tooltip text="Ver comprobante">
                <template #activator="{ props: tooltipProps }">
                  <v-btn
                      v-bind="tooltipProps"
                      icon="mdi-eye-outline"
                      variant="text"
                      color="primary"
                      :disabled="guardando"
                      @click="dialogPdf = true"
                  />
                </template>
              </v-tooltip>

              <v-tooltip text="Descargar PDF">
                <template #activator="{ props: tooltipProps }">
                  <v-btn
                      v-bind="tooltipProps"
                      icon="mdi-download-outline"
                      variant="text"
                      color="primary"
                      :disabled="guardando"
                      @click="descargarPdf"
                  />
                </template>
              </v-tooltip>

              <v-tooltip text="Eliminar comprobante">
                <template #activator="{ props: tooltipProps }">
                  <v-btn
                      v-bind="tooltipProps"
                      icon="mdi-delete-outline"
                      variant="text"
                      color="error"
                      :disabled="guardando"
                      @click="eliminarDocumento"
                  />
                </template>
              </v-tooltip>
            </div>
          </div>

          <div class="documento-reemplazar">
            <v-btn
                size="small"
                variant="text"
                color="primary"
                prepend-icon="mdi-file-replace-outline"
                :disabled="guardando"
                @click="seleccionarPdf"
            >
              Reemplazar PDF
            </v-btn>

            <v-btn
                size="small"
                variant="text"
                color="teal-darken-1"
                prepend-icon="mdi-camera"
                :disabled="guardando"
                @click="abrirEscaner"
            >
              Escanear otro documento
            </v-btn>
          </div>
        </template>

        <input
            ref="inputPdfRef"
            type="file"
            accept=".pdf,application/pdf"
            hidden
            @change="cargarPdf"
        />

        <div class="documento-nota">
          <v-icon
              icon="mdi-information-outline"
              size="17"
          />

          <span>
            Solo se permiten archivos PDF.
            Tamaño máximo: {{ maxPdfMb }} MB.
            Las fotografías se convierten a PDF
            mediante Tilk Cloud.
          </span>
        </div>
      </div>

      <!-- RESUMEN -->
      <div class="resumen-egreso">
        <div class="resumen-datos">
          <div class="resumen-icono">
            <v-icon icon="mdi-bank-transfer-out" size="25" />
          </div>

          <div>
            <span>Total del egreso</span>
            <strong>{{ formatearDinero(Number(form.total) || 0) }}</strong>
          </div>
        </div>

        <v-chip
            :color="documentoPdf ? 'success' : 'warning'"
            variant="tonal"
            size="small"
        >
          {{ documentoPdf ? 'Comprobante adjunto' : 'Sin comprobante' }}
        </v-chip>
      </div>

      <!-- BOTONES -->
      <div class="formulario-acciones">
        <v-btn
            variant="outlined"
            color="grey-darken-1"
            prepend-icon="mdi-refresh"
            :disabled="guardando"
            @click="limpiarFormulario"
        >
          Limpiar formulario
        </v-btn>

        <v-btn
            color="primary"
            size="large"
            prepend-icon="mdi-content-save-check-outline"
            :loading="guardando"
            :disabled="!puedeRegistrar"
            type="submit"
        >
          {{ guardando ? 'Registrando egreso…' : 'Registrar egreso' }}
        </v-btn>
      </div>
    </v-form>

    <v-overlay
        :model-value="guardando"
        persistent
        class="align-center justify-center"
        :z-index="2500"
    >
      <v-card class="pa-6 text-center" min-width="250" rounded="lg">
        <v-progress-circular indeterminate color="primary" size="48" width="5" />
        <div class="mt-4 font-weight-bold">Registrando egreso…</div>
        <div class="text-caption text-medium-emphasis mt-1">Espera la confirmación del servidor.</div>
      </v-card>
    </v-overlay>

    <!-- ESCÁNER REUTILIZABLE -->
    <DocumentoEscaner
        v-model="escanerAbierto"
        :titulo="tituloEscaner"
        :nombre-archivo="nombreArchivo"
        :marca-agua="marcaAgua"
        :max-paginas="maxPaginas"
        @documento-generado="recibirDocumento"
    />

    <!-- VISTA PREVIA -->
    <v-dialog
        v-model="dialogPdf"
        fullscreen
    >
      <v-card class="pdf-preview-card">
        <v-toolbar color="primary">
          <v-btn
              icon="mdi-close"
              @click="dialogPdf = false"
          />

          <v-toolbar-title>
            Vista previa del comprobante
          </v-toolbar-title>

          <v-spacer />

          <v-btn
              icon="mdi-open-in-new"
              title="Abrir en otra pestaña"
              @click="abrirPdfNuevaPestana"
          />

          <v-btn
              icon="mdi-download"
              title="Descargar PDF"
              @click="descargarPdf"
          />
        </v-toolbar>

        <iframe
            v-if="documentoUrl"
            :src="documentoUrl"
            class="pdf-frame"
            title="Comprobante del egreso"
        />

        <div class="pdf-preview-footer">
          <span>{{ documentoPdf?.name }}</span>

          <v-btn
              color="primary"
              @click="dialogPdf = false"
          >
            Cerrar vista previa
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- CONFIRMACIÓN -->
    <v-dialog
        v-model="dialogConfirmacion"
        max-width="480"
        persistent
    >
      <v-card class="confirmacion-card">
        <div class="confirmacion-icono">
          <v-icon
              icon="mdi-bank-transfer-out"
              size="35"
          />
        </div>

        <h3>Confirmar egreso</h3>

        <p>
          Estás a punto de registrar un egreso
          de caja por:
        </p>

        <div class="confirmacion-monto">
          {{ formatearDinero(Number(form.total) || 0) }}
        </div>

        <div class="confirmacion-detalles">
          <div>
            <span>{{ esOtroDia ? 'Fecha del cierre' : 'Fecha' }}</span>
            <strong>{{ fechaFormateada }}</strong>
          </div>

          <div v-if="esOtroDia">
            <span>Fecha real del depósito</span>
            <strong>{{ fechaDeposito.split('-').reverse().join('/') }}</strong>
          </div>
          <div v-if="esOtroDia">
            <span>Saldo después del depósito</span>
            <strong>{{ formatearDinero((Math.round(Number(saldoDisponible) * 100) - Math.round(Number(form.total) * 100)) / 100) }}</strong>
          </div>
          <div>
            <span>Referencia</span>
            <strong>{{ form.referencia }}</strong>
          </div>

          <div>
            <span>Comprobante</span>
            <strong>{{ documentoPdf?.name }}</strong>
          </div>
        </div>

        <v-alert
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-3"
        >
          Verifica que el importe y el comprobante
          sean correctos antes de continuar.
        </v-alert>

        <div class="confirmacion-acciones">
          <v-btn
              variant="outlined"
              :disabled="guardando"
              @click="dialogConfirmacion = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              :loading="guardando"
              @click="registrarEgreso"
          >
            {{ guardando ? 'Registrando egreso…' : 'Confirmar y registrar' }}
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  reactive,
  ref,
} from 'vue'

import { CajaService } from '@app/services/caja/caja.service'
import DocumentoEscaner from '~/components/documentos/DocumentoEscaner.vue'
import { CajaEgresosService} from "@app/services/caja/caja-egresos.service";

type TipoEgreso = 'HOY' | 'OTRO_DIA'

interface Props {
  fecha?: string
  cierreCajaId?: number | null
  saldoDisponible?: number | null
  tipoEgreso?: TipoEgreso
  endpoint?: string
  slug?: string
  rutaInicio?: string

  tituloEscaner?: string
  nombreArchivo?: string
  marcaAgua?: string
  maxPaginas?: number
  maxPdfMb?: number
}

const props = withDefaults(defineProps<Props>(), {
  fecha: '',
  cierreCajaId: null,
  saldoDisponible: null,
  tipoEgreso: 'HOY',
  endpoint: '',
  slug: '',
  rutaInicio: '',

  tituloEscaner: 'Escanear comprobante bancario',
  nombreArchivo: 'comprobante-egreso',
  marcaAgua: 'Escaneada por Tilk Cloud',
  maxPaginas: 20,
  maxPdfMb: 15,
})
const cajaEgresosService = CajaEgresosService()
const emit = defineEmits<{
  registrado: [respuesta: unknown]
  irInicio: []
}>()

const { $api2 } = useNuxtApp()
const cajaService = CajaService()

const formRef = ref<any>(null)

const form = reactive({
  total: '',
  referencia: '',
  observacion: '',
})

const guardando = ref(false)

const mensajeError = ref('')
const mensajeExito = ref('')

const documentoPdf = ref<File | null>(null)
const documentoUrl = ref<string | null>(null)

const inputPdfRef = ref<HTMLInputElement | null>(null)

const escanerAbierto = ref(false)
const dialogPdf = ref(false)
const dialogConfirmacion = ref(false)

const esOtroDia = computed(() => {
  return props.tipoEgreso === 'OTRO_DIA'
})

const fechaActualHonduras = () => {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const obtener = (tipo: string) => {
    return partes.find(p => p.type === tipo)?.value || ''
  }

  return `${obtener('year')}-${obtener('month')}-${obtener('day')}`
}

const fechaDeposito = ref(fechaActualHonduras())
const fechaEgreso = computed(() => esOtroDia.value ? props.fecha : props.fecha || fechaActualHonduras())
const esFechaIso = (valor: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const fecha = new Date(`${valor}T00:00:00Z`)
  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor
}
const depositoValido = computed(() => !esOtroDia.value || (esFechaIso(fechaDeposito.value) && fechaDeposito.value >= fechaEgreso.value && fechaDeposito.value <= fechaActualHonduras()))
const reglasFechaDeposito = [() => depositoValido.value || 'Selecciona una fecha válida entre el cierre y hoy.']
const montoHistoricoValido = computed(() => !esOtroDia.value || (props.saldoDisponible != null && Number.isFinite(props.saldoDisponible) && Math.round(Number(form.total) * 100) <= Math.round(props.saldoDisponible * 100)))
const referenciaBase = computed(() => `${form.referencia.trim()} | Depósito L. ${Number(form.total).toFixed(2)} | Cierre: ${fechaEgreso.value} | `)
const maximoObservacion = computed(() => Math.max(0, 150 - referenciaBase.value.length))
const referenciaHistoricaValida = computed(() => !esOtroDia.value || (!form.referencia.includes('|') && referenciaBase.value.length + form.observacion.trim().length <= 150))

const fechaValida = computed(() => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaEgreso.value)) {
    return false
  }

  const [year, month, day] = fechaEgreso.value
      .split('-')
      .map(Number)

  const fecha = new Date(Date.UTC(year!, month! - 1, day!))

  return (
      fecha.getUTCFullYear() === year &&
      fecha.getUTCMonth() === month! - 1 &&
      fecha.getUTCDate() === day
  )
})

const fechaFormateada = computed(() => {
  if (!fechaValida.value) {
    return 'Fecha no válida'
  }

  const [year, month, day] = fechaEgreso.value.split('-')

  return `${day}/${month}/${year}`
})

const reglasTotal = [
  (v: string) =>
      (Number(v) > 0 && Number.isFinite(Number(v))) ||
      'Ingresa un importe válido mayor que cero.',

  (v: string) =>
      /^\d+(\.\d{1,2})?$/.test(v) ||
      'Utiliza un máximo de dos decimales.',
  () => montoHistoricoValido.value || 'El importe supera el saldo pendiente del cierre.',
]

const reglasReferencia = [
  (v: string) =>
      !!v?.trim() || 'La referencia es obligatoria.',
  () => !esOtroDia.value || !form.referencia.includes('|') || 'La referencia no puede contener el carácter |.',
]

const reglasObservacion = [
  (v: string) =>
      !!v?.trim() || 'La observación es obligatoria.',
  () => referenciaHistoricaValida.value || 'La referencia y observación concatenadas superan el límite de 150 caracteres.',
]

const formularioValido = computed(() => {
  return (
      /^\d+(\.\d{1,2})?$/.test(form.total) &&
      Number(form.total) > 0 &&
      !!form.referencia.trim() &&
      !!form.observacion.trim() &&
      montoHistoricoValido.value && depositoValido.value && referenciaHistoricaValida.value
  )
})

const cierreValido = computed(() => {
  if (!esOtroDia.value) return true

  return (
      fechaValida.value && fechaEgreso.value < fechaActualHonduras() &&
      props.saldoDisponible != null && Number.isFinite(props.saldoDisponible) && props.saldoDisponible > 0
  )
})

const puedeRegistrar = computed(() => {
  const validaciones = {
    noEstaGuardando: !guardando.value,
    tieneSlug: !!props.slug?.trim(),
    fechaValida: fechaValida.value,
    cierreValido: cierreValido.value,
    formularioValido: formularioValido.value,
    tieneDocumento: !!documentoPdf.value,
  }

  console.log('[CajaEgresoFormulario] Validaciones:', validaciones)

  return Object.values(validaciones).every(Boolean)
})

const formatearDinero = (valor: number) => {
  return `L ${valor.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

const formatearTamano = (bytes: number) => {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

const obtenerMensajeError = (error: any): string => {
  const mensaje =
      error?.data?.message ||
      error?.response?._data?.message ||
      error?.response?.data?.message ||
      error?.message

  if (Array.isArray(mensaje)) {
    return mensaje.join(', ')
  }

  if (typeof mensaje === 'string') {
    return mensaje
  }

  return 'Ocurrió un error inesperado.'
}

const seleccionarPdf = () => {
  inputPdfRef.value?.click()
}

const validarPdf = async (archivo: File) => {
  if (
      archivo.type !== 'application/pdf' &&
      !archivo.name.toLowerCase().endsWith('.pdf')
  ) {
    throw new Error('Solo se permiten documentos PDF.')
  }

  if (archivo.size === 0) {
    throw new Error('El archivo PDF está vacío.')
  }

  const maxBytes = props.maxPdfMb * 1024 * 1024

  if (archivo.size > maxBytes) {
    throw new Error(
        `El archivo supera el límite de ${props.maxPdfMb} MB.`,
    )
  }

  const bytes = new Uint8Array(
      await archivo.slice(0, 5).arrayBuffer(),
  )

  const firma = String.fromCharCode(...bytes)

  if (firma !== '%PDF-') {
    throw new Error(
        'El archivo seleccionado no contiene un PDF válido.',
    )
  }
}

const establecerDocumento = async (archivo: File) => {
  await validarPdf(archivo)

  eliminarDocumento()

  documentoPdf.value = archivo
  documentoUrl.value = URL.createObjectURL(archivo)

  mensajeError.value = ''
  mensajeExito.value = ''
}

const cargarPdf = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const archivo = input.files?.[0]

  if (!archivo) return

  try {
    await establecerDocumento(archivo)
  } catch (error) {
    mensajeError.value = obtenerMensajeError(error)
  } finally {
    input.value = ''
  }
}

const abrirEscaner = () => {
  mensajeError.value = ''
  escanerAbierto.value = true
}

const recibirDocumento = async (archivo: File) => {
  try {
    await establecerDocumento(archivo)
  } catch (error) {
    mensajeError.value = obtenerMensajeError(error)
  }
}

const eliminarDocumento = () => {
  dialogPdf.value = false

  if (documentoUrl.value) {
    URL.revokeObjectURL(documentoUrl.value)
  }

  documentoPdf.value = null
  documentoUrl.value = null
}

const abrirPdfNuevaPestana = () => {
  if (!documentoUrl.value) return

  window.open(
      documentoUrl.value,
      '_blank',
      'noopener,noreferrer',
  )
}

const descargarPdf = () => {
  if (!documentoPdf.value || !documentoUrl.value) {
    return
  }

  const enlace = document.createElement('a')

  enlace.href = documentoUrl.value
  enlace.download = documentoPdf.value.name

  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
}

const limpiarFormulario = () => {
  if (guardando.value) return

  if (esOtroDia.value) fechaDeposito.value = fechaActualHonduras()
  form.total = ''
  form.referencia = ''
  form.observacion = ''

  eliminarDocumento()

  mensajeError.value = ''
  mensajeExito.value = ''

  formRef.value?.resetValidation()
}

const solicitarConfirmacion = async () => {
  mensajeError.value = ''

  if (guardando.value) return

  const resultado = await formRef.value?.validate()

  if (resultado && !resultado.valid) {
    return
  }

  if (!props.slug.trim()) {
    mensajeError.value =
        'No se recibió el identificador de la caja.'
    return
  }

  if (!fechaValida.value) {
    mensajeError.value =
        'La fecha del egreso no es válida.'
    return
  }

  if (!cierreValido.value) {
    mensajeError.value =
        'Debes seleccionar un cierre de caja válido.'
    return
  }

  if (!formularioValido.value) {
    mensajeError.value =
        'Completa correctamente los datos del egreso.'
    return
  }

  if (!documentoPdf.value) {
    mensajeError.value =
        'Debes adjuntar el comprobante del egreso.'
    return
  }

  try {
    await validarPdf(documentoPdf.value)
    dialogConfirmacion.value = true
  } catch (error) {
    mensajeError.value =
        cajaEgresosService.obtenerMensajeError(error)
  }
}

const registrarEgresoHistorico = async (comprobante: File) => {
  const formulario = new FormData()
  formulario.append('fecha_cierre', fechaEgreso.value)
  formulario.append('fecha_deposito', fechaDeposito.value)
  formulario.append('montoDepositado', Number(form.total).toFixed(2))
  formulario.append('referencia', form.referencia.trim())
  formulario.append('observacion', form.observacion.trim())
  formulario.append('comprobante', comprobante.type === 'application/pdf' ? comprobante : new File([comprobante], comprobante.name, { type: 'application/pdf' }), comprobante.name)
  const { data } = await $api2.post<{ success: boolean; message: string; data?: unknown }>('/caja/egresos/otro-dia', formulario, {
    headers: { ...cajaService.headersSesionCaja(), 'Content-Type': 'multipart/form-data' },
    transformRequest: [(data) => data],
    timeout: 120000,
  })
  return data
}

const registrarEgreso = async () => {
  if (guardando.value) return

  guardando.value = true
  mensajeError.value = ''
  mensajeExito.value = ''

  try {
    if (!documentoPdf.value) {
      throw new Error('Debes adjuntar un comprobante PDF.')
    }

    if (!props.slug.trim()) {
      throw new Error('No se recibió el identificador de la caja.')
    }

    if (!fechaValida.value || !cierreValido.value) {
      throw new Error(
          'La fecha o el cierre seleccionado no es válido.',
      )
    }

    if (!formularioValido.value) {
      throw new Error(
          'Completa correctamente todos los campos del egreso.',
      )
    }

    await validarPdf(documentoPdf.value)

    // El service prepara el FormData,
    // agrega el token de caja y envía la petición.
    const respuesta = esOtroDia.value
        ? await registrarEgresoHistorico(documentoPdf.value)
        : await cajaEgresosService.registrarEgreso({
          slug: props.slug.trim(),
          fecha: fechaEgreso.value,
          montoDepositado: Number(form.total),
          referencia: form.referencia.trim(),
          observacion: form.observacion.trim(),
          comprobante: documentoPdf.value,
          cierreCajaId: null,
        })

    if (respuesta.success !== true) {
      throw new Error(
          respuesta.message ||
          'El servidor no confirmó el registro del egreso.',
      )
    }

    dialogConfirmacion.value = false

    emit('registrado', respuesta)

    if (esOtroDia.value) return

    // Ir a Inicio solamente después de una respuesta exitosa.
    if (props.rutaInicio.trim()) {
      await navigateTo(props.rutaInicio.trim())
    } else {
      emit('irInicio')
    }

  } catch (error) {
    mensajeError.value =
        cajaEgresosService.obtenerMensajeError(error)

    dialogConfirmacion.value = false

    console.error(
        '[CajaEgresoFormulario] Error registrando egreso:',
        error,
    )
  } finally {
    guardando.value = false
  }
}

onBeforeUnmount(() => {
  eliminarDocumento()
})
</script>

<style scoped>
.egreso-formulario {
  width: 100%;
  min-width: 0;
}

/* ENCABEZADO */

.formulario-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 23px;
}

.formulario-titulo {
  display: flex;
  align-items: center;
  gap: 13px;
}

.titulo-icono {
  width: 49px;
  height: 49px;
  min-width: 49px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2563eb;
  background: #eaf2ff;
  border-radius: 13px;
}

.formulario-titulo h3 {
  font-size: 17px;
  font-weight: 850;
  color: #1e344f;
  margin: 0;
}

.formulario-titulo p {
  font-size: 12px;
  color: #8492a8;
  margin: 5px 0 0;
}

/* FECHA */

.fecha-panel {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border: 1px solid #dce8f8;
  background: #f3f8ff;
  border-radius: 13px;
  margin-bottom: 23px;
}

.fecha-icono {
  width: 45px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2563eb;
  background: #e2eeff;
  border-radius: 11px;
}

.fecha-informacion {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
}

.fecha-informacion span {
  font-size: 11px;
  color: #64748b;
}

.fecha-informacion strong {
  font-size: 17px;
  font-weight: 850;
  color: #1e344f;
}

.fecha-informacion small {
  font-size: 10px;
  color: #8290a5;
}

/* DOCUMENTO */

.documento-contenedor {
  margin-top: 12px;
  border: 1px solid #e1e9f3;
  border-radius: 15px;
  padding: 20px;
  background: #f9fbfe;
}

.documento-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.documento-titulo {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.documento-titulo h4 {
  font-size: 14px;
  font-weight: 850;
  color: #213650;
  margin: 0;
}

.documento-titulo p {
  font-size: 11px;
  color: #8492a8;
  margin: 4px 0 0;
}

.documento-vacio {
  padding: 28px 15px;
  border: 2px dashed #cbd9ea;
  border-radius: 13px;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.documento-vacio-icono {
  margin-bottom: 12px;
}

.documento-vacio strong {
  font-size: 14px;
  color: #253b55;
}

.documento-vacio p {
  font-size: 12px;
  color: #8290a5;
  max-width: 370px;
  margin: 7px 0 19px;
}

.documento-acciones {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}

.documento-cargado {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px;
  border: 1px solid #d5e5f5;
  border-radius: 12px;
  background: #fff;
}

.pdf-icono {
  flex-shrink: 0;
}

.pdf-informacion {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.pdf-informacion strong {
  font-size: 13px;
  color: #213650;
  overflow-wrap: anywhere;
}

.pdf-informacion span {
  font-size: 11px;
  color: #8290a5;
}

.pdf-opciones {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.documento-reemplazar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 11px;
}

.documento-nota {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 15px;
  color: #8290a5;
  font-size: 11px;
  line-height: 1.5;
}

/* RESUMEN */

.resumen-egreso {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 20px;
  margin-top: 23px;
  border-radius: 14px;
  background: #edf5ff;
  border: 1px solid #d8e8ff;
}

.resumen-datos {
  display: flex;
  align-items: center;
  gap: 13px;
}

.resumen-icono {
  color: #2563eb;
}

.resumen-datos span {
  display: block;
  font-size: 11px;
  color: #64748b;
  margin-bottom: 4px;
}

.resumen-datos strong {
  font-size: 26px;
  font-weight: 900;
  color: #1e3a5f;
}

/* ACCIONES */

.formulario-acciones {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 23px;
}

/* VISTA PREVIA */

.pdf-preview-card {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.pdf-frame {
  flex: 1;
  width: 100%;
  border: none;
  background: #e5e7eb;
}

.pdf-preview-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
  font-size: 12px;
  color: #64748b;
  overflow-wrap: anywhere;
}

/* CONFIRMACIÓN */

.confirmacion-card {
  padding: 27px;
  text-align: center;
  border-radius: 18px;
}

.confirmacion-icono {
  width: 70px;
  height: 70px;
  margin: 0 auto 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eaf2ff;
  color: #2563eb;
  border-radius: 50%;
}

.confirmacion-card h3 {
  font-size: 21px;
  font-weight: 850;
  color: #1e344f;
  margin-bottom: 7px;
}

.confirmacion-card > p {
  font-size: 13px;
  color: #8290a5;
}

.confirmacion-monto {
  font-size: 32px;
  font-weight: 900;
  color: #2563eb;
  margin: 16px 0;
}

.confirmacion-detalles {
  border: 1px solid #e1e9f3;
  border-radius: 12px;
  padding: 14px;
  text-align: left;
}

.confirmacion-detalles > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 0;
}

.confirmacion-detalles span {
  font-size: 12px;
  color: #8290a5;
}

.confirmacion-detalles strong {
  font-size: 12px;
  color: #213650;
  overflow-wrap: anywhere;
  text-align: right;
}

.confirmacion-acciones {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

/* RESPONSIVE */

@media (max-width: 700px) {
  .formulario-encabezado {
    flex-direction: column;
    align-items: flex-start;
  }

  .documento-contenedor {
    padding: 14px;
  }

  .documento-encabezado {
    flex-direction: column;
  }

  .documento-acciones {
    flex-direction: column;
    width: 100%;
  }

  .documento-acciones :deep(.v-btn) {
    width: 100%;
  }

  .documento-cargado {
    flex-wrap: wrap;
  }

  .pdf-opciones {
    width: 100%;
    justify-content: flex-end;
  }

  .resumen-egreso {
    flex-direction: column;
    align-items: flex-start;
  }

  .formulario-acciones {
    flex-direction: column;
  }

  .formulario-acciones :deep(.v-btn) {
    width: 100%;
  }

  .confirmacion-card {
    padding: 20px;
  }

  .confirmacion-acciones {
    flex-direction: column;
  }

  .confirmacion-acciones :deep(.v-btn) {
    width: 100%;
  }
}
</style>
