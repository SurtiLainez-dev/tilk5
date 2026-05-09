import {EstadoVenta} from "@/types/api/venta/VentaType";
import {SINO} from "@/types/api/cliente/ClienteType";
import {VentaType} from "@apptypes/api/venta/VentaType";

export type VentasResponse = {
    nombres: string,
    apellidos: string,
    identidad: string,
    id: number,
    cod: string,
    total: number,
    saldo_actual: number,
    estado: EstadoVenta,
    is_aceptado: SINO,
    created_at: string
}

export type VentaSearchResponse = {
    data:VentaSimplificado[]
}
export type VentaResponse = {
    data: VentaType
}
export type VentaSimplificado = {
    id?: number,
    cod_venta: string,
    cliente: string,
    identidad: string
}
