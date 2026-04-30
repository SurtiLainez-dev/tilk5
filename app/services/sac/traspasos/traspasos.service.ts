import {
    ProcesoTraspasoIdResponse,
    ProcesoTraspasoResponse,
    ProcesoTraspasoType
} from "@apptypes/response/sac/ProcesoTraspasoResponse";
import {SacRoutes} from "@apptypes/routes/sac";
import {useUiStore} from "~/store/ui";

export const TraspasosService = () =>{
    const { $api } = useNuxtApp();
    const useUi = useUiStore();
    const getDataTraspasos = async (): Promise<ProcesoTraspasoResponse> =>{
        const url = SacRoutes.traspasos;
        // @ts-ignore
        const {data} = await $api.get<ProcesoTraspasoResponse>(url);
        return data
    }

    const getDataTraspaso = async (id: string): Promise<ProcesoTraspasoIdResponse> =>{
        const url = SacRoutes.traspaso_id(id)
        // @ts-ignore
        const {data} = await $api.get<ProcesoTraspasoIdResponse>(url);
        return data
    }

    const switchEstadoTraspaso = async (payload: {
        id: number
        comentario: string
        estado: string
    }) => {
        const url = SacRoutes.traspaso_switch
        useUi.setLoadGlobal(true);
        try {
            // @ts-ignore
            const { data } = await $api.post(url, payload)

            useUi.notify('Se actualizo el estado correctamente','success')
            useUi.setLoadGlobal(false);
            navigateTo('/apps/sac/traspasos')
        } catch (error: any) {
            useUi.notify('Hubo un error al actualizar','error')
            useUi.setLoadGlobal(false);
        }
    }

    const submitUpdateDireccionOnTraspaso = async (payload:{id: number, colonia_id:number}) =>{
        const url = SacRoutes.traspaso_update_dir;
        useUi.setLoadGlobal(true);
        try {
            // @ts-ignore
            const { data } = await $api.post(url, payload)

            useUi.notify('Se actualizo el traspaso correctamente','success')
            useUi.setLoadGlobal(false);
            navigateTo('/apps/sac/traspasos')
        } catch (error: any) {
            useUi.notify('Hubo un error al actualizar','error')
            useUi.setLoadGlobal(false);
        }
    }

    return{
        getDataTraspasos,
        getDataTraspaso,
        switchEstadoTraspaso,
        submitUpdateDireccionOnTraspaso
    }
}
