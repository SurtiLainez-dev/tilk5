import type { ClientesResponse} from "@/types/response/ventas/ClientesReponse";
import type {ClienteType} from "@/types/api/cliente/ClienteType";
import type {AjusteCuentaType} from "@/services/ventas/ajustes.service";
import type {AllDireccionesTypeResponse} from "@/store/direcciones.store";
import {
    ProcesoTraspasoIdResponse,
    ProcesoTraspasoResponse,
    ProcesoTraspasoType
} from "@apptypes/response/sac/ProcesoTraspasoResponse";
import {MotocicletaResponse} from "@apptypes/response/inventario/MotocicletaResponse";
import {VentaResponse} from "@apptypes/response/ventas/VentasReponse";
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
    },
    sac_traspasos:{
        payload: null,
        response: ProcesoTraspasoResponse
    },
    sac_traspaso_id:{
        payload: {id:string},
        response: ProcesoTraspasoIdResponse
    },
    inventario_moto:{
        payload:{id:string},
        response: MotocicletaResponse
    },
    venta_id:{
        payload:{id:string},
        response: VentaResponse
    }
}

export type TilkPestanaStoreKey = keyof TilkRegistrys
