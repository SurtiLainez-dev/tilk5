
export interface CajaGeneral {
    id: string | number
    slug: string
    codigo: string | null
    num_caja: number | string
    sucursal_id: string | number | null
    user_id: string | number | null
    activa: number | string | boolean
    estado: number | string | null
    estado_cierre: number | string | null
    usuario: string | null
    responsable: string | null
    colaborador_id?: string | number | null
    sucursal: string | null
}

export interface CajaGeneralDetalle extends CajaGeneral {
    usuario_id: string | number | null
    colaborador_nombres: string | null
    colaborador_apellidos: string | null
    colaborador_sucursal_id: string | number | null
}

interface ApiResponse<T> {
    success: boolean
    message: string
    data: T
}

export const CajasGeneralesService = () => {
    const { $api2 } = useNuxtApp()

    const listar = async (): Promise<CajaGeneral[]> => {
        const response = await $api2.get<ApiResponse<CajaGeneral[]>>(
            '/caja/generales'
        )

        return response.data.data
    }

    const obtenerPorSlug = async (
        slug: string
    ): Promise<CajaGeneralDetalle> => {
        const response = await $api2.get<ApiResponse<CajaGeneralDetalle>>(
            `/caja/generales/${encodeURIComponent(slug)}`
        )

        return response.data.data
    }
    const obtenerMensajeError = (error: unknown): string => {
        const err = error as {
            response?: {
                data?: {
                    message?: string | string[]
                }
            }
            message?: string
        }

        const mensaje = err.response?.data?.message

        if (Array.isArray(mensaje)) {
            return mensaje.join(', ')
        }

        return mensaje || err.message || 'Ocurrió un error inesperado.'
    }

    const regenerarPin = async (
        cajaId: string
    ): Promise<CajaCredencialesRespuesta> => {
        const { data } = await $api2.post<CajaCredencialesRespuesta>(
            `/caja/${encodeURIComponent(cajaId)}/regenerar-pin`
        )

        return data
    }

    const cambiarResponsable = async (
        cajaId: string,
        userId: string
    ): Promise<CajaCredencialesRespuesta> => {
        const { data } = await $api2.put<CajaCredencialesRespuesta>(
            `/caja/${encodeURIComponent(cajaId)}/usuario`,
            {
                user_id: userId
            }
        )

        return data
    }



    return {
        listar,
        obtenerPorSlug,
        obtenerMensajeError,
        regenerarPin,
        cambiarResponsable
    }
}

export interface CajaCredencialesRespuesta {
    success: boolean
    message: string
    data: {
        caja_id: string
        user_id: string
        email: string
        pin: string
        correo_enviado: boolean
        error_correo: string | null
    }
}
