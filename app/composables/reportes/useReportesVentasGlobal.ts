// @ts-ignore
import { computed, type ComputedRef } from "vue";
import type {FacturaVentaType} from "@/types/api/venta/FacturaVentaType";
import {TipoVenta} from "@/types/api/venta/VentaType";

export function useReportesVentasGlobal(ventas:()=>FacturaVentaType[] | null | undefined){
    const safeVentas: ComputedRef<FacturaVentaType[]> = computed(() => {
        return ventas?.() ?? [];
    });
    const toNumber = (v: any) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
    };
    const toDateKey = (v: any) => {
        // tu API ya trae "YYYY-MM-DD" en venta.fecha según screenshot
        if (!v) return "";
        if (typeof v === "string") return v.slice(0, 10);
        if (v instanceof Date) return v.toISOString().slice(0, 10);
        return String(v).slice(0, 10);
    };
    const sumMap = (map: Map<string, number>, key: string, value: number) => {
        map.set(key, (map.get(key) ?? 0) + value);
    };
    const chartTipoVenta = computed(() => {
        const ventas: FacturaVentaType[] = safeVentas.value;
        let contado = 0;
        let credito = 0;
        let otro    = 0;

        for (const v of ventas) {
            console.log(v)
            let total = toNumber(v.sub_total);

            let tipo = v.venta?.tipo_venta

            if (tipo === TipoVenta.Contado) contado += total;
            else if (tipo === TipoVenta.Credito) credito += total;
            else otro += total
        }

        return {
            labels: ["Contado", "Crédito","Otro"],
            datasets: [
                {
                    data: [contado, credito, otro],
                },
            ],
        };
    });
    const chartTopVendedores = computed(() => {
        const map = new Map<string, number>();

        for (const v of safeVentas.value) {
            const col: any = (v as any)?.venta?.colaborador ?? null;

            const vendedor =
                (col?.nombre_completo ?? col?.nombre ?? col?.name ?? col?.nombres ?? "").toString().trim() ||
                ((col?.apellidos ?? "").toString().trim()
                    ? `${(col?.nombres ?? col?.nombre ?? "").toString().trim()} ${(col?.apellidos ?? "").toString().trim()}`.trim()
                    : "") ||
                (col?.id ? `VENDEDOR #${col.id}` : "SIN VENDEDOR");

            const total = toNumber((v as any)?.sub_total);

            map.set(vendedor, (map.get(vendedor) ?? 0) + total);
        }

        const top = Array.from(map.entries())
            .map(([vendedor, total]) => ({ vendedor, total: Number(total.toFixed(2)) }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 10);

        return {
            labels: top.map((x) => x.vendedor),
            datasets: [{ data: top.map((x) => x.total) }],
            rows: top, // útil si querés tabla/resumen
        };
    })
    return{
        chartTipoVenta,
        chartTopVendedores
    }
}
