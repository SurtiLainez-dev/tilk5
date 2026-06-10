import {ArticuloType} from "@apptypes/api/inventario/ArticuloType";
import {SucursalType} from "@apptypes/api/SucursalType";
import {UserType} from "@apptypes/api/UserType";

export type CarritoCompraType = {
    id: number

    user_id: number
    cliente_id: number
    sucursal_id: number

    nombre: string
    slug:string,

    estado:
        | 'ABIERTO'
        | 'EN_SOLICITUD'
        | 'APROBADO'
        | 'RECHAZADO'
        | 'CONVERTIDO_VENTA'
        | 'CANCELADO'

    tipo:
        | 'CONTADO'
        | 'CREDITO'

    origen:
        | 'VENDEDOR'
        | 'CLIENTE_PORTAL'

    subtotal: number
    descuento: number
    total_neto: number

    prima_total: number
    total_financiar: number
    cuota_total: number
    total_credito: number

    plazo_meses: number
    cantidad_cuotas: number
    tasa_interes_anual: number

    frecuencia_pago:
        | 'SEMANAL'
        | 'QUINCENAL'
        | 'MENSUAL'
        | null

    plan_general_id: number | null

    comentario: string | null

    estado_visible: boolean

    fecha_solicitud: string | null
    fecha_aprobacion: string | null
    fecha_rechazo: string | null

    cantidad_articulos?: number

    user?: UserType
    cliente?: ClientTypes
    sucursal?: SucursalType

    cuerpo_carrito_compras?: CuerpoCarritoCompraType[]

    created_at: string
    updated_at: string
}

export type CuerpoCarritoCompraType = {
    id: number

    carrito_compra_id: number

    articulo_id: number

    tk2_precio_id: number | null
    tk2_precio_plan_id: number | null

    cantidad: number

    precio_costo: number
    precio_contado: number
    precio_final: number

    subtotal: number

    descuento_monto: number
    descuento_porcentaje: number

    total: number

    detalle_precio: any | null
    detalle_plan: any | null

    comentario: string | null

    estado: boolean

    precio?: any
    plan?: any

    created_at: string
    updated_at: string
    articulo: ArticuloType
}
