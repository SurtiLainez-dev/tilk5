
import {
    defineEventHandler,
    getQuery,
    createError,
    setHeader
} from 'h3'

export default defineEventHandler(async (event) => {
    const { url } = getQuery(event)

    if (typeof url !== 'string' || !url) {
        throw createError({
            statusCode: 400,
            statusMessage: 'URL requerida'
        })
    }

    let parsed: URL

    try {
        parsed = new URL(url)
    } catch {
        throw createError({
            statusCode: 400,
            statusMessage: 'URL inválida'
        })
    }

    if (
        parsed.protocol !== 'https:' ||
        parsed.hostname !== 'ign-surti.nyc3.digitaloceanspaces.com' ||
        parsed.port !== '' ||
        parsed.username !== '' ||
        parsed.password !== '' ||
        !parsed.pathname.startsWith('/inventario/articulos/fotos-modelos/')
    ) {
        throw createError({
            statusCode: 403,
            statusMessage: 'Imagen no autorizada'
        })
    }

    try {
        const response = await fetch(parsed.href, {
            redirect: 'error'
        })

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
        }

        const tipo = (response.headers.get('content-type') || '')
            .split(';')[0]
            .trim()
            .toLowerCase()

        if (!['image/png', 'image/jpeg', 'image/webp'].includes(tipo)) {
            throw createError({
                statusCode: 415,
                statusMessage: 'Formato no permitido'
            })
        }

        const maxBytes = 15 * 1024 * 1024
        const declarado = Number(response.headers.get('content-length') || 0)

        if (declarado > maxBytes) {
            throw createError({
                statusCode: 413,
                statusMessage: 'Imagen demasiado grande'
            })
        }

        const buffer = await response.arrayBuffer()

        if (buffer.byteLength > maxBytes) {
            throw createError({
                statusCode: 413,
                statusMessage: 'Imagen demasiado grande'
            })
        }

        setHeader(event, 'Content-Type', tipo)
        setHeader(event, 'Cache-Control', 'public, max-age=3600')
        setHeader(event, 'X-Content-Type-Options', 'nosniff')

        return new Uint8Array(buffer)
    } catch (e: any) {
        if (e?.statusCode) throw e

        throw createError({
            statusCode: 502,
            statusMessage: 'No se pudo leer la fotografía'
        })
    }
})
