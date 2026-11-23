export function useNotaCreditoFormato() {
    const moneda = new Intl.NumberFormat('es-HN', {
        style: 'currency',
        currency: 'HNL',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })

    function formatoMoneda(valor: number | string | null | undefined): string {
        const monto = Number(valor ?? 0)
        return moneda.format(Number.isFinite(monto) ? monto : 0)
    }

    function formatoFecha(valor?: string | null, incluirHora = false): string {
        if (!valor) return '—'

        const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor)
        if (coincidencia) return `${coincidencia[3]}/${coincidencia[2]}/${coincidencia[1]}`

        const fecha = new Date(valor)
        if (Number.isNaN(fecha.getTime())) return valor

        return new Intl.DateTimeFormat('es-HN', {
            timeZone: 'America/Tegucigalpa',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            ...(incluirHora ? { hour: '2-digit', minute: '2-digit', hour12: true } : {}),
        }).format(fecha)
    }

    function colorEstado(estado: number): string {
        switch (estado) {
            case 0: return 'grey'
            case 1: return 'success'
            case 2: return 'info'
            case 3: return 'error'
            default: return 'grey'
        }
    }

    function nombreEstado(estado: number): string {
        switch (estado) {
            case 0: return 'Inactiva'
            case 1: return 'Disponible'
            case 2: return 'Liquidada'
            case 3: return 'Anulada'
            default: return 'Desconocido'
        }
    }

    function nombreModalidad(modalidad?: string | null): string {
        switch (modalidad) {
            case 'SALDO_FAVOR': return 'Saldo a favor'
            case 'CUENTA': return 'Aplicada a cuenta'
            default: return 'Sin modalidad'
        }
    }

    function nombreUso(uso?: string | null): string {
        switch (uso) {
            case 'GENERAL': return 'Uso general'
            case 'PAGO_DXC': return 'Pago DXC'
            default: return 'No especificado'
        }
    }

    function nombreAplicacion(tipo: string): string {
        switch (tipo) {
            case 'VENTA_CONTADO': return 'Venta de contado'
            case 'ABONO_CUENTA': return 'Abono a cuenta'
            case 'PAGO_DXC': return 'Pago DXC'
            default: return tipo
        }
    }

    return {
        formatoMoneda, formatoFecha, colorEstado,
        nombreEstado, nombreModalidad, nombreUso, nombreAplicacion,
    }
}
