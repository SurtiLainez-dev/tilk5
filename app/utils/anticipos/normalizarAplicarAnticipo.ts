import type {
    AnticipoDisponible,
    ApiAnticipo,
    ApiClienteAnticipo,
    ApiDocumentoPorCobrar,
    ApiPagoContrato,
    ApiVentaCliente,
    ClienteAnticipo,
    CuentaCliente,
    DocumentoPorCobrarAplicable,
    PagoAplicable
} from '~/types/api/AnticiposType'

import {
    convertirNumero,
    redondearDinero
} from '~/utils/anticipos/aplicarAnticipo'

/*
|--------------------------------------------------------------------------
| Cliente
|--------------------------------------------------------------------------
*/

export const normalizarClienteAnticipo = (
    cliente: ApiClienteAnticipo
): ClienteAnticipo => {
    return {
        id: convertirNumero(
            cliente.id
        ),

        slug: String(
            cliente.slug || ''
        ),

        identidad: String(
            cliente.identidad ||
            cliente.slug ||
            ''
        ),

        nombres: String(
            cliente.nombres ||
            cliente.nombre ||
            ''
        ),

        apellidos: String(
            cliente.apellidos ||
            cliente.apellido ||
            ''
        )
    }
}

/*
|--------------------------------------------------------------------------
| Anticipo
|--------------------------------------------------------------------------
*/

export const normalizarAnticipo = (
    anticipo: ApiAnticipo
): AnticipoDisponible => {
    const montoOriginal =
        redondearDinero(
            anticipo.monto
        )

    /*
     * Mientras el backend no devuelva
     * monto_disponible, utilizamos:
     *
     * 1. monto_disponible
     * 2. saldo_actual
     * 3. monto
     */
    const montoDisponible =
        redondearDinero(
            anticipo.monto_disponible ??
            anticipo.saldo_actual ??
            montoOriginal
        )

    return {
        id: convertirNumero(
            anticipo.id
        ),

        clienteId: convertirNumero(
            anticipo.cliente_id
        ),

        cuentaContableId:
            convertirNumero(
                anticipo.cc_id
            ),

        reciboId: convertirNumero(
            anticipo.recibo_id
        ),

        reciboCodigo: String(
            anticipo.recibo?.codigo ||
            anticipo.recibo?.cod ||
            `REC-${anticipo.recibo_id}`
        ),

        motivo: String(
            anticipo.motivo ||
            'Anticipo pendiente de aplicar'
        ),

        archivo:
            anticipo.archivo || null,

        fecha:
            anticipo.created_at || null,

        estado: convertirNumero(
            anticipo.estado
        ),

        montoOriginal,

        montoDisponible,

        cuentaContable:
            anticipo.cc
                ? {
                    id: convertirNumero(
                        anticipo.cc.id
                    ),

                    cod: String(
                        anticipo.cc.cod || ''
                    ),

                    cod_dep: String(
                        anticipo.cc.cod_dep || ''
                    ),

                    nombre: String(
                        anticipo.cc.nombre || ''
                    ),

                    ferencia_tabla: null,

                    referencia_id: '',

                    registros: null,

                    total: 0,

                    comentario: '',

                    created_at: null,

                    update_at: null
                }
                : null,

        recibo:
            anticipo.recibo
                ? {
                    id: convertirNumero(
                        anticipo.recibo.id
                    ),

                    codigo: String(
                        anticipo.recibo.codigo ||
                        anticipo.recibo.cod ||
                        `REC-${anticipo.recibo.id}`
                    ),

                    total: redondearDinero(
                        anticipo.recibo.total
                    ),

                    total_capital:
                        redondearDinero(
                            anticipo.recibo
                                .total_capital
                        ),

                    total_interes:
                        redondearDinero(
                            anticipo.recibo
                                .total_interes
                        ),

                    total_mora:
                        redondearDinero(
                            anticipo.recibo
                                .total_mora
                        )
                } as any
                : null
    }
}

/*
|--------------------------------------------------------------------------
| Cuenta del cliente
|--------------------------------------------------------------------------
*/

export const normalizarCuentaCliente = (
    venta: ApiVentaCliente
): CuentaCliente => {
    return {
        id: convertirNumero(
            venta.id
        ),

        slug: String(
            venta.slug || ''
        ),

        clienteId: convertirNumero(
            venta.cliente_id
        ),

        codigo: String(
            `# ${venta.cod}`
        ),

        descripcion: String(
            venta.descripcion ||
            venta.detalle ||
            venta.articulo?.nombre ||
            venta.articulo?.descripcion ||
            'Cuenta de crédito'
        ),

        total: redondearDinero(
            venta.total
        ),

        saldoActual: redondearDinero(
            venta.saldo_actual
        ),

        estado: convertirNumero(
            venta.estado
        ),

        sucursalId:
            venta.sucursal_id !== null &&
            venta.sucursal_id !== undefined
                ? convertirNumero(
                    venta.sucursal_id
                )
                : null
    }
}

export const normalizarCuentasCliente = (
    ventas: ApiVentaCliente[] = []
): CuentaCliente[] => {
    if (!Array.isArray(ventas)) {
        return []
    }

    return ventas
        .map(
            normalizarCuentaCliente
        )
        .filter(
            cuenta => cuenta.id > 0
        )
}

/*
|--------------------------------------------------------------------------
| Pagos normales
|--------------------------------------------------------------------------
*/

export const normalizarPagoContrato = (
    pago: ApiPagoContrato
): PagoAplicable => {
    const pagoInicial =
        redondearDinero(
            pago.pago_inicial
        )

    const totalPago =
        redondearDinero(
            pago.total_pago ??
            pago.pago_inicial ??
            0
        )

    const totalAbonado =
        redondearDinero(
            pago.total_abonado
        )

    const moraPendiente =
        redondearDinero(
            pago.mora
        )

    const interesPendiente =
        redondearDinero(
            pago.saldo_intereses ??
            pago.interes ??
            0
        )

    /*
     * saldo_cap representa únicamente
     * el capital pendiente.
     *
     * saldo_actual ya incluye:
     * capital + mora.
     */
    const saldoNormalPendiente =
        redondearDinero(
            pago.saldo_cap ??
            Math.max(
                0,
                convertirNumero(
                    pago.saldo_actual
                ) -
                moraPendiente -
                interesPendiente
            )
        )

    /*
     * saldo_actual ya representa el total
     * pendiente del pago.
     *
     * No se debe volver a sumar la mora.
     */
    const totalPendiente =
        redondearDinero(
            pago.saldo_actual ??
            (
                saldoNormalPendiente +
                moraPendiente +
                interesPendiente
            )
        )

    return {
        id: convertirNumero(
            pago.id
        ),

        ventaId: convertirNumero(
            pago.venta_id
        ),

        detalle: String(
            pago.detalle ||
            `Pago #${pago.id}`
        ),

        fecha:
            pago.fecha_pago ||
            pago.created_at ||
            null,

        estado: convertirNumero(
            pago.estado
        ),

        pagoInicial,
        totalPago,
        totalAbonado,

        saldoNormalPendiente,
        moraPendiente,
        interesPendiente,
        totalPendiente,

        isMora:
            convertirNumero(
                pago.is_mora
            ) === 1 ||
            moraPendiente > 0,

        cobraMora:
            convertirNumero(
                pago.is_cobro_mora
            ) === 1,

        diasMora: convertirNumero(
            pago.dias_mora
        ),

        inicioMora:
            pago.inicio_mora || null,

        montoAplicar: 0,
        aplicadoMora: 0,
        aplicadoInteres: 0,
        aplicadoSaldo: 0
    }
}

export const normalizarPagosContrato = (
    pagos: ApiPagoContrato[] = []
): PagoAplicable[] => {
    if (!Array.isArray(pagos)) {
        return []
    }

    return pagos
        .map(
            normalizarPagoContrato
        )
        .filter(
            pago =>
                pago.id > 0 &&
                pago.totalPendiente > 0
        )
}

/*
|--------------------------------------------------------------------------
| Documentos por cobrar
|--------------------------------------------------------------------------
*/

export const normalizarDocumentoPorCobrar = (
    documento: ApiDocumentoPorCobrar
): DocumentoPorCobrarAplicable => {
    const totalOriginal =
        redondearDinero(
            documento.total
        )

    const totalAbonado =
        redondearDinero(
            documento.total_abonado
        )

    const saldoCalculado =
        Math.max(
            0,
            totalOriginal -
            totalAbonado
        )

    const saldoPendiente =
        redondearDinero(
            documento.saldo_actual ??
            documento.saldo_pendiente ??
            saldoCalculado
        )

    return {
        id: convertirNumero(
            documento.id
        ),

        detalle: String(
            documento.descripcion ||
            documento.detalle ||
            `Documento por cobrar #${documento.id}`
        ),

        fecha:
            documento.fecha ||
            documento.created_at ||
            null,

        estado: convertirNumero(
            documento.estado
        ),

        totalOriginal,
        saldoPendiente,

        montoAplicar: 0
    }
}

export const normalizarDocumentosPorCobrar = (
    documentos: ApiDocumentoPorCobrar[] = []
): DocumentoPorCobrarAplicable[] => {
    if (!Array.isArray(documentos)) {
        return []
    }

    return documentos
        .map(
            normalizarDocumentoPorCobrar
        )
        .filter(
            documento =>
                documento.id > 0 &&
                documento.saldoPendiente > 0
        )
}
