import type {GetInventarioType} from "@apptypes/api/inventario/ArticuloType";
import {InventarioRoutes} from "@apptypes/routes/inventario";

export type InventarioResponse = {
    data:{
        combos: [],
        inventario: GetInventarioType[]
    }
}
export const InventarioService = () =>{
    const {$api} = useNuxtApp();

    const getInventario = async (): Promise<InventarioResponse> =>{
        // @ts-ignore
        const data = await $api.get<InventarioResponse>(InventarioRoutes.inventario);
        console.log(data)
        return data
    }

    return{
        getInventario
    }
}
