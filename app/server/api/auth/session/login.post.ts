
import {
    createError,
    defineEventHandler,
    readBody
} from 'h3'

import {
    checkTilkOrigin,
    requireJson,
    noCache,
    saveRefreshCookie,
    clearRefreshCookie,
    tilkLaravelRequest,
    publicSessionResponse,
    type TilkLaravelResponse
} from "@app/utils/tilkAuth";

export default defineEventHandler(async (event) => {
    noCache(event)
    checkTilkOrigin(event)
    requireJson(event)

    const body = await readBody(event)

    const email = String(
        body?.email || ''
    ).trim()

    const password = String(
        body?.password || ''
    )

    if (!email || !password) {
        throw createError({
            statusCode: 422,
            statusMessage:
                'Email y contraseña requeridos'
        })
    }

    if (
        email.length > 254 ||
        password.length > 1024
    ) {
        throw createError({
            statusCode: 422,
            statusMessage: 'Datos invalidos'
        })
    }

    // Eliminar una cookie anterior, si existe.
    clearRefreshCookie(event)

    const data =
        await tilkLaravelRequest<TilkLaravelResponse>(
            'auth/session/login',
            {
                method: 'POST',
                body: {
                    email,
                    password
                }
            }
        )

    if (
        !data?.success?.token ||
        !data?.refresh_token ||
        !data?.user
    ) {
        throw createError({
            statusCode: 502,
            statusMessage:
                'Respuesta de autenticacion incompleta'
        })
    }

    // Guardar el refresh token exclusivamente
    // en una cookie HttpOnly.
    saveRefreshCookie(
        event,
        data.refresh_token
    )

    // Nunca enviar refresh_token en el JSON.
    return publicSessionResponse(data)
})
