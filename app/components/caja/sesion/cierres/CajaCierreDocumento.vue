<template>
  <section class="documento-panel">
    <header class="panel-header">
      <div class="header-icono">
        <v-icon icon="mdi-file-sign" size="25" />
      </div>

      <div>
        <h3>Documento firmado del cierre</h3>
        <p>Adjunta el documento correspondiente al {{ fecha }}.</p>
      </div>
    </header>

    <!-- GENERAR E IMPRIMIR CIERRE -->

    <div class="impresion-contenido">
      <div class="impresion-panel">
        <div class="impresion-icono">
          <v-icon icon="mdi-printer-outline" size="29" />
        </div>

        <div class="impresion-info">
          <strong>Documento de cierre de caja</strong>
          <small>
            Genera el arqueo de caja correspondiente al {{ fecha }}.
          </small>
        </div>

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-printer"
            :loading="generandoPdf"
            :disabled="guardando || generandoPdf"
            class="boton-imprimir"
            @click="imprimirCierre"
        >
          {{ completado ? 'Reimprimir cierre' : 'Generar e imprimir cierre' }}
        </v-btn>
      </div>

      <v-alert
          v-if="mensajeImpresion"
          type="error"
          variant="tonal"
          density="compact"
          closable
          class="mt-3"
          @click:close="mensajeImpresion = ''"
      >
        {{ mensajeImpresion }}
      </v-alert>
    </div>

    <!-- CIERRE COMPLETADO -->

    <div v-if="completado" class="documento-completado">
      <div class="completado-icono">
        <v-icon icon="mdi-check-circle-outline" size="45" />
      </div>

      <h3>Documento registrado</h3>
      <p>El documento firmado fue almacenado correctamente.</p>

      <v-chip color="success" variant="tonal" prepend-icon="mdi-check">
        Cierre completado
      </v-chip>
    </div>

    <!-- CARGAR DOCUMENTO FIRMADO -->

    <div v-else class="documento-contenido">
      <v-alert
          type="info"
          variant="tonal"
          density="compact"
          icon="mdi-information-outline"
          class="mb-4"
      >
        La declaración de efectivo ya fue registrada.
        Genera e imprime el cierre de caja, firma el documento y luego escanéalo o selecciona el archivo PDF firmado.
      </v-alert>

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

      <input
          ref="inputPdfRef"
          type="file"
          accept="application/pdf,.pdf"
          hidden
          @change="seleccionarArchivo"
      />

      <div v-if="!documentoPdf" class="documento-opciones">
        <button
            type="button"
            class="opcion-documento"
            :disabled="guardando"
            @click="escanerAbierto = true"
        >
          <div class="opcion-icono">
            <v-icon icon="mdi-scanner" size="35" />
          </div>

          <strong>Escanear documento</strong>
          <small>Utilizar cámara o escáner de Tilk Cloud</small>
        </button>

        <button
            type="button"
            class="opcion-documento"
            :disabled="guardando"
            @click="inputPdfRef?.click()"
        >
          <div class="opcion-icono">
            <v-icon icon="mdi-file-upload-outline" size="35" />
          </div>

          <strong>Seleccionar PDF</strong>
          <small>Cargar un archivo existente de hasta 15 MB</small>
        </button>
      </div>

      <!-- DOCUMENTO SELECCIONADO -->

      <div v-else class="archivo-panel">
        <div class="archivo-icono">
          <v-icon icon="mdi-file-pdf-box" size="34" />
        </div>

        <div class="archivo-info">
          <strong>{{ documentoPdf.name }}</strong>
          <small>{{ formatoTamano(documentoPdf.size) }} · Documento PDF</small>
        </div>

        <v-btn
            icon="mdi-eye-outline"
            color="primary"
            variant="tonal"
            :disabled="guardando"
            title="Visualizar PDF"
            @click="dialogPdf = true"
        />

        <v-btn
            icon="mdi-delete-outline"
            color="error"
            variant="tonal"
            :disabled="guardando"
            title="Eliminar documento"
            @click="eliminarDocumento"
        />
      </div>

      <div v-if="documentoPdf" class="documento-acciones">
        <v-btn
            color="primary"
            variant="outlined"
            prepend-icon="mdi-eye-outline"
            :disabled="guardando"
            @click="dialogPdf = true"
        >
          Vista previa
        </v-btn>

        <v-btn
            color="success"
            prepend-icon="mdi-cloud-upload-outline"
            :loading="guardando"
            :disabled="guardando"
            @click="dialogConfirmacion = true"
        >
          Cargar documento y finalizar
        </v-btn>
      </div>
    </div>

    <!-- COMPONENTE DE ESCANEO EXISTENTE -->

    <DocumentoEscaner
        v-model="escanerAbierto"
        titulo="Escanear cierre de caja"
        :nombre-archivo="`cierre-caja-${fecha}`"
        marca-agua="Escaneada por Tilk Cloud"
        :max-paginas="20"
        @documento-generado="recibirDocumento"
    />

    <!-- VISTA PREVIA DEL PDF -->

    <v-dialog v-model="dialogPdf" fullscreen>
      <v-card class="pdf-preview">
        <v-toolbar color="primary">
          <v-btn icon="mdi-close" @click="dialogPdf = false" />

          <v-toolbar-title>Documento del cierre</v-toolbar-title>

          <v-btn
              icon="mdi-open-in-new"
              title="Abrir en otra pestaña"
              @click="abrirNuevaPestana"
          />
        </v-toolbar>

        <iframe
            v-if="documentoUrl"
            :src="documentoUrl"
            title="Vista previa del cierre de caja"
            class="pdf-iframe"
        />
      </v-card>
    </v-dialog>

    <!-- CONFIRMACIÓN DE CARGA -->

    <v-dialog v-model="dialogConfirmacion" max-width="470" :persistent="guardando">
      <v-card rounded="xl">
        <v-card-title class="pa-5">
          Finalizar cierre de caja
        </v-card-title>

        <v-card-text>
          <p>
            Confirma que el documento corresponde al cierre del día {{ fecha }} y que está firmado correctamente.
          </p>

          <div class="confirmacion-archivo mt-4">
            <v-icon icon="mdi-file-pdf-box" color="error" size="30" />

            <div>
              <strong>{{ documentoPdf?.name }}</strong>
              <small>{{ formatoTamano(documentoPdf?.size || 0) }}</small>
            </div>
          </div>

          <v-alert
              v-if="esHoy"
              type="warning"
              variant="tonal"
              density="compact"
              class="mt-4"
          >
            Al guardar este documento se finalizará el cierre de la caja de hoy.
          </v-alert>

          <v-alert
              v-else
              type="info"
              variant="tonal"
              density="compact"
              class="mt-4"
          >
            Este documento corresponde a una fecha anterior.
            No debe cerrar la caja del día actual.
          </v-alert>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />

          <v-btn
              variant="outlined"
              :disabled="guardando"
              @click="dialogConfirmacion = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="success"
              variant="flat"
              :loading="guardando"
              :disabled="guardando"
              @click="confirmarCarga"
          >
            Confirmar y finalizar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import DocumentoEscaner from '~/components/documentos/DocumentoEscaner.vue'
import { CajaCierresService, fechaActualHonduras } from '@app/services/caja/caja-cierres.service'

const props = withDefaults(defineProps<{
  fecha: string
  completado?: boolean
  guardando?: boolean
}>(), {
  completado: false,
  guardando: false,
})

const emit = defineEmits<{
  cargar: [archivo: File]
}>()

const servicio = CajaCierresService()

// ==========================================
// ESTADO LOCAL
// ==========================================

const documentoPdf = ref<File | null>(null)
const documentoUrl = ref<string | null>(null)
const inputPdfRef = ref<HTMLInputElement | null>(null)

const escanerAbierto = ref(false)
const dialogPdf = ref(false)
const dialogConfirmacion = ref(false)

const mensajeError = ref('')
const mensajeImpresion = ref('')
const generandoPdf = ref(false)

const esHoy = computed(() => props.fecha === fechaActualHonduras())

let componenteActivo = true
let consultaImpresion = 0

// ==========================================
// GENERAR E IMPRIMIR CIERRE
// ==========================================

const imprimirCierre = async () => {
  if (generandoPdf.value || props.guardando) return

  const fechaImpresion = props.fecha
  const solicitud = ++consultaImpresion

  generandoPdf.value = true
  mensajeImpresion.value = ''

  try {

    await servicio.imprimirCierre(fechaImpresion)

  } catch (error) {

    if (!componenteActivo || solicitud !== consultaImpresion) return

    mensajeImpresion.value = servicio.obtenerMensajeError(error)

    console.error('[CAJA CIERRE PDF] Error generando cierre:', error)

  } finally {

    if (componenteActivo && solicitud === consultaImpresion) {
      generandoPdf.value = false
    }
  }
}

// ==========================================
// FORMATO DEL TAMAÑO DEL ARCHIVO
// ==========================================

const formatoTamano = (bytes: number): string => {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`

  return `${(bytes / 1024).toFixed(1)} KB`
}

// ==========================================
// ELIMINAR DOCUMENTO SELECCIONADO
// ==========================================

const eliminarDocumento = () => {
  dialogPdf.value = false

  if (documentoUrl.value) URL.revokeObjectURL(documentoUrl.value)

  documentoPdf.value = null
  documentoUrl.value = null

  if (inputPdfRef.value) inputPdfRef.value.value = ''
}

// ==========================================
// VALIDAR Y ESTABLECER DOCUMENTO
// ==========================================

const establecerDocumento = async (archivo: File) => {
  mensajeError.value = ''

  if (props.guardando || props.completado) return

  const fechaDocumento = props.fecha

  if (!archivo || archivo.size === 0) {
    throw new Error('Selecciona un documento válido.')
  }

  if (archivo.size > 15 * 1024 * 1024) {
    throw new Error('El documento supera el límite de 15 MB.')
  }

  if (archivo.type !== 'application/pdf' && !archivo.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Solo se permiten documentos PDF.')
  }

  const bytes = new Uint8Array(await archivo.slice(0, 5).arrayBuffer())

  if (String.fromCharCode(...bytes) !== '%PDF-') {
    throw new Error('El archivo seleccionado no contiene un PDF válido.')
  }

  if (!componenteActivo || props.fecha !== fechaDocumento || props.guardando || props.completado) return

  eliminarDocumento()

  documentoPdf.value = archivo
  documentoUrl.value = URL.createObjectURL(archivo)

  escanerAbierto.value = false
}

// ==========================================
// RECIBIR DOCUMENTO DEL ESCÁNER
// ==========================================

const recibirDocumento = async (archivo: File) => {
  try {

    await establecerDocumento(archivo)

  } catch (error) {

    if (!componenteActivo) return

    mensajeError.value = error instanceof Error ? error.message : 'No fue posible recibir el documento.'
  }
}

// ==========================================
// SELECCIONAR ARCHIVO PDF
// ==========================================

const seleccionarArchivo = async (evento: Event) => {
  const input = evento.target as HTMLInputElement
  const archivo = input.files?.[0]

  if (!archivo) return

  await recibirDocumento(archivo)

  input.value = ''
}

// ==========================================
// ABRIR DOCUMENTO EN OTRA PESTAÑA
// ==========================================

const abrirNuevaPestana = () => {
  if (!documentoUrl.value) return

  window.open(documentoUrl.value, '_blank', 'noopener,noreferrer')
}

// ==========================================
// CONFIRMAR CARGA DEL DOCUMENTO
// ==========================================

const confirmarCarga = () => {
  if (!documentoPdf.value || props.guardando || props.completado) return

  dialogConfirmacion.value = false

  emit('cargar', documentoPdf.value)
}

// ==========================================
// LIMPIAR AL COMPLETAR EL CIERRE
// ==========================================

watch(() => props.completado, completado => {
  if (!completado) return

  dialogConfirmacion.value = false
  escanerAbierto.value = false

  eliminarDocumento()
})

// ==========================================
// LIMPIAR AL CAMBIAR LA FECHA
// ==========================================

watch(() => props.fecha, () => {
  consultaImpresion++

  generandoPdf.value = false
  mensajeImpresion.value = ''
  mensajeError.value = ''

  dialogConfirmacion.value = false
  escanerAbierto.value = false

  eliminarDocumento()
})

// ==========================================
// LIBERAR RECURSOS
// ==========================================

onBeforeUnmount(() => {
  componenteActivo = false
  consultaImpresion++

  if (documentoUrl.value) URL.revokeObjectURL(documentoUrl.value)
})
</script>

<style scoped>
.documento-panel {
  min-width: 0;
  background: #fff;
  border: 1px solid #e3eaf3;
  border-radius: 12px;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 15px;
  border-bottom: 1px solid #edf0f5;
}

.header-icono {
  width: 43px;
  height: 43px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: #edf4ff;
  color: #2563eb;
  border-radius: 10px;
}

.panel-header h3 {
  margin: 0;
  font-size: 15px;
  color: #1e344f;
}

.panel-header p {
  margin: 4px 0 0;
  font-size: 11px;
  color: #8793a4;
}

/* ==========================================
   GENERAR E IMPRIMIR CIERRE
   ========================================== */

.impresion-contenido {
  padding: 18px;
  border-bottom: 1px solid #edf0f5;
}

.impresion-panel {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border: 1px solid #dbe7fc;
  border-radius: 12px;
  background: #f3f7ff;
}

.impresion-icono {
  width: 49px;
  height: 49px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 11px;
  background: #e5edff;
  color: #2563eb;
}

.impresion-info {
  flex: 1;
  min-width: 0;
}

.impresion-info strong {
  display: block;
  font-size: 14px;
  color: #1e344f;
}

.impresion-info small {
  display: block;
  margin-top: 5px;
  font-size: 11px;
  line-height: 1.5;
  color: #718198;
}

.boton-imprimir {
  flex-shrink: 0;
  text-transform: none;
  font-weight: 600;
  letter-spacing: 0;
}

/* ==========================================
   DOCUMENTO FIRMADO
   ========================================== */

.documento-contenido {
  padding: 18px;
}

.documento-opciones {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.opcion-documento {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 175px;
  padding: 18px;
  border: 2px dashed #cbd5e1;
  border-radius: 13px;
  background: #f8fafc;
  cursor: pointer;
  font-family: inherit;
  transition: background .2s, border-color .2s;
}

.opcion-documento:hover {
  border-color: #2563eb;
  background: #eff6ff;
}

.opcion-documento:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.opcion-icono {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  background: #e8f0ff;
  color: #2563eb;
}

.opcion-documento strong {
  font-size: 14px;
  color: #1e344f;
}

.opcion-documento small {
  font-size: 11px;
  color: #8793a4;
  text-align: center;
}

/* ==========================================
   ARCHIVO SELECCIONADO
   ========================================== */

.archivo-panel {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px;
  border: 1px solid #e3eaf3;
  border-radius: 12px;
  background: #f8fafc;
}

.archivo-icono {
  width: 53px;
  height: 53px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  background: #fef2f2;
  color: #dc2626;
  flex-shrink: 0;
}

.archivo-info {
  flex: 1;
  min-width: 0;
}

.archivo-info strong {
  display: block;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.archivo-info small {
  display: block;
  margin-top: 5px;
  font-size: 11px;
  color: #8793a4;
}

.documento-acciones {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

/* ==========================================
   CIERRE COMPLETADO
   ========================================== */

.documento-completado {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 30px;
  text-align: center;
}

.completado-icono {
  width: 75px;
  height: 75px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #eaf8ef;
  color: #16834b;
}

.documento-completado h3 {
  margin: 0;
  color: #16834b;
  font-size: 17px;
}

.documento-completado p {
  margin: 0;
  color: #8793a4;
  font-size: 12px;
}

/* ==========================================
   VISTA PREVIA
   ========================================== */

.pdf-preview {
  display: flex;
  flex-direction: column;
  height: 100dvh;
}

.pdf-iframe {
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 0;
}

/* ==========================================
   CONFIRMACIÓN
   ========================================== */

.confirmacion-archivo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px;
  background: #f8fafc;
  border: 1px solid #e3eaf3;
  border-radius: 10px;
}

.confirmacion-archivo strong {
  display: block;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.confirmacion-archivo small {
  display: block;
  font-size: 10px;
  color: #8793a4;
  margin-top: 4px;
}

/* ==========================================
   RESPONSIVE
   ========================================== */

@media (max-width: 850px) {
  .impresion-panel {
    flex-wrap: wrap;
  }

  .boton-imprimir {
    width: 100%;
  }
}

@media (max-width: 600px) {
  .impresion-contenido {
    padding: 12px;
  }

  .impresion-panel {
    padding: 12px;
    gap: 10px;
  }

  .impresion-icono {
    width: 43px;
    height: 43px;
  }

  .impresion-info strong {
    font-size: 12px;
  }

  .documento-contenido {
    padding: 12px;
  }

  .documento-opciones {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .opcion-documento {
    min-height: 145px;
  }

  .documento-acciones {
    flex-direction: column;
  }

  .archivo-panel {
    gap: 8px;
    padding: 10px;
  }

  .archivo-icono {
    width: 38px;
    height: 38px;
  }

  .archivo-info strong {
    font-size: 11px;
  }
}
</style>