import { CajaService } from '@app/services/caja/caja.service'

// ==========================================
// TIPOS
// ==========================================

export type ImporteCierre = number | string

export interface TotalesCierre {
    total: ImporteCierre
    ingreso: ImporteCierre
    egreso: ImporteCierre
    efectivo: ImporteCierre
    saldo_actual_caja?: ImporteCierre
}

export interface RegistrarCierrePayload {
    fecha: string
    efectivo_declarado: number
    observacion?: string | null
}

export interface CierreRegistrado extends TotalesCierre {
    fecha: string
    efectivo_declarado: ImporteCierre
    descuadre: ImporteCierre
    observacion?: string | null
    file?: string | null
    tiene_documento?: boolean
    tiene_descuadre?: boolean
    total_acumulado?: ImporteCierre
    total_acumulado_h?: ImporteCierre
    estado_cierre?: number
    revisado?: number | null
    tipo_descuadre?: 'NINGUNO' | 'FALTANTE' | 'SOBRANTE'
}

export interface MovimientoCierre {
    id?: number | string
    fecha?: string
    created_at?: string
    referencia?: string | null
    tipo_documento?: number | string
    descripcion_tipo?: string
    efecto?: string
    tipo?: number
    total: ImporteCierre
    forma_pago?: {
        nombre?: string
    } | null
    documento?: {
        recibo?: {
            codigo?: string
        } | null
        factura?: {
            contador?: string
        } | null
    } | null
}

export interface FormaPagoCierre {
    id?: number | string
    nombre: string
    is_tarjeta?: boolean | number
    cantidad_movimientos?: number
    total_ingresos: ImporteCierre
    total_egresos: ImporteCierre
    neto: ImporteCierre
}

export interface ResumenCierre {
    fecha: string
    totales: TotalesCierre
    movimientos?: MovimientoCierre[]
    formas_pago?: FormaPagoCierre[]
    cierre?: CierreRegistrado | null
}

export interface RespuestaCierre<T> {
    success: boolean
    message?: string
    data: T
}

// ==========================================
// FECHA ACTUAL DE HONDURAS
// ==========================================

export const fechaActualHonduras = (): string => {
    const partes = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Tegucigalpa',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date())

    const obtener = (tipo: string) => partes.find(p => p.type === tipo)?.value || ''

    return `${obtener('year')}-${obtener('month')}-${obtener('day')}`
}

// ==========================================
// FORMATO MONETARIO
// ==========================================

export const monedaCierre = (valor: unknown): string => new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
}).format(Number(valor ?? 0))

export const dineroCierre = monedaCierre

// ==========================================
// SERVICIO
// ==========================================

export const CajaCierresService = () => {

    const { $api2 } = useNuxtApp()
    const cajaService = CajaService()

    const rutas = {
        resumen: (fecha: string) => `/caja/cierres/resumen/${encodeURIComponent(fecha)}`,
        registrar: '/caja/cierres/registrar',
        documento: (fecha: string) => `/caja/cierres/documento/${encodeURIComponent(fecha)}`,
        pdf: (fecha: string) => `/caja/cierres/imprimir/${encodeURIComponent(fecha)}`,
    }

    // ==========================================
    // VALIDACIONES
    // ==========================================

    const validarFecha = (valor: string): string => {
        const fecha = String(valor || '').trim()

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
            throw new Error('La fecha seleccionada no es válida.')
        }

        const date = new Date(`${fecha}T00:00:00.000Z`)

        if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== fecha) {
            throw new Error('La fecha seleccionada no existe.')
        }

        if (fecha > fechaActualHonduras()) {
            throw new Error('No se puede realizar un cierre con fecha futura.')
        }

        return fecha
    }

    const importe = (valor: unknown, campo: string): number => {
        if (valor === null || valor === undefined || valor === '' || !Number.isFinite(Number(valor))) {
            throw new Error(`El servidor devolvió un importe inválido: ${campo}.`)
        }

        return Number(valor)
    }

    const validarRespuesta = <T>(respuesta: RespuestaCierre<T>): RespuestaCierre<T> => {
        if (!respuesta?.success || !respuesta.data) {
            throw new Error(respuesta?.message || 'No se recibió una respuesta válida del servidor.')
        }

        return respuesta
    }

    // ==========================================
    // NORMALIZAR TOTALES
    // ==========================================

    const normalizarTotales = (datos: any): TotalesCierre => {

        const totales: TotalesCierre = {
            total: importe(datos.total, 'total'),
            ingreso: importe(datos.ingreso, 'ingreso'),
            egreso: importe(datos.egreso, 'egreso'),
            efectivo: importe(datos.efectivo, 'efectivo'),
        }

        if (datos.saldo_actual_caja !== undefined && datos.saldo_actual_caja !== null) {
            totales.saldo_actual_caja = importe(datos.saldo_actual_caja, 'saldo_actual_caja')
        }

        return totales
    }

    // ==========================================
    // NORMALIZAR CIERRE REGISTRADO
    // ==========================================

    const normalizarCierre = (datos: any, fecha: string): CierreRegistrado => {

        if (!datos) throw new Error('No se recibió la información del cierre.')

        if (datos.fecha && String(datos.fecha).slice(0, 10) !== fecha) {
            throw new Error('El cierre recibido corresponde a otra fecha.')
        }

        const totales = normalizarTotales(datos)
        const efectivoDeclarado = importe(datos.efectivo_declarado, 'efectivo_declarado')
        const descuadre = importe(datos.descuadre, 'descuadre')
        const file = typeof datos.file === 'string' && datos.file.trim() ? datos.file : null

        const cierre: CierreRegistrado = {
            ...totales,
            fecha,
            efectivo_declarado: efectivoDeclarado,
            descuadre,
            observacion: datos.observacion ?? null,
            file,
            tiene_documento: datos.tiene_documento === true || Number(datos.tiene_documento) === 1 || Boolean(file),
            tiene_descuadre: descuadre !== 0,
            tipo_descuadre: descuadre === 0 ? 'NINGUNO' : descuadre < 0 ? 'FALTANTE' : 'SOBRANTE',
        }

        if (datos.total_acumulado !== undefined && datos.total_acumulado !== null) {
            cierre.total_acumulado = importe(datos.total_acumulado, 'total_acumulado')
        }

        if (datos.total_acumulado_h !== undefined && datos.total_acumulado_h !== null) {
            cierre.total_acumulado_h = importe(datos.total_acumulado_h, 'total_acumulado_h')
        }

        if (datos.estado_cierre !== undefined && datos.estado_cierre !== null) {
            cierre.estado_cierre = Number(datos.estado_cierre)
        }

        if (datos.revisado !== undefined) {
            cierre.revisado = datos.revisado === null ? null : Number(datos.revisado)
        }

        return cierre
    }

    // ==========================================
    // OBTENER RESUMEN DE CUALQUIER FECHA
    // ==========================================

    const obtenerResumen = async (fechaSolicitada: string): Promise<RespuestaCierre<ResumenCierre>> => {

        const fecha = validarFecha(fechaSolicitada)

        const respuesta = await $api2.get(rutas.resumen(fecha), {
            headers: cajaService.headersSesionCaja(),
            timeout: 30000,
        })

        const resultado = validarRespuesta(respuesta.data)
        const datos = resultado.data as any

        if (datos.fecha && String(datos.fecha).slice(0, 10) !== fecha) {
            throw new Error('El servidor devolvió información correspondiente a otra fecha.')
        }

        const origen = datos.totales || datos
        const totales = normalizarTotales(origen)

        // RECUPERAR CIERRE EXISTENTE

        const cierre = datos.cierre ? normalizarCierre(datos.cierre, fecha) : null

        // RECUPERAR MOVIMIENTOS DE LA FECHA

        const movimientos: MovimientoCierre[] | undefined = Array.isArray(datos.movimientos)
            ? datos.movimientos.map((movimiento: MovimientoCierre) => {

                if (movimiento.fecha && String(movimiento.fecha).slice(0, 10) !== fecha) {
                    throw new Error('El servidor devolvió movimientos correspondientes a otra fecha.')
                }

                return {
                    ...movimiento,
                    total: importe(movimiento.total, 'total_movimiento'),
                }
            })
            : undefined

        // RECUPERAR FORMAS DE PAGO

        const formasPago: FormaPagoCierre[] | undefined = Array.isArray(datos.formas_pago)
            ? datos.formas_pago.map((forma: FormaPagoCierre) => ({
                ...forma,
                is_tarjeta: forma.is_tarjeta === true || Number(forma.is_tarjeta) === 1,
                cantidad_movimientos: Number(forma.cantidad_movimientos || 0),
                total_ingresos: importe(forma.total_ingresos, 'total_ingresos'),
                total_egresos: importe(forma.total_egresos, 'total_egresos'),
                neto: importe(forma.neto, 'neto'),
            }))
            : undefined

        const resumen: ResumenCierre = {
            fecha,
            totales,
            movimientos,
            formas_pago: formasPago,
            cierre,
        }

        console.log('[CajaCierresService] Resumen recibido:', resumen)

        return {
            success: true,
            message: resultado.message,
            data: resumen,
        }
    }

    // ==========================================
    // REGISTRAR CIERRE SIN ARCHIVO
    // ==========================================

    const registrar = async (datos: RegistrarCierrePayload): Promise<RespuestaCierre<CierreRegistrado>> => {

        const fecha = validarFecha(datos.fecha)
        const efectivoDeclarado = importe(datos.efectivo_declarado, 'efectivo_declarado')

        if (efectivoDeclarado < 0 || efectivoDeclarado > 9999999.99) {
            throw new Error('El efectivo declarado está fuera del límite permitido.')
        }

        if (!/^\d+(\.\d{1,2})?$/.test(String(efectivoDeclarado))) {
            throw new Error('El efectivo declarado admite un máximo de dos decimales.')
        }

        const observacion = String(datos.observacion || '').trim() || null

        if (observacion && observacion.length > 200) {
            throw new Error('La observación no puede superar los 200 caracteres.')
        }

        const payload: RegistrarCierrePayload = {
            fecha,
            efectivo_declarado: efectivoDeclarado,
            observacion,
        }

        const respuesta = await $api2.post(rutas.registrar, payload, {
            headers: cajaService.headersSesionCaja(),
            timeout: 30000,
        })

        const resultado = validarRespuesta(respuesta.data)

        return {
            success: true,
            message: resultado.message,
            data: normalizarCierre(resultado.data, fecha),
        }
    }

    // ==========================================
    // GENERAR PDF DEL CIERRE
    // ==========================================

    const generarPdf = async (fecha: string): Promise<Blob> => {
        if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
            throw new Error('La fecha del cierre no es válida.')
        }

        const respuesta = await $api2.get(rutas.pdf(fecha), {
            headers: {
                ...cajaService.headersSesionCaja(),
                Accept: 'application/pdf',
            },
            responseType: 'blob',
            timeout: 60000,
        })

        const archivo = respuesta.data instanceof Blob
            ? respuesta.data
            : new Blob([respuesta.data], { type: 'application/pdf' })

        if (!archivo.size) throw new Error('El servidor devolvió un documento vacío.')

        const bytes = new Uint8Array(await archivo.slice(0, 5).arrayBuffer())

        if (String.fromCharCode(...bytes) !== '%PDF-') {
            throw new Error('El servidor no devolvió un documento PDF válido.')
        }

        return archivo
    }

    // ==========================================
    // GENERAR Y ABRIR PDF PARA IMPRIMIR
    // ==========================================

    const imprimirCierre = async (fechaSolicitada: string): Promise<void> => {

        const fecha = validarFecha(fechaSolicitada)
        const ventana = window.open('', '_blank')

        if (!ventana) {
            throw new Error('Permite las ventanas emergentes para imprimir el cierre.')
        }

        ventana.opener = null
        ventana.document.title = 'Generando cierre de caja'
        ventana.document.body.textContent = 'Generando documento del cierre de caja...'

        let url: string | null = null

        try {

            const archivo = await generarPdf(fecha)

            if (ventana.closed) {
                throw new Error('La ventana de impresión fue cerrada.')
            }

            url = URL.createObjectURL(archivo)

            ventana.location.replace(url)

            const urlPdf = url

            window.setTimeout(() => {
                URL.revokeObjectURL(urlPdf)
            }, 300000)

        } catch (error) {

            if (url) URL.revokeObjectURL(url)
            if (!ventana.closed) ventana.close()

            const e = error as any

            if (e?.response?.data instanceof Blob) {
                try {
                    const contenido = JSON.parse(await e.response.data.text())
                    const mensaje = contenido.message || contenido.error

                    if (mensaje) {
                        throw new Error(Array.isArray(mensaje) ? mensaje.join('. ') : String(mensaje))
                    }
                } catch (errorPdf) {
                    if (!(errorPdf instanceof SyntaxError)) throw errorPdf
                }
            }

            throw error
        }
    }

    // ==========================================
    // CARGAR DOCUMENTO FIRMADO
    // ==========================================

    const cargarDocumento = async (fechaSolicitada: string, archivo: File): Promise<RespuestaCierre<Partial<CierreRegistrado>>> => {

        const fecha = validarFecha(fechaSolicitada)

        if (!archivo || !archivo.size) {
            throw new Error('Debes seleccionar un documento PDF.')
        }

        if (archivo.size > 15 * 1024 * 1024) {
            throw new Error('El documento no puede superar los 15 MB.')
        }

        const bytes = new Uint8Array(await archivo.slice(0, 5).arrayBuffer())

        if (String.fromCharCode(...bytes) !== '%PDF-') {
            throw new Error('El archivo seleccionado no es un PDF válido.')
        }

        const formData = new FormData()

        formData.append('fecha', fecha)
        formData.append('archivo', archivo, archivo.name)

        const respuesta = await $api2.post(rutas.documento(fecha), formData, {
            headers: {
                ...cajaService.headersSesionCaja(),
                'Content-Type': 'multipart/form-data',
            },
            timeout: 120000,
        })

        const resultado = validarRespuesta(respuesta.data)
        const datos = resultado.data as any

        if (datos.fecha && String(datos.fecha).slice(0, 10) !== fecha) {
            throw new Error('El documento registrado corresponde a otra fecha.')
        }

        const documentoConfirmado = Boolean(datos.file) || datos.tiene_documento === true || Number(datos.tiene_documento) === 1

        if (!documentoConfirmado) {
            throw new Error('El servidor no confirmó el almacenamiento del documento.')
        }

        const data: Partial<CierreRegistrado> = {
            fecha,
            tiene_documento: true,
        }

        if (typeof datos.file === 'string' && datos.file.trim()) {
            data.file = datos.file
        }

        if (datos.estado_cierre !== undefined && datos.estado_cierre !== null) {
            data.estado_cierre = Number(datos.estado_cierre)
        }

        return {
            success: true,
            message: resultado.message,
            data,
        }
    }

    // ==========================================
    // MANEJO DE ERRORES
    // ==========================================

    const obtenerMensajeError = (error: unknown): string => {

        const e = error as any
        const mensaje = e?.response?.data?.message || e?.response?.data?.error || e?.message

        if (Array.isArray(mensaje)) return mensaje.join('. ')

        return typeof mensaje === 'string' ? mensaje : 'No fue posible completar la operación.'
    }

    return {
        obtenerResumen,
        registrar,
        generarPdf,
        imprimirCierre,
        cargarDocumento,
        obtenerMensajeError,
    }
}