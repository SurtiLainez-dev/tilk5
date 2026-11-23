import type { AxiosError } from 'axios'

import type {
    NotaCreditoCliente,
    NotaCreditoCuenta,
    TipoNotaCredito,
    CrearNotaCreditoPayload,
    NotaCreditoCreada,
    RespuestaNotaCredito,
    RespuestaNotaCreditoError,
} from '@apptypes/response/contabilidad/nota-credito-cliente.types'


export const NotasCreditoClientesService = () => {

    const { $api2 } = useNuxtApp()

    const base = '/contabilidad/notas-creditos/clientes'

    const baseCatalogos = '/notas-credito-clientes'

    // ==========================================
    // BUSCAR CLIENTES
    // ==========================================

    async function buscarClientes(
        termino: string,
    ): Promise<NotaCreditoCliente[]> {

        const buscar = termino.trim()

        if (buscar.length < 3) {
            return []
        }

        const { data } = await $api2.get<
            RespuestaNotaCredito<NotaCreditoCliente[]>
        >(
            '/clientes/buscar',
            {
                params: {
                    buscar,
                },
            },
        )

        if (!data?.success || !Array.isArray(data.data)) {

            throw new Error(
                data?.message ||
                'No fue posible buscar los clientes.',
            )

        }

        return data.data

    }

    // ==========================================
    // CONSULTAR CUENTAS DEL CLIENTE
    // ==========================================

    async function obtenerCuentas(
        clienteSlug: string,
    ): Promise<NotaCreditoCuenta[]> {

        const { data } = await $api2.get<
            RespuestaNotaCredito<NotaCreditoCuenta[]>
        >(
            `${base}/${encodeURIComponent(clienteSlug)}/cuentas`,
        )

        if (!data?.success || !Array.isArray(data.data)) {

            throw new Error(
                data?.message ||
                'No fue posible consultar las cuentas.',
            )

        }

        return data.data

    }

    // ==========================================
    // CATÁLOGO DE TIPOS DE NOTAS DE CRÉDITO
    // ==========================================

    async function obtenerTipos():
        Promise<TipoNotaCredito[]> {

        const { data } = await $api2.get<
            RespuestaNotaCredito<TipoNotaCredito[]>
        >(
            `${baseCatalogos}/tipos`,
        )

        if (!data?.success || !Array.isArray(data.data)) {

            throw new Error(
                data?.message ||
                'No fue posible consultar los tipos.',
            )

        }

        return data.data

    }

    // ==========================================
    // CREAR NOTA DE CRÉDITO
    // ==========================================

    // ==========================================
// CREAR NOTA DE CRÉDITO
// ==========================================

    async function crear(payload: CrearNotaCreditoPayload): Promise<NotaCreditoCreada> {

        const formulario = new FormData()

        formulario.append('operacion_uuid', payload.operacion_uuid)
        formulario.append('cliente_slug', payload.cliente_slug)
        formulario.append('modalidad', payload.modalidad)
        formulario.append('tipo_nota_credito_codigo', payload.tipo_nota_credito_codigo)
        formulario.append('monto', payload.monto)
        formulario.append('concepto', payload.concepto)
        formulario.append('motivo', payload.motivo)

        if (payload.uso) {
            formulario.append('uso', payload.uso)
        }

        if (payload.venta_slug) {
            formulario.append('venta_slug', payload.venta_slug)
        }

        if (payload.referencia) {
            formulario.append('referencia', payload.referencia)
        }

        if (payload.fecha_vencimiento) {
            formulario.append('fecha_vencimiento', payload.fecha_vencimiento)
        }

        // Archivo adjunto
        const archivo = Array.isArray(payload.archivo) ? payload.archivo[0] : payload.archivo

        if (archivo) {

            if (!(archivo instanceof File)) {
                throw new Error('El archivo seleccionado no es válido.')
            }

            formulario.append('archivo', archivo, archivo.name)
        }

        const { data } = await $api2.post<{
            success: boolean
            message?: string
            data: NotaCreditoCreada
        }>(base, formulario, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            timeout: 60000,
            transformRequest: [(data) => data],
        })

        if (!data?.success || !data.data?.slug || !data.data?.codigo) {
            throw new Error(data?.message || 'No se pudo confirmar el registro de la nota de crédito.')
        }

        return data.data
    }

    // ==========================================
    // MANEJO DE ERRORES
    // ==========================================

    function obtenerMensajeError(
        error: unknown,
    ): string {

        const axiosError =
            error as AxiosError<RespuestaNotaCreditoError>

        const respuesta = axiosError.response?.data

        const mensaje = Array.isArray(respuesta?.message)
            ? respuesta.message.join(', ')
            : respuesta?.message ||
            respuesta?.msg ||
            respuesta?.error

        if (mensaje) return mensaje

        switch (axiosError.response?.status) {

            case 401:
                return 'Tu sesión ha expirado.'

            case 403:
                return 'No tienes permisos para realizar esta operación.'

            case 404:
                return 'No se encontró el recurso solicitado.'

            case 409:
                return 'Existe un conflicto con esta operación. Verifica la nota antes de volver a intentar.'

            case 422:
                return 'Verifica los datos ingresados.'

            case 413:
                return 'El archivo adjunto supera el tamaño permitido.'

        }

        if (axiosError.code === 'ECONNABORTED') {

            return 'El servidor tardó demasiado en responder. Reintenta la misma operación sin modificar los datos.'

        }

        if (axiosError.code === 'ERR_NETWORK') {

            return 'No fue posible conectar con el servidor.'

        }

        if (error instanceof Error) {

            return error.message

        }

        return 'No fue posible completar la operación.'

    }

    // ==========================================
    // MÉTODOS DISPONIBLES
    // ==========================================

    return {

        buscarClientes,
        obtenerCuentas,
        obtenerTipos,
        crear,
        obtenerMensajeError,

    }

}
