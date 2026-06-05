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

    const crearLoteTraspasos = async (payload: {
        traspasos: number[]
        comentario?: string
        fecha_enviado_bufete?: string | null
    }) => {
        const url = SacRoutes.traspaso_lotes

        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post(url, payload)

            if (!data?.ok) {
                useUi.notify(data?.message || 'No fue posible crear el lotes', 'error')
                return null
            }

            useUi.notify(data?.message || 'Lote creado correctamente', 'success')
            return data
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.message || 'Hubo un error al crear el lotes',
                'error'
            )
            return null
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    const getDataLotesTraspasos = async () => {
        const url = SacRoutes.traspaso_lotes

        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.get(url)

            return data
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.message || 'No fue posible cargar los lotes',
                'error'
            )

            return {
                ok: false,
                lotes: []
            }
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    const getDataLoteTraspaso = async (id: string | number) => {
        const url = `${SacRoutes.traspaso_lotes}/${id}`

        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.get(url)
            return data
        } catch (error: any) {
            useUi.notify(
                error?.response?.data?.message || 'No fue posible cargar el lotes',
                'error'
            )

            return {
                ok: false,
                lote: null
            }
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    return{
        getDataTraspasos,
        getDataTraspaso,
        switchEstadoTraspaso,
        submitUpdateDireccionOnTraspaso,
        crearLoteTraspasos,
        getDataLotesTraspasos,
        getDataLoteTraspaso
    }
}
