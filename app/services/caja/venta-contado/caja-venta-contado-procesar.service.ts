import { CajaService } from '@app/services/caja/caja.service'

export interface SerieVentaContadoPayload {
    cuerpo_carrito_id: string
    serie_fabricante: string
}

export interface ProcesarVentaContadoPayload {
    operacion_id: string
    carrito_slug: string
    cliente_slug: string
    modalidad: 'DIRECTO' | 'NOTAS_CREDITO'
    forma_pago_id: string
    monto_recibido?: number
    referencia_pos?: string | null
    observacion?: string
    notas_credito?: string[]
    series?: SerieVentaContadoPayload[]
}

export interface SolicitudPagoVentaContado {
    modalidad: 'DIRECTO' | 'NOTAS_CREDITO'
    monto: number
    forma_pago_id: string | null
    efectivo_recibido: number | null
    cambio: number
    referencia_pos: string | null
    observacion: string
    notas_credito: string[]
}

export interface ResultadoVentaContado {
    success: boolean
    message?: string
    data?: {
        codigo_venta: string
        codigo_factura: string
        codigo_recibo_dxc?: string | null
        total: string
        cantidad_articulos: number
        cantidad_remisiones: number
    }
}

export const CajaVentaContadoProcesarService = () => {
    const { $api2 } = useNuxtApp()
    const cajaService = CajaService()

    const registrar = async (payload: ProcesarVentaContadoPayload): Promise<ResultadoVentaContado> => {
        const { data } = await $api2.post<ResultadoVentaContado>(
            '/caja/venta-contado/registrar',
            payload,
            { headers: cajaService.headersSesionCaja() },
        )

        if (!data?.success || !data.data) {
            throw new Error(data?.message || 'No se pudo registrar la venta.')
        }

        return data
    }

    const imprimirDocumento = async (tipo: 'factura' | 'recibo', codigo: string): Promise<void> => {
        const codigoDocumento = codigo?.trim()

        if (!codigoDocumento) throw new Error('No se encontró el código del documento.')

        const ventana = window.open('', '_blank')

        if (!ventana) throw new Error('Permita las ventanas emergentes para imprimir el documento.')

        try {
            const { data } = await $api2.get(
                `/documentos/${tipo}/${encodeURIComponent(codigoDocumento)}/pdf`,
                {
                    headers: cajaService.headersSesionCaja(),
                    responseType: 'blob',
                    timeout: 60000,
                },
            )

            const archivo = new Blob([data], { type: 'application/pdf' })
            const url = URL.createObjectURL(archivo)

            ventana.location.href = url

            window.setTimeout(() => URL.revokeObjectURL(url), 300000)

        } catch (error) {
            ventana.close()
            throw error
        }
    }

    const imprimirFactura = (codigo: string) => imprimirDocumento('factura', codigo)
    const imprimirReciboDxc = (codigo: string) => imprimirDocumento('recibo', codigo)

    const obtenerMensajeError = (error: unknown): string => {
        const e = error as {
            response?: {
                data?: {
                    message?: string | string[]
                }
            }
            message?: string
        }

        const mensaje = e?.response?.data?.message

        return Array.isArray(mensaje)
            ? mensaje.join(', ')
            : mensaje || e?.message || 'No se pudo confirmar la venta.'
    }

    return { registrar, imprimirFactura, imprimirReciboDxc, obtenerMensajeError }
}
