
<template>
  <v-dialog
      v-model="abierto"
      fullscreen
      persistent
      :retain-focus="false"
  >
    <v-card class="escaner">
      <v-toolbar color="primary">
        <v-btn
            icon="mdi-close"
            :disabled="procesando"
            @click="cerrar"
        />

        <v-toolbar-title>
          {{ titulo }}
        </v-toolbar-title>

        <v-spacer />

        <v-chip
            size="small"
            variant="outlined"
            color="white"
        >
          {{ cantidadPaginas }} / {{ maxPaginas }} páginas
        </v-chip>
      </v-toolbar>

      <v-container class="escaner-contenido">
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

        <!-- CÁMARA -->
        <template v-if="paso === 'camara'">
          <h3>Fotografiar documento</h3>

          <p class="text-medium-emphasis mb-3">
            Coloca el documento completo dentro del encuadre.
          </p>

          <div class="visor">
            <video
                ref="videoRef"
                autoplay
                muted
                playsinline
            />
          </div>

          <v-alert
              v-if="errorCamara"
              type="warning"
              variant="tonal"
              class="mt-3"
          >
            {{ errorCamara }}
          </v-alert>

          <div class="acciones mt-4">
            <v-btn
                color="primary"
                prepend-icon="mdi-camera"
                :disabled="!camaraLista"
                @click="capturar"
            >
              Capturar
            </v-btn>

            <v-btn
                variant="outlined"
                prepend-icon="mdi-cellphone"
                @click="inputFotoRef?.click()"
            >
              Cámara del dispositivo / Galería
            </v-btn>

            <v-btn
                v-if="cantidadPaginas"
                variant="text"
                @click="paso = 'paginas'; detenerCamara()"
            >
              Ver páginas
            </v-btn>
          </div>
        </template>

        <!-- RECORTE -->
        <template v-else-if="paso === 'recorte'">
          <h3>Recortar fotografía</h3>

          <p class="text-medium-emphasis mb-3">
            Mueve el marco verde y ajusta sus esquinas.
            Se recortará únicamente el área seleccionada.
          </p>

          <div
              ref="areaRef"
              class="area-recorte"
              @pointermove="mover"
              @pointerup="terminar"
              @pointercancel="terminar"
              @lostpointercapture="terminar"
          >
            <img
                v-if="fotoUrl"
                ref="imagenRef"
                :src="fotoUrl"
                draggable="false"
            />

            <div
                class="marco"
                :style="estiloMarco"
                @pointerdown.stop="iniciar($event, 'mover')"
            >
              <span
                  class="esquina superior"
                  @pointerdown.stop="iniciar($event, 'inicio')"
              />

              <span
                  class="esquina inferior"
                  @pointerdown.stop="iniciar($event, 'fin')"
              />
            </div>
          </div>

          <div class="acciones mt-4">
            <v-btn
                variant="outlined"
                @click="descartarFoto"
            >
              Descartar
            </v-btn>

            <v-btn
                color="success"
                prepend-icon="mdi-check"
                :loading="procesando"
                @click="guardarRecorte"
            >
              Guardar página
            </v-btn>
          </div>
        </template>

        <!-- PÁGINAS ESCANEADAS -->
        <template v-else>
          <h3>Páginas escaneadas</h3>

          <p class="text-medium-emphasis mb-3">
            Revisa, ordena o elimina las páginas antes
            de crear el PDF.
          </p>

          <v-alert
              v-if="!cantidadPaginas"
              type="info"
              variant="tonal"
          >
            Todavía no has agregado fotografías.
          </v-alert>

          <div class="paginas">
            <div
                v-for="(pagina, indice) in paginas"
                :key="pagina.id"
                class="pagina"
            >
              <img
                  :src="pagina.url"
                  :alt="`Página ${indice + 1}`"
              />

              <div class="pagina-pie">
                <strong>Página {{ indice + 1 }}</strong>

                <div>
                  <v-btn
                      size="x-small"
                      icon="mdi-arrow-left"
                      variant="text"
                      :disabled="indice === 0"
                      @click="moverPagina(indice, -1)"
                  />

                  <v-btn
                      size="x-small"
                      icon="mdi-arrow-right"
                      variant="text"
                      :disabled="indice === cantidadPaginas - 1"
                      @click="moverPagina(indice, 1)"
                  />

                  <v-btn
                      size="x-small"
                      icon="mdi-delete-outline"
                      color="error"
                      variant="text"
                      @click="eliminarPagina(pagina.id)"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="acciones mt-5">
            <v-btn
                variant="outlined"
                prepend-icon="mdi-camera-plus"
                :disabled="cantidadPaginas >= maxPaginas"
                @click="otraFoto"
            >
              Agregar otra fotografía
            </v-btn>

            <v-btn
                color="primary"
                prepend-icon="mdi-file-pdf-box"
                :disabled="!cantidadPaginas"
                :loading="procesando"
                @click="finalizar"
            >
              Finalizar y generar PDF
            </v-btn>
          </div>
        </template>

        <v-alert
            v-if="procesando"
            class="mt-4"
            type="info"
            variant="tonal"
        >
          Procesando documento, por favor espera...
        </v-alert>
      </v-container>

      <input
          ref="inputFotoRef"
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          @change="seleccionarFoto"
      />
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  ref,
  reactive,
  watch,
  onBeforeUnmount,
} from 'vue'

import { useDocumentoEscaner } from '~/composables/useDocumentoEscaner'

interface Props {
  modelValue?: boolean
  titulo?: string
  nombreArchivo?: string
  marcaAgua?: string
  maxPaginas?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  titulo: 'Escanear documento',
  nombreArchivo: 'documento-escaneado',
  marcaAgua: 'Escaneada por Tilk Cloud',
  maxPaginas: 20,
})

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  'documento-generado': [archivo: File]
  cancelar: []
}>()

const abierto = computed({
  get: () => props.modelValue,
  set: valor => emit('update:modelValue', valor),
})

const {
  paginas,
  cantidadPaginas,
  procesando,
  agregarPagina,
  eliminarPagina,
  moverPagina,
  limpiarPaginas,
  generarPdf,
} = useDocumentoEscaner()

const paso = ref<'camara' | 'recorte' | 'paginas'>('camara')

const videoRef = ref<HTMLVideoElement | null>(null)
const inputFotoRef = ref<HTMLInputElement | null>(null)
const areaRef = ref<HTMLElement | null>(null)

const camaraLista = ref(false)
const errorCamara = ref('')
const error = ref('')

const fotoUrl = ref<string | null>(null)
const stream = ref<MediaStream | null>(null)

const recorte = reactive({
  x: 8,
  y: 8,
  w: 84,
  h: 84,
})

const arrastre = reactive({
  activo: false,
  modo: 'mover' as 'mover' | 'inicio' | 'fin',
  x: 0,
  y: 0,
  rx: 0,
  ry: 0,
  rw: 0,
  rh: 0,
})

const estiloMarco = computed(() => ({
  left: `${recorte.x}%`,
  top: `${recorte.y}%`,
  width: `${recorte.w}%`,
  height: `${recorte.h}%`,
}))

const limitar = (v: number, min: number, max: number) =>
    Math.min(max, Math.max(min, v))

function detenerCamara() {
  camaraLista.value = false

  stream.value?.getTracks().forEach(t => t.stop())
  stream.value = null

  if (videoRef.value) {
    videoRef.value.srcObject = null
  }
}

async function iniciarCamara() {
  detenerCamara()
  errorCamara.value = ''

  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
          'Cámara no disponible. Usa HTTPS o localhost, ' +
          'o selecciona la cámara del dispositivo.',
      )
    }

    const nuevoStream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
          },
          audio: false,
        })

    if (!abierto.value || paso.value !== 'camara') {
      nuevoStream.getTracks().forEach(t => t.stop())
      return
    }

    stream.value = nuevoStream

    await nextTick()

    if (!videoRef.value) {
      throw new Error('No se encontró el visor de la cámara.')
    }

    videoRef.value.srcObject = nuevoStream
    await videoRef.value.play()

    camaraLista.value = true
  } catch (e) {
    detenerCamara()

    errorCamara.value = e instanceof Error
        ? e.message
        : 'No fue posible abrir la cámara.'
  }
}

function liberarFoto() {
  if (fotoUrl.value) {
    URL.revokeObjectURL(fotoUrl.value)
  }

  fotoUrl.value = null
}

function prepararFoto(blob: Blob) {
  if (!blob.type.startsWith('image/')) {
    throw new Error('Selecciona una imagen válida.')
  }

  liberarFoto()

  fotoUrl.value = URL.createObjectURL(blob)

  Object.assign(recorte, {
    x: 8,
    y: 8,
    w: 84,
    h: 84,
  })

  detenerCamara()
  paso.value = 'recorte'
}

function blobCanvas(
    canvas: HTMLCanvasElement,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
        b => b
            ? resolve(b)
            : reject(new Error('No se pudo crear la imagen.')),
        'image/jpeg',
        0.9,
    )
  })
}

async function capturar() {
  try {
    const video = videoRef.value

    if (!video?.videoWidth || !video.videoHeight) {
      throw new Error('La cámara aún no está lista.')
    }

    const canvas = document.createElement('canvas')

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    canvas.getContext('2d')?.drawImage(video, 0, 0)

    prepararFoto(await blobCanvas(canvas))
  } catch (e) {
    error.value = e instanceof Error
        ? e.message
        : 'Error al capturar.'
  }
}

function seleccionarFoto(event: Event) {
  const input = event.target as HTMLInputElement
  const archivo = input.files?.[0]

  if (archivo) {
    try {
      prepararFoto(archivo)
    } catch (e) {
      error.value = e instanceof Error
          ? e.message
          : 'Imagen no válida.'
    }
  }

  input.value = ''
}

function iniciar(
    event: PointerEvent,
    modo: 'mover' | 'inicio' | 'fin',
) {
  if (!areaRef.value) return

  Object.assign(arrastre, {
    activo: true,
    modo,
    x: event.clientX,
    y: event.clientY,
    rx: recorte.x,
    ry: recorte.y,
    rw: recorte.w,
    rh: recorte.h,
  })

  areaRef.value.setPointerCapture(event.pointerId)
}

function mover(event: PointerEvent) {
  if (!arrastre.activo || !areaRef.value) return

  const rect = areaRef.value.getBoundingClientRect()

  const dx =
      (event.clientX - arrastre.x) / rect.width * 100

  const dy =
      (event.clientY - arrastre.y) / rect.height * 100

  if (arrastre.modo === 'mover') {
    recorte.x = limitar(
        arrastre.rx + dx,
        0,
        100 - arrastre.rw,
    )

    recorte.y = limitar(
        arrastre.ry + dy,
        0,
        100 - arrastre.rh,
    )
  } else if (arrastre.modo === 'fin') {
    recorte.w = limitar(
        arrastre.rw + dx,
        10,
        100 - arrastre.rx,
    )

    recorte.h = limitar(
        arrastre.rh + dy,
        10,
        100 - arrastre.ry,
    )
  } else {
    recorte.x = limitar(
        arrastre.rx + dx,
        0,
        arrastre.rx + arrastre.rw - 10,
    )

    recorte.y = limitar(
        arrastre.ry + dy,
        0,
        arrastre.ry + arrastre.rh - 10,
    )

    recorte.w =
        arrastre.rw + arrastre.rx - recorte.x

    recorte.h =
        arrastre.rh + arrastre.ry - recorte.y
  }
}

function terminar() {
  arrastre.activo = false
}

function cargarImagen(
    url: string,
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => resolve(img)

    img.onerror = () =>
        reject(new Error('No se pudo abrir la imagen.'))

    img.src = url
  })
}

async function guardarRecorte() {
  if (!fotoUrl.value || !areaRef.value) return

  if (cantidadPaginas.value >= props.maxPaginas) {
    error.value = 'Se alcanzó el límite de páginas.'
    return
  }

  procesando.value = true

  try {
    const img = await cargarImagen(fotoUrl.value)

    const rect = areaRef.value.getBoundingClientRect()

    const escala = Math.min(
        rect.width / img.naturalWidth,
        rect.height / img.naturalHeight,
    )

    const dw = img.naturalWidth * escala
    const dh = img.naturalHeight * escala

    const ox = (rect.width - dw) / 2
    const oy = (rect.height - dh) / 2

    const px = recorte.x / 100 * rect.width
    const py = recorte.y / 100 * rect.height

    const pw = recorte.w / 100 * rect.width
    const ph = recorte.h / 100 * rect.height

    const sx = limitar(
        (px - ox) / escala,
        0,
        img.naturalWidth - 1,
    )

    const sy = limitar(
        (py - oy) / escala,
        0,
        img.naturalHeight - 1,
    )

    const sw = limitar(
        pw / escala,
        1,
        img.naturalWidth - sx,
    )

    const sh = limitar(
        ph / escala,
        1,
        img.naturalHeight - sy,
    )

    const canvas = document.createElement('canvas')

    canvas.width = Math.round(sw)
    canvas.height = Math.round(sh)

    const ctx = canvas.getContext('2d')

    if (!ctx) {
      throw new Error('No se pudo recortar la fotografía.')
    }

    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.drawImage(
        img,
        sx,
        sy,
        sw,
        sh,
        0,
        0,
        canvas.width,
        canvas.height,
    )

    agregarPagina(await blobCanvas(canvas))

    liberarFoto()
    paso.value = 'paginas'
  } catch (e) {
    error.value = e instanceof Error
        ? e.message
        : 'No se pudo guardar la página.'
  } finally {
    procesando.value = false
  }
}

function descartarFoto() {
  liberarFoto()

  paso.value = cantidadPaginas.value
      ? 'paginas'
      : 'camara'

  if (paso.value === 'camara') {
    nextTick(iniciarCamara)
  }
}

function otraFoto() {
  if (cantidadPaginas.value >= props.maxPaginas) return

  paso.value = 'camara'
  nextTick(iniciarCamara)
}

async function finalizar() {
  try {
    const archivo = await generarPdf({
      nombreArchivo: props.nombreArchivo,
      marcaAgua: props.marcaAgua,
    })

    emit('documento-generado', archivo)

    limpiarPaginas()
    liberarFoto()

    abierto.value = false
  } catch (e) {
    error.value = e instanceof Error
        ? e.message
        : 'No se pudo generar el PDF.'
  }
}

function cerrar() {
  detenerCamara()
  liberarFoto()
  limpiarPaginas()

  error.value = ''
  paso.value = 'camara'
  abierto.value = false

  emit('cancelar')
}

watch(
    () => props.modelValue,
    async valor => {
      if (valor) {
        error.value = ''
        paso.value = 'camara'

        await nextTick()
        await iniciarCamara()
      } else {
        detenerCamara()
      }
    },
)

onBeforeUnmount(() => {
  detenerCamara()
  liberarFoto()
})
</script>

<style scoped>
.escaner {
  min-height: 100vh;
  background: #f4f7fb;
}

.escaner-contenido {
  max-width: 900px;
  padding-top: 26px;
  padding-bottom: 45px;
}

.escaner-contenido h3 {
  font-size: 22px;
  font-weight: 800;
  color: #20334d;
  margin-bottom: 5px;
}

.visor,
.area-recorte {
  width: 100%;
  height: min(65vh, 610px);
  position: relative;
  background: #18212d;
  border-radius: 14px;
  overflow: hidden;
  touch-action: none;
}

.visor video,
.area-recorte img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.area-recorte img {
  pointer-events: none;
  user-select: none;
}

.marco {
  position: absolute;
  border: 3px solid #22c55e;
  box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.32);
  cursor: move;
  touch-action: none;
}

.esquina {
  position: absolute;
  width: 26px;
  height: 26px;
  background: #22c55e;
  border: 3px solid #fff;
  border-radius: 50%;
  touch-action: none;
}

.superior {
  left: -13px;
  top: -13px;
  cursor: nwse-resize;
}

.inferior {
  right: -13px;
  bottom: -13px;
  cursor: nwse-resize;
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}

.paginas {
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(170px, 1fr)
  );
  gap: 14px;
}

.pagina {
  border: 1px solid #dce5ef;
  border-radius: 12px;
  padding: 10px;
  background: white;
  min-width: 0;
}

.pagina img {
  width: 100%;
  height: 180px;
  object-fit: contain;
  background: #f1f5f9;
  border-radius: 7px;
}

.pagina-pie {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 3px;
  font-size: 12px;
}

@media (max-width: 600px) {
  .escaner-contenido {
    padding: 15px 12px 35px;
  }

  .visor,
  .area-recorte {
    height: 58vh;
  }

  .acciones {
    flex-direction: column;
  }

  .acciones :deep(.v-btn) {
    width: 100%;
  }
}
</style>
