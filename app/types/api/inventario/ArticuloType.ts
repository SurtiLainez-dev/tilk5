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

export interface Tk2PrecioType {
    id: number

    articulo_id: number
    user_id: number | null
    impuesto_id: number | null

    precio_costo: number
    costos_administrativos: number
    gastos_administrativos_venta_contado?: number | string | null
    precio_gravado: number

    estado: boolean

    created_at?: string
    updated_at?: string

    articulo?: ArticuloType
    planes?: Tk2PrecioPlanType[]
}

export interface Tk2PrecioPlanType {
    id: number

    tk2_precio_id: number

    nombre: string

    tipo_venta: TipoVentaPrecioEnum
    tipo_calculo: TipoCalculoPrecioEnum
    aplica_tipo_cliente: AplicaTipoClientePrecioEnum

    precio_final: number
    porcentaje_precio_contado: number

    descuento_monto: number
    descuento_porcentaje: number

    monto_no_gravado: number
    base_gravada: number

    plazo_meses: number
    cantidad_cuotas: number
    maximo_cuotas: number
    cuota: number

    requiere_prima: boolean
    modo_prima: ModoPrimaPrecioEnum
    prima: number
    prima_minima_monto: number
    prima_minima_porcentaje: number

    aplica_interes: boolean
    tasa_interes_anual: number

    gastos_administrativos: number

    permite_cupon: boolean
    permite_descuento: boolean

    visible_online: boolean

    es_precio_fijo: boolean

    prioridad: number
    orden: number

    comentario: string | null

    fecha_inicio: string | null
    fecha_fin: string | null

    estado: boolean

    created_at?: string
    updated_at?: string

    precio?: Tk2PrecioType
}

export enum TipoVentaPrecioEnum {
    CONTADO = 'CONTADO',
    CONTADO_CUOTAS = 'CONTADO_CUOTAS',
    CREDITO = 'CREDITO',
    OFERTA = 'OFERTA',
    ONLINE = 'ONLINE'
}

export enum TipoCalculoPrecioEnum {
    FIJO = 'FIJO',
    PORCENTAJE_CONTADO = 'PORCENTAJE_CONTADO',
    SIN_INTERES = 'SIN_INTERES',
    INTERES_SIMPLE = 'INTERES_SIMPLE',
    INTERES_COMPUESTO = 'INTERES_COMPUESTO',
    CUOTA_NIVELADA = 'CUOTA_NIVELADA'
}

export enum AplicaTipoClientePrecioEnum {
    TODOS = 'TODOS',
    NORMAL = 'NORMAL',
    BUEN_CLIENTE = 'BUEN_CLIENTE',
    VIP = 'VIP',
    MAYOREO = 'MAYOREO'
}

export enum ModoPrimaPrecioEnum {
    MONTO = 'MONTO',
    PORCENTAJE = 'PORCENTAJE',
    OPCIONAL = 'OPCIONAL'
}

export interface Tk2PrecioArticuloResponse {
    data: {
        ok: boolean
        ultimoPrecioCosto: number
        impuestos: ImpuestoType[]
        articulo: ArticuloType
        precio: Tk2PrecioType | null
        planes: Tk2PrecioPlanType[]
    }
}
export type ImpuestoType = {
    id: number,
    nombre: string,
    porcetanhe: number,
    is_activo: number
}
