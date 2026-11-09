
import type { AxiosError } from 'axios'

export interface CajaDisponible {
    id: string
    slug: string
    user_id: string | null
    codigo: string
    num_caja: number
    activa: number
    estado: number
    estado_cierre: number
    usuario: string | null
    responsable: string | null
    colaborador: string | null
}

export interface CajaApiResponse<T> {
    success: boolean
    message: string
    data: T
}

export interface CajaLoginPayload {
    slug: string
    password: string
}

export interface CajaLoginData {
    token: string
    token_type: string
    expires_in: number
    caja: CajaDisponible
}

export interface CajaLoginResponse {
    success: boolean
    message: string
    data?: CajaLoginData
}

interface CajaErrorResponse {
    success?: boolean
    statusCode?: number
    message?: string | string[]
    error?: string
    msg?: string
}

export const CajaService = () => {
    const { $api2 } = useNuxtApp()

    /**
     * Obtiene las cajas disponibles.
     *
     * $api2 agrega automáticamente:
     * Authorization: Bearer <TOKEN_TILK>
     */
    const getCajasDisponibles = async (): Promise<CajaDisponible[]> => {
        const { data } = await $api2.get<CajaApiResponse<CajaDisponible[]>>(
            '/caja/cajas'
        )

        if (!data.success || !Array.isArray(data.data)) {
            throw new Error(
                data.message || 'Respuesta inválida del servidor.'
            )
        }

        return data.data
    }

    /**
     * Inicia sesión de Caja utilizando el PIN.
     *
     * Se envía el token normal de TILK mediante $api2.
     * NestJS valida el usuario y el PIN de la Caja.
     */
    const iniciarSesionCaja = async (
        payload: CajaLoginPayload
    ): Promise<CajaLoginResponse> => {
        const { data } = await $api2.post<CajaLoginResponse>(
            '/caja/sesion/iniciar',
            payload
        )

        return data
    }

    /**
     * Construye los encabezados de una operación
     * protegida de Caja.
     *
     * NO reemplaza Authorization.
     * El token principal de TILK lo agrega $api2.
     */
    const headersSesionCaja = (tokenCaja: string) => {
        if (!tokenCaja || !tokenCaja.trim()) {
            throw new Error(
                'No existe una sesión activa de Caja. Ingresa tu PIN nuevamente.'
            )
        }

        return {
            'X-Caja-Token': tokenCaja.trim(),
        }
    }

    /**
     * GET autenticado con ambos tokens.
     *
     * Authorization: Bearer <TOKEN_TILK>
     * X-Caja-Token: <TOKEN_CAJA>
     */
    const getConSesionCaja = async <T>(
        url: string,
        tokenCaja: string
    ): Promise<T> => {
        const { data } = await $api2.get<T>(url, {
            headers: headersSesionCaja(tokenCaja),
        })

        return data
    }

    /**
     * POST autenticado con ambos tokens.
     */
    const postConSesionCaja = async <T>(
        url: string,
        payload: unknown,
        tokenCaja: string
    ): Promise<T> => {
        const { data } = await $api2.post<T>(
            url,
            payload,
            {
                headers: headersSesionCaja(tokenCaja),
            }
        )

        return data
    }

    /**
     * PUT autenticado con ambos tokens.
     */
    const putConSesionCaja = async <T>(
        url: string,
        payload: unknown,
        tokenCaja: string
    ): Promise<T> => {
        const { data } = await $api2.put<T>(
            url,
            payload,
            {
                headers: headersSesionCaja(tokenCaja),
            }
        )

        return data
    }

    /**
     * DELETE autenticado con ambos tokens.
     */
    const deleteConSesionCaja = async <T>(
        url: string,
        tokenCaja: string
    ): Promise<T> => {
        const { data } = await $api2.delete<T>(url, {
            headers: headersSesionCaja(tokenCaja),
        })

        return data
    }

    /**
     * Obtiene el mensaje real de NestJS.
     *
     * Importante:
     * Un 401 en /caja/sesion/iniciar puede significar
     * PIN incorrecto, no necesariamente token TILK vencido.
     */
    const obtenerMensajeError = (error: unknown): string => {
        const axiosError = error as AxiosError<CajaErrorResponse>

        const status = axiosError.response?.status
        const data = axiosError.response?.data

        const mensajeBackend =
            Array.isArray(data?.message)
                ? data.message.join(', ')
                : typeof data?.message === 'string'
                    ? data.message
                    : typeof data?.msg === 'string'
                        ? data.msg
                        : typeof data?.error === 'string'
                            ? data.error
                            : null

        // Prioridad al mensaje específico devuelto por NestJS.
        if (mensajeBackend?.trim()) {
            return mensajeBackend.trim()
        }

        if (status === 401) {
            return 'No autorizado. Verifica tu PIN o inicia sesión nuevamente.'
        }

        if (status === 403) {
            return 'No tienes permisos para acceder a esta función.'
        }

        if (status === 404) {
            return 'La ruta solicitada no está disponible en NestJS.'
        }

        if (status === 422 || status === 400) {
            return 'Los datos enviados no son válidos.'
        }

        if (status && status >= 500) {
            return 'Ocurrió un error en el servidor de TILK API v2.'
        }

        if (error instanceof Error) {
            return error.message
        }

        return 'No fue posible completar la solicitud.'
    }

    return {
        getCajasDisponibles,
        iniciarSesionCaja,
        headersSesionCaja,
        getConSesionCaja,
        postConSesionCaja,
        putConSesionCaja,
        deleteConSesionCaja,
        obtenerMensajeError,
    }
}
