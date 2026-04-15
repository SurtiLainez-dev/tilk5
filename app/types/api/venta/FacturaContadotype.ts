import {VentaType} from "@/types/api/venta/VentaType";
import {ArticuloType} from "@/types/api/inventario/ArticuloType";
import {SINO} from "@//types/api/cliente/ClienteType";

export type FacturacontadoType = {
    id?: number,
    venta_id: number,
    venta?: VentaType,
    articulo_id: number,
    articulo: ArticuloType,
    cantidad: number,
    precio: number,
    total: number,
    remision_articulo_id: number,
    is_remision: SINO,
    created_at: string,
    estado_articulo_id?: number | null,
    combo_id?: number | null
}
