export interface ClienteDetalle {
    slug: string | null
    nombres: string
    apellidos: string | null
    identidad: string
    rating: string | number | null
    email: string | null
    credito: {
        estado: string
        aprobado: number
        disponible: number
        utilizado: number
        fecha_vencimiento: string | null
    } | null
}

export interface VentaDetalle {
    slug: string
    cod: string
    estado: number
    total: number
    saldo_inicial: number
    saldo_actual: number
    saldo_en_mora: number
    saldo_capital_en_mora: number
    saldo_actual_cap: number
    mora_en_cuotas: number
    para_ponerse_al_dia: number
    cuota: number
    prima: number
    num_cuotas: number
    fecha_prima: string | null
    fecha_vencimiento: string | null
    dias_mora: number
    total_abonado: number
    total_abonado_capital: number
}

export interface ArticuloDetalle {
    slug: string | null
    codigo_sistema: string
    nombre_articulo: string
    modelo: string | null
    marca: string | null
    cantidad: number
    precio: number
    total: number
}

export interface DiferenciaAuditoria {
    campo: string
    almacenado: number | string | null
    esperado: number | string | null
    diferencia?: number
    correcto: boolean
}

export interface AuditoriaCuenta {
    correcto: boolean
    puede_postear: boolean
    mensaje: string
    diferencias: DiferenciaAuditoria[]
    inconsistencias: DiferenciaAuditoria[]
    calculos?: Record<string, unknown>
}

export interface CuotaContrato {
    detalle: string
    fecha_pago: string
    pago_inicial: number
    total_pago: number
    total_abonado: number
    saldo_actual: number
    saldo_cap: number
    saldo_capital: number
    saldo_intereses: number
    capital: number
    interes: number
    mora: number
    is_mora: number
    is_cobro_mora: number
    dias_mora: number
    dias_gracia: number
    estado: number
    saldo_antes: number | null
    saldo_despues: number | null
}

export interface ReciboAnterior {
    codigo: string
    referencia: string | null
    fecha: string
    hora: string
    observacion: string
    total: number
    total_capital: number
    total_interes: number
    total_mora: number
    forma_pago: string
    archivo: string | null
    saldo_anterior: number
    saldo_nuevo: number
}

export interface FormaPagoCaja {
    id: string
    nombre: string
    is_tarjeta: boolean
    tipo: 'EFECTIVO' | 'TARJETA'
}

export interface RespuestaApi<T> {
    success: boolean
    message?: string
    data: T
}

export interface DetalleCuenta {
    cliente: ClienteDetalle | null
    venta: VentaDetalle
    articulos: ArticuloDetalle[]
    auditoria: {
        correcto: boolean
        puede_postear: boolean
        diferencias: DiferenciaAuditoria[]
    }
}

export const PosteoDetalleService = () => {
    const { $api2 } = useNuxtApp()

    const consultar = async <T>(ruta: string): Promise<T> => {
        const { data } = await $api2.get<RespuestaApi<T>>(ruta)

        if (!data?.success || data.data == null) {
            throw new Error(data?.message || 'No fue posible consultar la información.')
        }

        return data.data
    }

    const obtenerDetalle = (slug: string) =>
        consultar<DetalleCuenta>(
            `/cuentas/${encodeURIComponent(slug)}/detalle`,
        )

    const obtenerAuditoria = (slug: string) =>
        consultar<AuditoriaCuenta>(
            `/cuentas/${encodeURIComponent(slug)}/auditoria`,
        )

    const obtenerPlanPagos = async (slug: string) => {
        const data = await consultar<{
            venta_slug: string
            venta_cod: string
            total: number
            pagos: CuotaContrato[]
        }>(`/cuentas/${encodeURIComponent(slug)}/plan-pagos`)

        return data.pagos
    }

    const obtenerRecibos = async (slug: string) => {
        const data = await consultar<{
            venta_slug: string
            venta_cod: string
            total: number
            recibos: ReciboAnterior[]
        }>(`/cuentas/${encodeURIComponent(slug)}/recibos`)

        return data.recibos
    }

    const obtenerFormasPago = () =>
        consultar<FormaPagoCaja[]>('/caja/formas-pago')

    const obtenerMensajeError = (error: unknown): string => {
        const e = error as {
            response?: {
                data?: {
                    message?: string | string[]
                    error?: string
                }
            }
            message?: string
        }

        const mensaje = e?.response?.data?.message

        if (Array.isArray(mensaje)) return mensaje.join(', ')
        if (typeof mensaje === 'string') return mensaje

        return e?.message || 'Ocurrió un error al consultar la cuenta.'
    }

    return {
        obtenerDetalle,
        obtenerAuditoria,
        obtenerPlanPagos,
        obtenerRecibos,
        obtenerFormasPago,
        obtenerMensajeError,
    }
}
