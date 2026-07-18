<template>
  <div>
    <!-- ADVERTENCIA DE MIGRACIÓN -->
    <v-alert
        v-if="showMigracionWarning"
        type="warning"
        variant="tonal"
        rounded="lg"
        class="mb-4"
        icon="mdi-database-alert-outline"
    >
      <div class="d-flex align-start justify-space-between ga-3 flex-wrap">
        <div style="min-width: 260px">
          <div class="text-subtitle-2 font-weight-bold">
            Información no migrada
          </div>

          <div class="text-body-2">
            Actualmente la biblioteca de documentos de este cliente no se ha
            migrado al nuevo sistema.

            Por favor, presiona el botón <b>Migrar</b> para migrar los
            documentos de este cliente.
          </div>
        </div>

        <div class="d-flex ga-2">
          <v-btn
              color="orange"
              variant="flat"
              rounded="lg"
              class="text-white"
              prepend-icon="mdi-database-import-outline"
              :loading="migrandoDocumentos"
              @click="startMigrateDocumentos"
          >
            Migrar
          </v-btn>
        </div>
      </div>
    </v-alert>

    <!-- BIBLIOTECA DE DOCUMENTOS -->
    <v-card
        v-else
        class="cliente-info-card"
        rounded="lg"
        elevation="1"
    >
      <v-card
          rounded="lg"
          elevation="1"
          class="docs-card"
      >
        <!-- HEADER -->
        <div
            class="d-flex align-center justify-space-between flex-wrap pa-4 pb-2 ga-3"
        >
          <div>
            <div class="text-subtitle-1 font-weight-bold">
              {{
                vista === 'index'
                    ? 'Documentos'
                    : vista === 'new'
                        ? 'Agregando nuevo documento'
                        : 'Editando documento'
              }}
            </div>

            <div
                v-if="vista === 'index'"
                class="text-caption text-medium-emphasis"
            >
              Archivos del perfil, PDF, imágenes y otros documentos.
            </div>
          </div>

          <div class="d-flex align-center ga-2 flex-wrap">
            <!-- VOLVER -->
            <v-btn
                v-if="vista !== 'index'"
                color="orange"
                variant="tonal"
                class="text-none"
                prepend-icon="mdi-arrow-left"
                @click="volverAlListado"
            >
              Volver
            </v-btn>

            <!-- NUEVO DOCUMENTO -->
            <v-btn
                v-if="vista === 'index'"
                color="primary"
                variant="tonal"
                class="text-none"
                prepend-icon="mdi-upload"
                @click="vista = 'new'"
            >
              Cargar nuevo documento
            </v-btn>

            <!-- BOTONES DE VISTA -->
            <v-btn-toggle
                v-if="vista === 'index'"
                v-model="viewMode"
                mandatory
                density="compact"
                rounded="lg"
                class="view-toggle"
            >
              <v-btn
                  value="list"
                  variant="tonal"
                  class="text-none"
              >
                <v-icon start size="18">
                  mdi-view-list
                </v-icon>

                Lista
              </v-btn>

              <v-btn
                  value="cuadricula"
                  variant="tonal"
                  class="text-none"
              >
                <v-icon start size="18">
                  mdi-view-grid
                </v-icon>

                Cuadrícula
              </v-btn>
            </v-btn-toggle>
          </div>
        </div>

        <v-divider />

        <!-- LISTADO DE DOCUMENTOS -->
        <div v-if="vista === 'index'">
          <!-- SIN DOCUMENTOS -->
          <div
              v-if="!documentos.length"
              class="pa-10 text-center text-medium-emphasis"
          >
            <v-icon
                size="42"
                class="mb-2"
            >
              mdi-folder-open-outline
            </v-icon>

            <div class="text-subtitle-2 font-weight-bold">
              Sin documentos
            </div>

            <div class="text-caption">
              Aún no hay archivos asociados a este perfil.
            </div>
          </div>

          <!-- VISTA DE LISTA -->
          <div
              v-else-if="viewMode === 'list'"
              class="pa-4"
          >
            <div class="d-flex flex-column ga-3">
              <v-card
                  v-for="doc in documentos"
                  :key="doc.id ?? `${doc.cliente_id}-${doc.url}-${doc.detalle}`"
                  class="doc-item"
                  rounded="lg"
                  variant="outlined"
                  @click="abrirDocumento(doc)"
              >
                <div
                    class="d-flex align-center justify-space-between flex-wrap pa-4 ga-3"
                >
                  <div
                      class="d-flex align-center ga-3"
                      style="min-width: 260px"
                  >
                    <!-- ICONO -->
                    <div class="doc-icon">
                      <v-icon size="26">
                        {{ iconByExt(extOf(doc.url)) }}
                      </v-icon>
                    </div>

                    <!-- INFORMACIÓN -->
                    <div class="min-w-0">
                      <div class="doc-title">
                        {{ doc.detalle || 'Documento sin nombre' }}
                      </div>

                      <div class="doc-sub text-caption text-medium-emphasis">
                        {{ tipoDocumento(doc.url) }}
                      </div>
                    </div>
                  </div>

                  <!-- ACCIONES -->
                  <div class="d-flex align-center ga-3">
                    <v-chip
                        size="small"
                        class="text-none"
                        :color="Number(doc.estado) === 1 ? 'success' : 'warning'"
                        variant="tonal"
                        label
                    >
                      <v-icon start size="16">
                        {{
                          Number(doc.estado) === 1
                              ? 'mdi-check-circle-outline'
                              : 'mdi-alert-circle-outline'
                        }}
                      </v-icon>

                      {{
                        Number(doc.estado) === 1
                            ? 'Activo'
                            : 'Desactualizado'
                      }}
                    </v-chip>

                    <v-btn
                        icon
                        variant="text"
                        size="small"
                        @click.stop="abrirDocumento(doc)"
                    >
                      <v-icon>
                        mdi-eye-outline
                      </v-icon>

                      <v-tooltip
                          activator="parent"
                          location="bottom"
                      >
                        Ver documento
                      </v-tooltip>
                    </v-btn>
                  </div>
                </div>
              </v-card>
            </div>
          </div>

          <!-- VISTA DE CUADRÍCULA -->
          <div
              v-else
              class="pa-4"
          >
            <v-row dense>
              <v-col
                  v-for="doc in documentos"
                  :key="doc.id ?? `${doc.cliente_id}-${doc.url}-${doc.detalle}`"
                  cols="12"
                  sm="6"
                  md="4"
                  lg="3"
              >
                <v-card
                    class="doc-tile"
                    rounded="lg"
                    elevation="0"
                    variant="outlined"
                    @click="abrirDocumento(doc)"
                >
                  <div class="tile-inner">
                    <div class="tile-icon">
                      <v-icon size="50">
                        {{ iconByExt(extOf(doc.url)) }}
                      </v-icon>
                    </div>

                    <div class="tile-title">
                      {{ doc.detalle || 'Documento sin nombre' }}
                    </div>

                    <div class="text-caption text-medium-emphasis">
                      {{ tipoDocumento(doc.url) }}
                    </div>

                    <div class="tile-meta text-caption text-medium-emphasis">
                      <v-chip
                          size="x-small"
                          class="text-none"
                          :color="Number(doc.estado) === 1 ? 'success' : 'warning'"
                          variant="tonal"
                          label
                      >
                        {{
                          Number(doc.estado) === 1
                              ? 'Activo'
                              : 'Desactualizado'
                        }}
                      </v-chip>
                    </div>
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </div>

        <!-- FORMULARIO DE NUEVO DOCUMENTO -->
        <div
            v-else-if="vista === 'new'"
            class="d-flex justify-center pa-4"
        >
          <v-card
              flat
              color="transparent"
              width="100%"
              max-width="650"
          >
            <v-text-field
                v-model="detalle"
                label="Detalle del documento"
                variant="outlined"
                density="compact"
                :disabled="guardandoDocumento"
            />

            <v-file-input
                v-model="file"
                variant="outlined"
                density="compact"
                accept=".pdf,image/*"
                label="Documento"
                show-size
                clearable
                :disabled="guardandoDocumento"
            />

            <v-btn
                block
                class="text-white"
                color="green"
                prepend-icon="mdi-content-save-outline"
                :loading="guardandoDocumento"
                @click="onFormNewFile"
            >
              Registrar documento
            </v-btn>
          </v-card>
        </div>
      </v-card>

      <v-divider />
    </v-card>

    <!-- MODAL VISUALIZADOR -->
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
        <!-- TOOLBAR -->
        <v-toolbar
            color="primary"
            density="comfortable"
        >
          <v-btn
              icon
              variant="text"
              @click="cerrarDocumento"
          >
            <v-icon>
              mdi-close
            </v-icon>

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
            <v-icon>
              mdi-open-in-new
            </v-icon>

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
            <v-icon>
              mdi-refresh
            </v-icon>

            <v-tooltip
                activator="parent"
                location="bottom"
            >
              Recargar documento
            </v-tooltip>
          </v-btn>
        </v-toolbar>

        <!-- CUERPO DEL VISOR -->
        <div class="document-viewer-body">
          <!-- CARGANDO -->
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

          <!-- ERROR -->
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

          <!-- PDF -->
          <iframe
              v-else-if="esDocumentoPdf && urlDocumentoFirmada"
              :key="urlDocumentoFirmada"
              :src="urlDocumentoFirmada"
              class="document-frame"
              title="Visualizador de documento PDF"
          />

          <!-- IMAGEN -->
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

          <!-- OTROS TIPOS -->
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
              Este tipo de archivo no puede visualizarse directamente en el
              sistema.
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

        <!-- PIE DEL MODAL -->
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
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'

import { useTabsStore } from '@/store/tabs.store'
import { useUiStore } from '@/store/ui'
import { usePerfil } from '@/composables/ventas/perfiles/usePerfil'

import type {
  ClienteType,
  PerfilDocumentoType
} from '@apptypes/api/cliente/ClienteType'

import type {
  newFilePerfilRequest
} from '@apptypes/request/PerfilesRequest'

const props = defineProps<{
  cliente: ClienteType | null
}>()

const tabs = useTabsStore()
const useUI = useUiStore()
const { mobile } = useDisplay()

const {
  saveMigrateDocCliente,
  onSubmitNewFile
} = usePerfil()

const tabId = tabs.activeId

type VistaType = 'index' | 'edit' | 'new'
type ViewModeType = 'list' | 'cuadricula'

const vista = ref<VistaType>('index')
const viewMode = ref<ViewModeType>('cuadricula')

const file = ref<File | File[] | null>(null)
const detalle = ref('')

const migrandoDocumentos = ref(false)
const guardandoDocumento = ref(false)

const modalDocumento = ref(false)
const cargandoDocumento = ref(false)
const errorDocumento = ref('')
const urlDocumentoFirmada = ref('')

const documentoSeleccionado =
    ref<PerfilDocumentoType | null>(null)

/**
 * Nombre completo del cliente.
 */
const nombreCliente = computed(() => {
  const nombres = props.cliente?.nombres ?? ''
  const apellidos = props.cliente?.apellidos ?? ''

  return `${nombres} ${apellidos}`.trim()
})

/**
 * Documentos del perfil.
 */
const documentos = computed<PerfilDocumentoType[]>(() => {
  return props.cliente?.perfil_documentos ?? []
})

/**
 * Determina si se debe mostrar la alerta de migración.
 */
const showMigracionWarning = computed(() => {
  const archivos = props.cliente?.archivos

  const documentosOK =
      archivos !== undefined &&
      archivos !== null &&
      String(archivos).trim().length > 0

  const migradoExiste =
      props.cliente?.migrado_doc !== undefined &&
      props.cliente?.migrado_doc !== null

  const noMigrado =
      Number(props.cliente?.migrado_doc) === 0 ||
      props.cliente?.migrado_doc === false

  return documentosOK && migradoExiste && noMigrado
})

/**
 * Extensión del documento seleccionado.
 */
const extensionDocumentoSeleccionado = computed(() => {
  return extOf(documentoSeleccionado.value?.url)
})

/**
 * Determina si el documento es PDF.
 */
const esDocumentoPdf = computed(() => {
  return extensionDocumentoSeleccionado.value === 'pdf'
})

/**
 * Determina si el documento es una imagen.
 */
const esDocumentoImagen = computed(() => {
  const extensionesImagen = [
    'jpg',
    'jpeg',
    'png',
    'webp',
    'gif',
    'bmp',
    'svg'
  ]

  return extensionesImagen.includes(
      extensionDocumentoSeleccionado.value
  )
})

/**
 * Obtiene la extensión de una URL o ruta.
 */
const extOf = (url?: string | null): string => {
  if (!url) {
    return ''
  }

  const cleanUrl = url.split('?')[0]
  const extension = cleanUrl.split('.').pop()

  return extension?.toLowerCase() ?? ''
}

/**
 * Devuelve el icono correspondiente al archivo.
 */
const iconByExt = (extension?: string): string => {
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

/**
 * Nombre legible del tipo de documento.
 */
const tipoDocumento = (url?: string | null): string => {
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

/**
 * Migra los documentos antiguos del cliente.
 */
const startMigrateDocumentos = async (): Promise<void> => {
  if (!props.cliente?.id) {
    useUI.notify(
        'No se encontró el cliente para migrar los documentos.',
        'error'
    )

    return
  }

  if (migrandoDocumentos.value) {
    return
  }

  migrandoDocumentos.value = true

  try {
    await saveMigrateDocCliente(
        props.cliente.id,
        tabId
    )
  } catch (error) {
    console.error(
        'Error migrando documentos:',
        error
    )

    useUI.notify(
        'Ocurrió un error al migrar los documentos.',
        'error'
    )
  } finally {
    migrandoDocumentos.value = false
  }
}

/**
 * Abre un documento en el modal.
 */
const abrirDocumento = async (
    doc: PerfilDocumentoType
): Promise<void> => {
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

/**
 * Solicita la URL firmada del documento.
 */
const cargarUrlFirmada = async (
    doc: PerfilDocumentoType
): Promise<void> => {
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

    /*
     * Si leerDocumentoS3 devuelve directamente un string,
     * se utiliza esta primera condición.
     *
     * También se contemplan respuestas como:
     * { url: "..." }
     * { data: "..." }
     * { data: { url: "..." } }
     */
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

/**
 * Recarga la URL firmada.
 */
const recargarDocumento = async (): Promise<void> => {
  if (!documentoSeleccionado.value) {
    return
  }

  await cargarUrlFirmada(
      documentoSeleccionado.value
  )
}

/**
 * Cierra el visor.
 */
const cerrarDocumento = (): void => {
  modalDocumento.value = false
}

/**
 * Limpia la información cuando el modal termina de cerrarse.
 */
const limpiarVisorDocumento = (): void => {
  cargandoDocumento.value = false
  errorDocumento.value = ''
  urlDocumentoFirmada.value = ''
  documentoSeleccionado.value = null
}

/**
 * Regresa al listado.
 */
const volverAlListado = (): void => {
  vista.value = 'index'
  limpiarFormularioDocumento()
}

/**
 * Limpia el formulario.
 */
const limpiarFormularioDocumento = (): void => {
  file.value = null
  detalle.value = ''
}

/**
 * Obtiene un único archivo aunque Vuetify devuelva un arreglo.
 */
const obtenerArchivoSeleccionado = (): File | null => {
  if (!file.value) {
    return null
  }

  if (Array.isArray(file.value)) {
    return file.value[0] ?? null
  }

  return file.value
}

/**
 * Registra un documento nuevo.
 */
const onFormNewFile = async (): Promise<void> => {
  const archivoSeleccionado =
      obtenerArchivoSeleccionado()

  if (!detalle.value.trim()) {
    useUI.notify(
        'Debes ingresar el detalle del documento.',
        'warning'
    )

    return
  }

  if (!archivoSeleccionado) {
    useUI.notify(
        'Debes seleccionar un archivo.',
        'warning'
    )

    return
  }

  if (
      !props.cliente?.id ||
      !props.cliente?.identidad
  ) {
    useUI.notify(
        'No se encontró la información del cliente.',
        'error'
    )

    return
  }

  if (guardandoDocumento.value) {
    return
  }

  const payload: newFilePerfilRequest = {
    id: props.cliente.id,
    detalle: detalle.value.trim(),
    identidad: props.cliente.identidad,
    file: archivoSeleccionado
  }

  guardandoDocumento.value = true

  try {
    await onSubmitNewFile(
        tabId,
        payload
    )

    limpiarFormularioDocumento()
    vista.value = 'index'
  } catch (error) {
    console.error(
        'Error registrando documento:',
        error
    )

    useUI.notify(
        'Ocurrió un error al registrar el documento.',
        'error'
    )
  } finally {
    guardandoDocumento.value = false
  }
}
</script>

<style scoped>
.docs-card {
  background: #ffffff;
}

.view-toggle :deep(.v-btn) {
  text-transform: none;
  font-weight: 700;
}

/* LISTADO */

.doc-item {
  cursor: pointer;
  border-color: rgba(0, 0, 0, 0.08);
  transition:
      transform 0.14s ease,
      box-shadow 0.14s ease,
      border-color 0.14s ease;
}

.doc-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
  border-color: rgba(0, 0, 0, 0.14);
}

.doc-icon {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border-radius: 14px;
  background: rgba(2, 132, 199, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.doc-title {
  max-width: 460px;
  font-size: 14px;
  font-weight: 800;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.doc-sub {
  max-width: 520px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* CUADRÍCULA */

.doc-tile {
  height: 100%;
  cursor: pointer;
  border-color: rgba(0, 0, 0, 0.08);
  transition:
      transform 0.14s ease,
      box-shadow 0.14s ease,
      border-color 0.14s ease;
}

.doc-tile:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
  border-color: rgba(0, 0, 0, 0.14);
}

.tile-inner {
  min-height: 210px;
  padding: 22px 18px 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
}

.tile-icon {
  width: 78px;
  height: 78px;
  flex-shrink: 0;
  border-radius: 18px;
  background: rgba(2, 132, 199, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}

.tile-title {
  max-width: 220px;
  font-size: 15px;
  font-weight: 900;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tile-meta {
  margin-top: 2px;
}

/* VISOR */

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

/* RESPONSIVE */

@media (max-width: 600px) {
  .doc-title,
  .doc-sub {
    max-width: 210px;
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
