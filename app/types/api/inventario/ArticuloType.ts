import type {UserType} from "@/types/api/UserType";
// @ts-ignore
import type {SINO} from "@/types/response/ventas/ClienteResponse";

export type ArticuloType = {
    id?: number,
    modelo: string,
    referencia_fabricante: string | null,
    codigo_barras: string | null,
    codigo_proveedor: string | null,
    nombre_articulo: string,
    descripcion_corta: string,
    sub_familia_articulo_id: number,
    codigo_sistema: string,
    user_id: number,
    user?: UserType,
    is_compuesto: SINO,
    is_motocicleta: SINO,
    marca_id: number,
    marca: Marca,
    precio_costo: number,
    stock_maximo: number,
    stock_minomo: number,
    is_online: SINO,
    colores?: []
}

export type Marca = {
    id?: number,
    nombre: string,
    proveedor_id?: number
}

export type GetInventarioType = {
    articulo: number,
    codigo_barras: string | null,
    codigo_proveedor: string | null,
    codigo_sistema: string,
    descripcion_corta: string,
    fam: string,
    fam_id: number,
    familia: string,
    is_compuesto: SINO,
    is_motocicleta: SINO,
    marca: string,
    marca_id: number,
    modelo: string,
    nombre_articulo: string,
    procio_costo: number,
    proveedor: string,
    proveedor_id: number,
    referencia_fabricante: string | null,
    stock_m: number,
    stock_max: number,
    sub_fam_id: number
}
