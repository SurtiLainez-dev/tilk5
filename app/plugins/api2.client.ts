
import axios, {
    AxiosError,
    type InternalAxiosRequestConfig,
} from 'axios'

import { useTilkSession } from '@/composables/useTilkSession'
import { useUiStore } from '@/store/ui'

type RetryConfig = InternalAxiosRequestConfig & {
    _tilkRetry?: boolean
}

export default defineNuxtPlugin(() => {
    const config = useRuntimeConfig()
    const session = useTilkSession()
    const enrollment = useBrowserEnrollment()

    const api2 = axios.create({
        baseURL: config.public.api2Base,
        timeout: 20000,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
    })

    // ==========================================
    // INTERCEPTOR DE SOLICITUDES
    // ==========================================
    api2.interceptors.request.use(async (req) => {
        const token = await session.ensureToken()

        if (token) {
            req.headers.set(
                'Authorization',
                `Bearer ${token}`
            )
        } else {
            req.headers.delete('Authorization')
        }

        if (token && config.public.tilkBrowserAccessRequired) {
            req.headers.set('X-Tilk-Enrollment-Origin', window.location.origin)
            req.headers.set('X-Tilk-Browser-Proof', JSON.stringify(await enrollment.prueba()))
        }
        req.headers.set('X-Tilk-Client', 'tilk_v2')

        if (import.meta.client) {
            req.headers.set(
                'X-Frontend-Path',
                window.location.pathname,
            )
        }

        return req
    })

    // ==========================================
    // INTERCEPTOR DE RESPUESTAS
    // ==========================================
    api2.interceptors.response.use(
        response => response,

        async (error: AxiosError<any>) => {
            const ui = useUiStore()

            const original = error.config as
                | RetryConfig
                | undefined
            const url = String(original?.url || '')
            const esChatInterno = /^\/?chat-interno(?:\/|$)/.test(url)

            // ----------------------------------
            // 1. ERROR DE CONEXIÓN
            // ----------------------------------
            if (!error.response) {
                if (!esChatInterno) ui.notify(
                    'Sin conexión con TILK API v2',
                    'error',
                )

                return Promise.reject(error)
            }

            const status = error.response.status

            // ----------------------------------
            // 2. IDENTIFICAR LOGIN DE CAJA
            // ----------------------------------
            // La autenticación de Caja es independiente
            // de la autenticación principal de TILK.
            //
            // Si el PIN es incorrecto, NestJS devuelve 401.
            // Ese error NO significa que el token principal
            // de TILK haya expirado.
            //
            // Por eso no se debe:
            // - Ejecutar session.refresh()
            // - Reintentar el login
            // - Cerrar la sesión principal
            // - Mostrar error global de autenticación
            //
            // El composable useCaja manejará el mensaje.

            const esLoginCaja =
                /\/caja\/sesion\/iniciar(?:\?|$)/.test(url)

            if (esLoginCaja) {
                return Promise.reject(error)
            }

            // ----------------------------------
            // 3. RENOVACIÓN DE SESIÓN TILK
            // ----------------------------------
            // Solo se intenta renovar cuando otro
            // endpoint devuelve 401.
            //
            // Se permite un único reintento.

            if (
                status === 401 &&
                original &&
                !original._tilkRetry
            ) {
                original._tilkRetry = true

                const restored = await session.refresh()

                if (restored) {
                    const token = session.getToken()

                    if (token) {
                        original.headers.set(
                            'Authorization',
                            `Bearer ${token}`
                        )

                        return api2.request(original)
                    }
                }
            }

            // ----------------------------------
            // 4. OBTENER MENSAJE DEL BACKEND
            // ----------------------------------
            if (esChatInterno) return Promise.reject(error)

            const data = error.response.data

            const message =
                data?.message ||
                data?.msg ||
                data?.error ||
                'Ocurrió un error en TILK API v2'

            const mensajeTexto = Array.isArray(message)
                ? message.join(', ')
                : String(message)

            // ----------------------------------
            // 5. MANEJO DE ERRORES
            // ----------------------------------
            if (status === 401) {
                // Mantener la sesión principal.
                // No limpiar tokens ni redireccionar.

                ui.notify(
                    'No autorizado por TILK API v2',
                    'error',
                )

            } else if (status === 403) {
                ui.notify(
                    'No tienes permisos para esta acción',
                    'error',
                )

            } else if (
                status === 422 ||
                status >= 500
            ) {
                ui.notify(
                    mensajeTexto,
                    'error',
                )
            }

            return Promise.reject(error)
        },
    )

    // ==========================================
    // INYECTAR $api2 EN NUXT
    // ==========================================
    return {
        provide: {
            api2,
        },
    }
})
