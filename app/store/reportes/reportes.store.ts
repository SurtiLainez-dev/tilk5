import {defineStore} from "pinia";
import type {ReportesRegistry, ReporteKey} from "@/types/storesRegistros/ReportesRegistrys";
import {ReportesService} from "@/services/reportes/reportes.service";


type ReportesTabState<T> = {
    data: T | null,
    loading: boolean,
    error: string | null,
    loaded: boolean,
    lastFetchAt: number | null
}
type StateByTab<T> = Record<string, ReportesTabState<T>>;

export const useReportesStore = defineStore("reportes",{
    state: () =>({
        byTab: {} as StateByTab<any>,
    }),

    actions:{
        ensure<T>(tabId: string): ReportesTabState<T> {
            if (!this.byTab[tabId]) {
                this.byTab[tabId] = {
                    data: null,
                    loading: false,
                    error: null,
                    loaded: false,
                    lastFetchAt: null,
                };
            }
            return this.byTab[tabId] as ReportesTabState<T>;
        },

        async fetchReportes<K extends ReporteKey>(
            tabId: string,
            key: K,
            payload: ReportesRegistry[K]["payload"],
            opts?: { force?: boolean; ttlMs?: number }
        ): Promise<void>{
            const st = this.ensure<ReportesRegistry[K]["response"]>(tabId);

            const ttlMs = opts?.ttlMs ?? 30_000;
            const force = opts?.force ?? false;
            const now = Date.now();

            if (!force) {
                if (st.loading) return;
                if (st.loaded && st.lastFetchAt && now - st.lastFetchAt < ttlMs) return;
            }

            st.loading = true;
            st.error = null;

            try{
                const handlers:{
                    [keyHandler in ReporteKey]:(
                        p: ReportesRegistry[keyHandler]["payload"]
                    ) => Promise<ReportesRegistry[keyHandler]["response"]>;
                } = {
                    reporte_ventas_global: (p) => ReportesService().getDataReporteGlobalSucursal(p as ReportesRegistry["reporte_ventas_global"]["payload"])
                }

                st.data = await handlers[key](payload as any);
                st.loaded = true;
                st.lastFetchAt = now;
            }catch (e: any){
                st.error = e?.message ?? "Error al cargar los datos de este reporte";
            }finally {
                st.loading = false;
            }
        }

    }
})
