
import type { FichaGarantiaType } from '@apptypes/response/sac/FichasGarantiasResponse'

export interface FichaGarantiaDetalleType extends FichaGarantiaType {
    venta?: any | null
    remision_articulo?: any | null
    archivos?: any[]
    comentario_ficha_garantias?: any[]
    valores_dinamicos?: any[]
    comentario_inicial_usuario?: string | null
}

interface ApiResponse<T> {
    ok: boolean
    message?: string
    data: T
}

export interface MultipartParte {
    PartNumber: number
    ETag: string
    Size: number
}

export interface MultipartInicio {
    sesion_id: number
    parte_size: number
    total_partes: number
    size_bytes: number
    expires_at: string
}

export interface MultipartFirma {
    sesion_id: number
    numero_parte: number
    url: string
    metodo: string
    size_bytes: number
}

export interface MultipartEstado {
    sesion_id: number
    estado: string
    archivo_id: number | null
    partes: MultipartParte[]
    bytes_subidos: number
    size_bytes: number
    parte_size: number
    total_partes: number
    expires_at?: string
}

export interface MultipartCompletado {
    sesion_id: number
    archivo_id: number
    archivo?: any
}

export function FichaGarantiaService() {
    const { $api } = useNuxtApp()

    const ruta = (slug: string) =>
        `sac/garantias/${encodeURIComponent(slug)}`

    const rutaDetalle = (slug: string) =>
        `sac/garantias/detalle/${encodeURIComponent(slug)}`

    const getDetalle = async (
        slug: string
    ): Promise<ApiResponse<FichaGarantiaDetalleType>> => {
        const { data } = await $api.get(rutaDetalle(slug))
        return data
    }

    const recibirFicha = async (
        slug: string,
        comentario: string
    ): Promise<ApiResponse<FichaGarantiaDetalleType>> => {
        const { data } = await $api.post(
            `${rutaDetalle(slug)}/recibir`,
            { comentario_inicial_usuario: comentario }
        )
        return data
    }

    const getFacturasProveedor = async (slug: string) => {
        const { data } = await $api.get(
            `${rutaDetalle(slug)}/facturas-proveedor`
        )
        return data
    }

    const vincularFacturaProveedor = async (
        slug: string,
        facturaProveedorId: number
    ) => {
        const { data } = await $api.put(
            `${rutaDetalle(slug)}/factura-proveedor`,
            { factura_proveedor_id: facturaProveedorId }
        )
        return data
    }

    const rechazarFicha = async (
        slug: string,
        payload: {
            rechazado_por: 'PROVEEDOR' | 'SURTIDORA_LAINEZ'
            motivo_rechazo: string
        }
    ) => {
        const { data } = await $api.post(
            `${rutaDetalle(slug)}/rechazar`,
            payload
        )
        return data
    }

    const getComentarios = async (slug: string) => {
        const { data } = await $api.get(
            `${rutaDetalle(slug)}/comentarios`
        )
        return data
    }

    const agregarComentario = async (
        slug: string,
        comentario: string
    ) => {
        const { data } = await $api.post(
            `${rutaDetalle(slug)}/comentarios`,
            { comentario }
        )
        return data
    }

    async function getArchivosGarantia(slug: string) {
        const response = await $api.get(`${ruta(slug)}/archivos`)
        return response.data
    }

    async function actualizarVisibilidadArchivo(
        slug: string,
        archivoId: number,
        isPublico: boolean
    ) {
        const response = await $api.patch(
            `${ruta(slug)}/archivos/${archivoId}/visibilidad`,
            { is_publico: isPublico ? 1 : 0 }
        )
        return response.data
    }

    async function subirArchivosGarantia(
        slug: string,
        archivo: File,
        onProgress?: (porcentaje: number) => void,
        isPublico: boolean = false
    ) {
        const formData = new FormData()

        formData.append('archivos[]', archivo, archivo.name)
        formData.append('is_publico', isPublico ? '1' : '0')

        const response = await $api.post(
            `${ruta(slug)}/archivos`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                onUploadProgress: (event: any) => {
                    if (!event.total) return

                    const porcentaje = Math.min(
                        100,
                        Math.round((event.loaded * 100) / event.total)
                    )

                    onProgress?.(porcentaje)
                },
                timeout: 600000
            }
        )

        return response.data
    }

    // ==========================================
    // MULTIPART: VIDEOS DIRECTOS A SPACES
    // ==========================================

    async function iniciarMultipart(
        slug: string,
        archivo: File
    ): Promise<ApiResponse<MultipartInicio>> {
        const { data } = await $api.post(
            `${ruta(slug)}/multipart/iniciar`,
            {
                nombre_original: archivo.name,
                mime_type: archivo.type,
                size_bytes: archivo.size
            }
        )
        return data
    }

    async function firmarParteMultipart(
        slug: string,
        sesionId: number,
        numeroParte: number
    ): Promise<ApiResponse<MultipartFirma>> {
        const { data } = await $api.post(
            `${ruta(slug)}/multipart/firmar-parte`,
            {
                sesion_id: sesionId,
                numero_parte: numeroParte
            }
        )
        return data
    }

    async function estadoMultipart(
        slug: string,
        sesionId: number
    ): Promise<ApiResponse<MultipartEstado>> {
        const { data } = await $api.get(
            `${ruta(slug)}/multipart/${sesionId}/estado`
        )
        return data
    }

    async function completarMultipart(
        slug: string,
        sesionId: number
    ): Promise<ApiResponse<MultipartCompletado>> {
        const { data } = await $api.post(
            `${ruta(slug)}/multipart/completar`,
            { sesion_id: sesionId }
        )
        return data
    }

    async function cancelarMultipart(
        slug: string,
        sesionId: number
    ) {
        const { data } = await $api.post(
            `${ruta(slug)}/multipart/cancelar`,
            { sesion_id: sesionId }
        )
        return data
    }

    // ==========================================
    // FUNCIONES EXISTENTES
    // ==========================================

    async function getDocumentoGarantia(
        slug: string,
        archivoId: number
    ) {
        const response = await $api.get(
            `${ruta(slug)}/archivos/${archivoId}/documento`
        )
        return response.data
    }

    async function actualizarUbicacion(
        slug: string,
        ubicacion_articulo: string
    ) {
        const response = await $api.put(
            `${ruta(slug)}/ubicacion`,
            { ubicacion_articulo }
        )
        return response.data
    }

    async function pasarAProcesando(slug: string) {
        const response = await $api.put(
            `${ruta(slug)}/procesando`
        )
        return response.data
    }

    async function guardarNotaCredito(
        slug: string,
        num_nota_credito: number
    ) {
        const response = await $api.put(
            `${ruta(slug)}/nota-credito`,
            { num_nota_credito }
        )
        return response.data
    }

    async function aplicarNotaCredito(slug: string) {
        const response = await $api.put(
            `${ruta(slug)}/nota-credito/aplicar`
        )
        return response.data
    }

    async function rechazarDesdeEstados(
        slug: string,
        rechazado_por: string,
        motivo_rechazo: string
    ) {
        const response = await $api.put(
            `${ruta(slug)}/rechazar`,
            { rechazado_por, motivo_rechazo }
        )
        return response.data
    }

    async function notificarProveedorGarantia(slug: string) {
        const response = await $api.patch(
            `${ruta(slug)}/notificar-proveedor`
        )
        return response.data
    }

    async function getNotasCreditosProveedor(
        slug: string,
        proveedorId: number
    ): Promise<NotasCreditoProveedorResponse> {
        const { data } = await $api.get(
            `${ruta(slug)}/notas-creditos/proveedor/${proveedorId}`
        )

        return data
    }

    async function getNotasCreditosProveedor(
        slug: string,
        proveedorId: number
    ): Promise<ApiResponse<NotaCreditoProveedor[]>> {
        const { data } = await $api.get(
            `${ruta(slug)}/notas-creditos/proveedor/${proveedorId}`
        )

        return data
    }

    async function crearNotaCredito(
        slug: string,
        payload: {
            referencia: string
            concepto: string
            total: number
            factura_proveedor_id?: number | null
            file: File
        }
    ) {
        const formData = new FormData()

        formData.append('referencia', payload.referencia.trim())
        formData.append('concepto', payload.concepto.trim())
        formData.append('total', String(payload.total))
        formData.append('file', payload.file, payload.file.name)

        if (payload.factura_proveedor_id != null) {
            formData.append(
                'factura_proveedor_id',
                String(payload.factura_proveedor_id)
            )
        }

        const { data } = await $api.post(
            `${ruta(slug)}/notas-credito`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                timeout: 120000
            }
        )

        return data
    }

    return {
        getDetalle,
        recibirFicha,
        agregarComentario,
        getComentarios,
        rechazarFicha,
        vincularFacturaProveedor,
        getFacturasProveedor,
        getArchivosGarantia,
        subirArchivosGarantia,
        getDocumentoGarantia,
        actualizarUbicacion,
        pasarAProcesando,
        guardarNotaCredito,
        aplicarNotaCredito,
        rechazarDesdeEstados,
        actualizarVisibilidadArchivo,
        notificarProveedorGarantia,
        iniciarMultipart,
        firmarParteMultipart,
        estadoMultipart,
        completarMultipart,
        cancelarMultipart,
        getNotasCreditosProveedor,
        crearNotaCredito
    }
}



export interface NotasCreditoProveedorResponse {
    ok: boolean
    message?: string
    data: NotaCreditoProveedor[]
    total: number
}

export interface NotaCreditoProveedor {
    id: number
    referencia: string
    factura_proveedor_id: number | null
    concepto: string
    fecha_creado: string
    total: number
    created_at?: string | null
}

export interface CrearNotaCreditoPayload {
    referencia: string
    concepto: string
    total: number
    factura_proveedor_id?: number | null
    file: File
}


