
import axios, {
    AxiosError,
    type InternalAxiosRequestConfig
} from 'axios'

import { useUiStore } from '@/store/ui'
import { useAuthStore } from '@/store/auth.store'
import { useModulosStore } from '@/store/modulos.store'
import { useTilkSession } from '@/composables/useTilkSession'

let handlingForbidden = false
let handlingUnauthorized = false

type RetryConfig = InternalAxiosRequestConfig & {
    _tilkRetry?: boolean
}

const esRutaSurtiLainez = (path: string) =>
    path === '/surtilainez' ||
    path.startsWith('/surtilainez/')

const esEndpointSurtiLainez = (url: string) =>
    url.startsWith('microservicios/') ||
    url.startsWith('/microservicios/')

const esEndpointLogin = (url: string) =>
    url === 'login' ||
    url === '/login' ||
    url.endsWith('/login')

const esEndpointSesion = (url: string) =>
    url.includes('auth/session/')

export default defineNuxtPlugin(async (nuxtApp) => {
    const config = useRuntimeConfig()
    const session = useTilkSession()

    const api = axios.create({
        baseURL:
            config.public.apiBase ||
            'https://grupolainez.com/api/',
        timeout: 15000,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
        }
    })

    // Conservar servidor dinámico de TILK
    if (
        import.meta.client &&
        window?.tilkDB?.servers?.getActive
    ) {
        try {
            const active =
                await window.tilkDB.servers.getActive()

            if (active?.baseURL) {
                api.defaults.baseURL = active.baseURL
                config.public.apiBase = active.baseURL

                console.log(
                    '🌐 BaseURL activa:',
                    active.baseURL
                )
            }
            if (import.meta.dev) {
                api.defaults.baseURL =
                    'http://127.0.0.1:8000/api/'

                console.log(
                    '🔐 API TILK desarrollo:',
                    api.defaults.baseURL
                )
            }
        } catch (error) {
            console.warn(
                'No se pudo obtener servidor activo:',
                error
            )
        }
    }

    const currentPath = () =>
        nuxtApp.$router?.currentRoute?.value?.path || '/'

    const clearLocalAuth = () => {
        session.clearSession(true)

        const auth = useAuthStore()
        const modulos = useModulosStore()

        modulos.limpiarModulos()

        auth.saveDataAuth({
            usuario: '',
            idUser: 0
        })

        if (import.meta.client) {
            for (const key of [
                'auth_token',
                'idUser',
                'usuario',
                'admin',
                'modulos'
            ]) {
                localStorage.removeItem(key)
            }
        }
    }

    api.interceptors.request.use(
        async (req) => {
            const url = String(req.url || '')
            const path = currentPath()

            const esPeticionPortal =
                esEndpointSurtiLainez(url)

            const estaEnPortal =
                esRutaSurtiLainez(path)

            // Nunca adjuntar el token TILK al portal público.
            if (esPeticionPortal || estaEnPortal) {
                delete req.headers.Authorization
            } else if (!esEndpointSesion(url)) {
                const token = await session.ensureToken()

                if (token) {
                    req.headers.Authorization =
                        `Bearer ${token}`
                } else {
                    delete req.headers.Authorization
                }
            }

            if (import.meta.client) {
                req.headers.set('X-Tilk-Client', 'tilk_v2')
                req.headers.set(
                    'X-Frontend-Path',
                    window.location.pathname
                )
            }

            return req
        },
        (error) => Promise.reject(error)
    )

    api.interceptors.response.use(
        (res) => res,

        async (err: AxiosError<any>) => {
            const ui = useUiStore()

            if (!err.response) {
                ui.notify(
                    'Sin conexión con el servidor',
                    'error'
                )
                return Promise.reject(err)
            }

            const status = err.response.status
            const data = err.response.data
            const path = currentPath()
            const url = String(err.config?.url || '')

            const extractMsg = () => {
                if (
                    !data ||
                    typeof data !== 'object'
                ) return null

                return (
                    data.msg ||
                    data.message ||
                    data.error ||
                    null
                )
            }

            const extractCode = () => {
                if (
                    !data ||
                    typeof data !== 'object'
                ) return null

                return data.code || null
            }

            const isSurtiLainezRoute =
                esRutaSurtiLainez(path)

            const isSurtiLainezEndpoint =
                esEndpointSurtiLainez(url)

            // IMPORTANTE:
            // La sesión del portal es independiente.
            // Sus errores 401 jamás cierran sesión TILK.
            if (
                status === 401 &&
                (
                    isSurtiLainezRoute ||
                    isSurtiLainezEndpoint
                )
            ) {
                return Promise.reject(err)
            }

            // Login: mostrar error sin cerrar otras sesiones.
            if (
                status === 401 &&
                (
                    path === '/login' ||
                    path === '/' ||
                    esEndpointLogin(url)
                )
            ) {
                ui.notify(
                    extractMsg() || 'Credenciales incorrectas',
                    'error'
                )
                return Promise.reject(err)
            }

            // Renovación y reintento una sola vez.
            if (
                status === 401 &&
                err.config &&
                !esEndpointSesion(url)
            ) {
                const original = err.config as RetryConfig
                const rechazado = String(original.headers.Authorization ?? '').replace(/^Bearer\s+/i, '')
                if (rechazado && !session.getToken()) return Promise.reject(err)

                if (!original._tilkRetry) {
                    original._tilkRetry = true

                    const token = await session.recoverAfter401(rechazado)
                    if (token) {
                        original.headers.Authorization = `Bearer ${token}`
                        return api.request(original)
                    }
                }
            }

            // Sesión TILK expirada.
            if (status === 401) {
                ui.notify(
                    'Sesión expirada, inicia sesión de nuevo',
                    'error'
                )

                clearLocalAuth()

                if (!handlingUnauthorized) {
                    handlingUnauthorized = true

                    try {
                        if (
                            path !== '/' &&
                            path !== '/login' &&
                            !/^\/(?:surtilainez\/)?aprobar-recibo\/?$/.test(path)
                        ) {
                            await nuxtApp.runWithContext(
                                () => navigateTo('/', {
                                    replace: true
                                })
                            )
                        }
                    } finally {
                        setTimeout(() => {
                            handlingUnauthorized = false
                        }, 1200)
                    }
                }

                return Promise.reject(err)
            }

            // Error de validación.
            if (status === 422) {
                ui.notify(
                    extractMsg() || 'Datos inválidos',
                    'error'
                )

                return Promise.reject({
                    ...err,
                    validationErrors:
                        typeof data === 'object'
                            ? data?.errors || null
                            : null,
                    message:
                        extractMsg() || 'Datos inválidos'
                })
            }

            // Control de permisos.
            if (status === 403) {
                const code = extractCode()

                if (code === 'MODULE_FORBIDDEN') {
                    ui.notify(
                        extractMsg() ||
                        'No tienes acceso a este módulo',
                        'error'
                    )

                    if (!handlingForbidden) {
                        handlingForbidden = true

                        try {
                            if (path !== '/inicio' && !/^\/(?:surtilainez\/)?aprobar-recibo\/?$/.test(path)) {
                                await nuxtApp.runWithContext(
                                    () => navigateTo('/inicio', {
                                        replace: true
                                    })
                                )
                            }
                        } finally {
                            setTimeout(() => {
                                handlingForbidden = false
                            }, 1500)
                        }
                    }

                    return Promise.reject(err)
                }

                ui.notify(
                    extractMsg() ||
                    'No tienes permisos para esta acción',
                    'error'
                )

                return Promise.reject(err)
            }

            // Errores del servidor.
            if (status >= 500) {
                ui.notify(
                    extractMsg() ||
                    'Error interno del servidor',
                    'error'
                )

                return Promise.reject(err)
            }

            ui.notify(
                extractMsg() || 'Ocurrió un error',
                'error'
            )

            return Promise.reject(err)
        }
    )

    return {
        provide: {
            api
        }
    }
})


