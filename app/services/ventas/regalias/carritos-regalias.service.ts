import { useNuxtApp } from '#app'

export interface CarritoRegaliasAbierto {
    slug: string
    nombre: string
    estado: string
    tipo: string
    subtotal: number
    descuento: number
    total_neto: number
    cantidad_lineas: number
    created_at: string
    updated_at?: string
}

interface RespuestaCarritos {
    success: boolean
    message?: string
    data: CarritoRegaliasAbierto[]
}

export const CarritosRegaliasService = () => {
    const { $api2 } = useNuxtApp()

    const buscarAbiertos = async (clienteSlug: string) => {
        const { data } = await $api2.get(
            `/facturacion/carritos/cliente/${encodeURIComponent(clienteSlug)}/abiertos`
        );

        if (!data?.success || !Array.isArray(data.data)) {
            throw new Error(data?.message || 'No fue posible consultar los carritos abiertos.');
        }

        return data.data;
    };

    return { buscarAbiertos }
}
