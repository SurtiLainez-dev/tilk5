import { createHash, timingSafeEqual } from 'node:crypto'
import { createError, defineEventHandler, getRequestHeader, getRequestURL, sendRedirect, setResponseHeader } from 'h3'

const protegidas = new Set([
    '/', '/login', '/api/dispositivo/acceso', '/api/auth/session/login', '/api/auth/session/refresh',
])

const huella = (value: string) => createHash('sha256').update(value).digest()
const loopback = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

export default defineEventHandler((event) => {
    const { pathname, hostname } = getRequestURL(event, { xForwardedHost: false })
    const ruta = pathname.replace(/\/+$/, '') || '/'
    if (!protegidas.has(ruta)) return

    const config = useRuntimeConfig(event)
    const secreto = String(config.tilkDeviceAccessProxySecret || '')
    if (!config.public.tilkBrowserAccessRequired && !secreto) return

    setResponseHeader(event, 'Cache-Control', 'no-store')
    if (import.meta.dev && ['localhost', '127.0.0.1', '[::1]'].includes(hostname)) {
        const socket = event.node.req.socket
        // El proxy de desarrollo de Nitro puede entregar la petición por IPC.
        const ipc = !socket.remoteAddress && !socket.localAddress && !socket.remotePort
            && socket.readable && socket.writable && Object.keys(socket.address() || {}).length === 0
        const ip = ipc ? getRequestHeader(event, 'x-forwarded-for') : socket.remoteAddress
        if (ip && loopback.has(ip)) return
    }

    const verificado = getRequestHeader(event, 'x-tilk-acceso-portal')
    if (secreto.length >= 32 && verificado && verificado.length <= 256
        && timingSafeEqual(huella(secreto), huella(verificado))) {
        return
    }

    if (event.method === 'GET' && (ruta === '/' || ruta === '/login')) {
        return sendRedirect(event, '/dispositivo-no-registrado')
    }
    throw createError({ statusCode: 403, statusMessage: 'Dispositivo no registrado o no autorizado' })
})
