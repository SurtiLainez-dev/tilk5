import type { ReporteVentasRerponse } from "@/types/response/Reportes/ReporteVentasRerponse";
import type { ReporteGlobalVentasRequest } from "@/types/request/reportes/ReportesRequest";
import { ReportesRoutes } from "@/types/routes/reportes";

export const ReportesService = () => {
    const { $api } = useNuxtApp();

    const getDataReporteGlobalSucursal = async (payload: ReporteGlobalVentasRequest): Promise<ReporteVentasRerponse> => {
        const url = ReportesRoutes.ventas_global(payload);
        // @ts-ignore
        const { data } = await $api.get<ReporteVentasResponse>(url);
        return data;
    };

    return {
        getDataReporteGlobalSucursal,
    };
};
