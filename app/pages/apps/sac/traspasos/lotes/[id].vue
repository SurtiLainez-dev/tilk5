<template>
  <div class="lote-page">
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
  layout: 'default'
})

const route = useRoute()
const useUi = useUiStore()
const { getDataLoteTraspaso } = TraspasosService()

const id = computed(() => String(route.params.id || ''))

const loading = ref(false)
const lote = ref<any>(null)
const pdfLoadingId = ref<number | null>(null)
const wordLoadingId = ref<number | null>(null)
const generandoLote = ref(false)

const PDF_TEMPLATE = '/pdfs/TRASPASO.pdf'
const WORD_AUTENTICA_TEMPLATE = '/docs/FORMATO_DE_AUTENTICAS_2025.docx'

onMounted(async () => {
  await loadLote()
})

async function loadLote() {
  loading.value = true

  try {
    const data = await getDataLoteTraspaso(id.value)
    lote.value = data?.lote || null
  } finally {
    loading.value = false
  }
}

function goBack() {
  navigateTo('/apps/sac/traspasos')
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

    const data = getAutenticaData(traspaso)

    doc.render(data)

    const blob = doc.getZip().generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    })

    saveAs(blob, `AUTENTICA-${safe(traspaso.cod) || traspaso.id}.docx`)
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
    modelo: getMotoModelo(traspaso),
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
    openPdfBytes(pdfBytes, `TRADICION-${safe(traspaso.cod) || traspaso.id}.pdf`)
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

  const pages = pdfDoc.getPages()
  const page1 = pages[0]

  const black = rgb(0, 0, 0)

  const draw = (
      page: any,
      text: any,
      x: number,
      y: number,
      size = 8,
      bold = false
  ) => {
    const value = safe(text)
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
  const venta = traspaso?.venta || {}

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
  draw(page1, ` + ${telefono}`, 770, 1600, 40)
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

  generandoLote.value = true

  try {
    const pdfDoc = await PDFDocument.create()
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

    await agregarPortadaLote(pdfDoc, font, fontBold)

    for (const cuerpo of lote.value.cuerpos || []) {
      const traspaso = cuerpo.traspaso
      if (!traspaso) continue

      await agregarSeparadorSolicitante(pdfDoc, font, fontBold, traspaso)

      await agregarDocumentosTraspaso(pdfDoc, traspaso)

      const tradicionBytes = await generarPDFConDatos(traspaso)
      await agregarPdfBytes(pdfDoc, tradicionBytes)
    }

    const bytes = await pdfDoc.save()
    openPdfBytes(bytes, `LOTE-${safe(lote.value.cod)}.pdf`)
  } catch (error: any) {
    console.error(error)
    useUi.notify(error?.message || 'No fue posible generar el lotes de documentos', 'error')
  } finally {
    generandoLote.value = false
  }
}

async function agregarPortadaLote(pdfDoc: PDFDocument, font: any, fontBold: any) {
  const page = pdfDoc.addPage([612, 792])
  const { width, height } = page.getSize()

  const blue = rgb(0.06, 0.22, 0.39)
  const orange = rgb(0.95, 0.45, 0.05)
  const gray = rgb(0.35, 0.38, 0.45)
  const light = rgb(0.96, 0.97, 0.99)

  page.drawRectangle({
    x: 0,
    y: height - 110,
    width,
    height: 110,
    color: blue
  })

  page.drawText('SURTIDORA LAINEZ', {
    x: 42,
    y: height - 50,
    size: 18,
    font: fontBold,
    color: rgb(1, 1, 1)
  })

  page.drawText('LOTE DE TRASPASOS', {
    x: 42,
    y: height - 82,
    size: 28,
    font: fontBold,
    color: rgb(1, 1, 1)
  })

  page.drawText(safe(lote.value.cod), {
    x: 410,
    y: height - 72,
    size: 18,
    font: fontBold,
    color: rgb(1, 1, 1)
  })

  page.drawRectangle({
    x: 42,
    y: height - 185,
    width: width - 84,
    height: 48,
    color: light,
    borderColor: rgb(0.86, 0.88, 0.92),
    borderWidth: 1
  })

  page.drawText(`Cantidad de traspasos: ${lote.value.cantidad || lote.value.cuerpos?.length || 0}`, {
    x: 60,
    y: height - 166,
    size: 13,
    font: fontBold,
    color: blue
  })

  page.drawText(`Fecha: ${formatFecha(new Date().toISOString())}`, {
    x: 300,
    y: height - 166,
    size: 13,
    font,
    color: gray
  })

  let y = height - 225

  page.drawText('Control de entrega', {
    x: 42,
    y,
    size: 16,
    font: fontBold,
    color: blue
  })

  y -= 30

  const checks = [
    '☐ Enviada al bufete',
    '☐ Recibida en el bufete',
    '☐ Retornada por el bufete',
    '☐ Enviada al IP',
    '☐ Recibida / lista para entrega'
  ]

  for (const item of checks) {
    page.drawText(item, {
      x: 55,
      y,
      size: 12,
      font,
      color: gray
    })
    y -= 22
  }

  y -= 10

  const firmas = [
    'Encargado de imprimir',
    'Firma de quien lleva',
    'Firma de quien recibe en bufete',
  ]

  for (const firma of firmas) {
    page.drawLine({
      start: { x: 55, y },
      end: { x: 280, y },
      thickness: 1,
      color: gray
    })

    page.drawText(firma, {
      x: 55,
      y: y - 16,
      size: 9,
      font,
      color: gray
    })

    y -= 52
  }

  y -= 10

  page.drawText('Detalle del lotes', {
    x: 42,
    y,
    size: 16,
    font: fontBold,
    color: blue
  })

  y -= 26

  let index = 1

  for (const cuerpo of lote.value.cuerpos || []) {
    const t = cuerpo.traspaso
    if (!t) continue

    if (y < 70) {
      y = height - 70
    }

    const line = `${index}. ${safe(t.cod)} · ${safe(t.nombre_solicitante)} · ${getClienteNombre(t)} · ${safe(t?.motocicleta?.placa)}`
    page.drawText(line.slice(0, 110), {
      x: 55,
      y,
      size: 9,
      font,
      color: gray
    })

    y -= 17
    index++
  }

  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height: 18,
    color: orange
  })
}

async function agregarSeparadorSolicitante(pdfDoc: PDFDocument, font: any, fontBold: any, traspaso: any) {
  const page = pdfDoc.addPage([612, 792])
  const blue = rgb(0.06, 0.22, 0.39)
  const gray = rgb(0.35, 0.38, 0.45)

  page.drawText('DOCUMENTOS DEL SOLICITANTE', {
    x: 60,
    y: 690,
    size: 24,
    font: fontBold,
    color: blue
  })

  page.drawText(safe(traspaso.nombre_solicitante), {
    x: 60,
    y: 650,
    size: 18,
    font: fontBold,
    color: gray
  })

  page.drawText(`Traspaso: ${safe(traspaso.cod)}`, {
    x: 60,
    y: 620,
    size: 12,
    font,
    color: gray
  })

  page.drawText(`Cliente: ${getClienteNombre(traspaso)}`, {
    x: 60,
    y: 600,
    size: 12,
    font,
    color: gray
  })

  page.drawText(`Moto: ${getMotoMarca(traspaso)} ${getMotoModelo(traspaso)} · Placa ${safe(traspaso?.motocicleta?.placa)}`, {
    x: 60,
    y: 580,
    size: 12,
    font,
    color: gray
  })
}

async function agregarDocumentosTraspaso(pdfDoc: PDFDocument, traspaso: any) {
  const docs = [
    { label: 'Identidad', path: traspaso.url_identidad },
    { label: 'RTN / IP800', path: traspaso.url_rtn },
    { label: 'Comprobante de domicilio', path: traspaso.url_domicilio },
    { label: 'Boleta de matrícula', path: traspaso.url_boleta },
  ]

  for (const doc of docs) {
    if (!doc.path) continue

    try {
      const url = await useUi.leerDocumentoS3(doc.path)
      if (!url) continue

      const bytes = await fetch(url).then(res => res.arrayBuffer())

      if (isPdfPath(doc.path)) {
        await agregarPdfBytes(pdfDoc, bytes)
      } else {
        await agregarImageBytes(pdfDoc, bytes, doc.path)
      }
    } catch (error) {
      console.error(`No se pudo agregar documento ${doc.label}`, error)
    }
  }
}

async function agregarPdfBytes(destPdf: PDFDocument, sourceBytes: ArrayBuffer | Uint8Array) {
  const srcPdf = await PDFDocument.load(sourceBytes)
  const copiedPages = await destPdf.copyPages(srcPdf, srcPdf.getPageIndices())

  copiedPages.forEach((page) => {
    destPdf.addPage(page)
  })
}

async function agregarImageBytes(destPdf: PDFDocument, bytes: ArrayBuffer | Uint8Array, path: string) {
  const lower = String(path).toLowerCase()
  const img = lower.includes('.png')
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
  window.open(url, '_blank')
}

function safe(value: any): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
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
    departamento: safe(coloniaObj?.ciudade?.municipio?.departamento?.nombre),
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

function formatFechaLarga(value: Date) {
  return new Intl.DateTimeFormat('es-HN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(value)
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
