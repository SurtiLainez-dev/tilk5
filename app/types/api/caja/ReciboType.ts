import {UserType} from "@apptypes/api/UserType";
import {PagoContratoType, VentaType} from "@apptypes/api/venta/VentaType";
import {SucursalType} from "@apptypes/api/SucursalType";
import {CajaType} from "@apptypes/api/caja/Cajatype";

export type ReciboType = {
    id: number,
    total_interes: number,
    total_capital: number,
    total_mora: number,
    codigo: number,
    fecha: Date,
    hora: string,
    observacion: string | null,
    total: number,
    user_id: number,
    venta_id: number,
    pago: string,
    sucursal_id: number,
    caja_id: number,
    saldo_actual_venta: number,
    saldo_nuevo: number,
    user: UserType,
    venta: VentaType,
    sucursal: SucursalType,
    caja: CajaType,
    cuerpo_recibos: CuerpoReciboType[]

}

export type CuerpoReciboType = {
    recibo_id: number,
    pagos_contrato_id: number,
    tipo: TipoPagoType,
    detalle: string,
    total_capital: number,
    total_interes: number,
    total_mora: number,
    total: number,
    pagos_contrato: PagoContratoType
}

enum TipoPagoType {
    CAPITAL = 1,
    MORA = 2
}
export type PagosExtraVentaType = {
    id?: number,
    venta_id: number,
    total: number,
    descripcion: string,
    observacion: string,
    estado: number,
    fecha_pago: string,
    venta: VentaType
}
