import { useUiStore } from '~/store/ui'
import {DocumentosRoutes} from "~/types/routes/documentos.ts";
export const DocumentosService = () => {

    const { $api } = useNuxtApp()

    /*
    |--------------------------------------------------------------------------
    | DOCUMENTOS DE VENTA
    |--------------------------------------------------------------------------
    */

    const getUrlDocumentoVenta = async (tipo: "contrato" | "pagare" | "garantia", venta: string, token: string) => {
        // @ts-ignore
        const { data } = await $api.get(
            DocumentosRoutes.pdf_ventas + `${tipo}/${venta}`,
            {
                params: {
                    token
                }
            }
        )

        return data.data
    }


    /*
    |--------------------------------------------------------------------------
    | ORDEN DE ENTREGA
    |--------------------------------------------------------------------------
    */

    const getUrlOrdenEntrega = async (codigoOrden: string, token: string) => {
        // @ts-ignore
        const { data } = await $api.get(
            DocumentosRoutes.pdf_ventas + `orden_entrega/${codigoOrden}`,
            {
                params: {
                    token
                }
            }
        )

        return data.data
    }


    return {
        getUrlDocumentoVenta,
        getUrlOrdenEntrega
    }
}
