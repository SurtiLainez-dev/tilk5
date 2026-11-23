
// @ts-ignore
import { ref, computed, onBeforeUnmount } from 'vue'
// @ts-ignore
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib'

export interface PaginaEscaneada {
    id: string
    blob: Blob
    url: string
}

export interface OpcionesPdfEscaner {
    nombreArchivo?: string
    marcaAgua?: string
}

export function useDocumentoEscaner() {
    const paginas = ref<PaginaEscaneada[]>([])
    const procesando = ref(false)

    const cantidadPaginas = computed(() => paginas.value.length)

    let contador = 0

    function agregarPagina(blob: Blob) {
        if (!blob.type.startsWith('image/')) {
            throw new Error('El archivo debe ser una imagen.')
        }

        const pagina: PaginaEscaneada = {
            id: `pagina-${++contador}`,
            blob,
            url: URL.createObjectURL(blob),
        }

        paginas.value.push(pagina)

        return pagina
    }

    function eliminarPagina(id: string) {
        const indice = paginas.value.findIndex(p => p.id === id)

        if (indice === -1) return

        URL.revokeObjectURL(paginas.value[indice]!.url)
        paginas.value.splice(indice, 1)
    }

    function moverPagina(indice: number, desplazamiento: number) {
        const destino = indice + desplazamiento

        if (
            indice < 0 ||
            destino < 0 ||
            destino >= paginas.value.length
        ) return

        const [pagina] = paginas.value.splice(indice, 1)

        if (pagina) {
            paginas.value.splice(destino, 0, pagina)
        }
    }

    function limpiarPaginas() {
        paginas.value.forEach(p => URL.revokeObjectURL(p.url))
        paginas.value = []
    }

    async function generarPdf(
        opciones: OpcionesPdfEscaner = {},
    ): Promise<File> {
        if (!paginas.value.length) {
            throw new Error('Agrega al menos una fotografía.')
        }

        if (procesando.value) {
            throw new Error('Ya se está generando un documento.')
        }

        procesando.value = true

        try {
            const pdf = await PDFDocument.create()

            const fuente = await pdf.embedFont(
                StandardFonts.HelveticaBold,
            )

            const marca =
                opciones.marcaAgua ?? 'Escaneada por Tilk Cloud'

            for (const pagina of paginas.value) {
                const bytes = new Uint8Array(
                    await pagina.blob.arrayBuffer(),
                )

                const imagen = pagina.blob.type === 'image/png'
                    ? await pdf.embedPng(bytes)
                    : await pdf.embedJpg(bytes)

                const vertical = imagen.height >= imagen.width

                const anchoHoja = vertical ? 595.28 : 841.89
                const altoHoja = vertical ? 841.89 : 595.28

                const hoja = pdf.addPage([anchoHoja, altoHoja])

                const margen = 24
                const pie = 32

                const escala = Math.min(
                    (anchoHoja - margen * 2) / imagen.width,
                    (altoHoja - margen * 2 - pie) / imagen.height,
                )

                const ancho = imagen.width * escala
                const alto = imagen.height * escala

                hoja.drawImage(imagen, {
                    x: (anchoHoja - ancho) / 2,
                    y: pie + (altoHoja - pie - alto) / 2,
                    width: ancho,
                    height: alto,
                })

                if (marca.trim()) {
                    const texto = marca.replace(/[^\x20-\x7E]/g, '')

                    const tamano = Math.min(
                        28,
                        Math.max(
                            12,
                            anchoHoja / Math.max(18, texto.length * 0.75),
                        ),
                    )

                    hoja.drawText(texto, {
                        x: margen + 30,
                        y: altoHoja / 2,
                        size: tamano,
                        font: fuente,
                        color: rgb(0.12, 0.31, 0.58),
                        opacity: 0.22,
                        rotate: degrees(30),
                    })

                    hoja.drawText(texto, {
                        x: margen,
                        y: 12,
                        size: 9,
                        font: fuente,
                        color: rgb(0.38, 0.43, 0.50),
                    })
                }
            }

            const pdfBytes = await pdf.save()

            const nombreBase = (
                opciones.nombreArchivo || 'documento-escaneado'
            )
                .replace(/\.pdf$/i, '')
                .replace(/[^a-zA-Z0-9_-]/g, '-')

            return new File(
                [new Uint8Array(pdfBytes)],
                `${nombreBase}-${Date.now()}.pdf`,
                { type: 'application/pdf' },
            )
        } finally {
            procesando.value = false
        }
    }

    onBeforeUnmount(limpiarPaginas)

    return {
        paginas,
        cantidadPaginas,
        procesando,
        agregarPagina,
        eliminarPagina,
        moverPagina,
        limpiarPaginas,
        generarPdf,
    }
}
