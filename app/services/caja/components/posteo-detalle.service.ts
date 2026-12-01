
import { useCaja } from '@app/composables/caja/useCaja'

import type {
    CajaDistribucionRespuesta,
} from '@apptypes/api/caja/caja-distribucion.types'

export interface ClienteDetalle {
    slug: string | null
    nombres: string
    apellidos: string | null
    identidad: string
    rating: string | number | null
    email: string | null
    telefono_principal?: {
        cod_pais: string
        numero: string
        detalle: string | null
    } | null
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
    total_abonado_capital: number,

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

export interface ProcesarPagoCajaPayload {
    operacion_id: string
    venta_slug: string
    monto: string | number
    forma_pago_id: string | number
    notas_credito?: { slug: string; monto: string }[]
    observacion: string
    avisar_auditoria: boolean
    historial?: string | null
}

export interface ProcesarPagoCajaRespuesta {
    success: boolean
    message?: string
    mensaje?: string
    registrado: boolean
    estado_operacion: string
    operacion_id: string
    recibo?: {
        codigo: string
        total: string | number
        saldo_anterior: string | number
        saldo_nuevo: string | number
        pdf_url: string | null
        verificacion_url?: string | null
    }
}

export const PosteoDetalleService = () => {
    const { $api2 } = useNuxtApp()
    const { obtenerTokenCaja } = useCaja()

    // ==========================================
    // CONSULTAS GENERALES
    // ==========================================

    const consultar = async <T>(ruta: string): Promise<T> => {
        const { data } = await $api2.get<RespuestaApi<T>>(ruta)
        if (!data?.success || data.data == null) throw new Error(data?.message || 'No fue posible consultar la información.')
        return data.data
    }

    const obtenerDetalle = (slug: string) => consultar<DetalleCuenta>(`/cuentas/${encodeURIComponent(slug)}/detalle`)

    const obtenerAuditoria = (slug: string) => consultar<AuditoriaCuenta>(`/cuentas/${encodeURIComponent(slug)}/auditoria`)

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

    const obtenerFormasPago = () => consultar<FormaPagoCaja[]>('/caja/formas-pago')

    // ==========================================
    // DISTRIBUIR PAGO
    // ==========================================

    const distribuirPago = async (slug: string, monto: number): Promise<CajaDistribucionRespuesta & { pagos: CajaDistribucionRespuesta['distribucion'] }> => {
        if (!slug?.trim()) throw new Error('No se ha identificado la venta.')
        if (!Number.isFinite(monto) || monto <= 0) throw new Error('Debes ingresar un monto válido mayor que cero.')

        const montoCentavos = Math.round(monto * 100)
        if (Math.abs(monto * 100 - montoCentavos) > 0.000001) throw new Error('El monto solo puede tener dos decimales.')

        const tokenCaja = obtenerTokenCaja()
        console.log('[TILK DISTRIBUCION] Consultando sesión de Caja', { tokenPresente: Boolean(tokenCaja), longitud: tokenCaja?.length ?? 0 })

        if (!tokenCaja?.trim()) throw new Error('No existe una sesión activa de Caja. Ingresa tu PIN nuevamente.')

        const payload = { venta_slug: slug.trim(), monto: Number((montoCentavos / 100).toFixed(2)) }
        const headers = { 'X-Caja-Token': tokenCaja.trim() }

        console.log('[TILK DISTRIBUCION] Enviando petición', {
            ruta: '/caja/pagos/distribuir',
            ventaSlug: payload.venta_slug,
            monto: payload.monto,
            headerCajaPresente: Boolean(headers['X-Caja-Token']),
            longitudToken: headers['X-Caja-Token'].length,
        })

        const { data } = await $api2.post<CajaDistribucionRespuesta>('/caja/pagos/distribuir', payload, { headers })

        console.log('[TILK DISTRIBUCION] Respuesta recibida', {
            success: data?.success,
            operacionPresente: Boolean(data?.operacion_id),
            estadoOperacion: data?.estado_operacion,
            totalDistribuciones: data?.distribucion?.length ?? 0,
        })

        if (!data || data.success !== true || !data.resumen || !Array.isArray(data.distribucion)) {
            throw new Error(data?.mensaje || 'No fue posible calcular la distribución del pago.')
        }

        if (typeof data.operacion_id !== 'string' || !data.operacion_id.trim()) {
            throw new Error('NestJS no devolvió el identificador de la operación.')
        }

        return { ...data, pagos: data.distribucion }
    }

    // ==========================================
    // PROCESAR PAGO DEFINITIVO
    // ==========================================

    const listarNotas = async <T>(ventaSlug: string): Promise<T[]> => {
        const token = obtenerTokenCaja()
        if (!token) throw new Error('Inicia una sesión de Caja para consultar las notas.')
        const { data } = await $api2.get<T[]>(
            '/caja/pagos/' + encodeURIComponent(ventaSlug) + '/notas-credito',
            { headers: { 'X-Caja-Token': token } },
        )
        return data
    }

    const procesarPago = async (payload: ProcesarPagoCajaPayload): Promise<ProcesarPagoCajaRespuesta> => {
        console.log('[TILK POSTEO] Iniciando procesamiento', {
            operacion_id: payload.operacion_id,
            venta_slug: payload.venta_slug,
            monto: payload.monto,
            forma_pago_id: payload.forma_pago_id,
            avisar_auditoria: payload.avisar_auditoria,
        })

        if (!payload.operacion_id?.trim()) throw new Error('No se encontró el identificador de la operación.')
        if (!payload.venta_slug?.trim()) throw new Error('No se ha identificado la venta.')

        const monto = Number(payload.monto)
        if (!Number.isFinite(monto) || monto <= 0) throw new Error('El monto del pago no es válido.')

        const montoCentavos = Math.round(monto * 100)
        if (Math.abs(monto * 100 - montoCentavos) > 0.000001) throw new Error('El monto solo puede tener dos decimales.')
        if (!String(payload.forma_pago_id ?? '').trim()) throw new Error('Debes seleccionar una forma de pago.')
        if (typeof payload.avisar_auditoria !== 'boolean') throw new Error('El indicador de auditoría no es válido.')

        // ======================================
        // VALIDAR SESIÓN DE CAJA
        // ======================================

        const tokenCaja = obtenerTokenCaja()
        if (!tokenCaja?.trim()) throw new Error('No existe una sesión activa de Caja. Ingresa tu PIN nuevamente.')

        const headers = { 'X-Caja-Token': tokenCaja.trim() }

        // ======================================
        // PREPARAR DATOS
        // ======================================

        const datos = {
            operacion_id: payload.operacion_id.trim(),
            venta_slug: payload.venta_slug.trim(),
            monto: Number((montoCentavos / 100).toFixed(2)),
            forma_pago_id: payload.forma_pago_id,
            notas_credito: payload.notas_credito,
            observacion: payload.observacion ?? '',
            avisar_auditoria: payload.avisar_auditoria,
            historial: payload.historial ?? null,
        }

        console.log('[TILK POSTEO] Enviando al backend', {
            ruta: '/caja/pagos/procesar',
            operacion_id: datos.operacion_id,
            monto: datos.monto,
            avisar_auditoria: datos.avisar_auditoria,
            sesionCajaPresente: true,
        })

        // ======================================
        // PROCESAR EN NESTJS
        // ======================================

        try {
            const { data } = await $api2.post<ProcesarPagoCajaRespuesta>(
                '/caja/pagos/procesar',
                datos,
                {
                    headers,
                    timeout: 120000, // Hasta 120 segundos para recibir respuesta
                },
            )

            console.log('[TILK POSTEO] Respuesta del backend', {
                success: data?.success,
                registrado: data?.registrado,
                estado_operacion: data?.estado_operacion,
                operacion_id: data?.operacion_id,
                recibo_codigo: data?.recibo?.codigo,
            })

            if (!data || data.success !== true || data.registrado !== true || data.estado_operacion !== 'COMPLETADO') {
                throw new Error(data?.message || data?.mensaje || 'El backend no confirmó que el pago fue registrado.')
            }

            if (!data.recibo?.codigo) throw new Error('El pago fue confirmado, pero el backend no devolvió el código del recibo.')

            console.log('[TILK POSTEO] Pago confirmado correctamente', {
                operacion_id: data.operacion_id,
                recibo: data.recibo.codigo,
            })

            return data
        } catch (error) {
            console.error('[TILK POSTEO] Error procesando el pago', {
                operacion_id: datos.operacion_id,
                error: obtenerMensajeError(error),
            })

            throw error
        }
    }

    // ==========================================
    // MENSAJES DE ERROR
    // ==========================================

    const obtenerMensajeError = (error: unknown): string => {
        const e = error as {
            response?: {
                data?: {
                    message?: string | string[]
                    mensaje?: string
                    error?: string
                }
            }
            message?: string
        }

        const mensaje = e?.response?.data?.message
        if (Array.isArray(mensaje)) return mensaje.join(', ')
        if (typeof mensaje === 'string') return mensaje
        if (typeof e?.response?.data?.mensaje === 'string') return e.response.data.mensaje

        return e?.message || 'Ocurrió un error al consultar la cuenta.'
    }

    return {
        obtenerDetalle,
        obtenerAuditoria,
        obtenerPlanPagos,
        obtenerRecibos,
        obtenerFormasPago,
        obtenerMensajeError,
        distribuirPago,
        procesarPago,
        listarNotas,
    }
}
