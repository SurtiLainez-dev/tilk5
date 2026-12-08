import { assertBrowserBinding, bindBrowserAccess, saveBrowserBinding, verifyBrowserProof } from '@app/utils/tilkBrowserProof.server'

import {
    createError,
    readBody,
    defineEventHandler
} from 'h3'

import {
    checkTilkOrigin,
    noCache,
    getRefreshCookie,
    saveRefreshCookie,
    clearRefreshCookie,
    tilkLaravelRequest,
    publicSessionResponse,
    type TilkLaravelResponse
} from '@app/utils/tilkAuth'

export default defineEventHandler(async (event) => {

    const inicio = Date.now()

    console.log('[TILK REFRESH] 01 - Solicitud recibida', {
        method: event.method,
        url: event.path,
        timestamp: new Date().toISOString()
    })

    noCache(event)

    console.log('[TILK REFRESH] 02 - Validando origen')

    try {
        checkTilkOrigin(event)

        console.log('[TILK REFRESH] 03 - Origen validado')
    } catch (error: any) {
        console.error('[TILK REFRESH] ERROR - Origen rechazado', {
            statusCode: error?.statusCode,
            statusMessage: error?.statusMessage,
            message: error?.message
        })

        throw error
    }

    console.log('[TILK REFRESH] 04 - Buscando cookie tilk_refresh')

    const refreshToken = getRefreshCookie(event)

    console.log('[TILK REFRESH] 05 - Estado de cookie', {
        cookiePresente: !!refreshToken,
        longitud: refreshToken?.length ?? 0
    })

    if (!refreshToken) {
        console.warn(
            '[TILK REFRESH] ERROR - No existe cookie de renovación'
        )

        throw createError({
            statusCode: 401,
            statusMessage:
                'No existe una sesion para renovar'
        })
    }

    const proof = await verifyBrowserProof(event, useRuntimeConfig().public.tilkBrowserAccessRequired ? (await readBody(event))?.navegador : undefined)
    assertBrowserBinding(event, refreshToken, proof)

    try {
        console.log(
            '[TILK REFRESH] 06 - Enviando solicitud a Laravel',
            {
                endpoint: 'auth/session/refresh',
                method: 'POST',
                refreshTokenPresente: true
            }
        )

        const data =
            await tilkLaravelRequest<TilkLaravelResponse>(
                'auth/session/refresh',
                {
                    method: 'POST',
                    body: {
                        refresh_token: refreshToken
                    }
                }
            )

        console.log(
            '[TILK REFRESH] 07 - Laravel respondió',
            {
                respuestaPresente: !!data,
                accessTokenPresente: !!data?.success?.token,
                nuevoRefreshTokenPresente: !!data?.refresh_token,
                expiresIn: data?.success?.expires_in,
                sessionExpiresAt: data?.session_expires_at
            }
        )

        if (
            !data?.success?.token ||
            !data?.refresh_token
        ) {
            console.error(
                '[TILK REFRESH] ERROR - Respuesta incompleta de Laravel',
                {
                    accessTokenPresente:
                        !!data?.success?.token,
                    refreshTokenPresente:
                        !!data?.refresh_token
                }
            )

            throw createError({
                statusCode: 502,
                statusMessage:
                    'Respuesta de renovacion incompleta'
            })
        }

        await bindBrowserAccess(data.success.token, proof)
        console.log(
            '[TILK REFRESH] 08 - Guardando nueva cookie'
        )

        saveRefreshCookie(
            event,
            data.refresh_token
        )

        saveBrowserBinding(event, data.refresh_token, proof)
        console.log(
            '[TILK REFRESH] 09 - Nueva cookie guardada',
            {
                duracionMs: Date.now() - inicio
            }
        )

        const respuestaPublica = publicSessionResponse(data)

        console.log(
            '[TILK REFRESH] 10 - Renovación completada',
            {
                accessTokenPresente:
                    !!respuestaPublica?.success?.token,
                duracionMs: Date.now() - inicio
            }
        )

        return respuestaPublica

    } catch (error: any) {

        console.error(
            '[TILK REFRESH] ERROR - Falló la renovación',
            {
                statusCode: error?.statusCode ?? null,
                statusMessage: error?.statusMessage ?? null,
                message: error?.message ?? null,
                duracionMs: Date.now() - inicio
            }
        )

        // Una respuesta definitiva de sesión inválida
        // permite limpiar la cookie.
        // No hacerlo ante errores temporales del servidor.
        if (
            error?.statusCode === 401 ||
            error?.statusCode === 403
        ) {
            console.warn(
                '[TILK REFRESH] 11 - Eliminando cookie por sesión inválida',
                {
                    statusCode: error.statusCode
                }
            )

            clearRefreshCookie(event)

            console.log(
                '[TILK REFRESH] 12 - Cookie eliminada'
            )
        } else {
            console.log(
                '[TILK REFRESH] 11 - Conservando cookie',
                {
                    motivo:
                        'Error temporal o no relacionado con sesión inválida'
                }
            )
        }

        throw error
    }
})
