import axios, { AxiosError } from 'axios'
import { useUiStore } from '@/store/ui'

let handlingForbidden = false
let handlingUnauthorized = false

const esRutaSurtiLainez = (path: string) => {
    return (
        path === '/surtilainez' ||
        path.startsWith('/surtilainez/')
    )
}

const esEndpointSurtiLainez = (url: string) => {
    return (
        url.startsWith('microservicios/') ||
        url.startsWith('/microservicios/')
    )
}

export default defineNuxtPlugin(async (nuxtApp) => {
    const config = useRuntimeConfig()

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

    if (
        process.client &&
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
        } catch (error) {
            console.warn(
                'No se pudo obtener servidor activo:',
                error
            )
        }
    }

    api.interceptors.request.use(
        (req) => {
            try {
                req.headers = req.headers || {}

                const url =
                    String(req.url || '')

                const currentPath =
                    nuxtApp.$router
                        .currentRoute
                        .value
                        .path

                const esPeticionPortal =
                    esEndpointSurtiLainez(url)

                const estaEnPortal =
                    esRutaSurtiLainez(currentPath)

                const token =
                    localStorage.getItem('auth_token')

                /*
                 * El token principal de Tilk no debe enviarse
                 * a los endpoints públicos del portal.
                 */
                if (
                    token &&
                    !esPeticionPortal
                ) {
                    req.headers.Authorization =
                        `Bearer ${token}`
                } else if (
                    esPeticionPortal ||
                    estaEnPortal
                ) {
                    delete req.headers.Authorization
                }

                if (process.client) {
                    req.headers['X-Tilk-Client'] =
                        'tilk_v2'

                    req.headers['X-Frontend-Path'] =
                        window.location.pathname
                }
            } catch {}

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

            const status =
                err.response.status

            const data =
                err.response.data

            const currentPath =
                nuxtApp.$router
                    .currentRoute
                    .value
                    .path

            const url =
                String(err.config?.url || '')

            const extractMsg = () => {
                if (typeof data === 'string') {
                    return null
                }

                return (
                    data?.msg ||
                    data?.message ||
                    data?.error ||
                    null
                )
            }

            const extractCode = () => {
                if (typeof data === 'string') {
                    return null
                }

                return data?.code || null
            }

            const isSurtiLainezRoute =
                esRutaSurtiLainez(currentPath)

            const isSurtiLainezEndpoint =
                esEndpointSurtiLainez(url)

            /*
             * El portal Surtidora Lainez tiene una sesión
             * independiente. Nunca debe limpiar la sesión
             * principal de Tilk ni redirigir al login principal.
             */
            if (
                status === 401 &&
                (
                    isSurtiLainezRoute ||
                    isSurtiLainezEndpoint
                )
            ) {
                return Promise.reject(err)
            }

            const isLoginEndpoint =
                url === 'login' ||
                url === '/login' ||
                url.endsWith('/login')

            /*
             * Error de credenciales en el login principal.
             */
            if (
                status === 401 &&
                (
                    currentPath === '/login' ||
                    currentPath === '/' ||
                    isLoginEndpoint
                )
            ) {
                ui.notify(
                    extractMsg() ||
                    'Credenciales incorrectas',
                    'error'
                )

                return Promise.reject(err)
            }

            /*
             * Sesión principal de Tilk expirada.
             */
            if (status === 401) {
                ui.notify(
                    'Sesión expirada, inicia sesión de nuevo',
                    'error'
                )

                try {
                    localStorage.removeItem(
                        'auth_token'
                    )

                    localStorage.removeItem(
                        'modulos'
                    )
                } catch {}

                if (!handlingUnauthorized) {
                    handlingUnauthorized = true

                    try {
                        if (
                            currentPath !== '/' &&
                            currentPath !== '/login'
                        ) {
                            await nuxtApp.runWithContext(
                                () =>
                                    navigateTo('/', {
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

            /*
             * Error de validación.
             */
            if (status === 422) {
                ui.notify(
                    extractMsg() ||
                    'Datos inválidos',
                    'error'
                )

                return Promise.reject({
                    ...err,

                    validationErrors:
                        typeof data === 'object'
                            ? data?.errors || null
                            : null,

                    message:
                        extractMsg() ||
                        'Datos inválidos'
                })
            }

            /*
             * Sin permisos.
             */
            if (status === 403) {
                const code =
                    extractCode()

                if (
                    code === 'MODULE_FORBIDDEN'
                ) {
                    ui.notify(
                        extractMsg() ||
                        'No tienes acceso a este módulo',
                        'error'
                    )

                    if (!handlingForbidden) {
                        handlingForbidden = true

                        try {
                            if (
                                currentPath !== '/inicio'
                            ) {
                                await nuxtApp.runWithContext(
                                    () =>
                                        navigateTo('/inicio', {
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

            /*
             * Error del servidor.
             */
            if (status >= 500) {
                ui.notify(
                    extractMsg() ||
                    'Error interno del servidor',
                    'error'
                )

                return Promise.reject(err)
            }

            ui.notify(
                extractMsg() ||
                'Ocurrió un error',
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
