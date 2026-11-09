
export interface CuentaPendiente {
    slug: string
    cod: string
    nombres: string
    apellidos: string | null
    identidad: string
    estado: number
    saldo_actual: number
}

export interface RespuestaCuentas {
    success: boolean
    message?: string
    data: CuentaPendiente[]
    total: number
    pagina: number
    limite: number
    totalPaginas?: number
}

export interface FiltrosCuentas {
    pagina?: number
    limite?: number
    buscar?: string
}

export const PosteoService = () => {
    const { $api2 } = useNuxtApp()

    const obtenerCuentas = async (
        filtros: FiltrosCuentas = {}
    ): Promise<RespuestaCuentas> => {
        const pagina = filtros.pagina ?? 1
        const limite = filtros.limite ?? 100

        const { data } = await $api2.get<RespuestaCuentas>(
            '/cuentas/pendientes',
            {
                params: {
                    pagina,
                    limite,
                    ...(filtros.buscar?.trim()
                        ? { buscar: filtros.buscar.trim() }
                        : {}),
                },
            }
        )

        if (!data.success || !Array.isArray(data.data)) {
            throw new Error(
                data.message || 'No fue posible consultar las cuentas.'
            )
        }

        return data
    }

    const obtenerMensajeError = (error: unknown): string => {
        if (
            typeof error === 'object' &&
            error !== null &&
            'response' in error
        ) {
            const response = (
                error as {
                    response?: {
                        data?: {
                            message?: string | string[]
                        }
                    }
                }
            ).response

            const mensaje = response?.data?.message

            if (Array.isArray(mensaje)) {
                return mensaje.join(', ')
            }

            if (typeof mensaje === 'string') {
                return mensaje
            }
        }

        return error instanceof Error
            ? error.message
            : 'Ocurrió un error al consultar las cuentas.'
    }

    return {
        obtenerCuentas,
        obtenerMensajeError,
    }
}
