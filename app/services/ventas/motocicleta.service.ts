import {InventarioRoutes} from "@apptypes/routes/inventario";
import {MotocicletaResponse} from "@apptypes/response/inventario/MotocicletaResponse";

export const MotocicletaService = () =>{
    const { $api } = useNuxtApp();

    const getDataMotocicleta = async (id: string): Promise<MotocicletaResponse> =>{
        const url = InventarioRoutes.motocicleta(id);
        // @ts-ignore
        const {data} = await $api.get<MotocicletaResponse>(url);
        return data
    }


    return{
        getDataMotocicleta
    }
}
