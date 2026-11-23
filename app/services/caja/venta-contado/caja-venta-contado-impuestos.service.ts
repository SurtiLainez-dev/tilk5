
export interface ImpuestoCarritoDetalle {
    nombre: string
    porcentaje: number
    base_gravada: number
    impuesto: number
}

export interface ImpuestoCarritoArticulo {
    articulo_slug: string
    nombre: string
    cantidad: number
    subtotal: number
    descuento: number
    subtotal_neto: number
    base_gravada: number
    impuesto_nombre: string | null
    impuesto_porcentaje: number
    impuesto: number
    total: number
}

export interface ResultadoImpuestosCarrito {
    carrito_slug: string
    moneda: 'HNL'
    cantidad_lineas: number
    cantidad_articulos: number
    subtotal: number
    descuento: number
    subtotal_neto: number
    impuestos: number
    total_factura: number
    detalle_impuestos: ImpuestoCarritoDetalle[]
    articulos: ImpuestoCarritoArticulo[]
}

interface RespuestaImpuestosCarrito {
    success: boolean
    message: string
    data: ResultadoImpuestosCarrito
}

export const CajaVentaContadoImpuestosService = () => {
    const { $api2 } = useNuxtApp()

    const consultar = async (carritoSlug: string, tokenCaja: string): Promise<ResultadoImpuestosCarrito> => {
        if (!carritoSlug?.trim()) throw new Error('No se identificó el carrito.')
        if (!tokenCaja?.trim()) throw new Error('No existe una sesión activa de Caja.')

        const { data } = await $api2.get<RespuestaImpuestosCarrito>(
            `/caja/carritos/${encodeURIComponent(carritoSlug)}/impuestos`,
            { headers: { 'x-caja-token': tokenCaja } },
        )

        if (!data?.success || !data.data) throw new Error(data?.message || 'No se pudieron calcular los impuestos.')
        return data.data
    }

    const obtenerMensajeError = (error: unknown): string => {
        const e = error as { response?: { data?: { message?: string | string[] } }; message?: string }
        const mensaje = e?.response?.data?.message
        return Array.isArray(mensaje) ? mensaje.join(', ') : mensaje || e?.message || 'Error al consultar impuestos.'
    }

    return { consultar, obtenerMensajeError }
}
