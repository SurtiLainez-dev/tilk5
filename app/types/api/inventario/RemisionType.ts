import {SucursalType} from "@apptypes/api/SucursalType";
import {ArticuloType} from "@apptypes/api/inventario/ArticuloType";

export type RemisionArticuloType = {
    id: number,
    estado_articulo_id: number,
    precio_inicial: number,
    precio_actual: number,
    serie_sistema: string,
    serie_fabricante: string,
    sucursal_id: number,
    articulo_id: number,
    sucursal: SucursalType,
    articulo: ArticuloType
}
