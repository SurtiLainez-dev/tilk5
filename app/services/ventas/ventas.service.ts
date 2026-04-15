import {VentasResponse} from "@/types/response/ventas/VentasResponse";
import {VentasRoutes} from "@/types/routes/ventas";

export const VentasService = ()=>{
    const { $api } = useNuxtApp();

    const getVentas = async ():Promise<VentasResponse[]> => {
        // @ts-ignore
        const {data} = await $api.get<VentasResponse[]>(VentasRoutes.ventas);

        return data;
    }

    return{
        getVentas
    }
}
