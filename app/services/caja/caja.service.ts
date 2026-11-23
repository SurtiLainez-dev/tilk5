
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

    const LOG = '[TILK CAJA]'

    // ==========================================
    // ESTADO COMPARTIDO DE CAJA
    // ==========================================

    const sesionCaja = useState<{
        token: string
        expires_at: number
    } | null>(
        'tilk-caja-sesion',
        () => null
    )

    // ==========================================
    // OBTENER TOKEN ACTUAL
    // ==========================================

    const obtenerTokenGuardado = (): string | null => {
        const sesion = sesionCaja.value

        if (!sesion?.token) {
            return null
        }

        if (Date.now() >= sesion.expires_at) {
            return null
        }

        return sesion.token.trim() || null
    }

    // ==========================================
    // CONFIGURAR TOKEN EN AXIOS
    // ==========================================


    const configurarTokenCaja = (token: string): void => {
        const tokenLimpio = token.trim()

        if (!tokenLimpio) {
            throw new Error(
                'No se recibió un token válido de Caja.'
            )
        }

        // El token ya está disponible en useCaja.
        // No agregarlo globalmente a Axios.
        delete $api2.defaults.headers.common['X-Caja-Token']

        console.info(
            '[TILK CAJA] Token recibido correctamente',
            {
                tokenPresente: true,
                longitud: tokenLimpio.length,
                headerGlobal: false,
            }
        )
    }


    // ==========================================
    // LIMPIAR TOKEN DE AXIOS
    // ==========================================

    const limpiarTokenCaja = (): void => {
        delete $api2.defaults.headers.common[
            'X-Caja-Token'
            ]

        console.info(
            `${LOG} Token de Caja eliminado de Axios`
        )
    }

    // ==========================================
    // CONSTRUIR HEADERS
    // ==========================================

    const headersSesionCaja = (
        tokenCaja?: string | null
    ): Record<string, string> => {
        const token = (
            tokenCaja ||
            obtenerTokenGuardado() ||
            ''
        ).trim()

        if (!token) {
            console.error(
                `${LOG} No existe token activo de Caja`
            )

            throw new Error(
                'No existe una sesión activa de Caja. Ingresa tu PIN nuevamente.'
            )
        }

        console.debug(
            `${LOG} headersSesionCaja()`,
            {
                tokenPresente: true,
                longitud: token.length,
            }
        )

        return {
            'X-Caja-Token': token,
        }
    }

    // ==========================================
    // LISTAR CAJAS
    // ==========================================

    const getCajasDisponibles =
        async (): Promise<CajaDisponible[]> => {
            const { data } =
                await $api2.get<
                    CajaApiResponse<CajaDisponible[]>
                >('/caja/cajas')

            if (
                !data.success ||
                !Array.isArray(data.data)
            ) {
                throw new Error(
                    data.message ||
                    'Respuesta inválida del servidor.'
                )
            }

            return data.data
        }

    // ==========================================
    // INICIAR SESIÓN
    // ==========================================

    const iniciarSesionCaja = async (
        payload: CajaLoginPayload
    ): Promise<CajaLoginResponse> => {
        console.info(
            `${LOG} Iniciando sesión`,
            {
                slug: payload.slug,
                pinPresente:
                    Boolean(payload.password),
            }
        )

        // La ruta de inicio solo requiere
        // Authorization de TILK.
        const { data } =
            await $api2.post<CajaLoginResponse>(
                '/caja/sesion/iniciar',
                payload
            )

        if (
            !data.success ||
            !data.data?.token ||
            !data.data.token.trim()
        ) {
            throw new Error(
                data.message ||
                'NestJS no devolvió un token de Caja válido.'
            )
        }

        configurarTokenCaja(data.data.token)

        console.info(
            `${LOG} Sesión de Caja iniciada correctamente`,
            {
                tokenPresente: true,
                expiresIn:
                data.data.expires_in,
            }
        )

        return data
    }

    // ==========================================
    // GET PROTEGIDO
    // ==========================================

    const getConSesionCaja = async <T>(
        url: string,
        tokenCaja?: string | null
    ): Promise<T> => {
        const headers =
            headersSesionCaja(tokenCaja)

        console.debug(
            `${LOG} GET protegido`,
            {
                url,
                tokenCajaPresente: true,
            }
        )

        const { data } =
            await $api2.get<T>(
                url,
                { headers }
            )

        return data
    }

    // ==========================================
    // POST PROTEGIDO
    // ==========================================

    const postConSesionCaja = async <T>(
        url: string,
        payload: unknown,
        tokenCaja?: string | null
    ): Promise<T> => {
        const headers =
            headersSesionCaja(tokenCaja)

        console.debug(
            `${LOG} POST protegido`,
            {
                url,
                tokenCajaPresente: true,
            }
        )

        const { data } =
            await $api2.post<T>(
                url,
                payload,
                { headers }
            )

        return data
    }

    // ==========================================
    // PUT PROTEGIDO
    // ==========================================

    const putConSesionCaja = async <T>(
        url: string,
        payload: unknown,
        tokenCaja?: string | null
    ): Promise<T> => {
        const headers =
            headersSesionCaja(tokenCaja)

        console.debug(
            `${LOG} PUT protegido`,
            {
                url,
                tokenCajaPresente: true,
            }
        )

        const { data } =
            await $api2.put<T>(
                url,
                payload,
                { headers }
            )

        return data
    }

    // ==========================================
    // DELETE PROTEGIDO
    // ==========================================

    const deleteConSesionCaja = async <T>(
        url: string,
        tokenCaja?: string | null
    ): Promise<T> => {
        const headers =
            headersSesionCaja(tokenCaja)

        console.debug(
            `${LOG} DELETE protegido`,
            {
                url,
                tokenCajaPresente: true,
            }
        )

        const { data } =
            await $api2.delete<T>(
                url,
                { headers }
            )

        return data
    }

    // ==========================================
    // MENSAJES DE ERROR
    // ==========================================

    const obtenerMensajeError = (
        error: unknown
    ): string => {
        const axiosError =
            error as AxiosError<CajaErrorResponse>

        const status =
            axiosError.response?.status

        const data =
            axiosError.response?.data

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

        if (mensajeBackend?.trim()) {
            return mensajeBackend.trim()
        }

        if (status === 401) {
            return (
                'No autorizado. Verifica tu PIN ' +
                'o inicia sesión nuevamente.'
            )
        }

        if (status === 403) {
            return (
                'No tienes permisos para acceder ' +
                'a esta función.'
            )
        }

        if (status === 404) {
            return (
                'La ruta solicitada no está ' +
                'disponible en NestJS.'
            )
        }

        if (
            status === 422 ||
            status === 400
        ) {
            return (
                'Los datos enviados no son válidos.'
            )
        }

        if (
            status &&
            status >= 500
        ) {
            return (
                'Ocurrió un error en el servidor ' +
                'de TILK API v2.'
            )
        }

        if (error instanceof Error) {
            return error.message
        }

        return (
            'No fue posible completar ' +
            'la solicitud.'
        )
    }

    return {
        getCajasDisponibles,
        iniciarSesionCaja,
        configurarTokenCaja,
        limpiarTokenCaja,
        obtenerTokenGuardado,
        headersSesionCaja,
        getConSesionCaja,
        postConSesionCaja,
        putConSesionCaja,
        deleteConSesionCaja,
        obtenerMensajeError,
    }
}
