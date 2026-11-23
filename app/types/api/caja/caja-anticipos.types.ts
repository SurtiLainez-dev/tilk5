export type UsoAnticipo = 'GENERAL' | 'PAGO_DXC'

export interface FormaPagoAnticipo {
    id: string
    nombre: string
    is_tarjeta: boolean
    tipo: 'EFECTIVO' | 'TARJETA'
}

export interface RegistrarAnticipoPayload {
    cliente_slug: string
    monto: string
    uso: UsoAnticipo
    forma_pago_id: string
    observacion: string
    operacion_uuid: string
    archivo: File | null
}

export interface RegistrarAnticipoRespuesta {
    success: boolean
    registrado: boolean
    operacion_reutilizada: boolean
    message: string
    operacion_uuid: string

    data: {
        cliente: {
            slug: string
            nombre: string
        }
        anticipo: {
            slug: string
            monto: string
            uso: UsoAnticipo
        }
        recibo: {
            codigo: string
            fecha: string
            hora: string
            total: string
            saldo_anterior: string
            saldo_nuevo: string
            pdf_url?: string | null
        }
        nota_credito: {
            slug: string
            codigo: string
            monto: string
            saldo_disponible: string
            estado: number
            modalidad: 'SALDO_FAVOR'
            origen: 'CAJA'
            uso: UsoAnticipo
        }
    }
}

export interface ResumenAnticipo {
    cliente: string
    identidad: string
    uso: string
    formaPago: string
    monto: string
    observacion: string
    archivo: string | null
}

export type AccionReciboAnticipo = 'IMPRIMIR' | 'CORREO' | 'WHATSAPP'
