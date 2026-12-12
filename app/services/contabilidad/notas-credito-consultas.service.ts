import type {
    NotaCreditoIndexResponse,
    NotaCreditoDetalleResponse,
    NotaCreditoDocumentoResponse,
    NotaCreditoAnularResponse,
    NotaCreditoTipoDocumento
} from "@apptypes/response/contabilidad/nota-credito-consulta";

export function NotasCreditoConsultasService() {
    const { $api2 } = useNuxtApp()
    const base = '/contabilidad/notas-creditos/clientes'

    async function index(pagina = 1, buscar = '') {
        const { data } = await $api2.get<NotaCreditoIndexResponse>(base, {
            params: { pagina, buscar: buscar.trim() || undefined },
        })

        if (!data?.success || !Array.isArray(data.data) || !data.pagination) {
            throw new Error('No se pudo consultar el listado de notas de crédito.')
        }

        return data
    }

    async function detalle(slug: string) {
        const { data } = await $api2.get<NotaCreditoDetalleResponse>(`${base}/${encodeURIComponent(slug)}`)

        if (!data?.success || !data.data) {
            throw new Error('No se pudo consultar la nota de crédito.')
        }

        return data.data
    }

    async function obtenerArchivo(slug: string, tipo: NotaCreditoTipoDocumento = 'adjunto') {
        const { data } = await $api2.get<NotaCreditoDocumentoResponse>(`${base}/${encodeURIComponent(slug)}/archivo`, {
            params: { tipo },
        })

        if (!data?.success || !data.data?.url) {
            throw new Error('No se pudo obtener el documento solicitado.')
        }

        return data.data
    }

    async function anular(slug: string, motivo: string) {
        const { data } = await $api2.patch<NotaCreditoAnularResponse>(
            `${base}/${encodeURIComponent(slug)}/anular`,
            { motivo: motivo.trim() },
        )

        if (!data?.success) {
            throw new Error(data?.message || 'No se pudo anular la nota de crédito.')
        }

        return data
    }

    async function rechazar(slug: string, motivo: string) {
        const { data } = await $api2.patch<{ success: boolean; message: string }>(
            `${base}/${encodeURIComponent(slug)}/rechazar`, { motivo },
        )
        if (!data?.success) throw new Error(data?.message || 'No se pudo rechazar la nota.')
        return data
    }

    function obtenerMensajeError(error: unknown): string {
        const err = error as {
            message?: string
            code?: string
            response?: {
                status?: number
                data?: { message?: string | string[] }
            }
        }

        const mensaje = err?.response?.data?.message
        const status = err?.response?.status

        if (status === 401) return 'Tu sesión ha expirado. Inicia sesión nuevamente.'
        if (status === 403) return 'No tienes permisos para realizar esta operación.'
        if (Array.isArray(mensaje)) return mensaje.join('. ')
        if (typeof mensaje === 'string' && mensaje.trim()) return mensaje
        if (status === 404) return 'No se encontró el registro solicitado.'
        if (status === 409) return 'La operación no se puede realizar en el estado actual.'
        if (status === 422) return 'La nota no cumple las condiciones necesarias para esta operación.'
        if (err?.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder.'
        if (err?.code === 'ERR_NETWORK') return 'No fue posible establecer conexión con el servidor.'
        return err?.message || 'Ocurrió un error inesperado.'
    }

    return { index, detalle, obtenerArchivo, anular, rechazar, obtenerMensajeError }
}
