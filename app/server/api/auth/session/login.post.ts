import { bindBrowserAccess, saveBrowserBinding, verifyBrowserProof } from '@app/utils/tilkBrowserProof.server'

import {
    createError,
    defineEventHandler,
    readBody,
} from 'h3'

import { randomUUID } from 'node:crypto'

import {
    checkTilkOrigin,
    requireJson,
    noCache,
    saveRefreshCookie,
    clearRefreshCookie,
    tilkLaravelRequest,
    publicSessionResponse,
    type TilkLaravelResponse,
} from '@app/utils/tilkAuth'

export default defineEventHandler(async (event) => {
    const inicio = Date.now()
    const solicitudId = randomUUID().slice(0, 8)
    const prefijo = `[TILK LOGIN:${solicitudId}]`

    let paso = 'INICIO'

    const log = (
        mensaje: string,
        datos?: Record<string, unknown>,
    ) => {
        console.log(
            `${prefijo} ${mensaje}`,
            datos
                ? JSON.stringify(datos)
                : '',
        )
    }

    const logError = (
        mensaje: string,
        error: unknown,
    ) => {
        const err = error instanceof Error
            ? error
            : new Error(String(error))

        const detalles = error as {
            statusCode?: number
            status?: number
            statusMessage?: string
            code?: string
            cause?: unknown
            response?: {
                status?: number
                statusText?: string
            }
        }

        const causa = detalles?.cause

        console.error(
            `${prefijo} ${mensaje}`,
            JSON.stringify({
                paso,
                nombre: err.name,
                mensaje: err.message,
                statusCode: detalles?.statusCode ?? null,
                status: detalles?.status ?? null,
                statusMessage:
                    detalles?.statusMessage ?? null,
                codigo_error: detalles?.code ?? null,
                respuesta_http:
                    detalles?.response?.status ?? null,
                causa: causa instanceof Error
                    ? {
                        nombre: causa.name,
                        mensaje: causa.message,
                        codigo: (
                            causa as Error & {
                                code?: string
                            }
                        ).code ?? null,
                    }
                    : null,
                duracion_ms: Date.now() - inicio,
            }),
        )

        if (err.stack) {
            console.error(
                `${prefijo} STACK:`,
                err.stack,
            )
        }
    }

    log('INICIO', {
        metodo: event.method,
        ruta: event.path,
        fecha: new Date().toISOString(),
    })

    try {
        // ==========================================
        // PASO 1: CONFIGURAR NO CACHE
        // ==========================================

        paso = 'NO_CACHE'

        log('PASO 1: Configurando noCache')

        try {
            noCache(event)

            log('PASO 1 OK')
        } catch (error) {
            logError(
                'PASO 1 ERROR: noCache',
                error,
            )

            throw error
        }

        // ==========================================
        // PASO 2: VALIDAR ORIGEN
        // ==========================================

        paso = 'VALIDAR_ORIGEN'

        log('PASO 2: Validando origen', {
            origin_presente: Boolean(
                event.node.req.headers.origin,
            ),
            referer_presente: Boolean(
                event.node.req.headers.referer,
            ),
        })

        try {
            checkTilkOrigin(event)

            log('PASO 2 OK: Origen permitido')
        } catch (error) {
            logError(
                'PASO 2 ERROR: Origen rechazado',
                error,
            )

            throw error
        }

        // ==========================================
        // PASO 3: VALIDAR CONTENT TYPE
        // ==========================================

        paso = 'VALIDAR_JSON'

        log('PASO 3: Validando Content-Type', {
            content_type:
                event.node.req.headers['content-type']
                ?? null,
        })

        try {
            requireJson(event)

            log('PASO 3 OK: Content-Type válido')
        } catch (error) {
            logError(
                'PASO 3 ERROR: Content-Type inválido',
                error,
            )

            throw error
        }

        // ==========================================
        // PASO 4: LEER BODY
        // ==========================================

        paso = 'LEER_BODY'

        log('PASO 4: Leyendo body')

        let body: unknown

        try {
            body = await readBody(event)

            log('PASO 4 OK: Body recibido', {
                es_objeto:
                    typeof body === 'object' &&
                    body !== null,
                tiene_email: Boolean(
                    (body as Record<string, unknown>)
                        ?.email,
                ),
                tiene_password: Boolean(
                    (body as Record<string, unknown>)
                        ?.password,
                ),
            })
        } catch (error) {
            logError(
                'PASO 4 ERROR: No se pudo leer el body',
                error,
            )

            throw error
        }

        // ==========================================
        // PASO 5: VALIDAR CREDENCIALES
        // ==========================================

        paso = 'VALIDAR_CREDENCIALES'

        log('PASO 5: Validando credenciales')

        const datos = body as {
            email?: unknown
            password?: unknown
        } | null

        const email = String(
            datos?.email || '',
        ).trim()

        const password = String(
            datos?.password || '',
        )

        if (!email || !password) {
            log('PASO 5 ERROR: Credenciales vacías', {
                email_presente: Boolean(email),
                password_presente: Boolean(password),
            })

            throw createError({
                statusCode: 422,
                statusMessage:
                    'Email y contraseña requeridos',
            })
        }

        if (
            email.length > 254 ||
            password.length > 1024
        ) {
            log('PASO 5 ERROR: Longitud inválida', {
                email_longitud: email.length,
                password_longitud: password.length,
            })

            throw createError({
                statusCode: 422,
                statusMessage: 'Datos invalidos',
            })
        }

        log('PASO 5 OK: Credenciales válidas', {
            email_longitud: email.length,
            password_presente: true,
        })

        // ==========================================
        // PASO 6: COMUNICACIÓN CON LARAVEL
        // ==========================================

        paso = 'COMUNICACION_LARAVEL'

        const inicioLaravel = Date.now()

        log('PASO 6: Iniciando solicitud a Laravel', {
            endpoint: 'auth/session/login',
            metodo: 'POST',
        })

        const proof = await verifyBrowserProof(event, (body as { navegador?: unknown } | null)?.navegador)
        let data: TilkLaravelResponse

        try {
            data =
                await tilkLaravelRequest<TilkLaravelResponse>(
                    'auth/session/login',
                    {
                        method: 'POST',
                        body: {
                            email,
                            password,
                        },
                    },
                )

            log('PASO 6 OK: Laravel respondió', {
                duracion_laravel_ms:
                    Date.now() - inicioLaravel,
                success_presente: Boolean(
                    data?.success,
                ),
                access_token_presente: Boolean(
                    data?.success?.token,
                ),
                refresh_token_presente: Boolean(
                    data?.refresh_token,
                ),
                usuario_presente: Boolean(
                    data?.user,
                ),
            })
        } catch (error) {
            logError(
                'PASO 6 ERROR: Falló comunicación con Laravel',
                error,
            )

            log('PASO 6 DIAGNÓSTICO', {
                endpoint: 'auth/session/login',
                duracion_laravel_ms:
                    Date.now() - inicioLaravel,
                nota:
                    'Revisar tilkLaravelRequest en utils/tilkAuth.ts',
            })

            throw error
        }

        // ==========================================
        // PASO 7: VALIDAR RESPUESTA
        // ==========================================

        paso = 'VALIDAR_RESPUESTA'

        log('PASO 7: Validando respuesta Laravel')

        if (
            !data?.success?.token ||
            !data?.refresh_token ||
            !data?.user
        ) {
            log(
                'PASO 7 ERROR: Respuesta incompleta',
                {
                    token_presente: Boolean(
                        data?.success?.token,
                    ),
                    refresh_presente: Boolean(
                        data?.refresh_token,
                    ),
                    usuario_presente: Boolean(
                        data?.user,
                    ),
                },
            )

            throw createError({
                statusCode: 502,
                statusMessage:
                    'Respuesta de autenticacion incompleta',
            })
        }

        if (proof && proof.userId !== Number(data.user.id)) {
            throw createError({ statusCode: 403, statusMessage: 'Este navegador está registrado para otra cuenta' })
        }

        await bindBrowserAccess(data.success.token, proof)
        log('PASO 7 OK: Respuesta completa')

        // ==========================================
        // PASO 8: GUARDAR COOKIE
        // ==========================================

        paso = 'GUARDAR_COOKIE'

        log('PASO 8: Guardando cookie HttpOnly')

        try {
            // Solo eliminamos la cookie anterior
            // cuando el login ya fue exitoso.
            clearRefreshCookie(event)

            saveRefreshCookie(
                event,
                data.refresh_token,
            )

            saveBrowserBinding(event, data.refresh_token, proof)
            log('PASO 8 OK: Cookie configurada')
        } catch (error) {
            logError(
                'PASO 8 ERROR: Falló configuración de cookie',
                error,
            )

            throw error
        }

        // ==========================================
        // PASO 9: RESPUESTA AL FRONTEND
        // ==========================================

        paso = 'RESPUESTA_FRONTEND'

        log('PASO 9: Preparando respuesta pública')

        let respuesta: ReturnType<
            typeof publicSessionResponse
        >

        try {
            respuesta = publicSessionResponse(data)

            log('PASO 9 OK: Respuesta preparada')
        } catch (error) {
            logError(
                'PASO 9 ERROR: No se pudo preparar respuesta',
                error,
            )

            throw error
        }

        // ==========================================
        // LOGIN EXITOSO
        // ==========================================

        log('LOGIN COMPLETADO CORRECTAMENTE', {
            duracion_total_ms: Date.now() - inicio,
        })

        return respuesta

    } catch (error: unknown) {
        logError(
            'ERROR GENERAL DE LOGIN',
            error,
        )

        // Conservamos el error original
        // y su código HTTP.
        throw error

    } finally {
        log('FIN DE SOLICITUD', {
            ultimo_paso: paso,
            duracion_total_ms: Date.now() - inicio,
        })
    }
})
