import type {VentaSearchResponse, VentaSimplificado} from "@/types/response/ventas/VentasReponse";
import {useUiStore} from "@/store/ui";
import {VentasRoutes} from "@/types/routes/ventas";
import {BitacoraMoraXCodReponse} from "@/types/response/Reportes/ReportesMoraResponse";
import {ReportesRoutes} from "@/types/routes/reportes";
import {BitacoraMoraType} from "@/types/api/BitacoraMoraType";
export function useReporteBitacoraMoraXCuenta(){
    const search = ref<string>("");
    const ventas = ref<VentaSimplificado [] >([]);
    const loadSearch = ref(false);
    const { $api } = useNuxtApp()
    const useUi    = useUiStore();
    const selectedVenta = ref<VentaSimplificado | null>(null);
    const bitacoraMora  = ref<BitacoraMoraType[]>([]);

    const clearResults = () => {
        ventas.value = [];
    };

    const selectVenta = (codVenta: string | null)=>{
        if (!codVenta)
            selectedVenta.value = null
        else{
            const venta = ventas.value.find((v:VentaSimplificado)=>v.cod_venta === codVenta)
            selectedVenta.value = venta
        }
    }
    const fetchVentas = async (opts:FetchVentasOptions = {}     ) => {
        let minLen = opts.minLen ?? 4;
        let term = (search.value || "").trim();

        if (term.length < minLen) {
            loadSearch.value = false;
            clearResults();
            return;
        }

        try {
            // @ts-ignore
            const data = await $api.get<VentaSearchResponse>(VentasRoutes.ventas_search({search: term}))
            ventas.value = data.data
        }catch (e:any){
            useUi.notify("Hubo un error al cargar las cuentas","error");
        }finally {
            useUi.notify("Datos cargados","success");
        }
    }

    const fetchBitacoraMoraXCod = async (cod:string | null) => {
        if (!cod) {
            useUi.notify("No se detecto el codigo de la venta","warning");
            return
        }else{
            loadSearch.value = true;

            try {
                // @ts-ignore
                const data = await $api.get<BitacoraMoraXCodReponse>(ReportesRoutes.bitacora_mora_x_cod(cod));
                bitacoraMora.value = data.data
            }catch (e:any) {
                useUi.notify("No se pudo cargar la bitacora de mora de la venta "+cod, "error");
            }finally {
                useUi.notify("Bitacora de la mora cargada","success");
                loadSearch.value = false
            }
        }
    }

    return{
        loadSearch,
        selectedVenta,
        search,
        ventas,
        bitacoraMora,
        clearResults,
        fetchVentas,
        selectVenta,
        fetchBitacoraMoraXCod
    }
}


type FetchVentasOptions = {
    minLen?: number;
    limit?: number;
};
