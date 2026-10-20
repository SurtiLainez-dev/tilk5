
import { ref } from 'vue'
import QRCode from 'qrcode'

export interface FotoDiseno {
    url?: string | null
    isPrincipal?: boolean | number | null
    is_principal?: boolean | number | null
}

export interface PlanDiseno {
    id?: number
    nombre?: string | null
    nombre_plan?: string | null
    tipo_venta?: string | null
    tipo_calculo?: string | null
    necesario_sdc?: boolean | number | null
    precio_final?: number | string | null
    precio_contado_promo?: number | string | null
    precio_promocional?: number | string | null
    descuento_monto?: number | string | null
    descuento_porcentaje?: number | string | null
    [key: string]: unknown
}

export interface DatosDisenoNatural {
    articulo: {
        slug: string
        nombre_articulo: string
        codigo_sistema: string
        modelo?: string | null
        marca?: { nombre?: string | null } | null
    }
    fotos: FotoDiseno[]
    precio?: {
        precio_contado?: number | string | null
    } | null
    planes: {
        todos: PlanDiseno[]
    }
}

const WIDTH = 1536
const HEIGHT = 1024

const C = {
    orange: '#FF7900',
    orange2: '#FFAE00',
    orangeLight: '#FFCA36',
    navy: '#081E40',
    blue: '#1041C4',
    red: '#FF3025',
    gray: '#666A70',
    white: '#FFFFFF',
    pale: '#FFF2DC'
}

function num(v: unknown): number {
    if (v === null || v === undefined || v === '') return 0
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
}

function money(v: unknown): string {
    return `L ${num(v).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`
}

function text(
    ctx: CanvasRenderingContext2D,
    value: string,
    x: number,
    y: number,
    size: number,
    color = C.navy,
    weight = 800,
    align: CanvasTextAlign = 'left'
) {
    ctx.font = `${weight} ${size}px Arial, sans-serif`
    ctx.textAlign = align
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
}

function fitText(
    ctx: CanvasRenderingContext2D,
    value: string,
    maxWidth: number,
    size: number,
    minSize = 15,
    weight = 800
): number {
    let result = size

    while (result > minSize) {
        ctx.font = `${weight} ${result}px Arial, sans-serif`
        if (ctx.measureText(value).width <= maxWidth) break
        result--
    }

    return result
}

function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
    color: string
) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, radius)
    ctx.fillStyle = color
    ctx.fill()
}

function polygon(
    ctx: CanvasRenderingContext2D,
    points: Array<[number, number]>,
    color: string
) {
    if (!points.length) return

    ctx.beginPath()
    ctx.moveTo(points[0][0], points[0][1])

    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1])
    }

    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => resolve(img)
        img.onerror = () => reject(new Error(`No se pudo cargar la imagen: ${src}`))
        img.src = src
    })
}

function imageUrl(url: string): string {
    const parsed = new URL(url, window.location.origin)

    if (
        parsed.protocol === 'https:' &&
        parsed.hostname === 'ign-surti.nyc3.digitaloceanspaces.com'
    ) {
        return `/api/inventario/imagen?url=${encodeURIComponent(parsed.href)}`
    }

    return parsed.href
}

function contain(
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number
) {
    const scale = Math.min(
        w / image.naturalWidth,
        h / image.naturalHeight
    )

    const iw = image.naturalWidth * scale
    const ih = image.naturalHeight * scale

    ctx.drawImage(
        image,
        x + (w - iw) / 2,
        y + (h - ih) / 2,
        iw,
        ih
    )
}

function getMainPhoto(fotos: FotoDiseno[]): string | null {
    const principal = fotos.find(f =>
        Boolean(f.isPrincipal) || Boolean(f.is_principal)
    )

    return principal?.url || fotos.find(f => f.url)?.url || null
}

function isPromo(plan: PlanDiseno): boolean {
    const tipo = String(plan.tipo_venta || '').toUpperCase()
    const calculo = String(plan.tipo_calculo || '').toUpperCase()

    return (
        tipo === 'PROMOCION_CONTADO' ||
        calculo === 'PROMOCION_CONTADO' ||
        calculo === 'PROMOCION_PRECIO_CONTADO'
    )
}

function getPromoPrice(datos: DatosDisenoNatural): number | null {
    const regular = num(datos.precio?.precio_contado)

    const candidates = (datos.planes?.todos || [])
        .filter(isPromo)
        .map(plan => {
            const direct = num(
                plan.precio_contado_promo ??
                plan.precio_promocional ??
                plan.precio_final
            )

            if (direct > 0) return direct

            const discount = num(plan.descuento_monto)
            const percentage = num(plan.descuento_porcentaje)

            if (regular > 0 && discount > 0) return regular - discount
            if (regular > 0 && percentage > 0) {
                return regular * (1 - percentage / 100)
            }

            return 0
        })
        .filter(price => price > 0 && (regular <= 0 || price < regular))

    return candidates.length ? Math.min(...candidates) : null
}

function getOtherPlans(datos: DatosDisenoNatural): PlanDiseno[] {
    return (datos.planes?.todos || []).filter(plan => {
        if (isPromo(plan)) return false
        return String(plan.tipo_venta || '').toUpperCase() !== 'CONTADO'
    })
}

function getPlanName(plan: PlanDiseno): string {
    return String(plan.nombre || plan.nombre_plan || 'Plan de financiamiento')
}

function wrapText(
    ctx: CanvasRenderingContext2D,
    value: string,
    maxWidth: number,
    maxLines = 2
): string[] {
    const words = value.trim().split(/\s+/).filter(Boolean)
    const lines: string[] = []
    let current = ''

    for (const word of words) {
        const next = current ? `${current} ${word}` : word

        if (!current || ctx.measureText(next).width <= maxWidth) {
            current = next
        } else {
            lines.push(current)
            current = word
        }
    }

    if (current) lines.push(current)
    if (lines.length <= maxLines) return lines

    const visible = lines.slice(0, maxLines)
    let last = lines.slice(maxLines - 1).join(' ')

    while (last.length && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1)
    }

    visible[maxLines - 1] = `${last.trim()}…`
    return visible
}

function drawClock(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save()
    ctx.strokeStyle = C.navy
    ctx.lineWidth = 6
    ctx.lineCap = 'round'

    ctx.beginPath()
    ctx.arc(x, y, 34, 0, Math.PI * 2)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(x, y - 21)
    ctx.lineTo(x, y)
    ctx.lineTo(x - 15, y + 10)
    ctx.stroke()

    // Líneas de movimiento.
    for (let i = 0; i < 3; i++) {
        ctx.beginPath()
        ctx.moveTo(x - 57 - i * 5, y - 16 + i * 15)
        ctx.lineTo(x - 39, y - 16 + i * 15)
        ctx.stroke()
    }

    ctx.restore()
}

function drawCard(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save()
    ctx.strokeStyle = C.navy
    ctx.lineWidth = 5

    ctx.beginPath()
    ctx.roundRect(x - 44, y - 29, 88, 58, 8)
    ctx.stroke()

    ctx.fillStyle = C.navy
    ctx.fillRect(x - 41, y - 11, 82, 11)
    ctx.fillRect(x - 28, y + 13, 26, 5)

    ctx.restore()
}

function drawDiscount(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.18)

    roundRect(ctx, -64, -55, 128, 110, 24, C.red)

    ctx.fillStyle = '#FF6254'
    ctx.beginPath()
    ctx.arc(-43, -30, 13, 0, Math.PI * 2)
    ctx.fill()

    text(ctx, '%', 7, 32, 88, C.white, 900, 'center')

    ctx.strokeStyle = C.orange
    ctx.lineWidth = 6
    ctx.lineCap = 'round'

    for (const [x1, y1, x2, y2] of [
        [82, -32, 105, -48],
        [87, -3, 117, -3],
        [78, -60, 85, -83]
    ]) {
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
    }

    ctx.restore()
}

function drawCart(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save()
    ctx.strokeStyle = C.white
    ctx.fillStyle = C.white
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctx.beginPath()
    ctx.moveTo(x - 34, y - 26)
    ctx.lineTo(x - 24, y - 26)
    ctx.lineTo(x - 12, y + 13)
    ctx.lineTo(x + 26, y + 13)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(x - 20, y - 18)
    ctx.lineTo(x + 34, y - 18)
    ctx.lineTo(x + 25, y + 5)
    ctx.lineTo(x - 13, y + 5)
    ctx.stroke()

    for (const cx of [x - 5, x + 23]) {
        ctx.beginPath()
        ctx.arc(cx, y + 26, 5, 0, Math.PI * 2)
        ctx.fill()
    }

    ctx.restore()
}

function drawShield(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save()
    ctx.fillStyle = C.navy

    ctx.beginPath()
    ctx.moveTo(x, y - 14)
    ctx.lineTo(x + 13, y - 8)
    ctx.lineTo(x + 11, y + 9)
    ctx.lineTo(x, y + 18)
    ctx.lineTo(x - 11, y + 9)
    ctx.lineTo(x - 13, y - 8)
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = C.white
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x - 6, y + 1)
    ctx.lineTo(x - 1, y + 6)
    ctx.lineTo(x + 7, y - 4)
    ctx.stroke()

    ctx.restore()
}

function drawGlobe(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save()
    ctx.strokeStyle = C.navy
    ctx.lineWidth = 3

    ctx.beginPath()
    ctx.arc(x, y, 14, 0, Math.PI * 2)
    ctx.stroke()

    ctx.beginPath()
    ctx.ellipse(x, y, 6, 14, 0, 0, Math.PI * 2)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(x - 13, y)
    ctx.lineTo(x + 13, y)
    ctx.stroke()

    ctx.restore()
}

export function useDisenoNatural() {
    const generando = ref(false)
    const error = ref<string | null>(null)
    const imagenGenerada = ref<string | null>(null)

    async function generar(datos: DatosDisenoNatural): Promise<string> {
        generando.value = true
        error.value = null
        imagenGenerada.value = null

        try {
            if (typeof document === 'undefined') {
                throw new Error('El diseño debe generarse desde el navegador.')
            }

            const canvas = document.createElement('canvas')
            canvas.width = WIDTH
            canvas.height = HEIGHT

            const ctx = canvas.getContext('2d')
            if (!ctx) throw new Error('No se pudo iniciar Canvas.')

            const logo = await loadImage('/lainez-logo.png')

            const fotoUrl = getMainPhoto(datos.fotos || [])
            const foto = fotoUrl ? await loadImage(imageUrl(fotoUrl)) : null

            const cotizacionUrl =
                `https://surtilainez.com/articulo/` +
                `${encodeURIComponent(datos.articulo.slug)}/cotizacion`

            const qrData = await QRCode.toDataURL(cotizacionUrl, {
                width: 400,
                margin: 1,
                errorCorrectionLevel: 'H',
                color: {
                    dark: '#071D3D',
                    light: '#FFFFFF'
                }
            })

            const qrImage = await loadImage(qrData)

            // =====================================================
            // FONDO
            // =====================================================

            ctx.fillStyle = C.white
            ctx.fillRect(0, 0, WIDTH, HEIGHT)

            const background = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
            background.addColorStop(0, '#FFFFFF')
            background.addColorStop(0.55, '#FFFFFF')
            background.addColorStop(1, '#F1F3F6')

            ctx.fillStyle = background
            ctx.fillRect(0, 0, WIDTH, HEIGHT)

            // Figuras geométricas suaves.
            polygon(ctx, [
                [575, 190],
                [980, 185],
                [765, 470]
            ], 'rgba(236,239,244,0.30)')

            polygon(ctx, [
                [1010, 220],
                [1350, 270],
                [1160, 580]
            ], 'rgba(238,241,246,0.35)')

            polygon(ctx, [
                [400, 620],
                [750, 920],
                [480, 920]
            ], 'rgba(245,246,249,0.35)')

            // =====================================================
            // ENCABEZADO
            // =====================================================

            const orangeGradient = ctx.createLinearGradient(610, 0, WIDTH, 250)
            orangeGradient.addColorStop(0, '#FF7300')
            orangeGradient.addColorStop(0.5, '#FFB600')
            orangeGradient.addColorStop(1, '#FF8300')

            ctx.beginPath()
            ctx.moveTo(570, 0)
            ctx.lineTo(WIDTH, 0)
            ctx.lineTo(WIDTH, 235)
            ctx.lineTo(765, 180)
            ctx.quadraticCurveTo(660, 175, 615, 88)
            ctx.closePath()
            ctx.fillStyle = orangeGradient
            ctx.fill()

            // Diagonales laterales.
            const leftGradient = ctx.createLinearGradient(0, 250, 150, 370)
            leftGradient.addColorStop(0, C.orange)
            leftGradient.addColorStop(1, C.orange2)

            polygon(ctx, [
                [0, 190],
                [160, 330],
                [0, 445]
            ], leftGradient as unknown as string)

            polygon(ctx, [
                [0, 595],
                [165, 735],
                [0, 875]
            ], C.orange)

            // Logo corporativo.
            contain(ctx, logo, 58, 10, 485, 215)

            // Beneficios.
            drawClock(ctx, 940, 66)
            text(ctx, 'CRÉDITO APROBADO', 940, 139, 28, C.navy, 900, 'center')
            text(ctx, 'EN 30 MINUTOS', 940, 172, 28, C.navy, 900, 'center')

            ctx.fillStyle = '#C96900'
            ctx.fillRect(1138, 44, 2, 116)

            drawCard(ctx, 1320, 67)
            text(ctx, 'FLEXIBILIDAD', 1320, 139, 28, C.navy, 900, 'center')
            text(ctx, 'DE PAGOS', 1320, 172, 28, C.navy, 900, 'center')

            // =====================================================
            // FOTOGRAFÍA: GRANDE Y PROTAGONISTA
            // =====================================================

            if (foto) {
                const naturalRatio = foto.naturalWidth / foto.naturalHeight

                // Los artículos altos ocupan casi toda la altura.
                // Los horizontales usan todo el ancho disponible.
                const photoBox = naturalRatio < 0.85
                    ? { x: 48, y: 222, w: 470, h: 705 }
                    : { x: 32, y: 270, w: 490, h: 600 }

                contain(
                    ctx,
                    foto,
                    photoBox.x,
                    photoBox.y,
                    photoBox.w,
                    photoBox.h
                )
            } else {
                roundRect(ctx, 80, 310, 395, 500, 20, '#EDF0F4')
                text(ctx, 'SIN FOTOGRAFÍA', 277, 565, 24, C.gray, 700, 'center')
            }

            // =====================================================
            // INFORMACIÓN DEL ARTÍCULO
            // =====================================================

            const x = 527
            const contentWidth = 945

            const marca = String(
                datos.articulo.marca?.nombre || 'SIN MARCA'
            ).toUpperCase()

            text(
                ctx,
                marca,
                x,
                280,
                fitText(ctx, marca, contentWidth, 44, 24, 900),
                C.blue,
                900
            )

            const nombre = String(
                datos.articulo.nombre_articulo || ''
            ).toUpperCase()

            ctx.font = '900 43px Arial, sans-serif'
            const nombreLineas = wrapText(ctx, nombre, contentWidth, 2)

            const nombreSize = nombreLineas.length > 1 ? 37 : 43

            nombreLineas.forEach((line, i) => {
                text(
                    ctx,
                    line,
                    x,
                    340 + i * 42,
                    fitText(ctx, line, contentWidth, nombreSize, 22, 900),
                    '#081324',
                    900
                )
            })

            const codeY = nombreLineas.length > 1 ? 421 : 380

            text(
                ctx,
                `Código: ${datos.articulo.codigo_sistema}`,
                x,
                codeY,
                27,
                C.gray,
                600
            )

            // =====================================================
            // PRECIOS
            // =====================================================

            const regular = num(datos.precio?.precio_contado)
            const promo = getPromoPrice(datos)
            const hasPromo = promo !== null
            const finalPrice = hasPromo ? promo : regular

            const priceY = nombreLineas.length > 1 ? 442 : 405
            const priceH = 252

            const priceGradient = ctx.createLinearGradient(
                x,
                priceY,
                x + 950,
                priceY + priceH
            )

            priceGradient.addColorStop(0, '#FFF1D8')
            priceGradient.addColorStop(1, '#FFF5E7')

            roundRect(ctx, x, priceY, 950, priceH, 22, priceGradient as unknown as string)

            if (hasPromo) {
                text(
                    ctx,
                    'PRECIO REGULAR DE CONTADO',
                    x + 65,
                    priceY + 39,
                    27,
                    C.gray,
                    800
                )

                const oldPrice = money(regular)

                text(
                    ctx,
                    oldPrice,
                    x + 65,
                    priceY + 82,
                    39,
                    C.gray,
                    800
                )

                ctx.font = '800 39px Arial, sans-serif'
                const oldWidth = ctx.measureText(oldPrice).width

                ctx.strokeStyle = C.red
                ctx.lineWidth = 4
                ctx.beginPath()
                ctx.moveTo(x + 58, priceY + 68)
                ctx.lineTo(x + 72 + oldWidth, priceY + 68)
                ctx.stroke()

                roundRect(ctx, x + 55, priceY + 94, 410, 49, 14, C.orange)

                text(
                    ctx,
                    'PRECIO PROMOCIONAL',
                    x + 80,
                    priceY + 128,
                    29,
                    C.white,
                    900
                )

                drawDiscount(ctx, x + 785, priceY + 118)
            } else {
                text(
                    ctx,
                    'PRECIO DE CONTADO',
                    x + 65,
                    priceY + 55,
                    29,
                    C.gray,
                    800
                )
            }

            const finalPriceText = money(finalPrice)

            text(
                ctx,
                finalPriceText,
                x + 65,
                priceY + 220,
                fitText(ctx, finalPriceText, 770, 92, 48, 900),
                hasPromo ? C.red : C.navy,
                900
            )

            // =====================================================
            // PLANES Y QR
            // =====================================================

            const plans = getOtherPlans(datos)
            const plansY = priceY + priceH + 22

            // Título naranja.
            const titleWidth = 448

            roundRect(ctx, x, plansY, titleWidth, 54, 15, C.orange)

            const plansTitle = `${plans.length} ${
                plans.length === 1 ? 'PLAN DISPONIBLE' : 'PLANES DISPONIBLES'
            }`

            drawCard(ctx, x + 36, plansY + 27)

            text(
                ctx,
                plansTitle,
                x + 75,
                plansY + 37,
                fitText(ctx, plansTitle, 360, 27, 17, 900),
                C.white,
                900
            )

            // Filas compactas.
            const availableHeight = Math.max(0, 910 - (plansY + 64))
            const rowHeight = Math.min(
                49,
                Math.max(22, availableHeight / Math.max(plans.length, 1))
            )

            plans.forEach((plan, index) => {
                const rowY = plansY + 62 + index * rowHeight
                if (rowY + rowHeight > 915) return

                const actualH = Math.max(19, rowHeight - 4)

                roundRect(ctx, x, rowY, titleWidth, actualH, 12, '#EEF0F3')

                const circleR = Math.min(20, actualH * 0.42)

                ctx.beginPath()
                ctx.arc(
                    x + 26,
                    rowY + actualH / 2,
                    circleR,
                    0,
                    Math.PI * 2
                )
                ctx.fillStyle = C.orange
                ctx.fill()

                text(
                    ctx,
                    String(index + 1),
                    x + 26,
                    rowY + actualH / 2 + 7,
                    Math.min(22, actualH * 0.55),
                    C.white,
                    900,
                    'center'
                )

                const planName = getPlanName(plan)

                text(
                    ctx,
                    planName,
                    x + 62,
                    rowY + actualH / 2 + 8,
                    fitText(ctx, planName, 370, 23, 12, 800),
                    C.navy,
                    800
                )
            })

            // Separador.
            ctx.fillStyle = C.orange
            ctx.fillRect(x + 498, plansY + 5, 2, 235)

            // QR.
            const qrX = x + 540
            const qrY = plansY + 12

            roundRect(ctx, qrX, qrY, 216, 216, 15, C.white)

            ctx.strokeStyle = C.orange
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.roundRect(qrX, qrY, 216, 216, 15)
            ctx.stroke()

            ctx.drawImage(qrImage, qrX + 10, qrY + 10, 196, 196)

            text(ctx, 'ESCANEA', qrX + 235, qrY + 60, 25, C.navy, 900)
            text(ctx, 'Y COTIZA', qrX + 235, qrY + 90, 25, C.navy, 900)

            text(
                ctx,
                'surtilainez.com',
                qrX + 235,
                qrY + 139,
                17,
                C.gray,
                500
            )

            // =====================================================
            // PIE CORPORATIVO
            // =====================================================

            const footerY = 920

            ctx.fillStyle = C.orange
            ctx.fillRect(0, footerY, WIDTH, 3)

            const footerGradient = ctx.createLinearGradient(0, footerY, 600, HEIGHT)
            footerGradient.addColorStop(0, C.orange)
            footerGradient.addColorStop(1, C.orange2)

            ctx.beginPath()
            ctx.moveTo(0, footerY)
            ctx.lineTo(500, footerY)
            ctx.quadraticCurveTo(555, footerY, 582, footerY + 38)
            ctx.lineTo(630, HEIGHT)
            ctx.lineTo(0, HEIGHT)
            ctx.closePath()
            ctx.fillStyle = footerGradient
            ctx.fill()

            drawCart(ctx, 70, 970)

            text(ctx, 'TU HOGAR,', 127, 984, 30, C.white, 900)
            text(ctx, 'NUESTRA PASIÓN', 305, 984, 30, C.navy, 900)

            drawShield(ctx, 890, 971)

            text(
                ctx,
                'PRECIOS SUJETOS A VIGENCIA Y CONDICIONES',
                913,
                977,
                16,
                C.navy,
                700
            )

            ctx.fillStyle = '#B5BBC4'
            ctx.fillRect(1300, 951, 2, 42)

            drawGlobe(ctx, 1332, 970)

            text(
                ctx,
                'SURTILAINEZ.COM',
                1506,
                977,
                18,
                C.navy,
                900,
                'right'
            )

            // =====================================================
            // GENERAR PNG EN EL NAVEGADOR
            // =====================================================

            const png = canvas.toDataURL('image/png')
            imagenGenerada.value = png

            return png
        } catch (e: unknown) {
            error.value = e instanceof Error
                ? e.message
                : 'No se pudo generar el diseño.'

            throw e
        } finally {
            generando.value = false
        }
    }

    function descargar(codigo: string) {
        if (!imagenGenerada.value) return

        const enlace = document.createElement('a')
        enlace.href = imagenGenerada.value
        enlace.download = `promocion-natural-${codigo}.png`

        document.body.appendChild(enlace)
        enlace.click()
        enlace.remove()
    }

    return {
        generando,
        error,
        imagenGenerada,
        generar,
        descargar
    }
}
