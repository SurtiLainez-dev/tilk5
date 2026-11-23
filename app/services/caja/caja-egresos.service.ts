
import type { AxiosError } from 'axios'
import { CajaService } from '@app/services/caja/caja.service'

// ==========================================
// INTERFACES
// ==========================================

export interface RegistrarEgresoPayload {
    slug: string
    fecha: string
    montoDepositado: number
    referencia: string
    observacion?: string
    comprobante: File
    cierreCajaId?: number | string | null
}

export interface CajaEgresoResponse<T = unknown> {
    success: boolean
    message: string
    data?: T
}

interface CajaEgresoErrorResponse {
    success?: boolean
    statusCode?: number
    message?: string | string[]
    error?: string
    msg?: string
}

// ==========================================
// SERVICE DE EGRESOS
// ==========================================

export const CajaEgresosService = () => {

    const { $api2 } = useNuxtApp()

    const cajaService = CajaService()

    const LOG = '[TILK CAJA EGRESOS]'

    // ==========================================
    // REGISTRAR EGRESO
    // ==========================================

    const registrarEgreso = async (
        payload: RegistrarEgresoPayload
    ): Promise<CajaEgresoResponse> => {

        // ======================================
        // VALIDAR DATOS
        // ======================================

        if (!payload.slug?.trim()) {
            throw new Error(
                'No se recibió el identificador de la caja.'
            )
        }

        if (
            !Number.isFinite(payload.montoDepositado) ||
            payload.montoDepositado <= 0
        ) {
            throw new Error(
                'El monto del egreso debe ser mayor a cero.'
            )
        }

        if (!payload.referencia?.trim()) {
            throw new Error(
                'Debes ingresar la referencia bancaria.'
            )
        }

        if (
            typeof File === 'undefined' ||
            !(payload.comprobante instanceof File)
        ) {
            throw new Error(
                'Debes adjuntar un comprobante PDF válido.'
            )
        }

        if (payload.comprobante.type !== 'application/pdf') {
            throw new Error(
                'El comprobante debe estar en formato PDF.'
            )
        }

        if (payload.comprobante.size === 0) {
            throw new Error(
                'El comprobante PDF está vacío.'
            )
        }

        if (payload.comprobante.size > 15 * 1024 * 1024) {
            throw new Error(
                'El comprobante no puede superar los 15 MB.'
            )
        }

        // ======================================
        // PREPARAR FORM DATA
        // ======================================

        const formData = new FormData()

        formData.append(
            'slug',
            payload.slug.trim()
        )

        formData.append(
            'fecha',
            payload.fecha
        )

        formData.append(
            'montoDepositado',
            payload.montoDepositado.toFixed(2)
        )

        formData.append(
            'referencia',
            payload.referencia.trim()
        )

        formData.append(
            'observacion',
            payload.observacion?.trim() ?? ''
        )

        // Adjuntar el archivo PDF real.
        formData.append(
            'comprobante',
            payload.comprobante,
            payload.comprobante.name
        )

        if (
            payload.cierreCajaId !== null &&
            payload.cierreCajaId !== undefined
        ) {
            formData.append(
                'cierre_caja_id',
                String(payload.cierreCajaId)
            )
        }

        // ======================================
        // HEADERS DE SESIÓN DE CAJA
        // ======================================

        const headersSesion = cajaService.headersSesionCaja()

        // Conservar los headers de autenticación,
        // eliminando cualquier Content-Type previo.
        //
        // Axios y el navegador deben generar el
        // boundary de multipart/form-data.

        const headers: Record<string, string> = {}

        for (const [nombre, valor] of Object.entries(
            headersSesion ?? {}
        )) {
            if (nombre.toLowerCase() === 'content-type') {
                continue
            }

            if (valor !== undefined && valor !== null) {
                headers[nombre] = String(valor)
            }
        }

        // ======================================
        // VERIFICAR CONTENIDO DEL FORM DATA
        // ======================================

        console.info(
            `${LOG} Preparando registro de egreso`,
            {
                slug: payload.slug,
                monto: payload.montoDepositado,
                fecha: payload.fecha,
                referencia: payload.referencia,
                comprobante: {
                    nombre: payload.comprobante.name,
                    tipo: payload.comprobante.type,
                    tamano: payload.comprobante.size,
                    esArchivo: payload.comprobante instanceof File,
                },
                cierreCajaId: payload.cierreCajaId ?? null,
            }
        )

        // Verificar que el archivo realmente está
        // incorporado dentro del FormData.
        const archivoAdjunto = formData.get('comprobante')

        if (
            typeof File === 'undefined' ||
            !(archivoAdjunto instanceof File)
        ) {
            throw new Error(
                'No fue posible adjuntar el PDF al formulario.'
            )
        }

        console.info(
            `${LOG} PDF incorporado correctamente al FormData`,
            {
                nombre: archivoAdjunto.name,
                tamano: archivoAdjunto.size,
                tipo: archivoAdjunto.type,
            }
        )

        // ======================================
        // ENVIAR A NESTJS
        // ======================================

        try {

            const { data } =
                await $api2.post<CajaEgresoResponse>(
                    '/caja/egresos',
                    formData,
                    {
                        headers,

                        // Axios debe conservar FormData
                        // sin convertirlo a JSON.
                        transformRequest: [
                            (data) => data
                        ],

                        // Permitir tiempo suficiente
                        // para subir un PDF de hasta 15 MB.
                        timeout: 120000,
                    }
                )

            // ==================================
            // VALIDAR RESPUESTA
            // ==================================

            if (!data || data.success !== true) {
                throw new Error(
                    data?.message ||
                    'El servidor no confirmó el registro del egreso.'
                )
            }

            console.info(
                `${LOG} Egreso registrado correctamente`,
                data
            )

            return data

        } catch (error: unknown) {

            console.error(
                `${LOG} Error registrando egreso`,
                error
            )

            throw error
        }
    }

    // ==========================================
    // OBTENER MENSAJE DE ERROR
    // ==========================================

    const obtenerMensajeError = (
        error: unknown
    ): string => {

        const axiosError =
            error as AxiosError<CajaEgresoErrorResponse>

        const status =
            axiosError.response?.status

        const data =
            axiosError.response?.data

        const mensajeBackend =
            Array.isArray(data?.message)
                ? data.message.join(', ')
                : typeof data?.message === 'string'
                    ? data.message
                    : typeof data?.msg === 'string'
                        ? data.msg
                        : typeof data?.error === 'string'
                            ? data.error
                            : null

        if (mensajeBackend?.trim()) {
            return mensajeBackend.trim()
        }

        if (status === 401) {
            return 'La sesión de caja no es válida o ha expirado.'
        }

        if (status === 403) {
            return 'No tienes permisos para registrar egresos en esta caja.'
        }

        if (status === 404) {
            return 'La ruta de egresos no está disponible en NestJS.'
        }

        if (status === 400 || status === 422) {
            return 'Los datos del egreso no son válidos.'
        }

        if (status === 413) {
            return 'El comprobante PDF supera el tamaño permitido.'
        }

        if (status === 415) {
            return 'El servidor rechazó el formato del comprobante.'
        }

        if (status && status >= 500) {
            return 'Ocurrió un error en el servidor al registrar el egreso.'
        }

        if (axiosError.code === 'ECONNABORTED') {
            return 'El servidor tardó demasiado en responder. Verifica si el egreso fue registrado antes de volver a enviarlo.'
        }

        if (axiosError.code === 'ERR_NETWORK') {
            return 'No se pudo establecer comunicación con el servidor. Verifica si el egreso fue registrado antes de reintentarlo.'
        }

        if (error instanceof Error) {
            return error.message
        }

        return 'No fue posible registrar el egreso.'
    }

    // ==========================================
    // MÉTODOS DISPONIBLES
    // ==========================================

    return {
        registrarEgreso,
        obtenerMensajeError,
    }
}
