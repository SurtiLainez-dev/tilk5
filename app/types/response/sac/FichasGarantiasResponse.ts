
export type EstadoFichaGarantia =
    | 'Pendiente'
    | 'Recibido'
    | 'Procesando'
    | 'Cerrado'

export type UbicacionFichaGarantia =
    | 'CASA_CLIENTE'
    | 'PISO_VENTA'
    | 'PROVEEDOR'
    | 'BODEGA'
    | 'BASURA'

export interface FichaGarantiaType {
    id: number
    cod: string
    venta_id: number | null
    articulo_id: number | null
    factura_proveedor_id: number | null

    estado: EstadoFichaGarantia
    ubicacion_articulo: UbicacionFichaGarantia | null

    comentario_cliente: string
    comentario_inicial_usuario: string | null

    notificado_proveedor: boolean
    notificado_proveedor_at: string | null

    is_rechazado: boolean
    motivo_rechazo: string | null
    rechazado_por: number | null
    rechazado_at: string | null

    num_nota_credito: string | null
    is_nota_aplicada: boolean
    factura_aplica_nota_id: number | null
    nota_aplicada_at: string | null
    nota_aplicada_por: number | null

    created_at: string
    updated_at: string

    campos_dinamicos?: Record<string, string | null>
    venta_cod?: string | null
    cliente_nombres?: string | null
    cliente_apellidos?: string | null
    cliente_nombre?: string | null
    sucursal_nombre?: string | null
    articulo_nombre?: string | null
    marca_nombre?: string | null
    proveedor_nombre?: string | null
}

export interface FichasGarantiasFiltrosType {
    page?: number
    per_page?: number
    buscar?: string
    estado?: EstadoFichaGarantia | ''
    ubicacion_articulo?: UbicacionFichaGarantia | ''
    notificado_proveedor?: boolean | number
    is_rechazado?: boolean | number
    is_nota_aplicada?: boolean | number
    con_nota_credito?: boolean | number
    venta_id?: number
    factura_proveedor_id?: number
    campo_id?: number
    campo_valor?: string
    ordenar_por?: string
    orden?: 'asc' | 'desc'
    solo_activas?: boolean | number
}

export interface FichasGarantiasPaginationType {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
}

export interface FichasGarantiasResponse {
    ok: boolean
    message: string
    data: FichaGarantiaType[]
    pagination: FichasGarantiasPaginationType
}

export interface FichasGarantiasIndicadoresType {
    total: number
    abiertas: number
    pendientes: number
    recibidas: number
    procesando: number
    cerradas: number
    rechazadas: number
    notas_pendientes: number
    notas_aplicadas: number
    proveedor_sin_notificar: number
}

export interface FichaGarantiaCampoOpcionType {
    id: number
    campo_id: number
    etiqueta: string
    valor: string
    orden: number
    activo: boolean
}

export interface FichaGarantiaCampoType {
    id: number
    nombre: string
    clave: string
    tipo: 'texto' | 'select' | 'numero' | 'fecha' | 'boolean'
    requerido: boolean
    visible_en_tabla: boolean
    editable: boolean
    activo: boolean
    orden: number
    created_by: number | null
    opciones?: FichaGarantiaCampoOpcionType[]
}

export interface FichaGarantiaOpcionFiltroType {
    title: string
    value: string
}

export interface FichasGarantiasConfiguracionType {
    estados: FichaGarantiaOpcionFiltroType[]
    ubicaciones: FichaGarantiaOpcionFiltroType[]
    campos_dinamicos: FichaGarantiaCampoType[]
}

export interface FichasGarantiasIndicadoresResponse {
    ok: boolean
    data: FichasGarantiasIndicadoresType
}

export interface FichasGarantiasConfiguracionResponse {
    ok: boolean
    data: FichasGarantiasConfiguracionType
}
