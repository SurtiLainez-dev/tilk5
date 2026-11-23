export type ModalidadNotaCredito =
    | 'SALDO_FAVOR'
    | 'CUENTA'

export interface NotaCreditoCliente {
    slug: string
    nombre_completo: string
    identidad?: string | null
    email?: string | null
    telefono?: string | null
}

export interface NotaCreditoCuenta {
    slug: string
    codigo: string
    fecha?: string | null
    total: number
    saldo_actual: number
    estado: string
}

export interface TipoNotaCredito {
    codigo: string
    nombre: string
    descripcion?: string | null
}



export interface CrearNotaCreditoPayload {

    operacion_uuid: string

    cliente_slug: string

    modalidad: 'SALDO_FAVOR' | 'CUENTA'

    uso: 'GENERAL' | 'PAGO_DXC' | null

    venta_slug: string | null

    tipo_nota_credito_codigo: string

    monto: string

    concepto: string

    motivo: string

    referencia: string | null

    fecha_vencimiento: string | null

    archivo: File | null

}

export interface NotaCreditoCreada {

    slug: string

    codigo: string

    modalidad: 'SALDO_FAVOR' | 'CUENTA'

    monto: number | string

    url_comprobante: string | null

    correo_estado?:
        | 'PENDIENTE'
        | 'ENVIADO'
        | 'ERROR'
        | 'SIN_CORREO'

}

export interface RespuestaNotaCredito<T> {
    success: boolean
    message?: string
    data: T
}

export interface RespuestaNotaCreditoError {
    message?: string | string[]
    msg?: string
    error?: string
}
