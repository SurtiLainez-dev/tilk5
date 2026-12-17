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
import {InventarioResponse} from "@app/services/ventas/inventario.service";
import {Tk2PrecioArticuloResponse} from "@apptypes/api/inventario/ArticuloType";
import {SdcResponse} from "@apptypes/response/ventas/SdcResponse";
export type TilkRegistrys = {
    perfiles:{
        payload: null,
        response: ClientesResponse[]
    },
    perfiles_id:{
        payload: { id: string },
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
    inventario:{
      payload: null,
      response: InventarioResponse
    },
    inventario_moto:{
        payload:{id:string},
        response: MotocicletaResponse
    },
    venta_id:{
        payload:{id:string, token:string},
        response: VentaResponse
    },
    venta_historial: {
        payload: { slug: string },
        response: Array<{
            codigo: string; fecha: string; observacion: string | null;
            total: number; total_capital: number; total_interes: number; total_mora: number;
            saldo_anterior: number; saldo_nuevo: number;
        }>
    },
    venta_nueva_from_sdc_and_perfil:{
        payload:{id_cliente:string, id_sdc:string, token: string},
        response: SdcResponse
    }
    inventario_precio_articulo:{
        payload:{id: string},
        response: Tk2PrecioArticuloResponse
    },

}

export type TilkPestanaStoreKey = keyof TilkRegistrys
