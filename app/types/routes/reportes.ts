import type { ReporteGlobalVentasRequest } from "@/types/request/reportes/ReportesRequest";

export const ReportesRoutes = {
    ventas_global: (params: ReporteGlobalVentasRequest) => {
        const fi = encodeURIComponent(params.fecha_inicio);
        const ff = encodeURIComponent(params.fecha_final);
        const suc = encodeURIComponent(String(params.sucursal_id));
        const col = encodeURIComponent(String(params.colaborador_id ?? 0));

        return `reportes/ventas/global/fecha_inicio=${fi}&fecha_final=${ff}&sucursal=${suc}&colaborador=${col}`;
    },
    bitacora_mora_x_cod: (cod: string)=>{
        return `reportes/mora_cobrada/venta/${cod}`;
    }
} as const;
