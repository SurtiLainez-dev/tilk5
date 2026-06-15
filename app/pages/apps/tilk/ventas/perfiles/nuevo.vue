<template>
  <v-container fluid class="cliente-page">
    <v-card class="cliente-card" elevation="8">
      <div class="cliente-header">
        <div>
          <h2>Crear cliente</h2>
          <p>Registro de cliente natural o empresa</p>
        </div>

        <v-chip color="cyan-darken-1" variant="flat">
          {{ form.tipo_cliente }}
        </v-chip>
      </div>

      <v-row dense>
        <v-col cols="12" md="4">
          <v-select
              v-model="form.tipo_cliente"
              label="Tipo de Cliente"
              :items="['NATURAL', 'EMPRESA']"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model="form.nombres"
              :label="form.tipo_cliente === 'EMPRESA' ? 'Nombre de empresa' : 'Nombres'"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4" v-if="form.tipo_cliente === 'NATURAL'">
          <v-text-field
              v-model="form.apellidos"
              label="Apellidos"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4" v-if="form.tipo_cliente === 'EMPRESA'">
          <v-text-field
              v-model="form.rtn"
              label="RTN"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model="form.identidad"
              label="Identidad"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4" v-if="form.tipo_cliente === 'NATURAL'">
          <v-text-field
              v-model="form.fecha_nacimiento"
              label="Fecha de nacimiento"
              type="date"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4" v-if="form.tipo_cliente === 'NATURAL'">
          <v-text-field
              v-model="form.nacionalidad"
              label="Nacionalidad"
              variant="outlined"
              density="comfortable"
          />
        </v-col>

        <v-col cols="12" md="4" v-if="form.tipo_cliente === 'NATURAL'">
          <v-text-field
              v-model="form.rtn"
              label="RTN"
              variant="outlined"
              density="comfortable"
          />
        </v-col>
      </v-row>

      <div class="actions">
        <v-btn
            color="cyan-darken-1"
            size="large"
            prepend-icon="mdi-card-account-details-outline"
            @click="abrirEscaner"
        >
          Escanear identidad
        </v-btn>

        <v-btn
            color="green"
            size="large"
            prepend-icon="mdi-content-save"
            :loading="guardando"
            @click="guardarCliente"
        >
          Guardar cliente
        </v-btn>

        <v-btn
            v-if="frenteFile && reversoFile"
            color="deep-purple"
            size="large"
            prepend-icon="mdi-file-pdf-box"
            :loading="generandoPdf"
            @click="convertirACartaPdf"
        >
          Convertir a carta PDF
        </v-btn>

        <v-btn
            v-if="pdfUrl"
            color="red-darken-1"
            size="large"
            prepend-icon="mdi-eye"
            @click="dialogPdf = true"
        >
          Ver PDF
        </v-btn>
      </div>

      <div v-if="frentePreview || reversoPreview" class="preview-grid">
        <v-card v-if="frentePreview" class="preview-card">
          <v-img :src="frentePreview" height="240" contain />
          <div class="preview-label">Frente identidad</div>
        </v-card>

        <v-card v-if="reversoPreview" class="preview-card">
          <v-img :src="reversoPreview" height="240" contain />
          <div class="preview-label">Reverso identidad</div>
        </v-card>
      </div>
    </v-card>

    <v-dialog v-model="dialogEscaner" fullscreen persistent>
      <v-card class="scanner-card">
        <div class="scanner-toolbar">
          <v-btn icon variant="text" @click="cerrarEscaner">
            <v-icon>mdi-close</v-icon>
          </v-btn>

          <div>
            <h3>Escanear identidad</h3>
            <span>Paso {{ pasoEscaner === 'FRENTE' ? '1' : '2' }} de 2</span>
          </div>
        </div>

        <div class="scanner-body">
          <template v-if="modoScanner === 'CAMARA'">
            <h2>{{ pasoEscaner === 'FRENTE' ? 'Capturar frente' : 'Capturar reverso' }}</h2>
            <p>Coloque la identidad dentro del cuadro.</p>

            <div class="camera-frame">
              <video
                  ref="videoRef"
                  autoplay
                  playsinline
                  muted
                  class="video-preview"
              ></video>

              <div class="scan-border"></div>
            </div>

            <v-btn
                color="green"
                size="x-large"
                block
                class="capture-btn"
                :loading="procesando"
                @click="tomarFotoTemporal"
            >
              Capturar {{ pasoEscaner === 'FRENTE' ? 'frente' : 'reverso' }}
            </v-btn>
          </template>

          <template v-if="modoScanner === 'AJUSTE'">
            <h2>Ajustar recorte</h2>
            <p>Mueva el cuadro verde. Solo esa parte será guardada.</p>

            <div
                ref="cropAreaRef"
                class="crop-area"
                @pointermove="moverMarco"
                @pointerup="terminarMover"
                @pointerleave="terminarMover"
            >
              <img :src="fotoTemporalPreview" class="crop-image" />

              <div
                  class="manual-crop-box"
                  :style="cropBoxStyle"
                  @pointerdown.stop="iniciarMover"
              >
                <div class="crop-handle handle-tl" @pointerdown.stop="iniciarResizeTL"></div>
                <div class="crop-handle handle-br" @pointerdown.stop="iniciarResizeBR"></div>
              </div>
            </div>

            <div class="crop-actions">
              <v-btn
                  color="grey-darken-1"
                  variant="flat"
                  prepend-icon="mdi-camera-retake"
                  @click="repetirFoto"
              >
                Repetir
              </v-btn>

              <v-btn
                  color="green"
                  variant="flat"
                  :loading="procesando"
                  prepend-icon="mdi-check"
                  @click="usarRecorteManual"
              >
                Usar foto
              </v-btn>
            </div>
          </template>

          <v-alert
              v-if="procesando"
              type="info"
              variant="tonal"
              class="mt-4"
          >
            Procesando imagen y leyendo datos...
          </v-alert>

          <canvas ref="canvasRef" class="d-none"></canvas>
          <canvas ref="workCanvasRef" class="d-none"></canvas>
        </div>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogPdf" fullscreen>
      <v-card class="pdf-modal">
        <v-toolbar color="red-darken-1">
          <v-btn icon="mdi-close" @click="dialogPdf = false" />
          <v-toolbar-title>Vista previa PDF carta</v-toolbar-title>
        </v-toolbar>

        <div class="pdf-open-box">
          <v-icon size="70" color="red-darken-1">mdi-file-pdf-box</v-icon>
          <h2>PDF generado correctamente</h2>

          <v-btn
              color="red-darken-1"
              size="large"
              prepend-icon="mdi-open-in-new"
              @click="abrirPdf"
          >
            Abrir PDF
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { createWorker } from 'tesseract.js'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import {PerfilesService} from "~/services/ventas/perfiles.service";


const perfilesService = PerfilesService()
const form = reactive({
  tipo_cliente: 'NATURAL',
  nombres: '',
  apellidos: '',
  identidad: '',
  fecha_nacimiento: '',
  nacionalidad: 'Hondureña',
  rtn: ''
})

const dialogEscaner = ref(false)
const dialogPdf = ref(false)
const pasoEscaner = ref('FRENTE')
const modoScanner = ref('CAMARA')
const procesando = ref(false)
const generandoPdf = ref(false)

const videoRef = ref(null)
const canvasRef = ref(null)
const workCanvasRef = ref(null)
const cropAreaRef = ref(null)
const stream = ref(null)

const frenteFile = ref(null)
const reversoFile = ref(null)
const frentePreview = ref(null)
const reversoPreview = ref(null)

const pdfFile = ref(null)
const pdfUrl = ref(null)

const fotoTemporalFile = ref(null)
const fotoTemporalPreview = ref(null)

const cropBox = reactive({
  x: 14,
  y: 30,
  w: 72,
  h: 40
})


const guardando = ref(false)

const guardarCliente = async () => {
  if (guardando.value) return

  try {
    guardando.value = true

    if (frenteFile.value && reversoFile.value && !pdfFile.value) {
      await convertirACartaPdf()
      dialogPdf.value = false
    }

    const formData = new FormData()

    formData.append('tipo_cliente', form.tipo_cliente)
    formData.append('nombres', form.nombres || '')
    formData.append('apellidos', form.tipo_cliente === 'EMPRESA' ? '' : (form.apellidos || ''))
    formData.append('identidad', form.identidad || '')
    formData.append('nacionalidad', form.nacionalidad || 'Hondureña')
    formData.append('rtn', form.rtn || '')

    if (form.tipo_cliente === 'NATURAL' && form.fecha_nacimiento) {
      formData.append('fecha_nacimiento', form.fecha_nacimiento)
    }

    if (frenteFile.value) {
      formData.append('identidad_frente', frenteFile.value)
    }

    if (reversoFile.value) {
      formData.append('identidad_reverso', reversoFile.value)
    }

    if (pdfFile.value) {
      formData.append('identidad_pdf', pdfFile.value)
    }

    const resp = await perfilesService.guardarPerfil(formData)

    console.log('Cliente guardado:', resp)
    alert('Cliente guardado correctamente')

  } catch (error) {
    console.error('Error guardando cliente:', error)
    alert('Error al guardar cliente')
  } finally {
    guardando.value = false
  }
}

const dragState = reactive({
  active: false,
  resizing: false,
  startX: 0,
  startY: 0,
  startBox: null
})

const cropBoxStyle = computed(() => ({
  left: `${cropBox.x}%`,
  top: `${cropBox.y}%`,
  width: `${cropBox.w}%`,
  height: `${cropBox.h}%`
}))

watch(() => form.tipo_cliente, value => {
  if (value === 'EMPRESA') {
    form.apellidos = ''
    form.fecha_nacimiento = ''
    form.nacionalidad = 'Hondureña'
  }
})

const abrirEscaner = async () => {
  dialogEscaner.value = true
  pasoEscaner.value = 'FRENTE'
  modoScanner.value = 'CAMARA'
  resetCropBox()

  setTimeout(async () => {
    await iniciarCamara()
  }, 300)
}

const abrirPdf = () => {
  if (!pdfUrl.value) return
  window.open(pdfUrl.value, '_blank')
}

const cerrarEscaner = () => {
  detenerCamara()
  limpiarFotoTemporal()
  dialogEscaner.value = false
}

const iniciarCamara = async () => {
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      alert('La cámara necesita HTTPS o localhost.')
      return
    }

    stream.value = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1920 },
        height: { ideal: 1080 }
      },
      audio: false
    })

    const video = videoRef.value
    video.srcObject = stream.value
    video.muted = true
    video.setAttribute('playsinline', true)

    await video.play()
  } catch (error) {
    console.error(error)
    alert('No se pudo abrir la cámara: ' + error.message)
  }
}

const detenerCamara = () => {
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
}

const tomarFotoTemporal = async () => {
  procesando.value = true

  try {
    const video = videoRef.value
    const canvas = canvasRef.value

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise(resolve => {
      canvas.toBlob(resolve, 'image/jpeg', 0.98)
    })

    fotoTemporalFile.value = new File([blob], 'captura_temporal.jpg', {
      type: 'image/jpeg'
    })

    fotoTemporalPreview.value = URL.createObjectURL(fotoTemporalFile.value)

    detenerCamara()
    resetCropBox()
    modoScanner.value = 'AJUSTE'
  } catch (error) {
    console.error(error)
    alert('Error tomando foto: ' + error.message)
  } finally {
    procesando.value = false
  }
}

const repetirFoto = async () => {
  limpiarFotoTemporal()
  modoScanner.value = 'CAMARA'

  setTimeout(async () => {
    await iniciarCamara()
  }, 200)
}

const usarRecorteManual = async () => {
  procesando.value = true

  try {
    const file = await crearArchivoDesdeRecorteManual()
    const preview = URL.createObjectURL(file)

    limpiarPdfGenerado()

    if (pasoEscaner.value === 'FRENTE') {
      frenteFile.value = file
      frentePreview.value = preview

      await leerFrenteConOCR(file)

      limpiarFotoTemporal()
      pasoEscaner.value = 'REVERSO'
      modoScanner.value = 'CAMARA'
      resetCropBox()

      setTimeout(async () => {
        await iniciarCamara()
      }, 200)

      return
    }

    reversoFile.value = file
    reversoPreview.value = preview

    await leerReversoConOCR(file)

    limpiarFotoTemporal()
    cerrarEscaner()
  } catch (error) {
    console.error(error)
    alert('Error procesando recorte: ' + error.message)
  } finally {
    procesando.value = false
  }
}

const crearArchivoDesdeRecorteManual = async () => {
  const img = await cargarImagen(fotoTemporalPreview.value)
  const canvas = workCanvasRef.value
  const ctx = canvas.getContext('2d')

  const area = cropAreaRef.value.getBoundingClientRect()

  const imgRatio = img.naturalWidth / img.naturalHeight
  const areaRatio = area.width / area.height

  let displayedWidth
  let displayedHeight
  let offsetX = 0
  let offsetY = 0

  if (imgRatio > areaRatio) {
    displayedWidth = area.width
    displayedHeight = area.width / imgRatio
    offsetY = (area.height - displayedHeight) / 2
  } else {
    displayedHeight = area.height
    displayedWidth = area.height * imgRatio
    offsetX = (area.width - displayedWidth) / 2
  }

  const boxXpx = area.width * (cropBox.x / 100)
  const boxYpx = area.height * (cropBox.y / 100)
  const boxWpx = area.width * (cropBox.w / 100)
  const boxHpx = area.height * (cropBox.h / 100)

  const sx = ((boxXpx - offsetX) / displayedWidth) * img.naturalWidth
  const sy = ((boxYpx - offsetY) / displayedHeight) * img.naturalHeight
  const sw = (boxWpx / displayedWidth) * img.naturalWidth
  const sh = (boxHpx / displayedHeight) * img.naturalHeight

  const finalSx = Math.max(0, sx)
  const finalSy = Math.max(0, sy)
  const finalSw = Math.min(img.naturalWidth - finalSx, sw)
  const finalSh = Math.min(img.naturalHeight - finalSy, sh)

  canvas.width = Math.round(finalSw)
  canvas.height = Math.round(finalSh)

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  ctx.drawImage(
      img,
      finalSx,
      finalSy,
      finalSw,
      finalSh,
      0,
      0,
      canvas.width,
      canvas.height
  )

  mejorarImagenParaOCR(ctx, canvas.width, canvas.height)

  const blob = await new Promise(resolve => {
    canvas.toBlob(resolve, 'image/jpeg', 0.98)
  })

  return new File(
      [blob],
      pasoEscaner.value === 'FRENTE'
          ? 'identidad_frente_recortada.jpg'
          : 'identidad_reverso_recortada.jpg',
      { type: 'image/jpeg' }
  )
}

const eliminarFondoOscuro = (ctx, width, height) => {
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const brillo = (r + g + b) / 3

    if (brillo < 55) {
      data[i] = 229
      data[i + 1] = 231
      data[i + 2] = 235
    }
  }

  ctx.putImageData(imageData, 0, 0)
}

const mejorarImagenParaOCR = (ctx, width, height) => {
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, data[i] * 1.08)
    data[i + 1] = Math.min(255, data[i + 1] * 1.08)
    data[i + 2] = Math.min(255, data[i + 2] * 1.08)
  }

  ctx.putImageData(imageData, 0, 0)
}

const cargarImagen = src => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

const leerFrenteConOCR = async file => {
  const textos = await leerOCRTriple(file)
  const identidades = textos.map(extraerIdentidadDesdeTexto).filter(Boolean)
  const identidadFinal = obtenerCoincidencia(identidades)

  if (identidadFinal) {
    form.identidad = identidadFinal
  }
}

const leerReversoConOCR = async file => {
  const textos = await leerOCRTriple(file)

  const datos = textos
      .map(extraerDatosDesdeMRZ)
      .filter(d => d.nombres || d.apellidos || d.fecha_nacimiento)

  const nombres = obtenerCoincidencia(datos.map(d => d.nombres).filter(Boolean))
  const apellidos = obtenerCoincidencia(datos.map(d => d.apellidos).filter(Boolean))
  const fecha = obtenerCoincidencia(datos.map(d => d.fecha_nacimiento).filter(Boolean))

  if (nombres) form.nombres = nombres
  else if (datos[0]?.nombres) form.nombres = datos[0].nombres

  if (apellidos) form.apellidos = apellidos
  else if (datos[0]?.apellidos) form.apellidos = datos[0].apellidos

  if (fecha) form.fecha_nacimiento = fecha
  else if (datos[0]?.fecha_nacimiento) form.fecha_nacimiento = datos[0].fecha_nacimiento

  form.nacionalidad = 'Hondureña'
}

const leerOCRTriple = async file => {
  const variantes = await crearVariantesOCR(file)
  const worker = await createWorker('eng')
  const textos = []

  for (const variante of variantes) {
    const result = await worker.recognize(variante)
    textos.push(result.data.text)
  }

  await worker.terminate()

  return textos
}

const crearVariantesOCR = async file => {
  const url = URL.createObjectURL(file)
  const img = await cargarImagen(url)
  URL.revokeObjectURL(url)

  const canvas = workCanvasRef.value
  const ctx = canvas.getContext('2d')
  const variantes = []

  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight

  ctx.drawImage(img, 0, 0)
  variantes.push(await canvasToFile(canvas, 'normal.jpg'))

  ctx.drawImage(img, 0, 0)
  aplicarContraste(ctx, canvas.width, canvas.height, 1.35)
  variantes.push(await canvasToFile(canvas, 'contraste.jpg'))

  ctx.drawImage(img, 0, 0)
  aplicarBlancoNegro(ctx, canvas.width, canvas.height)
  variantes.push(await canvasToFile(canvas, 'blanco_negro.jpg'))

  return variantes
}

const aplicarContraste = (ctx, width, height, factor) => {
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {
    data[i] = truncate(128 + factor * (data[i] - 128))
    data[i + 1] = truncate(128 + factor * (data[i + 1] - 128))
    data[i + 2] = truncate(128 + factor * (data[i + 2] - 128))
  }

  ctx.putImageData(imageData, 0, 0)
}

const aplicarBlancoNegro = (ctx, width, height) => {
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {
    const gris = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
    const valor = gris > 145 ? 255 : 0

    data[i] = valor
    data[i + 1] = valor
    data[i + 2] = valor
  }

  ctx.putImageData(imageData, 0, 0)
}

const canvasToFile = async (canvas, filename) => {
  const blob = await new Promise(resolve => {
    canvas.toBlob(resolve, 'image/jpeg', 0.98)
  })

  return new File([blob], filename, { type: 'image/jpeg' })
}

const truncate = value => Math.max(0, Math.min(255, value))

const extraerIdentidadDesdeTexto = texto => {
  const limpio = texto
      .toUpperCase()
      .replace(/\s+/g, ' ')
      .replace(/O/g, '0')
      .replace(/I/g, '1')
      .replace(/L/g, '1')
      .trim()

  const match = limpio.match(/([0-9]{4})\s*([0-9]{4})\s*([0-9]{5})/)
  if (match) return `${match[1]}${match[2]}${match[3]}`

  const plano = limpio.match(/([0-9]{13})/)
  if (plano) return plano[1]

  return ''
}

const extraerDatosDesdeMRZ = texto => {
  const limpio = texto
      .toUpperCase()
      .replace(/«/g, '<')
      .replace(/‹/g, '<')
      .replace(/K/g, '<')
      .replace(/\s+/g, ' ')
      .trim()

  const nombresData = extraerNombreDesdeMRZ(limpio)

  return {
    nombres: nombresData.nombres,
    apellidos: nombresData.apellidos,
    fecha_nacimiento: extraerFechaDesdeMRZ(limpio)
  }
}

const extraerNombreDesdeMRZ = texto => {
  const lineas = texto
      .split(/\n| /)
      .map(x => x.trim())
      .filter(Boolean)

  let lineaNombre = lineas.find(linea =>
      linea.includes('<') &&
      !linea.includes('HND') &&
      /[A-ZÑ]<[A-ZÑ]/.test(linea)
  )

  if (!lineaNombre) {
    const matchGeneral = texto.match(/([A-ZÑ]+)<([A-ZÑ]+)<+([A-ZÑ<]+)/)

    if (!matchGeneral) {
      return { nombres: '', apellidos: '' }
    }

    return {
      apellidos: limpiarTexto(`${matchGeneral[1]} ${matchGeneral[2]}`),
      nombres: corregirOCRNombre(
          limpiarTexto(matchGeneral[3].replace(/</g, ' '))
      )
    }
  }

  lineaNombre = lineaNombre.replace(/[^A-ZÑ<]/g, '')

  const partes = lineaNombre
      .split('<')
      .map(x => x.trim())
      .filter(Boolean)

  if (partes.length < 3) {
    return { nombres: '', apellidos: '' }
  }

  return {
    apellidos: limpiarTexto(`${partes[0]} ${partes[1]}`),
    nombres: corregirOCRNombre(limpiarTexto(partes.slice(2).join(' ')))
  }
}

const extraerFechaDesdeMRZ = texto => {
  const limpio = texto
      .toUpperCase()
      .replace(/\s+/g, '')
      .replace(/O/g, '0')
      .replace(/I/g, '1')
      .replace(/L/g, '1')

  const matchMRZ = limpio.match(/([0-9]{6})[0-9]?[MF][0-9]{6,}[A-Z]{3}/)
  if (matchMRZ) return convertirFechaMRZ(matchMRZ[1])

  const matchHND = limpio.match(/([0-9]{6}).{0,12}HND/)
  if (matchHND) return convertirFechaMRZ(matchHND[1])

  const matchFecha = texto.match(/([0-9]{2})[-/\.]([0-9]{2})[-/\.]([0-9]{4})/)
  if (matchFecha) {
    const dd = matchFecha[1]
    const mm = matchFecha[2]
    const yyyy = matchFecha[3]
    return `${yyyy}-${mm}-${dd}`
  }

  return ''
}

const convertirFechaMRZ = fecha => {
  const yy = fecha.substring(0, 2)
  const mm = fecha.substring(2, 4)
  const dd = fecha.substring(4, 6)
  const year = Number(yy) > 30 ? `19${yy}` : `20${yy}`

  if (Number(mm) < 1 || Number(mm) > 12) return ''
  if (Number(dd) < 1 || Number(dd) > 31) return ''

  return `${year}-${mm}-${dd}`
}

const obtenerCoincidencia = valores => {
  if (!valores.length) return ''

  const conteo = {}

  valores.forEach(valor => {
    const limpio = String(valor).trim()
    conteo[limpio] = (conteo[limpio] || 0) + 1
  })

  const ordenado = Object.entries(conteo).sort((a, b) => b[1] - a[1])

  return ordenado[0][0]
}

const limpiarTexto = valor => {
  return valor
      .replace(/[^A-ZÑÁÉÍÓÚ ]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
}

const corregirOCRNombre = valor => {
  return valor
      .replace(/^HILLIANS\b/, 'WILLIAMS')
      .replace(/^HILLIAMS\b/, 'WILLIAMS')
      .replace(/^HILLIAN\b/, 'WILLIAM')
      .replace(/\bDANlEL\b/, 'DANIEL')
      .replace(/\bDAN1EL\b/, 'DANIEL')
      .replace(/\bDANIEI\b/, 'DANIEL')
      .replace(/\bDA$/, 'DANIEL')
}

const convertirACartaPdf = async () => {
  if (!frenteFile.value || !reversoFile.value) {
    alert('Primero debe capturar frente y reverso.')
    return
  }

  generandoPdf.value = true

  try {
    const pdfDoc = await PDFDocument.create()
    const page = pdfDoc.addPage([612, 792])
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

    const frenteBytes = await frenteFile.value.arrayBuffer()
    const reversoBytes = await reversoFile.value.arrayBuffer()

    const frenteImg = await pdfDoc.embedJpg(frenteBytes)
    const reversoImg = await pdfDoc.embedJpg(reversoBytes)

    page.drawText('Documento de Identificación', {
      x: 50,
      y: 748,
      size: 16,
      font,
      color: rgb(0.1, 0.1, 0.1)
    })

    page.drawText('Frente', {
      x: 50,
      y: 710,
      size: 12,
      font,
      color: rgb(0.2, 0.2, 0.2)
    })

    dibujarImagenAjustada(page, frenteImg, {
      x: 50,
      y: 448,
      width: 512,
      height: 235
    })

    page.drawText('Reverso', {
      x: 50,
      y: 410,
      size: 12,
      font,
      color: rgb(0.2, 0.2, 0.2)
    })

    dibujarImagenAjustada(page, reversoImg, {
      x: 50,
      y: 148,
      width: 512,
      height: 235
    })

    const pdfBytes = await pdfDoc.save()

    const pdfBlob = new Blob([pdfBytes.buffer], {
      type: 'application/pdf'
    })

    limpiarPdfGenerado()

    pdfFile.value = new File([pdfBlob], 'identidad_carta.pdf', {
      type: 'application/pdf'
    })

    pdfUrl.value = URL.createObjectURL(pdfBlob)
    dialogPdf.value = true
  } catch (error) {
    console.error(error)
    alert('Error creando PDF: ' + error.message)
  } finally {
    generandoPdf.value = false
  }
}

const dibujarImagenAjustada = (page, image, box) => {
  page.drawRectangle({
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    color: rgb(0.93, 0.94, 0.95),
    borderColor: rgb(0.82, 0.82, 0.82),
    borderWidth: 1
  })

  const imgRatio = image.width / image.height
  const boxRatio = box.width / box.height

  let drawWidth = box.width
  let drawHeight = box.height

  if (imgRatio > boxRatio) {
    drawHeight = box.width / imgRatio
  } else {
    drawWidth = box.height * imgRatio
  }

  const x = box.x + (box.width - drawWidth) / 2
  const y = box.y + (box.height - drawHeight) / 2

  page.drawImage(image, {
    x,
    y,
    width: drawWidth,
    height: drawHeight
  })
}

const limpiarPdfGenerado = () => {
  if (pdfUrl.value) URL.revokeObjectURL(pdfUrl.value)
  pdfUrl.value = null
  pdfFile.value = null
}

const iniciarMover = e => {
  dragState.active = true
  dragState.resizing = false
  dragState.startX = e.clientX
  dragState.startY = e.clientY
  dragState.startBox = { ...cropBox }
}

const iniciarResizeBR = e => {
  dragState.active = true
  dragState.resizing = 'BR'
  dragState.startX = e.clientX
  dragState.startY = e.clientY
  dragState.startBox = { ...cropBox }
}

const iniciarResizeTL = e => {
  dragState.active = true
  dragState.resizing = 'TL'
  dragState.startX = e.clientX
  dragState.startY = e.clientY
  dragState.startBox = { ...cropBox }
}

const moverMarco = e => {
  if (!dragState.active) return

  const rect = cropAreaRef.value.getBoundingClientRect()
  const dx = ((e.clientX - dragState.startX) / rect.width) * 100
  const dy = ((e.clientY - dragState.startY) / rect.height) * 100

  if (dragState.resizing === 'BR') {
    cropBox.w = clamp(dragState.startBox.w + dx, 25, 100 - cropBox.x)
    cropBox.h = clamp(dragState.startBox.h + dy, 20, 100 - cropBox.y)
    return
  }

  if (dragState.resizing === 'TL') {
    const newX = clamp(
        dragState.startBox.x + dx,
        0,
        dragState.startBox.x + dragState.startBox.w - 25
    )

    const newY = clamp(
        dragState.startBox.y + dy,
        0,
        dragState.startBox.y + dragState.startBox.h - 20
    )

    cropBox.w = dragState.startBox.w + (dragState.startBox.x - newX)
    cropBox.h = dragState.startBox.h + (dragState.startBox.y - newY)
    cropBox.x = newX
    cropBox.y = newY

    return
  }

  cropBox.x = clamp(dragState.startBox.x + dx, 0, 100 - cropBox.w)
  cropBox.y = clamp(dragState.startBox.y + dy, 0, 100 - cropBox.h)
}

const terminarMover = () => {
  dragState.active = false
  dragState.resizing = false
}

const clamp = (value, min, max) => {
  return Math.max(min, Math.min(max, value))
}

const resetCropBox = () => {
  cropBox.x = 14
  cropBox.y = 30
  cropBox.w = 72
  cropBox.h = 40
}

const limpiarFotoTemporal = () => {
  if (fotoTemporalPreview.value) URL.revokeObjectURL(fotoTemporalPreview.value)

  fotoTemporalFile.value = null
  fotoTemporalPreview.value = null
}
</script>

<style scoped>
.cliente-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #eef7fb, #f8fafc);
  padding: 32px;
}

.cliente-card {
  max-width: 1180px;
  margin: auto;
  border-radius: 24px;
  padding: 28px;
}

.cliente-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.cliente-header h2 {
  font-size: 30px;
  font-weight: 800;
  margin: 0;
}

.cliente-header p {
  margin: 4px 0 0;
  color: #6b7280;
}

.actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
  margin-top: 24px;
}

.preview-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 28px;
}

.preview-card {
  border-radius: 18px;
  overflow: hidden;
  background: #f9fafb;
}

.preview-label {
  padding: 12px 16px;
  font-weight: 700;
  color: #374151;
}

.scanner-card {
  background: #f8fafc;
}

.scanner-toolbar {
  min-height: 82px;
  background: linear-gradient(135deg, #0891b2, #0ea5e9);
  color: white;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 18px;
}

.scanner-toolbar h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 900;
}

.scanner-toolbar span {
  font-size: 14px;
  opacity: .95;
}

.scanner-body {
  max-width: 760px;
  margin: auto;
  padding: 42px 18px 24px;
  text-align: center;
}

.scanner-body h2 {
  font-size: 32px;
  font-weight: 900;
  margin-bottom: 4px;
}

.scanner-body p {
  color: #64748b;
  margin-bottom: 26px;
  font-size: 18px;
}

.camera-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1.42 / 1;
  background: #e5e7eb;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 18px 40px rgba(15, 23, 42, .22);
}

.video-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.scan-border {
  position: absolute;
  left: 14%;
  right: 14%;
  top: 30%;
  height: 42%;
  border: 4px dashed rgba(255, 255, 255, .95);
  border-radius: 20px;
  pointer-events: none;
  box-shadow: 0 0 0 999px rgba(15, 23, 42, .12);
}

.capture-btn {
  margin-top: 28px;
  border-radius: 18px;
  font-weight: 900;
  letter-spacing: 1px;
  min-height: 58px;
}

.crop-area {
  position: relative;
  width: 100%;
  aspect-ratio: 1.42 / 1;
  background: #e5e7eb;
  border-radius: 24px;
  overflow: hidden;
  touch-action: none;
  box-shadow: 0 18px 40px rgba(15, 23, 42, .22);
}

.crop-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #e5e7eb;
}

.manual-crop-box {
  position: absolute;
  border: 4px solid #22c55e;
  border-radius: 18px;
  box-shadow: 0 0 0 999px rgba(0, 0, 0, .30);
  cursor: move;
  touch-action: none;
}

.crop-handle {
  position: absolute;
  width: 30px;
  height: 30px;
  background: #22c55e;
  border: 3px solid white;
  border-radius: 50%;
  z-index: 3;
}

.handle-tl {
  left: -15px;
  top: -15px;
  cursor: nwse-resize;
}

.handle-br {
  right: -15px;
  bottom: -15px;
  cursor: nwse-resize;
}

.crop-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 24px;
}

.pdf-modal {
  height: 100vh;
}

.pdf-frame {
  width: 100%;
  height: calc(100vh - 64px);
  border: 0;
  background: #e5e7eb;
}

@media (max-width: 700px) {
  .cliente-page {
    padding: 14px;
  }

  .cliente-card {
    padding: 20px;
    border-radius: 22px;
  }

  .cliente-header {
    display: block;
  }

  .cliente-header h2 {
    font-size: 26px;
  }

  .actions,
  .preview-grid,
  .crop-actions {
    grid-template-columns: 1fr;
  }

  .scanner-toolbar {
    min-height: 92px;
  }

  .scanner-toolbar h3 {
    font-size: 26px;
  }

  .scanner-body {
    padding-top: 42px;
  }

  .scanner-body h2 {
    font-size: 28px;
  }

  .scanner-body p {
    font-size: 17px;
  }

  .camera-frame,
  .crop-area {
    aspect-ratio: 1.18 / 1;
    border-radius: 22px;
  }

  .scan-border {
    left: 14%;
    right: 14%;
    top: 31%;
    height: 40%;
    border-radius: 18px;
  }
}

.pdf-open-box {
  height: calc(100vh - 64px);
  background: #e5e7eb;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  text-align: center;
  padding: 24px;
}

.pdf-open-box h2 {
  font-size: 22px;
  font-weight: 800;
  color: #374151;
}
</style>
