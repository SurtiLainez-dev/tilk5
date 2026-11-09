
import {
    createError,
    deleteCookie,
    getCookie,
    getHeader,
    getRequestURL,
    setCookie,
    setResponseHeader,
    type H3Event
} from 'h3'

export const TILK_COOKIE = 'tilk_refresh'

export interface TilkLaravelResponse {
    success: {
        token: string
        expires_in?: number
    }
    refresh_token?: string
    is_admin?: boolean,
    session_expires_at?: string
    user?: {
        id: number
        usuario: string
        email: string
        tipo_usuario_id: number
    }
    modulos?: any[]
    permisos?: any
    inicios?: any
    contactos?: any
    impuesto?: any
}

export function noCache(event: H3Event) {
    setResponseHeader(
        event,
        'Cache-Control',
        'no-store, private'
    )

    setResponseHeader(
        event,
        'Pragma',
        'no-cache'
    )
}

export function getTilkConfig() {
    const config = useRuntimeConfig()

    const apiBase = String(
        config.tilkLaravelApiBase || ''
    ).replace(/\/+$/, '')

    const appOrigin = String(
        config.tilkAppOrigin || ''
    ).replace(/\/+$/, '')

    if (!apiBase || !appOrigin) {
        throw createError({
            statusCode: 500,
            statusMessage: 'Configuracion TILK incompleta'
        })
    }

    return {
        apiBase,
        appOrigin
    }
}

export function checkTilkOrigin(event: H3Event) {
    const { appOrigin } = getTilkConfig()

    const origin = getHeader(event, 'origin')
    const fetchSite = getHeader(
        event,
        'sec-fetch-site'
    )

    if (
        fetchSite &&
        fetchSite !== 'same-origin' &&
        fetchSite !== 'none'
    ) {
        throw createError({
            statusCode: 403,
            statusMessage: 'Origen no autorizado'
        })
    }

    if (!origin && fetchSite !== 'same-origin') {
        throw createError({
            statusCode: 403,
            statusMessage: 'Origen requerido'
        })
    }

    if (origin && origin !== appOrigin) {
        throw createError({
            statusCode: 403,
            statusMessage: 'Origen no autorizado'
        })
    }

    const requestUrl = getRequestURL(event)

    if (
        !requestUrl.pathname.startsWith(
            '/api/auth/session/'
        )
    ) {
        throw createError({
            statusCode: 403,
            statusMessage: 'Ruta no autorizada'
        })
    }
}

export function requireJson(event: H3Event) {
    const contentType = String(
        getHeader(event, 'content-type') || ''
    ).toLowerCase()

    if (
        !contentType.startsWith('application/json')
    ) {
        throw createError({
            statusCode: 415,
            statusMessage:
                'Se requiere application/json'
        })
    }
}

export function getRefreshCookie(
    event: H3Event
) {
    return getCookie(
        event,
        TILK_COOKIE
    ) || null
}

export function saveRefreshCookie(
    event: H3Event,
    refreshToken: string
) {
    const { appOrigin } = getTilkConfig()

    setCookie(
        event,
        TILK_COOKIE,
        refreshToken,
        {
            httpOnly: true,
            secure: appOrigin.startsWith('https://'),
            sameSite: 'strict',
            path: '/api/auth/session',
            maxAge: 8 * 60 * 60
        }
    )
}

export function clearRefreshCookie(
    event: H3Event
) {
    const { appOrigin } = getTilkConfig()

    deleteCookie(
        event,
        TILK_COOKIE,
        {
            httpOnly: true,
            secure: appOrigin.startsWith('https://'),
            sameSite: 'strict',
            path: '/api/auth/session'
        }
    )
}

export async function tilkLaravelRequest<T>(
    path: string,
    options: {
        method?: 'GET' | 'POST'
        body?: Record<string, unknown>
        token?: string
    } = {}
): Promise<T> {
    const { apiBase } = getTilkConfig()

    const url = `${apiBase}/${path.replace(/^\/+/, '')}`

    const headers: Record<string, string> = {
        Accept: 'application/json'
    }

    if (options.token) {
        headers.Authorization =
            `Bearer ${options.token}`
    }

    try {
        return await $fetch<T>(url, {
            method: options.method || 'GET',
            headers,
            body: options.body,
            timeout: 15000,
            retry: 0
        })
    } catch (error: any) {
        const status = Number(
            error?.response?.status ||
            error?.statusCode ||
            502
        )

        const laravelData =
            error?.response?._data ||
            error?.data ||
            null

        // Diagnostico solamente en desarrollo.
        // No registrar credenciales ni tokens.
        if (import.meta.dev) {
            console.error(
                '[TILK AUTH] Error Laravel:',
                {
                    url,
                    status,
                    message: error?.message,
                    laravelMessage:
                    laravelData?.message,
                    laravelException:
                    laravelData?.exception,
                    laravelFile:
                    laravelData?.file,
                    laravelLine:
                    laravelData?.line,
                    connectionError:
                    error?.cause?.message
                }
            )
        }

        const safeStatus =
            [400, 401, 403, 404, 422, 429].includes(
                status
            )
                ? status
                : 502

        let statusMessage =
            'Error de comunicacion con Laravel'

        if (safeStatus === 400) {
            statusMessage = 'Solicitud invalida'
        } else if (safeStatus === 401) {
            statusMessage =
                'Credenciales incorrectas o sesion invalida'
        } else if (safeStatus === 403) {
            statusMessage = 'Acceso denegado'
        } else if (safeStatus === 404) {
            statusMessage =
                'Endpoint Laravel no encontrado'
        } else if (safeStatus === 422) {
            statusMessage = 'Datos invalidos'
        } else if (safeStatus === 429) {
            statusMessage =
                'Demasiadas solicitudes'
        }

        throw createError({
            statusCode: safeStatus,
            statusMessage
        })
    }
}

export function publicSessionResponse(
    data: TilkLaravelResponse
) {
    // El refresh token nunca debe enviarse
    // al navegador mediante JSON.
    return {
        success: data.success,

        session_expires_at:
        data.session_expires_at,
        is_admin: data.is_admin,

        ...(data.user
            ? { user: data.user }
            : {}),

        ...(data.modulos !== undefined
            ? { modulos: data.modulos }
            : {}),

        ...(data.permisos !== undefined
            ? { permisos: data.permisos }
            : {}),

        ...(data.inicios !== undefined
            ? { inicios: data.inicios }
            : {}),

        ...(data.contactos !== undefined
            ? { contactos: data.contactos }
            : {}),

        ...(data.impuesto !== undefined
            ? { impuesto: data.impuesto }
            : {})
    }
}
