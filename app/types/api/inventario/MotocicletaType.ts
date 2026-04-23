import {RemisionArticuloType} from "@apptypes/api/inventario/RemisionType";

export type MotocicletaType = {
    id: number,
    guia_remision_id: number,
    remision_articulo_id: number,
    placa: string | number,
    motor: string,
    chasis: string,
    cilindraje: string,
    anio: number,
    color: string,
    remision_articulo: RemisionArticuloType
}
