import {
    ProcesoTraspasoIdResponse,
    ProcesoTraspasoResponse,
    ProcesoTraspasoType
} from "@apptypes/response/sac/ProcesoTraspasoResponse";
import {SacRoutes} from "@apptypes/routes/sac";

export const TraspasosService = () =>{
    const { $api } = useNuxtApp();

    const getDataTraspasos = async (): Promise<ProcesoTraspasoResponse> =>{
        const url = SacRoutes.traspasos;
        // @ts-ignore
        const {data} = await $api.get<ProcesoTraspasoResponse>(url);
        return data
    }

    const getDataTraspaso = async (id: string): Promise<ProcesoTraspasoIdResponse>=>{
        console.log("procesando la ruta con el id:"+id)
        const url = SacRoutes.traspaso_id(id)
        // @ts-ignore
        const {data} = await $api.get<ProcesoTraspasoIdResponse>(url);
        return data
    }

    return{
        getDataTraspasos,
        getDataTraspaso
    }
}
