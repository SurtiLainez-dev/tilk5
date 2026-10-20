
export interface OpcionInventario {
    id: number
    nombre: string
}

export interface SubFamiliaInventario extends OpcionInventario {
    familia_articulo_id: number
}

export interface FiltrosInventario {
    buscar: string
    marca_id: number | null
    familia_id: number | null
    sub_familia_id: number | null
    sucursal_id: number | null
    disponibilidad: 'todos' | 'disponibles' | 'agotados'
    promocion: boolean
    precio_min: number | null
    precio_max: number | null
    orden: string
    page: number
    per_page: number
}

export interface ArticuloInventario {
    slug: string
    nombre_articulo: string
    descripcion_corta: string | null
    modelo: string | null
    codigo_sistema: string
    codigo_barras: string | null
    referencia_fabricante: string | null
    marca: OpcionInventario | null
    sub_familia: OpcionInventario | null
    is_motocicleta: boolean
    foto_principal: string | null
    precio_contado: number | null
    precio_online: number | null
    stock_total: number
    disponible: boolean
}

export interface PaginacionInventario {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
}

export interface OpcionesFiltrosInventario {
    marcas: OpcionInventario[]
    familias: OpcionInventario[]
    sub_familias: SubFamiliaInventario[]
    sucursales: OpcionInventario[]
}

export interface FotoInventario {
    id: number
    detalle: string | null
    url: string
    isPrincipal: boolean | number
    color: string | null
}

export interface StockSucursalInventario {
    sucursal_id: number
    sucursal: string
    stock_actual: number
    stock_consignado: number
    stock_reingreso: number
    stock_facturado: number
}

export interface PlanInventario {
    id: number
    nombre: string
    tipo_venta: string
    tipo_calculo: string
    necesario_sdc: boolean
    aplica_tipo_cliente: string
    precio_final: number | string | null
    porcentaje_precio_contado: number | string | null
    descuento_monto: number | string | null
    descuento_porcentaje: number | string | null
    plazo_meses: number | null
    cantidad_cuotas: number | null
    maximo_cuotas: number | null
    cuota: number | string | null
    requiere_prima: boolean
    modo_prima: string | null
    prima: number | string | null
    prima_minima_monto: number | string | null
    prima_minima_porcentaje: number | string | null
    aplica_interes: boolean
    tasa_interes_anual: number | string | null
    es_precio_fijo: boolean
    prioridad: number | null
    orden: number | null
    comentario: string | null
    fecha_inicio: string | null
    fecha_fin: string | null
    sucursales: number[] | string[] | null
}

export interface DetalleInventario {
    articulo: {
        slug: string
        nombre_articulo: string
        descripcion_corta: string | null
        modelo: string | null
        codigo_sistema: string
        codigo_barras: string | null
        referencia_fabricante: string | null
        is_motocicleta: boolean
        colores: string[]
        marca: OpcionInventario | null
        sub_familia: OpcionInventario | null
    }
    fotos: FotoInventario[]
    stock: {
        total: number
        disponible: boolean
        sucursales: StockSucursalInventario[]
    }
    precio: {
        precio_contado: number
        precio_online: number
    } | null
    planes: {
        todos: PlanInventario[]
        contado: PlanInventario[]
        promociones: PlanInventario[]
        cuotas: PlanInventario[]
    }
}

export interface RespuestaApi<T> {
    success: boolean
    data: T
    message?: string
}

export interface RespuestaCatalogo extends RespuestaApi<ArticuloInventario[]> {
    pagination: PaginacionInventario
}

export function formatoLempiras(
    valor: number | string | null | undefined
): string {
    if (valor === null || valor === undefined || valor === '') {
        return 'Consultar'
    }

    const numero = Number(valor)
    if (!Number.isFinite(numero)) return 'Consultar'

    return 'L ' + numero.toLocaleString('es-HN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })
}
