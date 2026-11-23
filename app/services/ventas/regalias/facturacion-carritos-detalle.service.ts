// app/services/ventas/regalias/facturacion-carritos-detalle.service.ts
export interface FacturacionRegalia {
    id?: number | string
    linea_id?: number | string
    linea_regalia_id?: number | string
    cuerpo_carrito_regalia_id?: number | string
    articulo_slug?: string
    nombre_articulo?: string
    modelo?: string | null
    cantidad?: number | string
    articulo?: { slug?: string; nombre?: string; modelo?: string }
}
export interface FacturacionCarritoArticulo {
    id?: number | string
    linea_id?: number | string
    cuerpo_carrito_compra_id?: number | string
    nombre_articulo: string
    modelo?: string | null
    cantidad: number
    total: number
    regalias?: FacturacionRegalia[]
}
export interface FacturacionCarritoDetalle {
    slug: string
    sucursal_id: string
    nombre?: string
    estado?: string
    cliente?: { slug?: string }
    articulos: FacturacionCarritoArticulo[]
    regalias?: FacturacionRegalia[]
    subtotal: number
    descuento: number
    total_neto: number
}
export const FacturacionCarritosDetalleService = () => {
    const { $api2 } = useNuxtApp()
    const obtenerDetalle = async (carritoSlug: string): Promise<FacturacionCarritoDetalle> => {
        const respuesta = await $api2.get(`/facturacion/carritos/${encodeURIComponent(carritoSlug)}`)
        const cuerpo = respuesta.data as { success?: boolean; message?: string; data?: FacturacionCarritoDetalle }
        if (cuerpo.success === false) throw new Error(cuerpo.message || 'No se pudo consultar el carrito.')
        if (!cuerpo.data?.slug || !Array.isArray(cuerpo.data.articulos)) throw new Error('La respuesta del carrito no incluye el detalle de artículos esperado.')
        return cuerpo.data
    }
    const obtenerMensajeError = (error: unknown): string => {
        const e = error as { response?: { data?: { message?: string | string[] } }; message?: string }
        const mensaje = e?.response?.data?.message ?? e?.message
        return Array.isArray(mensaje) ? mensaje.join(' ') : mensaje || 'No se pudo completar la operación.'
    }
    return { obtenerDetalle, obtenerMensajeError }
}
