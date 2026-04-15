import {SINO} from "@apptypes/api/cliente/ClienteType";
import type {VentaType} from "@apptypes/api/venta/VentaType";
import type {ReciboType} from "@apptypes/api/caja/ReciboType";
import {VentasRoutes} from "@apptypes/routes/ventas";

type AjusteCuentasRes = {
    data: {
        ajustes: AjusteCuentaType[]
    }
}

type AjusteCuentaRes = {
    data: {
        ajuste: AjusteCuentaType
    }
}
export const AjustesService = () =>{
    const {$api} = useNuxtApp();

    const getAjustesCuentas = async ():Promise<AjusteCuentaType[]> =>{
        // @ts-ignore
        const {data} = await $api.get<AjusteCuentasRes>(VentasRoutes.ajuste_ventas);
        return  data.ajustes
    }
    const getAjusteCuenta = async (id:number):Promise<AjusteCuentaType> =>{
        // @ts-ignore
        const {data} = await $api.get<AjusteCuentaRes>(VentasRoutes.ajuste_venta_id(id));
        return data.ajuste;
    }

    return{
        getAjustesCuentas,
        getAjusteCuenta
    }
}

export type TipoAjusteEnum =
    | 'NOTA_DEBITO'
    | 'NOTA_CREDITO'
    | 'DEDUCCION_MANUAL'
    | 'ANULACION_FACTURA_CONTADO'

export type MotivoAjusteEnum =
    | 'POS_NO_PROCESADO'
    | 'AJUSTE_MANUAL'
    | 'ERROR_CAJERO'
    | 'DEPOSITO_NO_PROCESADO'
    | 'PAGO_PLANILLA'
    | 'OTRO'

export type AjusteCuentaType = {
    id?: number
    cod?: string

    tipo: TipoAjusteEnum
    motivo: MotivoAjusteEnum

    descripcion_motivo: string
    ref_pago?: string | null

    total: number

    recibo_id?: number | null
    venta_id?: number | null
    planilla_id?: number | null
    factura_id?: number | null
    anticipo_cliente_id?: number | null
    deposito_cliente_id?: number | null
    cliente_id?: number | null

    is_transferencia_saldos?: SINO
    is_planilla?: SINO
    is_anulacion_factura?: SINO

    estado?: number
    reversion?: number

    created_at?: string
    updated_at?: string
    venta?: VentaType,
    recibo?: ReciboType
    ajuste_movimientos: AjusteMovimientoType[]
}

export type TipoPagoAjusteEnum = 'PAGO' | 'MORA'

export type NaturalezaAjusteEnum = 'DEBITO' | 'CREDITO'

export type AjusteMovimientoType = {
    id?: number

    ajuste_venta_id: number
    pago_contrato_id: number

    tipo_pago: TipoPagoAjusteEnum
    naturaleza: NaturalezaAjusteEnum

    total: number

    created_at?: string
    updated_at?: string
}
