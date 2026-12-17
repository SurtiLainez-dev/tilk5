<template>
  <v-card class="rounded-xl border-0 elevation-0">
    <v-card-text class="pa-4 pa-md-5">
      <div class="d-flex align-center justify-space-between mb-4">
        <div class="text-h6 font-weight-bold">
          Documentos cargados
        </div>

        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-btn
                v-bind="props"
                icon
                size="small"
                color="primary"
                variant="flat"
                @click="openCreateModal"
            >
              <v-icon>mdi-plus</v-icon>
            </v-btn>
          </template>
          <span>Cargar documento</span>
        </v-tooltip>
      </div>

      <div
          v-if="!loading && documentos.length === 0"
          class="text-body-2 text-medium-emphasis py-6"
      >
        No hay documentos cargados.
      </div>

      <div v-else-if="loading" class="py-6 d-flex justify-center">
        <v-progress-circular indeterminate color="primary" />
      </div>

      <v-list
          v-else
          class="pa-0 bg-transparent"
          lines="two"
      >
        <v-list-item
            v-for="doc in documentos"
            :key="doc.id"
            class="px-0 py-3 border-b"
        >
          <template #prepend>
            <v-avatar size="36" class="mr-3" rounded="lg" variant="tonal">
              <v-icon>{{ getFileIcon(doc) }}</v-icon>
            </v-avatar>
          </template>

          <v-list-item-title class="text-body-2 font-weight-medium">
            {{ doc.nombre_guardado || 'Documento sin nombre' }}
          </v-list-item-title>

          <v-list-item-subtitle class="text-caption text-medium-emphasis">
            <div v-if="doc.detalle" class="mb-1">
              {{ doc.detalle }}
            </div>

            <div class="d-flex flex-wrap ga-2">
              <span v-if="doc.extension">{{ doc.extension.toUpperCase() }}</span>
              <span v-if="doc.peso_bytes">• {{ formatBytes(doc.peso_bytes) }}</span>
            </div>
          </v-list-item-subtitle>

          <template #append>
            <div class="d-flex align-center ga-1">
              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-btn
                      v-bind="props"
                      icon
                      size="small"
                      variant="text"
                      @click="handleOpenDocument(doc)"
                  >
                    <v-icon size="20">mdi-eye</v-icon>
                  </v-btn>
                </template>
                <span>Abrir</span>
              </v-tooltip>

              <v-tooltip location="top" v-if="!isPdf(doc) && !isImage(doc)">
                <template #activator="{ props }">
                  <v-btn
                      v-bind="props"
                      icon
                      size="small"
                      variant="text"
                      @click="downloadFile(doc)"
                  >
                    <v-icon size="20">mdi-download</v-icon>
                  </v-btn>
                </template>
                <span>Descargar</span>
              </v-tooltip>
            </div>
          </template>
        </v-list-item>
      </v-list>
    </v-card-text>

    <v-dialog v-model="dialogCreate" max-width="620">
      <v-card rounded="xl">
        <v-card-title class="text-h6 font-weight-bold px-6 pt-5">
          Cargar documento
        </v-card-title>

        <v-card-text class="px-6 pt-2 pb-4">
          <v-row>
            <v-col cols="12">
              <v-file-input
                  v-model="form.file"
                  label="Documento"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-paperclip"
                  prepend-icon=""
                  :accept="acceptedFiles"
                  show-size
                  clearable
                  :error-messages="errors.file"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                  v-if="!guardarTicket"
                  v-model="form.nombre"
                  label="Nombre"
                  variant="outlined"
                  density="comfortable"
                  clearable
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                  v-model="form.detalle"
                  label="Detalle"
                  variant="outlined"
                  density="comfortable"
                  rows="3"
                  auto-grow
                  clearable
              />
            </v-col>

            <v-col cols="12">
              <div class="text-caption text-medium-emphasis">
                Se permiten imágenes, PDF, Word y Excel.
              </div>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn
              variant="text"
              :disabled="saving"
              @click="dialogCreate = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              :loading="saving"
              @click="submitDocument"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogViewer" fullscreen transition="dialog-bottom-transition">
      <v-card>
        <v-toolbar density="comfortable" color="primary">
          <v-toolbar-title>
            {{ selectedDocument?.nombre || selectedDocument?.nombre_original || 'Vista previa' }}
          </v-toolbar-title>

          <v-spacer />

          <v-btn icon @click="closeViewer">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>

        <v-card-text class="pa-0 viewer-body">
          <iframe
              v-if="urlSelected"
              :src="urlSelected"
              class="viewer-frame"
          />
        </v-card-text>

        <v-card-actions class="pa-3 border-t">
          <v-spacer />

          <v-btn color="primary" variant="flat" @click="closeViewer">
            Cerrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue"
import { TKTaskAttachemntsType, TKTaskType } from "@apptypes/tk/TKType"
import { useNuxtApp } from "#app"
import {TKAttachmentService} from "~/services/tk/attachment.service";
import {useUiStore} from "~/store/ui";
import {useGoInOrNew} from "~/composables/useGoInOrNew";

const props = defineProps<{
  task: Pick<TKTaskType, "id" | "attachments">
  guardarTicket?: (archivo: File, detalle: string | null) => Promise<void>
}>()

const {solicitarTokenDocumento, leerDocumentoS3} = useUiStore();
const { $api } = useNuxtApp()
const {saveAttachment} = TKAttachmentService()
const loading = ref(false)
const saving = ref(false)
const dialogCreate = ref(false)
const urlSelected = ref<string | null>(null)
const dialogViewer = ref(false)
const selectedDocument = ref<TKTaskAttachemntsType | null>(null)
const documentos = ref<TKTaskAttachemntsType[]>([])
const selectedImage = ref<TKTaskAttachemntsType | null>(null)
const { goInOrNew } = useGoInOrNew();

const taskId = computed(() => props.task?.id)

const formatosTarea = [
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp"
].join(",")
const acceptedFiles = computed(() => props.guardarTicket ? ".pdf,.jpg,.jpeg,.png,.webp" : formatosTarea)

const form = reactive<{
  file: File | null
  nombre: string | null
  detalle: string | null
}>({
  file: null,
  nombre: null,
  detalle: null,
})

const errors = reactive<{
  file: string[]
}>({
  file: [],
})

watch(
    () => props.task?.attachments,
    (val) => {
      documentos.value = Array.isArray(val) ? [...val] : []
    },
    { immediate: true, deep: true }
)
const closeViewer = () => {
  dialogViewer.value = false
  selectedDocument.value = null
  urlSelected.value = null
}
const resetForm = () => {
  form.file = null
  form.nombre = null
  form.detalle = null
  errors.file = []
}

const openCreateModal = () => {
  resetForm()
  dialogCreate.value = true
}

const validateForm = () => {
  errors.file = []

  if (!form.file) {
    errors.file.push("El documento es obligatorio")
  }

  return errors.file.length === 0
}

const submitDocument = async () => {
  if (!validateForm()) return
  if (!taskId.value) return

  if (props.guardarTicket && form.file) {
    saving.value = true
    try {
      await props.guardarTicket(form.file, form.detalle)
      dialogCreate.value = false
      resetForm()
    } catch {
      errors.file = ["No se pudo guardar el archivo. Verifica el formato y el límite de 10 MB."]
    } finally {
      saving.value = false
    }
    return
  }

  dialogCreate.value = false;
  const payload = {
    task_id: props.task.id,
    file: form.file,
    nombre: form.nombre,
    detalle: form.detalle,
    comment_id: null,
    es_evidencia: false
  }

  await saveAttachment(payload);
  resetForm();
}

const isImage = (doc: TKTaskAttachemntsType) => {
  const mime = String(doc.mime_type || "").toLowerCase()
  const ext = String(doc.extension || "").toLowerCase()

  return mime.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "gif"].includes(ext)
}

const isPdf = (doc: TKTaskAttachemntsType) => {
  const mime = String(doc.mime_type || "").toLowerCase()
  const ext = String(doc.extension || "").toLowerCase()

  return mime === "application/pdf" || ext === "pdf"
}

const getFileIcon = (doc: TKTaskAttachemntsType) => {
  if (isImage(doc)) return "mdi-file-image-outline"
  if (isPdf(doc)) return "mdi-file-pdf-box"

  const ext = String(doc.extension || "").toLowerCase()

  if (["doc", "docx"].includes(ext)) return "mdi-file-word-outline"
  if (["xls", "xlsx", "csv"].includes(ext)) return "mdi-file-excel-outline"

  return "mdi-file-document-outline"
}

const handleOpenDocument = async (doc: TKTaskAttachemntsType) => {
  if (!doc.ruta) {
    console.warn("El documento no tiene ruta")
    return
  }

  urlSelected.value = props.guardarTicket ? (doc.url ?? null) : await leerDocumentoS3(doc.ruta)
  selectedDocument.value = doc
  dialogViewer.value = true
}

const downloadFile = (doc: TKTaskAttachemntsType) => {
  if (!doc.url && !doc.ruta) {
    console.warn("El documento no tiene url o ruta para descargar")
    return
  }

  const link = document.createElement("a")
  link.href = String(doc.url || doc.ruta)
  link.target = "_blank"
  link.download = doc.nombre || doc.nombre_original || "archivo"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const formatBytes = (bytes?: number | null) => {
  if (!bytes || bytes <= 0) return ""
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`
}
</script>

<style scoped>
.border-b {
  border-bottom: 1px solid rgba(120, 120, 120, 0.12);
}

.viewer-body {
  height: calc(100vh - 112px);
  background: #f8fafc;
}

.viewer-frame {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.border-t {
  border-top: 1px solid rgba(120, 120, 120, 0.16);
}
</style>
