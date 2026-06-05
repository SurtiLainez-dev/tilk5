export type TipoTasaFinanciamiento = 'SIMPLE_MENSUAL' | 'EFECTIVA_MENSUAL'

export type FinanciamientoParams = {
    precioFinal: number
    prima?: number
    tasaInteresAnual?: number
    plazoMeses?: number
    tipoTasa?: TipoTasaFinanciamiento
}

export type FinanciamientoResultado = {
    ok: boolean
    message: string | null

    precioFinal: number
    prima: number
    saldoFinanciar: number

    tasaInteresAnual: number
    tasaMensual: number
    plazoMeses: number

    cuota: number
    totalAPagar: number
    totalInteres: number
}

export function useFinanciamiento() {
    function round(value: number, decimals = 2): number {
        const factor = Math.pow(10, decimals)
        return Math.round((Number(value || 0) + Number.EPSILON) * factor) / factor
    }

    function calcularTasaMensual(
        tasaInteresAnual: number,
        tipoTasa: TipoTasaFinanciamiento = 'SIMPLE_MENSUAL'
    ): number {
        const tasaAnual = Number(tasaInteresAnual || 0) / 100

        if (tasaAnual <= 0) return 0

        if (tipoTasa === 'EFECTIVA_MENSUAL') {
            return Math.pow(1 + tasaAnual, 1 / 12) - 1
        }

        return tasaAnual / 12
    }

    function calcularCuota(params: FinanciamientoParams): FinanciamientoResultado {
        const precioFinal = Number(params.precioFinal || 0)
        const prima = Number(params.prima || 0)
        const tasaInteresAnual = Number(params.tasaInteresAnual || 0)
        const plazoMeses = Number(params.plazoMeses || 0)
        const tipoTasa = params.tipoTasa || 'SIMPLE_MENSUAL'

        if (precioFinal <= 0) {
            return resultadoError('El precio final debe ser mayor a 0.', {
                precioFinal,
                prima,
                tasaInteresAnual,
                plazoMeses,
            })
        }

        if (prima < 0) {
            return resultadoError('La prima no puede ser menor a 0.', {
                precioFinal,
                prima,
                tasaInteresAnual,
                plazoMeses,
            })
        }

        if (prima >= precioFinal) {
            return resultadoError('La prima no puede ser igual o mayor al precio final.', {
                precioFinal,
                prima,
                tasaInteresAnual,
                plazoMeses,
            })
        }

        if (plazoMeses <= 0) {
            return resultadoError('El plazo en meses debe ser mayor a 0.', {
                precioFinal,
                prima,
                tasaInteresAnual,
                plazoMeses,
            })
        }

        if (tasaInteresAnual < 0) {
            return resultadoError('La tasa de interés anual no puede ser menor a 0.', {
                precioFinal,
                prima,
                tasaInteresAnual,
                plazoMeses,
            })
        }

        const saldoFinanciar = round(precioFinal - prima)
        const tasaMensual = calcularTasaMensual(tasaInteresAnual, tipoTasa)

        let cuota = 0

        if (tasaMensual <= 0) {
            cuota = saldoFinanciar / plazoMeses
        } else {
            cuota =
                (saldoFinanciar * tasaMensual) /
                (1 - Math.pow(1 + tasaMensual, -plazoMeses))
        }

        cuota = round(cuota)

        const totalAPagar = round(prima + cuota * plazoMeses)
        const totalInteres = round(totalAPagar - precioFinal)

        return {
            ok: true,
            message: null,

            precioFinal: round(precioFinal),
            prima: round(prima),
            saldoFinanciar,

            tasaInteresAnual: round(tasaInteresAnual),
            tasaMensual: round(tasaMensual * 100, 6),
            plazoMeses,

            cuota,
            totalAPagar,
            totalInteres,
        }
    }

    function calcularPrimaPorPorcentaje(precioFinal: number, porcentajePrima: number): number {
        return round(Number(precioFinal || 0) * (Number(porcentajePrima || 0) / 100))
    }

    function calcularPorcentajePrima(precioFinal: number, prima: number): number {
        const precio = Number(precioFinal || 0)

        if (precio <= 0) return 0

        return round((Number(prima || 0) / precio) * 100)
    }

    function resultadoError(
        message: string,
        params: {
            precioFinal: number
            prima: number
            tasaInteresAnual: number
            plazoMeses: number
        }
    ): FinanciamientoResultado {
        return {
            ok: false,
            message,

            precioFinal: round(params.precioFinal),
            prima: round(params.prima),
            saldoFinanciar: 0,

            tasaInteresAnual: round(params.tasaInteresAnual),
            tasaMensual: 0,
            plazoMeses: Number(params.plazoMeses || 0),

            cuota: 0,
            totalAPagar: 0,
            totalInteres: 0,
        }
    }

    return {
        calcularCuota,
        calcularTasaMensual,
        calcularPrimaPorPorcentaje,
        calcularPorcentajePrima,
        round,
    }
}
