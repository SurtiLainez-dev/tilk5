````
```
<template>
  <div class="garantia-archivos">
    <div class="ga-header">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-paperclip" color="info" size="19" />
        <strong>Archivos adjuntos</strong>
        <v-chip size="x-small" variant="tonal">
          {{ archivos.length }}
        </v-chip>
      </div>

      <v-btn
          v-if="editable"
          icon="mdi-plus"
          color="info"
          variant="tonal"
          size="x-small"
          title="Agregar documentos"
          @click="abrirCarga"
      />
    </div>

    <v-alert
        v-if="error && !modalSubir"
        type="error"
        variant="tonal"
        density="compact"
        class="mb-2"
    >
      {{ error }}
    </v-alert>

    <v-alert v-if="errorVisibilidad" type="error" variant="tonal" density="compact" class="mb-2" closable @click:close="errorVisibilidad = ''">{{ errorVisibilidad }}</v-alert>

    <div v-if="!archivos.length" class="ga-empty">
      <v-icon icon="mdi-folder-open-outline" size="28" />
      No hay archivos adjuntos.
    </div>

    <div v-else class="ga-list">
      <div v-for="archivo in archivos" :key="archivo.id" class="ga-file">
        <div class="ga-file-content">
          <v-icon
              :icon="iconoArchivo(archivo)"
              :color="archivo.mime_type === 'application/pdf' ? 'error' : 'info'"
              size="23"
          />

          <div class="ga-file-info">
            <div class="ga-name">{{ archivo.nombre_original }}</div>
            <div class="ga-meta">
              {{ formatearTamano(archivo.size_bytes) }}
              <template v-if="archivo.created_at">
                · {{ formatearFecha(archivo.created_at) }}
              </template>
            </div>
          </div>

          <v-btn
              icon="mdi-eye-outline"
              variant="text"
              color="info"
              size="small"
              :loading="abriendoId === archivo.id"
              @click="verDocumento(archivo)"
          />
        </div>
        <div v-if="!props.ocultarVisibilidad" class="ga-visibility">
          <div class="ga-visibility-label">
            <v-icon :icon="esPublico(archivo) ? 'mdi-earth' : 'mdi-lock-outline'" size="15" :color="esPublico(archivo) ? 'success' : 'grey'" />
            <span>{{ esPublico(archivo) ? 'Público' : 'Privado' }}</span>
          </div>
          <v-switch
              :model-value="esPublico(archivo)"
              color="success"
              density="compact"
              hide-details
              inset
              :loading="guardandoVisibilidadId === archivo.id"
              :disabled="!editable || guardandoVisibilidadId !== null"
              @update:model-value="valor => cambiarVisibilidad(archivo, !!valor)"
          />
        </div>
      </div>
    </div>

    <!-- MODAL DE CARGA INDIVIDUAL -->
    <v-dialog
        v-model="modalSubir"
        max-width="760"
        persistent
        scrollable
    >
      <v-card rounded="lg" class="ga-upload-card">
        <v-card-title class="d-flex align-center ga-2 ga-title">
          <v-icon icon="mdi-cloud-upload-outline" color="info" />
          <span>Cargar documentos</span>
          <v-spacer />
          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              :disabled="subiendo"
              @click="cerrarCarga"
          />
        </v-card-title>

        <v-divider />

        <v-card-text class="ga-upload-body">
          <v-alert
              type="info"
              variant="tonal"
              density="compact"
              class="mb-4"
          >
            Los archivos se guardan uno por uno. Si alguno falla,
            los demás continuarán y podrás reintentar solamente los fallidos.
          </v-alert>

          <v-file-input
              v-model="seleccionados"
              label="Seleccionar imágenes, PDF o videos"
              variant="outlined"
              density="compact"
              prepend-icon=""
              prepend-inner-icon="mdi-paperclip"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.mp4,.mov,.webm"
              multiple
              chips
              show-size
              :disabled="subiendo"
              hint="Hasta 10 archivos. PDF/imágenes: 10 MB; videos: 100 MB antes de comprimir."
              persistent-hint
              @update:model-value="actualizarSeleccion"
          />

          <v-alert
              v-if="errorSeleccion"
              type="warning"
              density="compact"
              variant="tonal"
              class="mt-3"
          >
            {{ errorSeleccion }}
          </v-alert>

          <template v-if="cola.length">
            <div class="ga-summary mt-5">
              <div>
                <strong>{{ guardados }}</strong>
                <span>Guardados</span>
              </div>
              <div>
                <strong>{{ fallidos }}</strong>
                <span>Fallidos</span>
              </div>
              <div>
                <strong>{{ pendientes }}</strong>
                <span>Pendientes</span>
              </div>
              <div>
                <strong>{{ porcentajeGeneral }}%</strong>
                <span>Progreso</span>
              </div>
            </div>

            <v-progress-linear
                :model-value="porcentajeGeneral"
                color="info"
                height="7"
                rounded
                class="mt-3 mb-4"
            />

            <div class="ga-queue">
              <div
                  v-for="item in cola"
                  :key="item.id"
                  class="ga-queue-item"
              >
                <v-icon
                    :icon="iconoEstado(item.estado)"
                    :color="colorEstado(item.estado)"
                    size="23"
                />

                <div class="ga-queue-info">
                  <div class="ga-name">{{ item.archivo.name }}</div>

                  <div class="ga-meta">
                    {{ formatearTamano(item.archivo.size) }}
                    · {{ etiquetaEstado(item.estado) }}
                    <template v-if="item.estado === 'subiendo' || item.estado === 'comprimiendo'">
                      · {{ item.porcentaje }}%
                    </template>
                  </div>

                  <v-progress-linear
                      v-if="item.estado === 'subiendo' || item.estado === 'comprimiendo'"
                      :model-value="item.porcentaje"
                      color="info"
                      height="4"
                      rounded
                      class="mt-2"
                  />

                  <div
                      v-if="item.estado === 'error'"
                      class="ga-error"
                  >
                    {{ item.error }}
                  </div>
                  <div v-if="item.tamanoFinal !== null && item.archivo.type.startsWith('video/')" class="ga-meta">
                    Tamaño enviado: {{ formatearTamano(item.tamanoFinal) }}
                  </div>
                </div>

                <v-chip
                    :color="colorEstado(item.estado)"
                    variant="tonal"
                    size="x-small"
                >
                  {{ etiquetaEstado(item.estado) }}
                </v-chip>
              </div>
            </div>
          </template>
        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4 ga-actions">
          <span class="text-caption text-medium-emphasis">
            {{ cola.length }} archivo(s)
          </span>

          <v-spacer />

          <v-btn
              variant="text"
              :disabled="subiendo"
              @click="cerrarCarga"
          >
            {{ guardados || fallidos ? 'Cerrar' : 'Cancelar' }}
          </v-btn>

          <v-btn
              v-if="fallidos > 0 && pendientes === 0"
              color="warning"
              variant="outlined"
              prepend-icon="mdi-reload"
              :disabled="subiendo"
              @click="reintentar"
          >
            Reintentar {{ fallidos }}
          </v-btn>

          <v-btn
              v-if="cola.some(item => item.estado === 'pendiente')"
              color="info"
              variant="flat"
              prepend-icon="mdi-content-save-outline"
              :loading="subiendo"
              :disabled="subiendo || !!errorSeleccion"
              @click="iniciarCarga"
          >
            GUARDAR DOCUMENTOS
            ({{ cola.filter(item => item.estado === 'pendiente').length }})
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- VISOR COMPLETO -->
    <v-dialog
        v-model="modalVisor"
        fullscreen
        transition="dialog-bottom-transition"
    >
      <v-card class="ga-viewer">
        <v-toolbar density="compact">
          <v-btn
              icon="mdi-close"
              variant="text"
              @click="cerrarVisor"
          />

          <v-toolbar-title class="ga-viewer-title">
            {{ archivoActual?.nombre_original || 'Documento' }}
          </v-toolbar-title>

          <v-spacer />

          <v-btn
              v-if="urlDocumento"
              icon="mdi-open-in-new"
              variant="text"
              :href="urlDocumento"
              target="_blank"
              rel="noopener noreferrer"
          />
        </v-toolbar>

        <v-divider />

        <div class="ga-viewer-body">
          <img
              v-if="esImagen(archivoActual) && urlDocumento"
              :src="urlDocumento"
              alt="Documento adjunto"
              class="ga-viewer-image"
          />

          <video
              v-else-if="esVideo(archivoActual) && urlDocumento"
              :src="urlDocumento"
              controls
              playsinline
              preload="metadata"
              class="ga-viewer-image"
          />

          <iframe
              v-else-if="urlDocumento"
              :src="urlDocumento"
              title="Documento adjunto"
              class="ga-viewer-frame"
          />
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, toRef } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'
import {
  useGarantiaArchivos,
  type ArchivoGarantia,
  type EstadoSubida
} from '@/composables/sac/useGarantiaArchivos'

const props = withDefaults(
    defineProps<{
      slug: string
      archivos?: ArchivoGarantia[]
      editable?: boolean
      ocultarVisibilidad?: boolean
    }>(),
    {
      editable: false,
      archivos: () => [],
      ocultarVisibilidad: false
    }
)

const archivos = toRef(props, 'archivos')

const emit = defineEmits<{
  actualizado: []
}>()

const {
  cola,
  subiendo,
  error,
  totalGuardados: guardados,
  totalErrores: fallidos,
  totalPendientes: pendientes,
  porcentajeGeneral,
  agregarACola,
  procesarCola,
  reintentarFallidos,
  obtenerDocumento
} = useGarantiaArchivos(toRef(props, 'slug'))

const service = FichaGarantiaService()
const guardandoVisibilidadId = ref<number | null>(null)
const errorVisibilidad = ref('')

function esPublico(archivo: ArchivoGarantia): boolean {
  return archivo.is_publico === true || Number(archivo.is_publico) === 1
}

async function cambiarVisibilidad(archivo: ArchivoGarantia, publico: boolean) {
  if (!props.editable || guardandoVisibilidadId.value !== null || esPublico(archivo) === publico) return
  guardandoVisibilidadId.value = archivo.id
  errorVisibilidad.value = ''
  try {
    const respuesta = await service.actualizarVisibilidadArchivo(props.slug, archivo.id, publico)
    if (!respuesta?.ok) throw new Error(respuesta?.message || 'No se pudo actualizar la visibilidad.')
    emit('actualizado')
  } catch (e: any) {
    errorVisibilidad.value = e?.response?.data?.message || e?.message || 'No se pudo guardar la visibilidad.'
  } finally {
    guardandoVisibilidadId.value = null
  }
}

const modalSubir = ref(false)
const modalVisor = ref(false)
const seleccionados = ref<File[]>([])
const errorSeleccion = ref('')
const archivoActual = ref<ArchivoGarantia | null>(null)
const urlDocumento = ref('')
const abriendoId = ref<number | null>(null)

const permitidos = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'video/webm'
]

function abrirCarga() {
  seleccionados.value = []
  errorSeleccion.value = ''
  agregarACola([])
  modalSubir.value = true
}

function actualizarSeleccion(valor: File | File[] | null) {
  if (subiendo.value) return

  const lista = Array.isArray(valor)
      ? valor
      : valor
          ? [valor]
          : []

  errorSeleccion.value = ''

  if (lista.length > 10) {
    errorSeleccion.value = 'Solo puedes seleccionar 10 archivos.'
    agregarACola([])
    return
  }

  const invalidos = lista.filter(archivo => {
    const video = archivo.type.startsWith('video/')
    const maximo = video ? 100 * 1024 * 1024 : 10 * 1024 * 1024
    return !permitidos.includes(archivo.type) || archivo.size > maximo
  })

  if (invalidos.length) {
    errorSeleccion.value =
        'Archivos no válidos: ' +
        invalidos.map(a => a.name).join(', ') +
        '. PDF/imágenes hasta 10 MB; videos hasta 100 MB.'
    agregarACola([])
    return
  }

  agregarACola(lista)
}

async function iniciarCarga() {
  if (!props.editable || subiendo.value || errorSeleccion.value) return

  await procesarCola()
  emit('actualizado')
}

async function reintentar() {
  if (!props.editable || subiendo.value) return

  await reintentarFallidos()
  emit('actualizado')
}

function cerrarCarga() {
  if (subiendo.value) return

  modalSubir.value = false
  seleccionados.value = []
  errorSeleccion.value = ''
  agregarACola([])
}

async function verDocumento(archivo: ArchivoGarantia) {
  if (abriendoId.value !== null) return

  abriendoId.value = archivo.id

  try {
    const url = await obtenerDocumento(archivo.id)
    if (!url) return

    archivoActual.value = archivo
    urlDocumento.value = url
    modalVisor.value = true
  } finally {
    abriendoId.value = null
  }
}

function cerrarVisor() {
  modalVisor.value = false
  archivoActual.value = null
  urlDocumento.value = ''
}

function esVideo(archivo: ArchivoGarantia | null) {
  return !!archivo?.mime_type?.startsWith('video/')
}

function esImagen(archivo: ArchivoGarantia | null) {
  return !!archivo?.mime_type?.startsWith('image/')
}

function iconoArchivo(archivo: ArchivoGarantia) {
  if (archivo.mime_type === 'application/pdf') return 'mdi-file-pdf-box'
  if (archivo.mime_type?.startsWith('image/')) return 'mdi-file-image-outline'
  if (archivo.mime_type?.startsWith('video/')) return 'mdi-file-video-outline'
  return 'mdi-file-outline'
}

function iconoEstado(estado: EstadoSubida) {
  switch (estado) {
    case 'guardado': return 'mdi-check-circle'
    case 'error': return 'mdi-alert-circle'
    case 'subiendo': return 'mdi-cloud-upload-outline'
    case 'comprimiendo': return 'mdi-movie-open-cog-outline'
    default: return 'mdi-clock-outline'
  }
}

function colorEstado(estado: EstadoSubida) {
  switch (estado) {
    case 'guardado': return 'success'
    case 'error': return 'error'
    case 'subiendo': return 'info'
    case 'comprimiendo': return 'warning'
    default: return 'grey'
  }
}

function etiquetaEstado(estado: EstadoSubida) {
  switch (estado) {
    case 'guardado': return 'Guardado'
    case 'error': return 'Falló'
    case 'subiendo': return 'Subiendo'
    case 'comprimiendo': return 'Comprimiendo'
    default: return 'Pendiente'
  }
}

function formatearTamano(bytes: number | null) {
  if (bytes === null || bytes === undefined) return '—'
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatearFecha(valor: string) {
  const fecha = new Date(valor)
  if (Number.isNaN(fecha.getTime())) return '—'

  return fecha.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<style scoped>
.garantia-archivos {
  width: 100%;
  min-width: 0;
}

.ga-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.ga-header strong {
  font-size: 12px;
  color: #263747;
}

.ga-empty {
  min-height: 90px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #8b98a6;
  font-size: 11px;
}

.ga-list {
  display: flex;
  flex-direction: column;
  max-height: 360px;
  overflow-y: auto;
}

.ga-file {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 0;
  border-bottom: 1px solid #edf0f4;
}

.ga-file-content {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
}
.ga-visibility {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-left: 32px;
  min-height: 28px;
}
.ga-visibility-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: #667788;
}
.ga-visibility :deep(.v-switch .v-selection-control) {
  min-height: 26px;
}

.ga-file-info,
.ga-queue-info {
  flex: 1;
  min-width: 0;
}

.ga-name {
  font-size: 12px;
  font-weight: 700;
  color: #334456;
  overflow-wrap: anywhere;
}

.ga-meta {
  margin-top: 3px;
  font-size: 11px;
  color: #8b98a6;
}

.ga-title {
  font-size: 16px;
  font-weight: 700;
  padding: 16px 20px;
}

.ga-upload-card {
  max-height: 85dvh;
}

.ga-upload-body {
  padding: 20px;
  overflow-y: auto;
}

.ga-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.ga-summary > div {
  padding: 12px;
  border: 1px solid #e4eaf0;
  background: #f7fafc;
  border-radius: 9px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ga-summary strong {
  font-size: 20px;
  color: #25394a;
}

.ga-summary span {
  font-size: 11px;
  color: #7d8a98;
}

.ga-queue {
  display: flex;
  flex-direction: column;
  border: 1px solid #e6ebf0;
  border-radius: 9px;
  overflow: hidden;
}

.ga-queue-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-bottom: 1px solid #e6ebf0;
}

.ga-queue-item:last-child {
  border-bottom: none;
}

.ga-error {
  margin-top: 5px;
  color: #c62828;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.ga-viewer {
  height: 100dvh;
  display: flex;
  flex-direction: column;
}

.ga-viewer-title {
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ga-viewer-body {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eef1f5;
}

.ga-viewer-frame {
  width: 100%;
  height: 100%;
  border: 0;
  background: white;
}

.ga-viewer-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

@media (max-width: 600px) {
  .ga-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ga-actions {
    flex-wrap: wrap;
    gap: 8px;
  }

  .ga-upload-body {
    padding: 14px;
  }
}
</style>

```

````
