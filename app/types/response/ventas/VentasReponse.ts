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

export interface VentaSucursal {
    nombre: string
    abreviatura: string
    codigo: number | null
}

export interface VentaColaborador {
    codigo: string | null
    nombres: string
    apellidos: string
    nombre_completo: string
}

export interface VentaSegmento {
    nombre: string
    alias: string
    color: string
}

export interface VentaPortafolio {
    nombre: string
    codigo: string
}

export interface VentaCuentaActiva {

    slug: string | null

    cod: string

    tipo_venta: number
    tipo_venta_nombre: string

    estado: number
    estado_nombre: string

    total: number

    saldo_actual: number
    saldo_actual_cap: number

    mora: number
    pagando: number
    dias_mora: number

    fecha: string | null

    sucursal: VentaSucursal | null

    colaborador: VentaColaborador | null

    segmento: VentaSegmento | null

    portafolio: VentaPortafolio | null

}

export interface VentasResumenCuentas {

    cuentas_al_dia: number

    cuentas_en_mora: number

    saldo_actual: number

    saldo_actual_cap: number

    mora: number

    pagando: number

}

export interface VentasRespuestaCuentas {

    success: boolean

    message?: string

    total: number

    resumen: VentasResumenCuentas

    data: VentaCuentaActiva[]

}

export interface VentasRespuestaError {

    message?: string | string[]

    msg?: string

    error?: string

}
