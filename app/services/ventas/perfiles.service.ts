import type {ClientesResponse, DataClientesReponse, DataClienteById} from "@/types/response/ventas/ClientesReponse";
import {VentasRoutes} from "@/types/routes/ventas";
import type {ClienteType} from "@/types/api/cliente/ClienteType";


export const PerfilesService = () =>{
    const { $api } = useNuxtApp();

    const getPerfiles = async (): Promise<ClientesResponse[]> =>{
        const url = VentasRoutes.clientes;
        // @ts-ignore
        const { data } = await $api.get<DataClientesReponse>(url);
        return data.clientes;
    }

    const getPerfil = async (id: number): Promise<ClienteType> =>{
        const url = VentasRoutes.clientes_id;
        console.log("Cargando perfil:", id)
        console.trace("Origen de getPerfil")
        // @ts-ignore
        const {data} = await $api.get<DataClienteById>(url(id))
        return  data.cliente
    }

    const guardarPerfil = async (formData: FormData) => {
        const url = VentasRoutes.perfil_nuevo;

        // @ts-ignore
        const { data } = await $api.post(url, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        return data;
    }

    return{
        getPerfiles,
        getPerfil,
        guardarPerfil
    }
}
