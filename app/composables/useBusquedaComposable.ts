import {useUiStore} from "@/store/ui";
// @ts-ignore
import {ref} from "vue"
import {BusquedasRoutes} from "@apptypes/routes/busquedas";
import type {ReciboType} from "@apptypes/api/caja/ReciboType";
import type {VentaType} from "@apptypes/api/venta/VentaType";
import type {FormAjusteCuentaType} from "@/composables/contabilidad/ajustes_cuentas/useAjustesCuentasComposables";
import {VentasRoutes} from "@apptypes/routes/ventas";
import { useTabsStore } from "@/store/tabs.store";
type BusquedaRecibosResType = {
    data : {
        recibos: ReciboType[]
    }
}
type BusquedaVentasResType = {
    data:{
        ventas: VentaType[]
    }
}
export function useBusquedaComposable(){
    const loadRecibo = ref(false);
    const {$api} = useNuxtApp();
    const useUi = useUiStore();
    const tabsStore = useTabsStore();
    const fetchRecibos = async (q:string):Promise<ReciboType[]> =>{
        loadRecibo.value = true;
        // @ts-ignore
        const {data} = await $api.get<BusquedaRecibosResType>(BusquedasRoutes.buscar_recibo,{
            params: {q:q}
        })
        return data.recibos
    }

    const fetchVentas = async (q: string):Promise<VentaType[]> =>{
        // @ts-ignore
        const {data} = await $api.get<BusquedaVentasResType>(BusquedasRoutes.buscar_factura,{
            params: {q}
        })
        return data.ventas
    }

    const saveAjusteVenta = async (data: FormAjusteCuentaType, tabId: string) =>{
        try {
            // @ts-ignore
            const res = await $api.post(VentasRoutes.ajuste_ventas, data)
            useUi.notify("Se ha registrado exitosamente el ajuste","success");
            tabsStore.closeTab(tabId);
        }catch (error: any){
            useUi.notify("Hubo un error al momento de registrar el ajuste","error");
        }finally {

        }
    }

    return{
        loadRecibo,
        fetchRecibos,
        fetchVentas,
        saveAjusteVenta
    }
}
