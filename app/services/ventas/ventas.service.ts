// @ts-ignore
import {VentasResponse} from "@apptypes/response/ventas/VentasResponse";
import {VentasRoutes} from "~/types/routes/ventas";
import {VentaResponse} from "@apptypes/response/ventas/VentasReponse";

export const VentasService = ()=>{
    const { $api } = useNuxtApp();

    const getVentas = async ():Promise<VentasResponse[]> => {
        // @ts-ignore
        const {data} = await $api.get<VentasResponse[]>(VentasRoutes.ventas);

        return data;
    }

    const getVentasMora = async ():Promise<VentasResponse[]> =>{
        // @ts-ignore
        const {data} = await $api.get<VentasResponse[]>(VentasRoutes.ventas+'/mora');

        return data;
    }

    const getVentasSearch = async (search:string):Promise<VentasResponse[]> =>{
        // @ts-ignore
        const {data} = await $api.get<VentasResponse[]>(VentasRoutes.ventas+'/search',{
            params:{
                search
            }
        });

        return data;
    }

    const getVenta = async (id:string, token:string):Promise<VentaResponse>=>{
        // @ts-ignore
        const {data} = await $api.get<VentaResponse>(VentasRoutes.venta_id(id),{
            params:{
                token
            }
        })

        return data;
    }

    const cerrarPapeleoVenta = async (
        venta: string,
        formData: FormData
    ) => {
        try {
            const { data } = await $api.post(
                VentasRoutes.venta_papeleo,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            )

            return data
        } catch (error: any) {
            throw error
        }
    }

    const actualizarContratoVenta = async (cod: string, formData: FormData): Promise<any> => {
        try {
            // @ts-ignore
            const response = await $api.post(
                `venta/${encodeURIComponent(cod)}/contrato-update`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            )

            return response.data
        } catch (error: any) {
            throw error
        }
    }

    const procesarSalidaInventario = async (slug: string) => {
        // @ts-ignore
        const response = await $api.post(
            `facturacion/ventas/${encodeURIComponent(slug)}/salida-inventario`
        )

        return response.data
    }

    const facturarVenta = async (slug: string) => {
        if (!slug) {
            throw new Error(
                "No se recibió el identificador de la venta."
            )
        }

        const url = `facturacion/ventas/${encodeURIComponent(slug)}/facturar_venta`

        // @ts-ignore
        const { data } = await $api.post(url)

        return data
    }


    return{
        getVentas,
        getVentasMora,
        getVentasSearch,
        cerrarPapeleoVenta,
        getVenta,
        actualizarContratoVenta,
        procesarSalidaInventario,
        facturarVenta
    }
}
