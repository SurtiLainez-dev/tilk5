import axios, { AxiosError } from "axios"
import { useUiStore } from "@/store/ui"

let handlingForbidden = false
let handlingUnauthorized = false

export default defineNuxtPlugin(async (nuxtApp) => {
    const config = useRuntimeConfig()

    const api = axios.create({
        baseURL: config.public.apiBase || "https://grupolainez.com/api/",
        timeout: 15000,
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
        },
    })

    if (process.client && window?.tilkDB?.servers?.getActive) {
        try {
            const active = await window.tilkDB.servers.getActive()
            if (active?.baseURL) {
                api.defaults.baseURL = active.baseURL
                config.public.apiBase = active.baseURL
                console.log("🌐 BaseURL activa:", active.baseURL)
            }
        } catch (e) {
            console.warn("No se pudo obtener servidor activo:", e)
        }
    }

    api.interceptors.request.use(
        (req) => {
            try {
                req.headers = req.headers || {}

                const token = localStorage.getItem("auth_token")

                if (token) {
                    req.headers.Authorization = `Bearer ${token}`
                }

                if (process.client) {
                    req.headers["X-Tilk-Client"] = "tilk_v2"
                    req.headers["X-Frontend-Path"] = window.location.pathname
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
                ui.notify("Sin conexión con el servidor","error")
                return Promise.reject(err)
            }

            const status = err.response.status
            const data = err.response.data
            const route = useRoute()
            const url = String(err.config?.url || "")

            const extractMsg = () => {
                if (typeof data === "string") return null
                return data?.msg || data?.message || data?.error || null
            }

            const extractCode = () => {
                if (typeof data === "string") return null
                return data?.code || null
            }

            const isLoginEndpoint = url.includes("/login") || url === "login"

            if (status === 401 && (route.path === "/login" || route.path === "/" || isLoginEndpoint)) {
                ui.notify("Credenciales incorrectas","error")
                return Promise.reject(err)
            }

            if (status === 401) {
                ui.notify("Sesión expirada, inicia sesión de nuevo","error")

                try {
                    localStorage.removeItem("auth_token")
                    localStorage.removeItem("modulos")
                } catch {}

                if (!handlingUnauthorized) {
                    handlingUnauthorized = true

                    try {
                        if (route.path !== "/" && route.path !== "/login") {
                            await navigateTo("/")
                        }
                    } finally {
                        setTimeout(() => {
                            handlingUnauthorized = false
                        }, 1200)
                    }
                }

                return Promise.reject(err)
            }

            if (status === 422) {
                ui.notify(extractMsg() || "Datos inválidos","error")

                return Promise.reject({
                    ...err,
                    validationErrors: typeof data === "object" ? data?.errors || null : null,
                    message: extractMsg() || "Datos inválidos",
                })
            }

            if (status === 403) {
                const code = extractCode()

                if (code === "MODULE_FORBIDDEN") {
                    ui.notify(extractMsg() || "No tienes acceso a este módulo","error")

                    if (!handlingForbidden) {
                        handlingForbidden = true

                        try {
                            if (route.path !== "/inicio") {
                                await nuxtApp.runWithContext(() => navigateTo("/inicio"))
                            }
                        } finally {
                            setTimeout(() => {
                                handlingForbidden = false
                            }, 1500)
                        }
                    }

                    return Promise.reject(err)
                }

                ui.notify(extractMsg() || "No tienes permisos para esta acción","error")
                return Promise.reject(err)
            }

            if (status >= 500) {
                ui.notify("Error interno del servidor","error")
                return Promise.reject(err)
            }

            ui.notify(extractMsg() || "Ocurrió un error","error")
            return Promise.reject(err)
        }
    )

    return {
        provide: {
            api,
        },
    }
})
