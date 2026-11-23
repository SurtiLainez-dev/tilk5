import { useCaja } from '@app/composables/caja/useCaja'

export interface NotaCreditoDisponible {
    slug: string
    codigo: string | null
    fecha: string | null
    concepto?: string
    saldo_disponible: number
}

interface RespuestaNotasCredito {
    success: boolean
    message?: string
    data?: { cantidad: number; total_disponible: number; notas: NotaCreditoDisponible[] }
}

export const CajaVentaContadoNotasCreditoService = () => {
    const { $api2 } = useNuxtApp()
    const { obtenerTokenCaja } = useCaja()

    const consultar = async (clienteSlug: string): Promise<NotaCreditoDisponible[]> => {
        if (!clienteSlug?.trim()) throw new Error('No se ha identificado el cliente.')
        const token = obtenerTokenCaja()
        if (!token?.trim()) throw new Error('No existe una sesión activa de Caja.')
        const { data } = await $api2.get<RespuestaNotasCredito>(`/caja/clientes/${encodeURIComponent(clienteSlug.trim())}/notas-credito-disponibles`, { headers: { 'X-Caja-Token': token.trim() } })
        if (data?.success !== true || !Array.isArray(data.data?.notas)) throw new Error(data?.message || 'No fue posible consultar las notas de crédito.')
        return data.data.notas
    }

    return { consultar }
}
