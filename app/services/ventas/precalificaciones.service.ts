import { VentasRoutes } from "@/types/routes/ventas";

export const PrecalificacionesService = () => {

    const { $api } = useNuxtApp();

    const guardarPrecalificacion = async (formData: FormData) => {
        const url = VentasRoutes.precalificacion;

        // @ts-ignore
        const { data } = await $api.post(url, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        return data;
    }

    const fetchPrecalificacion = async (cod:string)=>{
        const url = VentasRoutes.precalificacion+'/'+cod;

        // @ts-ignore
        const {data} = await $api.get(url);
        return data;
    }

    const guardarLimitePrecalificacion = async (id: number, payload: any) => {
        const url = VentasRoutes.precalificacion + "/" + id + "/limite_credito"
        const { data } = await $api.post(url, payload)
        return data
    }

    const cerrarPrecalificacionCredito = async (id: number, payload: any) => {
        const url = VentasRoutes.precalificacion + "/" + id + "/cerrar"
        const { data } = await $api.post(url, payload)
        return data
    }

    const cambiarEstadoPrecalificacion = async (id: number, payload: any) => {
        const url = VentasRoutes.precalificacion + "/" + id + "/cambiar_estado"
        const { data } = await $api.post(url, payload)
        return data
    }


    return {
        guardarPrecalificacion,
        fetchPrecalificacion,
        guardarLimitePrecalificacion,
        cerrarPrecalificacionCredito,
        cambiarEstadoPrecalificacion
    }

}
