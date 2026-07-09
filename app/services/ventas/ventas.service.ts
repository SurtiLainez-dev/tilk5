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

    const getVenta = async (id:string):Promise<VentaResponse>=>{
        // @ts-ignore
        const {data} = await $api.get<VentaResponse>(VentasRoutes.venta_id(id))

        return data;
    }

    return{
        getVentas,
        getVentasMora,
        getVentasSearch,
        getVenta
    }
}
