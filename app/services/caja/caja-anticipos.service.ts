import { useCaja } from '@app/composables/caja/useCaja'
import { PosteoDetalleService } from '@app/services/caja/components/posteo-detalle.service'
import type { RegistrarAnticipoPayload, RegistrarAnticipoRespuesta, FormaPagoAnticipo } from '@apptypes/api/caja/caja-anticipos.types'

export const CajaAnticiposService = () => {

    const { $api2 } = useNuxtApp()
    const { obtenerTokenCaja } = useCaja()
    const posteoService = PosteoDetalleService()

    // ==========================================
    // FORMAS DE PAGO
    // ==========================================

    const obtenerFormasPago = async (): Promise<FormaPagoAnticipo[]> => {
        const formas = await posteoService.obtenerFormasPago()

        return formas.map(forma => ({
            ...forma,
            id: String(forma.id),
        }))
    }

    // ==========================================
    // REGISTRAR ANTICIPO
    // ==========================================

    const registrar = async (payload: RegistrarAnticipoPayload): Promise<RegistrarAnticipoRespuesta> => {

        const tokenCaja = obtenerTokenCaja()

        if (!tokenCaja?.trim()) {
            throw new Error('No existe una sesión activa de Caja. Ingresa nuevamente tu PIN.')
        }

        const formulario = new FormData()

        formulario.append('cliente_slug', payload.cliente_slug)
        formulario.append('monto', payload.monto)
        formulario.append('uso', payload.uso)
        formulario.append('forma_pago_id', payload.forma_pago_id)
        formulario.append('observacion', payload.observacion)
        formulario.append('operacion_uuid', payload.operacion_uuid)

        if (payload.archivo) {
            formulario.append('archivo', payload.archivo, payload.archivo.name)
        }

        const { data } = await $api2.post<RegistrarAnticipoRespuesta>(
            '/caja/anticipos/registrar',
            formulario,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'X-Caja-Token': tokenCaja.trim(),
                },
                timeout: 120000,
            },
        )

        if (!data?.success || !data?.registrado || !data?.data?.recibo?.codigo) {
            throw new Error(data?.message || 'No fue posible confirmar el registro del anticipo.')
        }

        return data
    }

    // ==========================================
    // MENSAJES DE ERROR
    // ==========================================

    const obtenerMensajeError = (error: unknown): string => {

        const e = error as {
            code?: string
            response?: {
                data?: {
                    message?: string | string[]
                    mensaje?: string
                }
            }
            message?: string
        }

        if (e.code === 'ECONNABORTED' || e.code === 'ETIMEDOUT') {
            return 'El servidor está tardando en responder. Reintenta la misma operación para evitar duplicar el anticipo.'
        }

        const mensaje = e.response?.data?.message

        if (Array.isArray(mensaje)) return mensaje.join('. ')
        if (typeof mensaje === 'string') return mensaje

        return e.response?.data?.mensaje || e.message || 'Ocurrió un error al procesar el anticipo.'
    }

    return {
        obtenerFormasPago,
        registrar,
        obtenerMensajeError,
    }
}
