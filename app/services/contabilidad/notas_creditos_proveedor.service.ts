
export interface NotaCreditoProveedor {
    referencia: string
    proveedor: string
    concepto: string
    total: number
    fecha_creado: string
    file: string | null
}

export interface FacturaProveedor {
    slug: string
    referencia: string
    proveedor: string
    total: number
}

export interface NotasCreditoResponseType {
    success: boolean
    message: string
    total: number
    data: NotaCreditoProveedor[]
}

export interface BuscarFacturasResponseType {
    success: boolean
    message?: string
    data: FacturaProveedor[]
}

export interface VincularNotaCreditoParams {
    factura_slug: string
    comentario: string
}

export interface VincularNotaCreditoResponseType {
    success: boolean
    message: string
}

const NOTAS_CREDITO_URL = 'notas_credito_proveedor/v.2/pendientes_aplicar'

const FACTURAS_BUSCAR_URL = 'contabilidad/proveedores/facturas/buscar'

export const NotasCreditoProveedorService = () => {
    const { $api } = useNuxtApp()

    const obtenerPendientes =
        async (): Promise<NotasCreditoResponseType> => {

        // @ts-ignore
        const { data } =
        await $api.get<NotasCreditoResponseType>(
            NOTAS_CREDITO_URL
        )

        return data
    }

    const buscarFacturas =
        async (
            buscar: string
): Promise<BuscarFacturasResponseType> => {

        const q = buscar.trim()

        if (q.length < 4) {
            return {
                success: true,
                data: []
            }
        }

        // @ts-ignore
        const { data } =
        await $api.get<BuscarFacturasResponseType>(
            FACTURAS_BUSCAR_URL,
                {
                    params: {
                        q
                    }
                }
        )

        return data
    }

    const vincularNotaCredito =
        async (
            referencia: string,
        params: VincularNotaCreditoParams
): Promise<VincularNotaCreditoResponseType> => {

        const url =
            `${NOTAS_CREDITO_URL}/${encodeURIComponent(referencia)}/vincular`

        // @ts-ignore
        const { data } =
        await $api.post<VincularNotaCreditoResponseType>(
            url,
                params
        )

        return data
    }

    return {
        obtenerPendientes,
        buscarFacturas,
        vincularNotaCredito
    }
}
