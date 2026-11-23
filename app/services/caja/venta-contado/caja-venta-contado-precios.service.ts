
import { CajaService } from '@app/services/caja/caja.service'

export interface VentaContadoPrecioBase {
    precio_contado: number
    maximo_descuento: number
    porcentaje_descuento: number
    tiene_impuesto: boolean
}

export interface VentaContadoPromocion {
    slug: string
    nombre: string
    precio_final: number
    descuento_monto: number
    descuento_porcentaje: number
    aplica_tipo_cliente: string
    prioridad: number
    orden: number
}

export interface VentaContadoPrecioArticulo {
    articulo_slug: string
    precio: VentaContadoPrecioBase
    promociones: VentaContadoPromocion[]
}

interface RespuestaPrecio {
    success: boolean
    message: string
    data: VentaContadoPrecioArticulo
}

export const CajaVentaContadoPreciosService = () => {
    const { $api2 } = useNuxtApp()
    const cajaService = CajaService()

    const obtenerPrecioArticulo = async (
        articuloSlug: string,
    ): Promise<VentaContadoPrecioArticulo> => {
        const { data } = await $api2.get<RespuestaPrecio>(
            `/precios/contado/articulo/${encodeURIComponent(articuloSlug)}`,
            {
                headers: cajaService.headersSesionCaja(),
            },
        )

        if (!data?.success || !data.data) {
            throw new Error(
                data?.message || 'No se pudo consultar el precio.',
            )
        }

        return data.data
    }

    return {
        obtenerPrecioArticulo,
    }
}
