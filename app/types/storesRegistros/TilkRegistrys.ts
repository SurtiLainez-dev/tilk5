import type { ClientesResponse} from "@/types/response/ventas/ClientesReponse";
import type {ClienteType} from "@/types/api/cliente/ClienteType";
import type {AjusteCuentaType} from "@/services/ventas/ajustes.service";
import type {AllDireccionesTypeResponse} from "@/store/direcciones.store";
export type TilkRegistrys = {
    perfiles:{
        payload: null,
        response: ClientesResponse[]
    },
    perfiles_id:{
        payload: { id: number },
        response: ClienteType
    },
    ajustes:{
        payload: null,
        response: AjusteCuentaType[]
    },
    ajuste_id:{
        payload: {id:number},
        reponse: AjusteCuentaType
    },
    direcciones:{
        payload: null,
        response: AllDireccionesTypeResponse
    }
}

export type TilkPestanaStoreKey = keyof TilkRegistrys
