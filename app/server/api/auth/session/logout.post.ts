
import {
    defineEventHandler,
    createError
} from 'h3'

import {
    checkTilkOrigin,
    noCache,
    getRefreshCookie,
    clearRefreshCookie,
    tilkLaravelRequest
} from '@app/utils/tilkAuth'

export default defineEventHandler(async (event) => {

    const inicio = Date.now()

    console.log('[NITRO LOGOUT] 01 - Solicitud recibida de logout', {
        method: event.method,
        path: event.path,
        timestamp: new Date().toISOString()
    })

    noCache(event)

    console.log('[NITRO LOGOUT] 02 - Validando origen')

    try {
        checkTilkOrigin(event)

        console.log('[NITRO LOGOUT] 03 - Origen validado')
    } catch (error: any) {
        console.error('[NITRO LOGOUT] ERROR - Origen rechazado', {
            statusCode: error?.statusCode ?? null,
            statusMessage: error?.statusMessage ?? null,
            message: error?.message ?? null
        })

        throw error
    }

    console.log('[NITRO LOGOUT] 04 - Buscando cookie tilk_refresh')

    const refreshToken = getRefreshCookie(event)

    console.log('[NITRO LOGOUT] 05 - Estado de cookie', {
        cookiePresente: !!refreshToken,
        longitudCookie: refreshToken?.length ?? 0
    })

    if (!refreshToken) {
        console.warn(
            '[NITRO LOGOUT] ERROR - No existe cookie de sesión'
        )

        throw createError({
            statusCode: 401,
            statusMessage: 'No existe una sesión para cerrar'
        })
    }

    try {
        console.log(
            '[NITRO LOGOUT] 06 - Enviando solicitud a Laravel',
            {
                endpoint: 'auth/session/logout',
                method: 'POST',
                refreshTokenPresente: true
            }
        )

        const response = await tilkLaravelRequest(
            'auth/session/logout',
            {
                method: 'POST',
                body: {
                    refresh_token: refreshToken
                }
            }
        )

        console.log(
            '[NITRO LOGOUT] 07 - Laravel respondió correctamente',
            {
                respuestaRecibida: response !== undefined,
                duracionMs: Date.now() - inicio
            }
        )

        console.log(
            '[NITRO LOGOUT] 08 - Eliminando cookie tilk_refresh'
        )

        // Solo eliminar después de que Laravel
        // confirme la revocación de la sesión.
        clearRefreshCookie(event)

        console.log(
            '[NITRO LOGOUT] 09 - Cookie eliminada',
            {
                duracionMs: Date.now() - inicio
            }
        )

        console.log(
            '[NITRO LOGOUT] 10 - Cierre de sesión completado'
        )

        return {
            success: true,
            message: 'Sesión cerrada correctamente'
        }

    } catch (error: any) {

        console.error(
            '[NITRO LOGOUT] ERROR - Falló el cierre de sesión',
            {
                statusCode: error?.statusCode ?? null,
                statusMessage: error?.statusMessage ?? null,
                message: error?.message ?? null,
                duracionMs: Date.now() - inicio
            }
        )

        console.warn(
            '[NITRO LOGOUT] La cookie se conserva porque Laravel no confirmó el cierre'
        )

        // No eliminar la cookie si Laravel falla.
        throw error
    }
})
