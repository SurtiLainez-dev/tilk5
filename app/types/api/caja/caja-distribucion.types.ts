
/**
 * TILK CLOUD
 * Módulo: Caja
 * Tipados para la distribución de abonos
 *
 * Esta operación es una simulación.
 * No genera recibos ni modifica saldos.
 */

export type TipoDistribucionPago = 'MORA' | 'CAPITAL'

/**
 * Registro individual de distribución.
 * Representa el importe aplicado a una
 * obligación de pagos_contratos.
 */
export interface CajaDistribucionItem {
    tipo: TipoDistribucionPago

    detalle: string
    obligacion: string

    // Saldo pendiente antes del abono
    pendiente: string

    // Cantidad que se aplicaría
    pagara: string

    // Saldo pendiente después del abono
    saldo: string

    // Monto restante por distribuir
    hay: string
}

/**
 * Información pública de la venta.
 */
export interface CajaDistribucionVenta {
    slug: string
    codigo: string
    saldo_actual: string
}

/**
 * Totales calculados por NestJS.
 */
export interface CajaDistribucionResumen {
    monto_solicitado: string
    total_distribuido: string

    total_mora: string
    total_capital: string

    saldo_venta_estimado: string
}

/**
 * Respuesta de NestJS:
 * POST /caja/pagos/distribuir
 */
export interface CajaDistribucionRespuesta {
    success: boolean
    mensaje: string

    venta: CajaDistribucionVenta

    resumen: CajaDistribucionResumen

    distribucion: CajaDistribucionItem[]

    simulacion: boolean
    registrado: boolean
}

/**
 * Datos enviados a NestJS.
 */
export interface CajaDistribucionSolicitud {
    venta_slug: string
    monto: string | number
}

/**
 * Información de la forma de pago
 * seleccionada en el frontend.
 */
export interface CajaDistribucionFormaPago {
    id: string
    nombre: string
    is_tarjeta: boolean
    tipo: 'EFECTIVO' | 'TARJETA'
}

/**
 * Información necesaria para mostrar
 * el drawer y la vista previa del recibo.
 */
export interface CajaDistribucionPreview {
    cliente_nombre: string
    cliente_identidad: string | null

    venta_slug: string
    venta_codigo: string

    forma_pago: CajaDistribucionFormaPago

    observacion: string

    resultado: CajaDistribucionRespuesta
}
