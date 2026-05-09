import type {ClienteType} from "@/types/api/cliente/ClienteType";
import type {ColaboradorType} from "@/types/api/ColaboradorType";
import  {SINO} from "@/types/api/cliente/ClienteType";
import type {FacturacontadoType} from "@/types/api/venta/FacturaContadotype";
import type {SucursalType} from "@/types/api/SucursalType";

export type VentaType = {
    id: number,
    slug: string,
    tipo_venta: TipoVenta,
    cod: string,
    cliente_id: number,
    cliente?: ClienteType,
    colaborador_id: number,
    colaborador?: ColaboradorType,
    total: number,
    saldo_actual: number,
    estado: EstadoVenta,
    num_cuotas: number,
    is_aceptado: SINO,
    estado_cuenta?: [] | null,
    tasa_mora?: number,
    finalizacion_garantia?: string | null,
    estado_garantia: EstadoGarantia,
    created_at?: string,
    updated_at?: string,
    sucursal_id: number,
    sucursal?: SucursalType,
    facturada: SINO,
    desceunto: number,
    is_segunda: SINO,
    comentarios?: [] | null,
    estado_articulo: EstadoArticuloVenta,
    cob_segmento_id: number,
    cob_portafolio_id: number,
    archivos_gestions?: [] | null,
    gestiones?: [] | null,
    proxima_gestion?: string | null,
    pagando: number,
    saldo_actual_cap: number,
    revision_documento: SINO,
    usuarios?: [] | null,
    is_combo: SINO,
    combo_id: number,
    total_abonado_capital: number,
    total_abonado: number,
    mora: number,
    cuota: number,
    forma_pago: FormaPagoVenta,
    fecha_prima: string,
    fecha_vencimiento: string,
    prima: number,
    dias_mora: number,
    saldo_financiar: number,
    venta_financiera?: SINO,
    facturas_contados?: FacturacontadoType,
    pagos_contratos: PagoContratoType
}

enum FormaPagoVenta{
    Semanal = 1,
    Quincenal = 2,
    Mensual = 3
}

enum EstadoArticuloVenta{
    Nuevo, Reingreso
}

export enum EstadoGarantia{
    Vencida,
    Activa
}
export enum TipoVenta {
    Contado = 1,
    Credito = 2
}
export enum EstadoVenta {
    'Al Dia' = 1,
    'Mora' = 2,
    Cancelada = 3
}

export type PagoContratoType = {
    venta_id: number,
    id: number,
    pago_inicial: number,
    total_pago: number,
    total_abonado: number,
    saldo_actual: number,
    detalle: string,
    is_mora: SINO,
    mora: number,
    inicio_mora: Date | null,
    capital: number,
    interes: number,
    fecha_pago: Date,
    is_cobro_mora: SINO,
    estado: EstadoVenta,
    saldo_antes:  number,
    saldo_despues: number,
    saldo_capital: number,
    saldo_intereses: number,
    dias_mora: number | null,
    dias_gracia: number,
    saldo_cap: number
}
