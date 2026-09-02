import { useUiStore } from '~/store/ui'
import {DocumentosRoutes} from "~/types/routes/documentos.ts";
export const DocumentosService = () =>{
    const { $api } = useNuxtApp()
    const useUi = useUiStore()

    const getUrlDocumentoVenta = async (tipo: "contrato" | "pagare" | "garantia", venta: string, token: string) => {
        console.log(DocumentosRoutes.pdf_ventas+`${tipo}/${venta}`)
        // @ts-ignore
        const { data } = await $api.get(DocumentosRoutes.pdf_ventas+`${tipo}/${venta}`,
            {params: {token}}
        )

        return data.data
    }

    return{
        getUrlDocumentoVenta
    }
}
