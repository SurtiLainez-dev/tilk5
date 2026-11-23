
import type { AxiosError } from 'axios'
import { CajaService } from '@app/services/caja/caja.service'

export interface MotocicletaDisponible {
    remision_articulo_id?: string | number
    remision_articulo: {
        serie_sistema: string | null
        serie_fabricante: string | null
        sucursal_id: string
        estado: { id: number; nombre: string }
    }
    motocicleta: {
        chasis: string
        motor: string
        cilindraje: string
        anio: string | number
        color: string
        placa: string | null
        marca: string | null
        modelo: string | null
    }
    inventario: {
        tipo: string
        stock_correspondiente: number
        unidades_registradas: number
        stock_coherente: boolean
    }
    disponible_para_vincular: boolean
    advertencia: string | null
}

export interface InventarioMotocicletas {
    articulo: {
        slug: string
        nombre_articulo: string
        modelo: string | null
        codigo_sistema: string | null
    }
    sucursal_id: string | null
    total_motocicletas: number
    inventario: Array<{
        sucursal_id: string
        stock_actual: number
        stock_consignado: number
        unidades_nuevas: number
        unidades_consignadas: number
    }>
    requiere_revision_inventario: boolean
    advertencias: Array<{
        sucursal_id: string
        tipo: string
        message: string
    }>
    motocicletas: MotocicletaDisponible[]
}

export interface VincularMotocicletaPayload {
    articulo_slug: string
    remision_articulo_id: string | number
}

export interface ResultadoVinculacionMotocicleta {
    carrito_slug: string
    articulo_slug: string
    es_motocicleta: boolean
    vinculada: boolean
    estado_articulo_id: number
}

interface RespuestaConsulta {
    success: boolean
    message?: string
    data: InventarioMotocicletas
}

interface RespuestaVinculacion {
    success: boolean
    message: string
    data: ResultadoVinculacionMotocicleta
}

interface RespuestaError {
    message?: string | string[]
    msg?: string
    error?: string
}

export const CajaVentaContadoMotocicletasService = () => {
    const { $api2 } = useNuxtApp()
    const cajaService = CajaService()
    const headers = () => cajaService.headersSesionCaja()

    const obtenerMensajeError = (error: unknown): string => {
        const axiosError = error as AxiosError<RespuestaError>
        const respuesta = axiosError.response?.data

        const mensaje = Array.isArray(respuesta?.message)
            ? respuesta.message.join(', ')
            : respuesta?.message || respuesta?.msg || respuesta?.error

        if (mensaje) return mensaje
        if (axiosError.response?.status === 401) return 'La sesión de Caja ha expirado.'
        if (axiosError.response?.status === 403) return 'No tienes autorización para realizar esta operación.'
        if (axiosError.response?.status === 404) return 'No se encontró el artículo, carrito o motocicleta.'
        if (axiosError.response?.status === 409) return 'La motocicleta ya no está disponible o existe un conflicto con el carrito.'
        if (error instanceof Error) return error.message

        return 'No fue posible realizar la operación.'
    }

    const consultar = async (articuloSlug: string): Promise<InventarioMotocicletas> => {
        const { data } = await $api2.get<RespuestaConsulta>(
            `/caja/inventario/motocicletas/${encodeURIComponent(articuloSlug)}`,
            { headers: headers() },
        )

        if (!data?.success || !data.data || !Array.isArray(data.data.motocicletas)) {
            throw new Error(data?.message || 'La API no devolvió un inventario válido de motocicletas.')
        }

        return data.data
    }

    const vincular = async (
        carritoSlug: string,
        payload: VincularMotocicletaPayload,
    ): Promise<ResultadoVinculacionMotocicleta> => {
        const { data } = await $api2.post<RespuestaVinculacion>(
            `/caja/carritos/${encodeURIComponent(carritoSlug)}/articulos/vincular-remision`,
            payload,
            { headers: headers() },
        )

        if (!data?.success || !data.data?.vinculada) {
            throw new Error(data?.message || 'No fue posible vincular la motocicleta.')
        }

        return data.data
    }

    return { consultar, vincular, obtenerMensajeError }
}
