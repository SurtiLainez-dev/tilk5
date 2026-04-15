import {useUiStore} from "@/store/ui";
import {useBusquedaComposable} from "@/composables/useBusquedaComposable";
import {ReciboType} from "@apptypes/api/caja/ReciboType";
import type {VentaType} from "@apptypes/api/venta/VentaType";

export type FormAjusteCuentaType = {
    tipo: TipoAjusteCuentaEnum | null,
    motivo: MotivoAjusteCuentaEnum | null,
    factura_id: number | null,
    recibo_id: number | null,
    anticipo_cliente_id: number | null,
    venta_id: number | null,
    planilla_id: number | null,
    descripcion_motivo: string,
    ref_pago: string | null,
    total: number,
    is_anulacion_factura_contado: number | boolean,
    is_transferencia_saldos: number | boolean,
    is_planilla: number | boolean

}
export enum TipoAjusteCuentaEnum{
    NOTA_DEBITO = 'NOTA_DEBITO',
    NOTA_CREDITO = 'NOTA_CREDITO',
    DEDUCCION_MANUAL = 'DEDUCCION_MANUAL',
    ANULACION_FACTURA_CONTADO = 'ANULACION_FACTURA_CONTADO'
}
export enum MotivoAjusteCuentaEnum{
    'POS_NO_PROCESADO',
    'AJUSTE_MANUAL',
    'ERROR_CAJERO',
    'DEPOSITO_NO_PROCESADO',
    'PAGO_PLANILLA',
    'OTRO'
}
export function useAjustesCuentasComposables(){
    const formNewAjuste = useState<FormAjusteCuentaType>("ajustes:formNewAjuste", () => ({
        tipo: null,
        motivo: null,
        anticipo_cliente_id: null,
        deposito_cliente_id: null,
        factura_id: null,
        planilla_id: null,
        recibo_id: null,
        venta_id: null,
        descripcion_motivo: "",
        ref_pago: null,
        total: 0,
        is_anulacion_factura_contado: false,
        is_transferencia_saldos: false,
    }))
    const {notify} =  useUiStore();
    const {fetchRecibos, fetchVentas, saveAjusteVenta} = useBusquedaComposable();
    const Recibos = useState<ReciboType[]>("ajustes:recibos", () => [])
    const Ventas  = useState<VentaType[]>("ajustes:ventas", () => [])
    const searchRecibos = async (search: string) =>{
        if (search.length >= 5)
            Recibos.value = await fetchRecibos(search);

    }
    const searchVentas = async (search: string) =>{
        if (search.length >= 4)
            Ventas.value = await fetchVentas(search);

    }
    const saveAjuste = async (data:FormAjusteCuentaType, tabId: string)=>{
        saveAjusteVenta(data, tabId)
    }


    return{
        searchRecibos,
        searchVentas,
        saveAjuste,
        formNewAjuste,
        Recibos,
        Ventas
    }
}
