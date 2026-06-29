<template>
  <div class="lote-page">
    <v-dialog v-model="dialogGenerando" persistent width="420">
      <v-card class="pa-5" rounded="xl">
        <div class="text-h6 font-weight-bold mb-2">
          Generando documento
        </div>

        <div class="text-body-2 mb-4">
          {{ progresoTexto }}
        </div>

        <v-progress-linear
            :model-value="progresoPorcentaje"
            height="12"
            rounded
            color="primary"
        />

        <div class="text-caption mt-2 text-right">
          {{ progresoPorcentaje }}%
        </div>
      </v-card>
    </v-dialog>

    <v-card v-if="loading" class="soft-card loader-card" elevation="0" rounded="xl">
      <v-progress-circular indeterminate color="primary" />
      <span>Cargando lote...</span>
    </v-card>

    <template v-else-if="lote">
      <div class="page-head">
        <div>
          <div class="page-kicker">SAC · Lote de traspasos</div>
          <h1 class="page-title">{{ lote.cod }}</h1>
          <p class="page-subtitle">
            {{ lote.cantidad || lote.cuerpos?.length || 0 }} traspaso(s) en este lote.
          </p>
        </div>

        <div class="page-actions">
          <v-btn
              color="primary"
              prepend-icon="mdi-file-pdf-box"
              :loading="generandoLote"
              @click="generarLoteDocumentos"
          >
            Generar lote de documentos
          </v-btn>

          <v-btn
              variant="tonal"
              color="grey-darken-1"
              prepend-icon="mdi-arrow-left"
              @click="goBack"
          >
            Volver
          </v-btn>
        </div>
      </div>

      <v-card class="soft-card mb-4" elevation="0" rounded="xl">
        <div class="lote-info-grid">
          <div>
            <span>Estado</span>
            <v-chip
                :color="getEstadoColor(lote.estado_lote)"
                variant="tonal"
                label
                class="font-weight-bold mt-1"
            >
              {{ lote.estado_lote || 'CREADO' }}
            </v-chip>
          </div>

          <div>
            <span>Fecha enviado bufete</span>
            <b>{{ formatFecha(lote.fecha_enviado_bufete) }}</b>
          </div>

          <div>
            <span>Fecha retornado bufete</span>
            <b>{{ formatFecha(lote.fecha_retornado_bufete) }}</b>
          </div>

          <div>
            <span>Fecha enviado IP</span>
            <b>{{ formatFecha(lote.fecha_enviado_ip) }}</b>
          </div>

          <div>
            <span>Fecha inscrita IP</span>
            <b>{{ formatFecha(lote.fecha_inscrita_ip) }}</b>
          </div>

          <div>
            <span>Fecha recibida</span>
            <b>{{ formatFecha(lote.fecha_recibida) }}</b>
          </div>
        </div>

        <div v-if="lote.comentario" class="lote-comment mt-4">
          {{ lote.comentario }}
        </div>
      </v-card>

      <div class="traspasos-grid">
        <v-card
            v-for="cuerpo in lote.cuerpos || []"
            :key="cuerpo.id"
            class="soft-card traspaso-card"
            elevation="0"
            rounded="xl"
        >
          <div class="traspaso-head">
            <div>
              <div class="traspaso-code">
                {{ cuerpo?.traspaso?.cod || '—' }}
              </div>

              <div class="traspaso-name">
                {{ cuerpo?.traspaso?.nombre_solicitante || 'Sin solicitante' }}
              </div>

              <div class="traspaso-sub">
                Estado cuerpo:
                <strong>{{ cuerpo.estado }}</strong>
              </div>
            </div>

            <v-chip
                :color="getCuerpoEstadoColor(cuerpo.estado)"
                variant="tonal"
                label
                size="small"
                class="font-weight-bold"
            >
              {{ cuerpo.estado }}
            </v-chip>
          </div>

          <v-divider class="my-4" />

          <div class="info-grid">
            <div>
              <span>Cliente</span>
              <b>{{ getClienteNombre(cuerpo.traspaso) }}</b>
            </div>

            <div>
              <span>Identidad</span>
              <b>{{ cuerpo?.traspaso?.venta?.cliente?.identidad || '—' }}</b>
            </div>

            <div>
              <span>Teléfono</span>
              <b>{{ formatTelefono(cuerpo.traspaso) }}</b>
            </div>

            <div>
              <span>Email</span>
              <b>{{ cuerpo?.traspaso?.email || '—' }}</b>
            </div>

            <div>
              <span>Venta</span>
              <b>{{ cuerpo?.traspaso?.venta?.cod || '—' }}</b>
            </div>

            <div>
              <span>Total factura</span>
              <b>{{ formatMoney(getFacturaTotal(cuerpo.traspaso)) }}</b>
            </div>
          </div>

          <div class="moto-box mt-4">
            <div class="moto-title">
              <v-icon size="18">mdi-motorbike</v-icon>
              Motocicleta
            </div>

            <div class="moto-grid">
              <div><span>Marca</span><b>{{ getMotoMarca(cuerpo.traspaso) }}</b></div>
              <div><span>Modelo</span><b>{{ getMotoModelo(cuerpo.traspaso) }}</b></div>
              <div><span>Placa</span><b>{{ cuerpo?.traspaso?.motocicleta?.placa || '—' }}</b></div>
              <div><span>Chasis</span><b>{{ cuerpo?.traspaso?.motocicleta?.chasis || '—' }}</b></div>
              <div><span>Motor</span><b>{{ cuerpo?.traspaso?.motocicleta?.motor || '—' }}</b></div>
              <div><span>Color</span><b>{{ cuerpo?.traspaso?.motocicleta?.color || '—' }}</b></div>
            </div>
          </div>

          <div class="docs-box mt-4">
            <div class="docs-title">Documentos</div>

            <div class="docs-list">
              <v-chip size="small" label variant="tonal" :color="cuerpo?.traspaso?.url_identidad ? 'green' : 'grey'">
                Identidad
              </v-chip>

              <v-chip size="small" label variant="tonal" :color="cuerpo?.traspaso?.url_rtn ? 'green' : 'grey'">
                RTN/IP800
              </v-chip>

              <v-chip size="small" label variant="tonal" :color="cuerpo?.traspaso?.url_domicilio ? 'green' : 'grey'">
                Domicilio
              </v-chip>

              <v-chip size="small" label variant="tonal" :color="cuerpo?.traspaso?.url_boleta ? 'green' : 'grey'">
                Boleta
              </v-chip>
            </div>
          </div>

          <div class="card-actions">
            <v-btn
                color="deep-purple-darken-2"
                variant="tonal"
                prepend-icon="mdi-file-word-box"
                :loading="wordLoadingId === cuerpo?.traspaso?.id"
                @click="generarCopiaAutenticaWord(cuerpo.traspaso)"
            >
              Generar Copia de Auténtica en Word
            </v-btn>

            <v-btn
                color="primary"
                variant="tonal"
                prepend-icon="mdi-file-pdf-box"
                :loading="pdfLoadingId === cuerpo?.traspaso?.id"
                @click="generarTradicionDominio(cuerpo.traspaso)"
            >
              Generar Formulario de Tradición de Dominio
            </v-btn>
          </div>
        </v-card>
      </div>
    </template>

    <v-card v-else class="soft-card" elevation="0" rounded="xl">
      No se encontró el lote.
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'
import { saveAs } from 'file-saver'
import { TraspasosService } from '~/services/sac/traspasos/traspasos.service'
import { useUiStore } from '~/store/ui'

definePageMeta({
  layout: 'microservicios',
  middleware: 'surtilainez-portal'
})

const route = useRoute()
const useUi = useUiStore()
const { getDataLoteTraspaso, getDataTraspasos } = TraspasosService()

const id = computed(() => String(route.params.id || ''))

const loading = ref(false)
const lote = ref<any>(null)
const pdfLoadingId = ref<number | null>(null)
const wordLoadingId = ref<number | null>(null)
const generandoLote = ref(false)

const dialogGenerando = ref(false)
const progresoTotal = ref(0)
const progresoActual = ref(0)
const progresoTexto = ref('Preparando documento...')

const progresoPorcentaje = computed(() => {
  if (!progresoTotal.value) return 0
  return Math.round((progresoActual.value / progresoTotal.value) * 100)
})

const PDF_TEMPLATE = '/pdfs/TRASPASO.pdf'
const WORD_AUTENTICA_TEMPLATE = '/docs/FORMATO_DE_AUTENTICAS_2025.docx'

onMounted(async () => {
  await loadLote()
})

async function loadLote() {
  loading.value = true

  try {
    const data = await getDataTraspasos(id.value)
    lote.value = data?.lote || null
  } finally {
    loading.value = false
  }
}

function goBack() {
  // navigateTo('/apps/sac/traspasos')
}

/* ============================
   WORD - COPIA AUTÉNTICA
============================ */

async function generarCopiaAutenticaWord(traspaso: any) {
  if (!traspaso) return

  wordLoadingId.value = traspaso.id

  try {
    const content = await fetch(WORD_AUTENTICA_TEMPLATE).then((res) => {
      if (!res.ok) throw new Error('No se encontró la plantilla Word en /public/docs/FORMATO_DE_AUTENTICAS_2025.docx')
      return res.arrayBuffer()
    })

    const zip = new PizZip(content)

    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true
    })

    doc.render(getAutenticaData(traspaso))

    const blob = doc.getZip().generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    })

    saveAs(blob, `AUTENTICA-${safeFileName(traspaso.cod) || traspaso.id}.docx`)
  } catch (error: any) {
    console.error(error)
    useUi.notify(error?.message || 'No fue posible generar la auténtica en Word', 'error')
  } finally {
    wordLoadingId.value = null
  }
}

function getAutenticaData(traspaso: any) {
  const cliente = traspaso?.venta?.cliente || {}
  const nombreCliente = `${safe(cliente.nombres)} ${safe(cliente.apellidos)}`.trim()
  const nombreSolicitante = safe(traspaso?.nombre_solicitante) || nombreCliente
  const dir = getDireccionParts(traspaso)

  return {
    vendedor: nombreCliente,
    identidad_vendedor: safe(cliente.identidad),
    comprador: nombreSolicitante,
    identidad_comprador: safe(cliente.identidad),
    ciudad: dir.ciudad || 'Trujillo',
    municipio: dir.municipio || 'Trujillo',
    departamento: dir.departamento || 'Colón',
    fecha: formatFechaLarga(new Date()),
    cod_traspaso: safe(traspaso.cod),
    placa: safe(traspaso?.motocicleta?.placa),
    chasis: safe(traspaso?.motocicleta?.chasis),
    motor: safe(traspaso?.motocicleta?.motor),
    marca: getMotoMarca(traspaso),
    modelo: getMotoModelo(traspaso)
  }
}

/* ============================
   PDF INDIVIDUAL TRADICIÓN
============================ */

async function generarTradicionDominio(traspaso: any) {
  if (!traspaso) return

  pdfLoadingId.value = traspaso.id

  try {
    const pdfBytes = await generarPDFConDatos(traspaso)
    openPdfBytes(pdfBytes, `TRADICION-${safeFileName(traspaso.cod) || traspaso.id}.pdf`)
  } catch (error: any) {
    console.error(error)
    useUi.notify(error?.message || 'No fue posible generar el formulario', 'error')
  } finally {
    pdfLoadingId.value = null
  }
}

async function generarPDFConDatos(traspaso: any) {
  const existingPdfBytes = await fetch(PDF_TEMPLATE).then(res => {
    if (!res.ok) throw new Error('No se encontró el PDF base en /public/pdfs/TRASPASO.pdf')
    return res.arrayBuffer()
  })

  const pdfDoc = await PDFDocument.load(existingPdfBytes)
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const page1 = pdfDoc.getPages()[0]
  const black = rgb(0, 0, 0)

  const draw = (
      page: any,
      text: any,
      x: number,
      y: number,
      size = 8,
      bold = false
  ) => {
    const value = cleanPdfText(text)
    if (!value) return

    page.drawText(value, {
      x,
      y,
      size,
      font: bold ? fontBold : font,
      color: black
    })
  }

  const check = (page: any, x: number, y: number) => {
    page.drawText('X', {
      x,
      y,
      size: 10,
      font: fontBold,
      color: black
    })
  }

  const cliente = traspaso?.venta?.cliente || {}
  const moto = traspaso?.motocicleta || {}

  const nombreCliente = `${safe(cliente.nombres)} ${safe(cliente.apellidos)}`.trim()
  const nombreSolicitante = safe(traspaso?.nombre_solicitante) || nombreCliente
  const nombre = splitNombreCompleto(nombreSolicitante)

  const telefono = `${safe(traspaso?.area_telefonica)} ${safe(traspaso?.num_telefono)}`.trim()
  const email = safe(traspaso?.email) || safe(cliente.email)
  const dir = getDireccionParts(traspaso)

  check(page1, 39, 510)

  draw(page1, `${nombre.primerNombre} ${nombre.segundoNombre} ${nombre.primerApellido} ${nombre.segundoApellido}`, 635, 1890, 40)
  draw(page1, cliente.identidad, 1000, 1800, 40)
  draw(page1, dir.departamento, 950, 1747, 40)
  draw(page1, dir.municipio, 1770, 1747, 40)
  draw(page1, `${dir.ciudad} - ${dir.colonia}`, 925, 1700, 28)
  draw(page1, `+${telefono}`, 770, 1600, 40)
  draw(page1, email, 680, 1557, 40)

  draw(page1, moto.placa, 650, 2244, 40)
  draw(page1, getMotoModelo(traspaso), 650, 2194, 25)
  draw(page1, getMotoMarca(traspaso), 650, 2150, 25)
  draw(page1, getMotoTipo(traspaso), 650, 2100, 25)
  draw(page1, moto.anio, 1200, 2244, 40)
  draw(page1, moto.color, 1200, 2194, 30)
  draw(page1, moto.cilindraje, 1200, 2150, 40)
  draw(page1, moto.chasis, 1955, 2244, 30)
  draw(page1, moto.motor, 1955, 2194, 30)
  draw(page1, moto.chasis, 1955, 2150, 30)
  draw(page1, `L. ${safe(getFacturaTotal(traspaso))}`, 1955, 2100, 30)

  return await pdfDoc.save()
}

/* ============================
   PDF DEL LOTE COMPLETO
============================ */

async function generarLoteDocumentos() {
  if (!lote.value) return

  const nuevaVentana = window.open('', '_blank')

  generandoLote.value = true
  dialogGenerando.value = true
  progresoActual.value = 0
  progresoTexto.value = 'Preparando lote...'

  try {
    const pdfDoc = await PDFDocument.create()
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

    const documentos = getDocumentosDelLote()

    progresoTotal.value = documentos.length + 1

    progresoTexto.value = 'Generando carátula...'
    await agregarPortadaLote(pdfDoc, font, fontBold)
    progresoActual.value++

    for (const item of documentos) {
      progresoTexto.value = `Agregando ${item.label} - ${item.solicitante}`

      await agregarDocumentoFirmadoAlPdf(
          pdfDoc,
          item.path,
          item.label,
          item.solicitante
      )

      progresoActual.value++
    }

    progresoTexto.value = 'Finalizando PDF...'

    const bytes = await pdfDoc.save()
    const blob = new Blob([bytes], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)

    if (nuevaVentana) {
      nuevaVentana.location.href = url
    } else {
      window.open(url, '_blank')
    }

    setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 60000)
  } catch (error: any) {
    console.error(error)
    useUi.notify(error?.message || 'No fue posible generar el lote de documentos', 'error')

    if (nuevaVentana) {
      nuevaVentana.close()
    }
  } finally {
    generandoLote.value = false

    setTimeout(() => {
      dialogGenerando.value = false
      progresoTexto.value = 'Preparando documento...'
      progresoActual.value = 0
      progresoTotal.value = 0
    }, 700)
  }
}

function getDocumentosDelLote() {
  const documentos: any[] = []

  for (const cuerpo of lote.value?.cuerpos || []) {
    const traspaso = cuerpo?.traspaso
    if (!traspaso) continue

    const solicitante = safe(traspaso?.nombre_solicitante) || getClienteNombre(traspaso)

    if (traspaso.url_identidad) {
      documentos.push({
        label: 'Identidad',
        path: traspaso.url_identidad,
        solicitante,
        traspaso
      })
    }

    if (traspaso.url_rtn) {
      documentos.push({
        label: 'RTN / IP800',
        path: traspaso.url_rtn,
        solicitante,
        traspaso
      })
    }

    if (traspaso.url_domicilio) {
      documentos.push({
        label: 'Comprobante de domicilio',
        path: traspaso.url_domicilio,
        solicitante,
        traspaso
      })
    }

    if (traspaso.url_boleta) {
      documentos.push({
        label: 'Boleta de matrícula',
        path: traspaso.url_boleta,
        solicitante,
        traspaso
      })
    }
  }

  return documentos
}

async function agregarDocumentoFirmadoAlPdf(
    pdfDoc: PDFDocument,
    rutaOriginal: string,
    label: string,
    solicitante: string
) {
  try {
    const urlFirmada = await useUi.leerDocumentoS3(rutaOriginal)

    if (!urlFirmada) {
      console.warn(`No se obtuvo URL firmada para ${label}`)
      return
    }

    const response = await fetch(urlFirmada)

    if (!response.ok) {
      throw new Error(`No se pudo descargar ${label}`)
    }

    const contentType = response.headers.get('content-type') || ''
    const bytes = await response.arrayBuffer()

    if (contentType.includes('pdf') || isPdfPath(rutaOriginal) || isPdfPath(urlFirmada)) {
      await agregarPdfBytes(pdfDoc, bytes)
      return
    }

    if (
        contentType.includes('image/png') ||
        String(rutaOriginal).toLowerCase().includes('.png') ||
        String(urlFirmada).toLowerCase().includes('.png')
    ) {
      await agregarImageBytes(pdfDoc, bytes, 'png')
      return
    }

    await agregarImageBytes(pdfDoc, bytes, 'jpg')
  } catch (error) {
    console.error(`No se pudo agregar ${label} de ${solicitante}`, error)
  }
}

async function agregarPortadaLote(pdfDoc: PDFDocument, font: any, fontBold: any) {
  const page = pdfDoc.addPage([612, 792])
  const { width, height } = page.getSize()

  const azul = rgb(0.06, 0.20, 0.35)
  const gris = rgb(0.35, 0.38, 0.45)
  const grisClaro = rgb(0.95, 0.97, 0.99)
  const negro = rgb(0.05, 0.07, 0.10)
  const blanco = rgb(1, 1, 1)

  const draw = (text: any, x: number, y: number, size = 10, bold = false, color = negro) => {
    const value = cleanPdfText(text)
    if (!value) return

    page.drawText(value, {
      x,
      y,
      size,
      font: bold ? fontBold : font,
      color
    })
  }

  const fechaGenerado = lote.value?.created_at
      ? formatFechaHora(lote.value.created_at)
      : '—'

  const fechaImpresion = formatFechaHora(new Date().toISOString())
  const cantidad = lote.value?.cantidad || lote.value?.cuerpos?.length || 0

  page.drawRectangle({
    x: 0,
    y: height - 105,
    width,
    height: 105,
    color: azul
  })

  draw('SURTIDORA LAINEZ', 42, height - 42, 15, true, blanco)
  draw('LOTES DE TRASPASOS DE SURTIDORA LAINEZ', 42, height - 75, 20, true, blanco)

  let y = height - 145

  draw('Información del lote', 42, y, 15, true, azul)

  y -= 18

  page.drawRectangle({
    x: 42,
    y: y - 62,
    width: width - 84,
    height: 72,
    color: grisClaro,
    borderColor: rgb(0.84, 0.87, 0.92),
    borderWidth: 1
  })

  draw(`Código del lote: ${safe(lote.value?.cod)}`, 60, y - 8, 11, true)
  draw(`Fecha generado: ${fechaGenerado}`, 60, y - 30, 10, false, gris)
  draw(`Fecha y hora de impresión: ${fechaImpresion}`, 60, y - 52, 10, false, gris)
  draw(`Cantidad de traspasos: ${cantidad}`, 360, y - 8, 10, true)

  y -= 105

  draw('Solicitantes incluidos en este lote', 42, y, 15, true, azul)

  y -= 22

  let index = 1

  for (const cuerpo of lote.value?.cuerpos || []) {
    const t = cuerpo?.traspaso
    if (!t) continue

    const nombre = safe(t.nombre_solicitante) || getClienteNombre(t)
    const identidad = safe(t?.venta?.cliente?.identidad)
    const cod = safe(t.cod)

    const line = `${index}. ${cod} - ${nombre}${identidad ? ' - Identidad: ' + identidad : ''}`

    draw(line.slice(0, 108), 55, y, 9, false, negro)

    y -= 15
    index++

    if (y < 315) {
      draw(`Hay más solicitantes en el lote. Total: ${cantidad}`, 55, y, 9, true, gris)
      break
    }
  }

  y = 300

  page.drawRectangle({
    x: 42,
    y: y - 64,
    width: width - 84,
    height: 74,
    color: rgb(1, 0.98, 0.92),
    borderColor: rgb(0.92, 0.78, 0.45),
    borderWidth: 1
  })

  draw('Nota de confidencialidad', 58, y - 12, 11, true)

  const nota =
      'Este lote contiene información sensible de clientes de Surtidora Lainez. Su uso queda limitado únicamente al trámite de traspasos vehiculares y solo debe ser compartido entre el bufete encargado y Surtidora Lainez. Queda prohibida su reproducción, distribución o uso para fines distintos al proceso autorizado.'

  const lineasNota = wrapText(nota, 96)

  let notaY = y - 30
  for (const linea of lineasNota.slice(0, 3)) {
    draw(linea, 58, notaY, 8.5, false, gris)
    notaY -= 13
  }

  y = 205

  draw('Registro de firmas y control del lote', 42, y, 14, true, azul)

  y -= 18

  const filas = [
    'Firma de quien envía al bufete',
    'Firma de recibido en el bufete',
    'Firma de recibido del bufete',
    'Firma de quien envía al piso de ventas antes de enviar al IP',
    'Firma de quien lo lleva al IP'
  ]

  const startX = 42
  const tableW = width - 84
  const rowH = 28
  const colFirmaW = 355

  page.drawRectangle({
    x: startX,
    y: y - rowH,
    width: tableW,
    height: rowH,
    color: azul
  })

  draw('Descripción / Firma', startX + 10, y - 18, 9, true, blanco)
  draw('Fecha', startX + colFirmaW + 10, y - 18, 9, true, blanco)

  y -= rowH

  for (const fila of filas) {
    page.drawRectangle({
      x: startX,
      y: y - rowH,
      width: tableW,
      height: rowH,
      borderColor: rgb(0.78, 0.82, 0.88),
      borderWidth: 1
    })

    page.drawLine({
      start: { x: startX + colFirmaW, y },
      end: { x: startX + colFirmaW, y: y - rowH },
      thickness: 1,
      color: rgb(0.78, 0.82, 0.88)
    })

    draw(fila, startX + 10, y - 18, 8.5, false, negro)
    draw('____ / ____ / ______', startX + colFirmaW + 15, y - 18, 8.5, false, gris)

    y -= rowH
  }

  draw('Documento generado automáticamente por TILK - Surtidora Lainez', 42, 24, 8, false, gris)
}

async function agregarPdfBytes(destPdf: PDFDocument, sourceBytes: ArrayBuffer | Uint8Array) {
  const srcPdf = await PDFDocument.load(sourceBytes)
  const copiedPages = await destPdf.copyPages(srcPdf, srcPdf.getPageIndices())

  copiedPages.forEach((page) => {
    destPdf.addPage(page)
  })
}

async function agregarImageBytes(destPdf: PDFDocument, bytes: ArrayBuffer | Uint8Array, type: string) {
  const lower = String(type || '').toLowerCase()

  const img = lower.includes('png')
      ? await destPdf.embedPng(bytes)
      : await destPdf.embedJpg(bytes)

  const page = destPdf.addPage([612, 792])
  const { width, height } = page.getSize()

  const margin = 36
  const maxW = width - margin * 2
  const maxH = height - margin * 2

  const scale = Math.min(maxW / img.width, maxH / img.height)

  const imgW = img.width * scale
  const imgH = img.height * scale

  page.drawImage(img, {
    x: (width - imgW) / 2,
    y: (height - imgH) / 2,
    width: imgW,
    height: imgH
  })
}

/* ============================
   HELPERS
============================ */

function openPdfBytes(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)

  const win = window.open(url, '_blank')

  if (!win) {
    saveAs(blob, filename)
  }

  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 60000)
}

function safe(value: any): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

function cleanPdfText(value: any): string {
  return safe(value)
      .replace(/☐/g, '[ ]')
      .replace(/✓/g, 'X')
      .replace(/✔/g, 'X')
      .replace(/•/g, '-')
      .replace(/·/g, '-')
      .replace(/–/g, '-')
      .replace(/—/g, '-')
      .replace(/“/g, '"')
      .replace(/”/g, '"')
      .replace(/‘/g, "'")
      .replace(/’/g, "'")
      .replace(/\u00A0/g, ' ')
      .replace(/[^\x00-\xFF]/g, '')
}

function safeFileName(value: any): string {
  return cleanPdfText(value)
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/\s+/g, '-')
      .toUpperCase()
}

function splitNombreCompleto(nombre: string) {
  const partes = safe(nombre).split(/\s+/).filter(Boolean)

  return {
    primerNombre: partes[0] || '',
    segundoNombre: partes[1] || '',
    primerApellido: partes[2] || '',
    segundoApellido: partes.slice(3).join(' ') || ''
  }
}

function getDireccionParts(traspaso: any) {
  const coloniaObj = traspaso?.colonia || null

  return {
    colonia: safe(coloniaObj?.nombre),
    ciudad: safe(coloniaObj?.ciudade?.nombres),
    municipio: safe(coloniaObj?.ciudade?.municipio?.nombre),
    departamento: safe(coloniaObj?.ciudade?.municipio?.departamento?.nombre)
  }
}

function getClienteNombre(traspaso: any) {
  const c = traspaso?.venta?.cliente || {}
  return `${safe(c.nombres)} ${safe(c.apellidos)}`.trim() || '—'
}

function getMotoMarca(traspaso: any) {
  return safe(traspaso?.motocicleta?.remision_articulo?.articulo?.marca?.nombre) || '—'
}

function getMotoModelo(traspaso: any) {
  return safe(traspaso?.motocicleta?.remision_articulo?.articulo?.modelo)
      || safe(traspaso?.motocicleta?.remision_articulo?.articulo?.nombre_articulo)
      || '—'
}

function getMotoTipo(traspaso: any) {
  return safe(traspaso?.motocicleta?.remision_articulo?.articulo?.sub_familia_articulo?.nombre)
}

function getFacturaTotal(traspaso: any) {
  return traspaso?.venta?.factura_ventas?.[0]?.total || traspaso?.venta?.total || 0
}

function formatTelefono(traspaso: any) {
  const area = safe(traspaso?.area_telefonica)
  const tel = safe(traspaso?.num_telefono)
  return `${area ? '+' + area : ''} ${tel}`.trim() || '—'
}

function formatMoney(value: any) {
  const n = Number(value || 0)

  return new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL'
  }).format(n)
}

function formatFecha(value?: string | null) {
  if (!value) return '—'

  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value

  return new Intl.DateTimeFormat('es-HN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d)
}

function formatFechaHora(value?: string | null) {
  if (!value) return '—'

  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)

  return new Intl.DateTimeFormat('es-HN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d)
}

function formatFechaLarga(value: Date) {
  return new Intl.DateTimeFormat('es-HN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(value)
}

function wrapText(text: string, maxChars = 90) {
  const words = cleanPdfText(text).split(' ')
  const lines: string[] = []
  let line = ''

  for (const word of words) {
    const test = line ? `${line} ${word}` : word

    if (test.length > maxChars) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }

  if (line) lines.push(line)

  return lines
}

function isPdfPath(path: string) {
  return String(path || '').toLowerCase().includes('.pdf')
}

function getEstadoColor(estado?: string) {
  const value = String(estado || '').toUpperCase()

  if (value === 'CREADO') return 'grey-darken-1'
  if (value === 'ENVIADO BUFETE') return 'blue-darken-2'
  if (value === 'RETORNADO BUFETE') return 'purple-darken-2'
  if (value === 'ENVIADO AL IP') return 'cyan-darken-2'
  if (value === 'INSCRITO EN IP') return 'amber-darken-2'
  if (value === 'RECIBIDO') return 'green-darken-2'

  return 'primary'
}

function getCuerpoEstadoColor(estado?: string) {
  const value = String(estado || '').toUpperCase()

  if (value === 'ENVIADA') return 'blue-darken-2'
  if (value === 'OK') return 'green-darken-2'
  if (value === 'RECHAZADA') return 'red-darken-2'

  return 'primary'
}
</script>

<style scoped>
.lote-page {
  width: 100%;
}

.loader-card {
  min-height: 260px;
  display: grid;
  place-items: center;
  gap: 10px;
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 18px;
}

.page-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.page-kicker {
  display: inline-flex;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(15, 79, 151, .10);
  color: #0f4f97;
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 10px;
}

.page-title {
  color: #16324f;
  font-size: clamp(30px, 3vw, 42px);
  font-weight: 900;
  line-height: 1.1;
}

.page-subtitle {
  color: rgba(15, 23, 42, .65);
  margin-top: 6px;
}

.soft-card {
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, .08);
  background: rgba(255, 255, 255, .96);
  box-shadow: 0 14px 35px rgba(15, 23, 42, .05);
}

.lote-info-grid,
.info-grid,
.moto-grid {
  display: grid;
  gap: 14px;
}

.lote-info-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.info-grid,
.moto-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.lote-info-grid span,
.info-grid span,
.moto-grid span {
  display: block;
  color: rgba(15, 23, 42, .52);
  font-size: 11px;
  text-transform: uppercase;
  font-weight: 900;
  letter-spacing: .07em;
}

.lote-info-grid b,
.info-grid b,
.moto-grid b {
  display: block;
  color: #16324f;
  font-size: 14px;
  margin-top: 4px;
}

.lote-comment {
  padding: 12px 14px;
  border-radius: 14px;
  background: #f8fafc;
  color: rgba(15, 23, 42, .72);
}

.traspasos-grid {
  display: grid;
  gap: 16px;
}

.traspaso-card {
  overflow: hidden;
}

.traspaso-head {
  display: flex;
  justify-content: space-between;
  gap: 14px;
}

.traspaso-code {
  color: #0f4f97;
  font-weight: 900;
  font-size: 18px;
}

.traspaso-name {
  color: #16324f;
  font-weight: 900;
  font-size: 22px;
  margin-top: 4px;
}

.traspaso-sub {
  color: rgba(15, 23, 42, .55);
  margin-top: 4px;
  font-size: 13px;
}

.moto-box,
.docs-box {
  padding: 14px;
  border-radius: 16px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, .06);
}

.moto-title,
.docs-title {
  color: #16324f;
  font-weight: 900;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 7px;
}

.docs-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 18px;
}

@media (max-width: 960px) {
  .page-head {
    flex-direction: column;
  }

  .page-actions {
    width: 100%;
    justify-content: stretch;
  }

  .page-actions .v-btn {
    flex: 1;
  }

  .lote-info-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .soft-card {
    padding: 15px;
  }

  .info-grid,
  .moto-grid {
    grid-template-columns: 1fr;
  }

  .card-actions {
    flex-direction: column;
  }

  .card-actions .v-btn {
    width: 100%;
  }
}
</style>
