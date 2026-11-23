import type { AxiosError } from 'axios'

export interface ClienteBusqueda {
    slug: string
    nombres: string
    apellidos: string
    nombre_completo: string
    identidad: string | null
    email: string | null

    telefono_principal: {
        cod_pais: string
        numero: string
    } | null
}

export interface ClientesBusquedaResponse {
    success: boolean
    message: string
    data: ClienteBusqueda[]
}

interface ClienteErrorResponse {
    success?: boolean
    statusCode?: number
    message?: string | string[]
    error?: string
    msg?: string
}

export const ClientesService = () => {

    const { $api2 } = useNuxtApp()

    const buscarClientes = async (
        buscar: string,
        headers?: Record<string, string>
    ): Promise<ClienteBusqueda[]> => {

        const termino = buscar.trim()

        if (termino.length < 3) {
            return []
        }

        const { data } =
            await $api2.get<ClientesBusquedaResponse>(
                '/clientes/buscar',
                {
                    params: {
                        buscar: termino,
                    }
                }
            )

        if (
            !data ||
            data.success !== true ||
            !Array.isArray(data.data)
        ) {
            throw new Error(
                data?.message ||
                'El servidor devolvió una respuesta inválida.'
            )
        }

        return data.data
    }

    const obtenerMensajeError = (
        error: unknown
    ): string => {

        const axiosError =
            error as AxiosError<ClienteErrorResponse>

        const status = axiosError.response?.status
        const data = axiosError.response?.data

        const mensajeBackend =
            Array.isArray(data?.message)
                ? data.message.join(', ')
                : data?.message ||
                data?.msg ||
                data?.error

        if (mensajeBackend?.trim()) {
            return mensajeBackend.trim()
        }

        if (status === 401) {
            return 'Tu sesión no es válida o ha expirado.'
        }

        if (status === 403) {
            return 'No tienes permisos para consultar clientes.'
        }

        if (status === 404) {
            return 'La ruta de búsqueda de clientes no está disponible.'
        }

        if (status === 400 || status === 422) {
            return 'El criterio de búsqueda no es válido.'
        }

        if (status && status >= 500) {
            return 'Ocurrió un error en el servidor al buscar clientes.'
        }

        if (axiosError.code === 'ECONNABORTED') {
            return 'El servidor tardó demasiado en responder.'
        }

        if (axiosError.code === 'ERR_NETWORK') {
            return 'No fue posible conectar con el servidor.'
        }

        if (error instanceof Error) {
            return error.message
        }

        return 'No fue posible buscar clientes.'
    }

    return {
        buscarClientes,
        obtenerMensajeError,
    }
}
