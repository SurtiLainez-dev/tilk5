import type { ReporteGlobalVentasRequest } from "@/types/request/reportes/ReportesRequest";
import type { ReporteVentasRerponse } from "@/types/response/Reportes/ReporteVentasRerponse";

export type ReportesRegistry = {
    reporte_ventas_global:{
        payload: ReporteGlobalVentasRequest,
        response: ReporteVentasRerponse
    }
}

export type ReporteKey = keyof ReportesRegistry;
