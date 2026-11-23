export interface VentaContadoLinea {
    clave: string
    articuloSlug: string
    nombreArticulo: string
    modelo: string | null
    codSistema: string | null
    serieSistema: string | null
    serieFabricante: string | null
    cantidad: number
    precio: number
    descuento: number

    precioContado?: number
    precioFinal?: number
    descuentoPorcentaje?: number
    planSlug?: string | null

    // Identificación de la línea del carrito guardado
    lineaId?: number | null

    // Artículo y precio
    tk2PrecioId?: string | number | null
    tk2PrecioPlanId?: string | number | null
    tipoArticulo?: string
    tipoLinea?: string | null
    comentario?: string | null

    // Control de artículos con serie y motocicletas
    esMotocicleta?: boolean
    tieneSerie?: boolean
    requiereVinculacion?: boolean

    // Artículo físico vinculado a la línea
    remisionArticulo?: {
        slug?: string | null
        serie_fabricante?: string | null
        motocicleta?: {
            placa?: string | null
            motor: string
            chasis: string
            cilindraje: string
            anio: string
            color: string
            facturado?: number | null
        } | null
    } | null

    // Regalías vinculadas a la línea
    regalias?: Array<{
        [campo: string]: unknown
    }>
}
