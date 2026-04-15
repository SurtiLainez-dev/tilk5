import axios, { AxiosError } from "axios"
import { useUiStore } from "@/store/ui"

export default defineNuxtPlugin(async () => {
    const config = useRuntimeConfig()

    const api = axios.create({
        baseURL: config.public.apiBase || "https://grupolainez.com/api/",
        timeout: 15000,
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
        },
    })

    // 🔥 NUEVO: sobrescribir baseURL si existe servidor activo en Electron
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
                const token = localStorage.getItem("auth_token")
                if (token) {
                    req.headers = req.headers || {}
                    req.headers.Authorization = `Bearer ${token}`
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
                ui.setNavbarError("Sin conexión con el servidor")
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

            const isLoginEndpoint = url.includes("/login") || url === "login"

            if (status === 401 && (route.path === "/login" || isLoginEndpoint)) {
                ui.setNavbarError("Credenciales incorrectas")
                return Promise.reject(err)
            }

            if (status === 401) {
                ui.setNavbarError("Sesión expirada, inicia sesión de nuevo")
                try { localStorage.removeItem("auth_token") } catch {}
                if (route.path !== "/login") {
                    await navigateTo("/login")
                }
                return Promise.reject(err)
            }

            if (status === 422) {
                ui.setNavbarError(extractMsg() || "Datos inválidos")
                return Promise.reject({
                    ...err,
                    validationErrors: typeof data === "object" ? data?.errors || null : null,
                    message: extractMsg() || "Datos inválidos",
                })
            }

            if (status === 403) {
                ui.setNavbarError(extractMsg() || "No tienes permisos para esta acción")
                return Promise.reject(err)
            }

            if (status >= 500) {
                ui.setNavbarError("Error interno del servidor")
                return Promise.reject(err)
            }

            ui.setNavbarError(extractMsg() || "Ocurrió un error")
            return Promise.reject(err)
        }
    )

    return { provide: { api } }
})
