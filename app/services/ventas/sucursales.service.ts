import type {SucursalResponse} from "@/types/response/SucursalResponse";
import {SucursalesRoutes} from "@/types/routes/sucursales";

export const SucursalesService = () =>{
    const {$api} = useNuxtApp();

    const getSucursales = async ():Promise<SucursalResponse> =>{
        // @ts-ignore
        const data = await $api.get<SucursalResponse>(SucursalesRoutes.index);

        return data;
    }

    return{
        getSucursales
    }
}
