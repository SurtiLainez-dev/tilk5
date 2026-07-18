import type {
    PagoAplicable,
    DocumentoPorCobrarAplicable,
    ResultadoCalculoPago,
    ResultadoCalculoDXC
} from '~/types/api/AnticiposType'

export type EstadoCuentaVisual = {
    texto: string
    color: string
}

/*
|--------------------------------------------------------------------------
| Conversión y redondeo
|--------------------------------------------------------------------------
*/

export const convertirNumero = (
    valor: unknown
): number => {
    if (
        valor === null ||
        valor === undefined ||
        valor === ''
    ) {
        return 0
    }

    const numero = Number(valor)

    return Number.isFinite(numero)
        ? numero
        : 0
}

export const redondearDinero = (
    valor: unknown
): number => {
    const numero = convertirNumero(valor)

    return Math.round(
        (numero + Number.EPSILON) * 100
    ) / 100
}

/*
|--------------------------------------------------------------------------
| Formatos
|--------------------------------------------------------------------------
*/

export const formatearDinero = (
    valor: unknown
): string => {
    return new Intl.NumberFormat(
        'es-HN',
        {
            style: 'currency',
            currency: 'HNL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    ).format(
        convertirNumero(valor)
    )
}

export const formatearFecha = (
    valor: string | null | undefined
): string => {
    if (!valor) {
        return 'Sin fecha'
    }

    const fecha = new Date(valor)

    if (
        Number.isNaN(
            fecha.getTime()
        )
    ) {
        return valor
    }

    return new Intl.DateTimeFormat(
        'es-HN',
        {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }
    ).format(fecha)
}

/*
|--------------------------------------------------------------------------
| Identidad
|--------------------------------------------------------------------------
*/

export const limpiarIdentidad = (
    valor: string
): string => {
    return String(
        valor || ''
    ).replace(
        /\D/g,
        ''
    )
}

/*
|--------------------------------------------------------------------------
| Validación común de montos
|--------------------------------------------------------------------------
*/

const validarMontoAplicacion = (
    montoSolicitado: unknown,
    montoDisponible: unknown,
    saldoPendiente: unknown
): number => {
    const monto =
        redondearDinero(
            montoSolicitado
        )

    const disponible =
        redondearDinero(
            montoDisponible
        )

    const pendiente =
        redondearDinero(
            saldoPendiente
        )

    const montoOriginal =
        Number(montoSolicitado)

    if (
        !Number.isFinite(
            montoOriginal
        )
    ) {
        throw new Error(
            'Ingrese un monto válido.'
        )
    }

    if (monto <= 0) {
        throw new Error(
            'El monto debe ser mayor que cero.'
        )
    }

    if (disponible <= 0) {
        throw new Error(
            'El anticipo no tiene saldo disponible.'
        )
    }

    if (pendiente <= 0) {
        throw new Error(
            'El registro no tiene saldo pendiente.'
        )
    }

    if (monto > disponible) {
        throw new Error(
            `El monto no puede ser mayor al disponible: ${formatearDinero(disponible)}.`
        )
    }

    if (monto > pendiente) {
        throw new Error(
            `El monto no puede ser mayor al saldo pendiente: ${formatearDinero(pendiente)}.`
        )
    }

    return monto
}

/*
|--------------------------------------------------------------------------
| Cálculo para pagos normales
|--------------------------------------------------------------------------
*/

export const calcularAplicacionPago = (
    pago: PagoAplicable,
    montoSolicitado: number,
    disponible: number
): ResultadoCalculoPago => {
    const totalPendiente =
        redondearDinero(
            pago.totalPendiente
        )

    const monto =
        validarMontoAplicacion(
            montoSolicitado,
            disponible,
            totalPendiente
        )

    /*
     * Prioridad de aplicación:
     *
     * 1. Mora
     * 2. Interés
     * 3. Saldo normal
     */

    const moraPendiente =
        redondearDinero(
            pago.moraPendiente
        )

    const interesPendiente =
        redondearDinero(
            pago.interesPendiente
        )

    const saldoNormalPendiente =
        redondearDinero(
            pago.saldoNormalPendiente
        )

    const aplicadoMora =
        redondearDinero(
            Math.min(
                monto,
                moraPendiente
            )
        )

    const restanteDespuesMora =
        redondearDinero(
            monto -
            aplicadoMora
        )

    const aplicadoInteres =
        redondearDinero(
            Math.min(
                restanteDespuesMora,
                interesPendiente
            )
        )

    const restanteDespuesInteres =
        redondearDinero(
            restanteDespuesMora -
            aplicadoInteres
        )

    const aplicadoSaldo =
        redondearDinero(
            Math.min(
                restanteDespuesInteres,
                saldoNormalPendiente
            )
        )

    const montoAplicar =
        redondearDinero(
            aplicadoMora +
            aplicadoInteres +
            aplicadoSaldo
        )

    if (
        montoAplicar !== monto
    ) {
        throw new Error(
            'No fue posible distribuir correctamente el monto ingresado.'
        )
    }

    return {
        montoAplicar,
        aplicadoMora,
        aplicadoInteres,
        aplicadoSaldo
    }
}

/*
|--------------------------------------------------------------------------
| Cálculo para documentos por cobrar
|--------------------------------------------------------------------------
*/

export const calcularAplicacionDXC = (
    dxc: DocumentoPorCobrarAplicable,
    montoSolicitado: number,
    disponible: number
): ResultadoCalculoDXC => {
    const saldoPendiente =
        redondearDinero(
            dxc.saldoPendiente
        )

    const monto =
        validarMontoAplicacion(
            montoSolicitado,
            disponible,
            saldoPendiente
        )

    return {
        montoAplicar: monto
    }
}

/*
|--------------------------------------------------------------------------
| Estado visual de la cuenta
|--------------------------------------------------------------------------
*/

export const obtenerEstadoCuenta = (
    estado: number
): EstadoCuentaVisual => {
    const estados: Record<
        number,
        EstadoCuentaVisual
    > = {
        1: {
            texto: 'Al día',
            color: 'success'
        },

        2: {
            texto: 'En mora',
            color: 'error'
        },

        3: {
            texto: 'Cancelada',
            color: 'blue-grey'
        },

        4: {
            texto: 'Pendiente',
            color: 'warning'
        }
    }

    return estados[estado] || {
        texto: 'Sin estado',
        color: 'default'
    }
}
