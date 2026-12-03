import {MotocicletaType} from "@apptypes/api/inventario/MotocicletaType";
import {VentaType} from "@apptypes/api/venta/VentaType";
import {ColoniaType} from "@apptypes/api/cliente/ClienteType";

export type ProcesoTraspasoResponse ={
    traspasos: ProcesoTraspasoType[]
}
export type ProcesoTraspasoIdResponse = {
    traspaso: ProcesoTraspasoType
}
export type ProcesoTraspasoType = {
    id: number,
    uuid: string,
    cod: string,
    motocicleta_id: number,
    venta_id: number,
    nombre_solicitante: string,
    doc_identidad_id: number | null,
    url_identidad: string,
    doc_rtn_id: number | null,
    url_rtn: string,
    doc_domicilio_id: number | null,
    url_domicilio: string,
    url_boleta: string,
    estado: ProcesoTraspasoEstadosEnum,
    fecha_enviado: string | null,
    fecha_enviado_ip: string | null,
    fecha_recibido: string | null,
    fecha_entregado: string | null,
    area_telefonica: string,
    num_telefono: string,
    email: string,
    hoja_entrega: string | null,
    motocicleta: MotocicletaType,
    venta: VentaType,
    colonia?: ColoniaType
}

export enum ProcesoTraspasoEstadosEnum{
    CREADO = 'CREADO',
    'NO PROCEDE - VENTA NO CANCELADA' = 'NO PROCEDE - VENTA NO CANCELADA',
    'NO PROCEDE - FALTA DOCUMENTACION' = 'NO PROCEDE - FALTA DOCUMENTACION',
    'CASO ENVIADO' = 'CASO ENVIADO',
    'ENVIADO AL NOTARIO' = 'ENVIADO AL NOTARIO',
    'CASO RETORNADO EXITOSAMENTE' = 'CASO RETORNADO EXITOSAMENTE',
    'CASO ENVIADO AL IP' = 'CASO ENVIADO AL IP',
    'LISTO PARA ENTREGA' = 'LISTO PARA ENTREGA',
    ENTREGADO = 'ENTREGADO',
    REENVIADO = 'REENVIADO',
    'TRASPASO RECIBIDO' = 'TRASPASO RECIBIDO'
}
