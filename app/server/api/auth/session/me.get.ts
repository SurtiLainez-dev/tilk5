
import {
    createError,
    defineEventHandler,
    getHeader
} from 'h3'

import {
    noCache,
    tilkLaravelRequest
} from "@app/utils/tilkAuth";

export default defineEventHandler(async (event) => {
    noCache(event)

    const authorization = String(
        getHeader(event, 'authorization') || ''
    )

    const match = authorization.match(
        /^Bearer\s+(.+)$/i
    )

    if (!match) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Access token requerido'
        })
    }

    const token = match[1].trim()

    if (!token || token.length > 8192) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Access token invalido'
        })
    }

    const data = await tilkLaravelRequest<{
        user: {
            id: number
            usuario: string
            email?: string
            tipo_usuario_id?: number
        }
        modulos?: any[]
        permisos?: any
        inicios?: any
        contactos?: any
        impuesto?: any
    }>('auth/session/me', {
        method: 'GET',
        token
    })

    return data
})
