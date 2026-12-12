export interface NotaCreditoClienteResumen {
    slug: string
    nombre_completo: string
    identidad: string | null
    email?: string | null
}

export interface NotaCreditoCuentaResumen {
    slug: string
    codigo: string
    total?: number
    saldo_actual?: number
    tipo_venta?: number
}

export interface NotaCreditoUsuario {
    usuario: string | null
    nombre: string | null
}

export interface NotaCreditoListado {
    slug: string | null
    codigo: string | null
    referencia: string | null
    modalidad: 'SALDO_FAVOR' | 'CUENTA' | null
    origen: 'CONTABILIDAD' | 'CAJA' | 'LEGACY'
    uso: 'GENERAL' | 'PAGO_DXC' | null
    estado: number
    estado_nombre: string
    tipo: number
    tipo_nota_credito: string | null
    monto: number
    saldo_disponible: number
    concepto: string
    fecha_creacion: string
    fecha_vencimiento: string | null
    fecha_anulacion: string | null
    vencida: boolean
    archivo_adjunto: boolean
    comprobante_disponible: boolean
    permite_consultar: boolean
    cliente: NotaCreditoClienteResumen | null
    cuenta: NotaCreditoCuentaResumen | null
    usuario: NotaCreditoUsuario
}

export interface NotaCreditoAplicacion {
    slug: string
    tipo_aplicacion: string
    monto: number
    saldo_anterior: number
    saldo_nuevo: number
    concepto: string | null
    estado: number
    fecha: string
    fecha_anulacion: string | null
    motivo_anulacion: string | null
    cuenta: NotaCreditoCuentaResumen | null
    recibo: { codigo: string } | null
    usuario: NotaCreditoUsuario
}

export interface NotaCreditoAnulacion {
    fecha: string
    motivo: string | null
    usuario: string | null
    nombre: string | null
}

export interface NotaCreditoDetalle extends NotaCreditoListado {
    contador: number | null
    motivo: string | null
    saldo_anterior: number
    saldo_nuevo: number
    monto_utilizado: number
    fecha_actualizacion: string
    fecha_liquidacion: string | null
    anticipo: { slug: string } | null
    recibo: { codigo: string } | null
    anulacion: NotaCreditoAnulacion | null
    rechazo: NotaCreditoAnulacion | null
    aplicaciones: NotaCreditoAplicacion[]
    total_aplicaciones: number
    permite_anular: boolean
    permite_rechazar: boolean
}

export interface NotaCreditoPaginacion {
    pagina_actual: number
    por_pagina: number
    total: number
    ultima_pagina: number
    tiene_siguiente: boolean
    tiene_anterior: boolean
}

export interface NotaCreditoIndexResponse {
    success: boolean
    data: NotaCreditoListado[]
    pagination: NotaCreditoPaginacion
}

export interface NotaCreditoDetalleResponse {
    success: boolean
    data: NotaCreditoDetalle
}

export type NotaCreditoTipoDocumento = 'adjunto' | 'comprobante'

export interface NotaCreditoDocumento {
    url: string
    tipo: NotaCreditoTipoDocumento
    expira_en: number
    nombre_archivo: string
}

export interface NotaCreditoDocumentoResponse {
    success: boolean
    data: NotaCreditoDocumento
}

export interface NotaCreditoAnularResponse {
    success: boolean
    message: string
    data: {
        slug: string
        codigo: string
        estado: number
        estado_nombre: string
        monto: number
        saldo_disponible: number
        fecha_anulacion: string
        motivo_anulacion: string
        permite_anular: boolean
    }
}
