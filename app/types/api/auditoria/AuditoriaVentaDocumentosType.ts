export type DocumentoAuditoria = {
    id: string | number
    tipo: string
    nombre: string
    detalle?: string | null
    url?: string | null
    disponible: boolean
    origen: 'cliente' | 'sdc' | 'venta'
    estado?: number
    is_public?: boolean
    is_firma?: boolean
}

export type VentaAuditoria = {
    id: number
    slug: string
    cod: string
    total: number
    estado: number | string
    tipo_venta: number | string
    created_at?: string | null
}

export type ClienteAuditoria = {
    id: number
    slug: string
    nombres: string
    apellidos: string
    nombre_completo: string
    identidad?: string | null
    rtn?: string | null
    email?: string | null
}

export type ChecklistAuditoria = {
    codigo: string
    nombre: string
    grupo: 'PERFIL' | 'SDC' | 'VENTA'
    aprobado: boolean
    observacion: string
}

export type AuditoriaDocumentosResponse = {
    ok: boolean

    venta: VentaAuditoria

    cliente: ClienteAuditoria

    sucursal: {
        id?: number | null
        nombre?: string | null
    }

    vendedor: {
        id?: number | null
        nombre?: string | null
        sucursal?: string | null
    }

    sdc?: {
        id: number
        codigo?: string | null
        estado_revision?: string | null
        numero_revision?: number | null
        fecha_aprobacion?: string | null
        file?: string | null
    } | null

    documentos: {
        cliente: DocumentoAuditoria[]
        sdc: DocumentoAuditoria
        venta: DocumentoAuditoria[]
    }

    resumen: {
        total: number
        disponibles: number
        faltantes: number
    }
}
