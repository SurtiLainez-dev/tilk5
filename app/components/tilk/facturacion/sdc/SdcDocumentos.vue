<template>
  <section class="section-card">
    <div class="section-header">
      <div>
        <h3>
          <v-icon icon="mdi-folder-account-outline" />
          Documentos del cliente
        </h3>

        <p>
          Expediente y documentos asociados al perfil del cliente.
        </p>
      </div>

      <v-chip
          color="primary"
          variant="tonal"
          size="small"
      >
        {{ documentos?.length ?? 0 }}
      </v-chip>
    </div>

    <div
        v-if="documentos?.length"
        class="documents-grid"
    >
      <article
          v-for="documento in documentos"
          :key="documento.id"
          class="document-card"
          @click="abrirDocumento(documento)"
      >
        <div class="document-icon">
          <v-icon
              :icon="iconByExt(extOf(documento.url))"
              size="30"
          />
        </div>

        <div class="document-info">
          <strong>
            {{ documento.detalle || 'Documento sin nombre' }}
          </strong>

          <span>
            {{
              documento.is_firma
                  ? 'Firma digital de SDC'
                  : tipoDocumento(documento.url)
            }}
          </span>
        </div>

        <v-chip
            size="small"
            class="text-none"
            :color="Number(documento.estado) === 1 ? 'success' : 'warning'"
            variant="tonal"
        >
          {{
            Number(documento.estado) === 1
                ? 'Activo'
                : 'Desactualizado'
          }}
        </v-chip>

        <v-btn
            icon="mdi-eye-outline"
            variant="tonal"
            color="primary"
            :loading="
              cargandoDocumento &&
              Number(documentoSeleccionado?.id) === Number(documento.id)
            "
            @click.stop="abrirDocumento(documento)"
        />
      </article>
    </div>

    <div
        v-else
        class="empty-state"
    >
      <v-icon
          icon="mdi-folder-open-outline"
          size="48"
      />

      <strong>No hay documentos disponibles</strong>

      <span>
        El cliente todavía no tiene documentos en su expediente.
      </span>
    </div>

    <v-dialog
        v-model="modalDocumento"
        :fullscreen="mobile"
        max-width="1250"
        scrollable
        @after-leave="limpiarVisorDocumento"
    >
      <v-card
          class="document-viewer-card"
          :rounded="mobile ? '0' : 'lg'"
      >
        <v-toolbar
            color="primary"
            density="comfortable"
        >
          <v-btn
              icon
              variant="text"
              @click="cerrarDocumento"
          >
            <v-icon>mdi-close</v-icon>

            <v-tooltip
                activator="parent"
                location="bottom"
            >
              Cerrar
            </v-tooltip>
          </v-btn>

          <v-toolbar-title class="text-white">
            <div class="viewer-title">
              {{
                documentoSeleccionado?.detalle ||
                'Visualizar documento'
              }}
            </div>

            <div
                v-if="nombreCliente"
                class="viewer-client"
            >
              {{ nombreCliente }}
            </div>
          </v-toolbar-title>

          <v-spacer />

          <v-btn
              v-if="urlDocumentoFirmada"
              icon
              variant="text"
              :href="urlDocumentoFirmada"
              target="_blank"
              rel="noopener noreferrer"
          >
            <v-icon>mdi-open-in-new</v-icon>

            <v-tooltip
                activator="parent"
                location="bottom"
            >
              Abrir en otra pestaña
            </v-tooltip>
          </v-btn>

          <v-btn
              v-if="documentoSeleccionado"
              icon
              variant="text"
              :loading="cargandoDocumento"
              @click="recargarDocumento"
          >
            <v-icon>mdi-refresh</v-icon>

            <v-tooltip
                activator="parent"
                location="bottom"
            >
              Recargar documento
            </v-tooltip>
          </v-btn>
        </v-toolbar>

        <div class="document-viewer-body">
          <div
              v-if="cargandoDocumento"
              class="viewer-state"
          >
            <v-progress-circular
                indeterminate
                color="primary"
                size="50"
                width="4"
            />

            <div class="text-body-2 text-medium-emphasis mt-4">
              Cargando documento...
            </div>
          </div>

          <div
              v-else-if="errorDocumento"
              class="viewer-state pa-5"
          >
            <v-icon
                size="60"
                color="error"
            >
              mdi-file-alert-outline
            </v-icon>

            <div class="text-subtitle-1 font-weight-bold mt-4">
              No se pudo cargar el documento
            </div>

            <div class="text-body-2 text-medium-emphasis mt-2 text-center">
              {{ errorDocumento }}
            </div>

            <v-btn
                color="primary"
                variant="flat"
                class="mt-5"
                prepend-icon="mdi-refresh"
                @click="recargarDocumento"
            >
              Intentar nuevamente
            </v-btn>
          </div>

          <iframe
              v-else-if="esDocumentoPdf && urlDocumentoFirmada"
              :key="urlDocumentoFirmada"
              :src="urlDocumentoFirmada"
              class="document-frame"
              title="Visualizador de documento PDF"
          />

          <div
              v-else-if="esDocumentoImagen && urlDocumentoFirmada"
              class="image-viewer"
          >
            <img
                :src="urlDocumentoFirmada"
                :alt="
                  documentoSeleccionado?.detalle ||
                  'Imagen del documento'
                "
            >
          </div>

          <div
              v-else-if="urlDocumentoFirmada"
              class="viewer-state pa-5"
          >
            <v-icon
                size="64"
                color="primary"
            >
              mdi-file-outline
            </v-icon>

            <div class="text-subtitle-1 font-weight-bold mt-4">
              Vista previa no disponible
            </div>

            <div class="text-body-2 text-medium-emphasis mt-2 text-center">
              Este tipo de archivo no puede visualizarse directamente en el sistema.
            </div>

            <v-btn
                color="primary"
                variant="flat"
                class="mt-5"
                prepend-icon="mdi-open-in-new"
                :href="urlDocumentoFirmada"
                target="_blank"
                rel="noopener noreferrer"
            >
              Abrir documento
            </v-btn>
          </div>
        </div>

        <v-divider />

        <v-card-actions class="px-4 py-3">
          <div class="text-caption text-medium-emphasis text-truncate">
            {{ documentoSeleccionado?.detalle || '' }}
          </div>

          <v-spacer />

          <v-btn
              variant="tonal"
              prepend-icon="mdi-close"
              @click="cerrarDocumento"
          >
            Cerrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { useUiStore } from '~/store/ui'

type PerfilDocumento = {
  id: number
  url: string | null
  detalle?: string | null
  estado?: number | boolean | null
  is_firma?: number | boolean | null
  mime_type?: string | null
}

const props = defineProps<{
  documentos: PerfilDocumento[]
  nombreCliente?: string
}>()

const useUI = useUiStore()
const { mobile } = useDisplay()

const modalDocumento = ref(false)
const cargandoDocumento = ref(false)
const errorDocumento = ref('')
const urlDocumentoFirmada = ref('')

const documentoSeleccionado =
    ref<PerfilDocumento | null>(null)

const nombreCliente = computed(() => {
  return props.nombreCliente?.trim() ?? ''
})

const extensionDocumentoSeleccionado = computed(() => {
  return extOf(documentoSeleccionado.value?.url)
})

const esDocumentoPdf = computed(() => {
  return extensionDocumentoSeleccionado.value === 'pdf'
})

const esDocumentoImagen = computed(() => {
  return [
    'jpg',
    'jpeg',
    'png',
    'webp',
    'gif',
    'bmp',
    'svg',
  ].includes(extensionDocumentoSeleccionado.value)
})

function extOf(url?: string | null): string {
  if (!url) {
    return ''
  }

  const cleanUrl = url.split('?')[0]
  const extension = cleanUrl.split('.').pop()

  return extension?.toLowerCase() ?? ''
}

function iconByExt(extension?: string): string {
  const ext = extension?.toLowerCase() ?? ''

  switch (ext) {
    case 'pdf':
      return 'mdi-file-pdf-box'

    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'webp':
    case 'gif':
    case 'bmp':
    case 'svg':
      return 'mdi-file-image-outline'

    case 'doc':
    case 'docx':
      return 'mdi-file-word-outline'

    case 'xls':
    case 'xlsx':
      return 'mdi-file-excel-outline'

    default:
      return 'mdi-file-outline'
  }
}

function tipoDocumento(url?: string | null): string {
  const extension = extOf(url)

  if (!extension) {
    return 'Archivo'
  }

  switch (extension) {
    case 'pdf':
      return 'Documento PDF'

    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'webp':
    case 'gif':
    case 'bmp':
    case 'svg':
      return 'Imagen'

    case 'doc':
    case 'docx':
      return 'Documento de Word'

    case 'xls':
    case 'xlsx':
      return 'Documento de Excel'

    default:
      return `Archivo ${extension.toUpperCase()}`
  }
}

async function abrirDocumento(
    doc: PerfilDocumento
): Promise<void> {
  if (!doc.url) {
    useUI.notify(
        'Este registro no tiene una URL de documento.',
        'error'
    )

    return
  }

  documentoSeleccionado.value = doc
  modalDocumento.value = true

  await cargarUrlFirmada(doc)
}

async function cargarUrlFirmada(
    doc: PerfilDocumento
): Promise<void> {
  if (!doc.url) {
    errorDocumento.value =
        'El documento no contiene una ruta válida.'

    return
  }

  cargandoDocumento.value = true
  errorDocumento.value = ''
  urlDocumentoFirmada.value = ''

  try {
    const respuesta =
        await useUI.leerDocumentoS3(doc.url)

    let urlFirmada = ''

    if (typeof respuesta === 'string') {
      urlFirmada = respuesta
    } else if (
        respuesta &&
        typeof respuesta === 'object'
    ) {
      const respuestaObject = respuesta as any

      urlFirmada =
          respuestaObject.url ??
          respuestaObject.data?.url ??
          respuestaObject.data ??
          ''
    }

    if (
        typeof urlFirmada !== 'string' ||
        !urlFirmada.trim()
    ) {
      throw new Error(
          'No fue posible obtener la URL firmada del documento.'
      )
    }

    urlDocumentoFirmada.value =
        urlFirmada.trim()
  } catch (error: any) {
    console.error(
        'Error cargando documento:',
        error
    )

    errorDocumento.value =
        error?.response?.data?.message ??
        error?.message ??
        'Ocurrió un error al intentar cargar el documento.'

    useUI.notify(
        errorDocumento.value,
        'error'
    )
  } finally {
    cargandoDocumento.value = false
  }
}

async function recargarDocumento(): Promise<void> {
  if (!documentoSeleccionado.value) {
    return
  }

  await cargarUrlFirmada(
      documentoSeleccionado.value
  )
}

function cerrarDocumento(): void {
  modalDocumento.value = false
}

function limpiarVisorDocumento(): void {
  cargandoDocumento.value = false
  errorDocumento.value = ''
  urlDocumentoFirmada.value = ''
  documentoSeleccionado.value = null
}
</script>

<style scoped>
.section-card {
  padding: 20px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
}

.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.section-header h3 {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
}

.section-header p {
  margin: 6px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 13px;
}

.documents-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.document-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 15px;
  cursor: pointer;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 16px;
  transition:
      transform 0.14s ease,
      box-shadow 0.14s ease,
      border-color 0.14s ease;
}

.document-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
}

.document-icon {
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.08);
}

.document-info {
  min-width: 0;
  flex: 1;
}

.document-info strong,
.document-info span {
  display: block;
}

.document-info strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.document-info span {
  margin-top: 3px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 12px;
}

.empty-state {
  min-height: 220px;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 8px;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.empty-state strong {
  color: rgb(var(--v-theme-on-surface));
}

.document-viewer-card {
  height: min(92vh, 920px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.document-viewer-body {
  position: relative;
  flex: 1;
  min-height: 0;
  background: #f1f3f5;
  overflow: hidden;
}

.document-frame {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 650px;
  border: 0;
  background: #ffffff;
}

.viewer-state {
  width: 100%;
  height: 100%;
  min-height: 500px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.image-viewer {
  width: 100%;
  height: 100%;
  min-height: 500px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
}

.image-viewer img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.viewer-title {
  max-width: 620px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.viewer-client {
  max-width: 620px;
  margin-top: 2px;
  font-size: 11px;
  line-height: 1.2;
  opacity: 0.85;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 700px) {
  .section-card {
    padding: 15px;
  }

  .documents-grid {
    grid-template-columns: 1fr;
  }

  .document-viewer-card {
    height: 100%;
  }

  .document-frame {
    min-height: 100%;
  }

  .viewer-state,
  .image-viewer {
    min-height: 100%;
  }

  .viewer-title,
  .viewer-client {
    max-width: 190px;
  }
}
</style>
