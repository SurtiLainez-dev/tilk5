
export type TamanoEtiqueta = 'media' | '4x6' | 'carta'

export interface DatosEtiqueta {
    slug: string
    marca: string
    nombre: string
    modelo: string
    codigo: string
    precioRegular: number | null
    precioPromocional: number | null
    precioMostrar: number | null
    planes: string[]
    foto: string | null
    urlCotizacion: string
}

type Registro = Record<string, any>

function numero(valor: unknown): number | null {
    if (valor === null || valor === undefined || valor === '') {
        return null
    }

    const n = Number(valor)
    return Number.isFinite(n) ? n : null
}

export function formatoPrecioEtiqueta(valor: number | null): string {
    if (valor === null) return 'Consultar precio'

    return `L ${valor.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`
}

function esPromocion(plan: Registro): boolean {
    const tipo = String(plan.tipo_venta || '').toUpperCase()
    const calculo = String(plan.tipo_calculo || '').toUpperCase()
    const nombre = String(plan.nombre || plan.nombre_plan || '').toUpperCase()

    return (
        tipo === 'PROMOCION_CONTADO' ||
        calculo === 'PROMOCION_CONTADO' ||
        calculo === 'PROMOCION_PRECIO_CONTADO' ||
        nombre.includes('PROMOCIÓN CONTADO') ||
        nombre.includes('PROMOCION CONTADO')
    )
}

function obtenerPrecioPromocional(
    planes: Registro[],
    precioRegular: number | null
): number | null {
    const precios: number[] = []

    for (const plan of planes.filter(esPromocion)) {
        const directo = numero(
            plan.precio_contado_promo ??
            plan.precio_promocional ??
            plan.precio_final
        )

        if (directo !== null && directo > 0) {
            precios.push(directo)
            continue
        }

        if (precioRegular === null) continue

        const descuento = numero(plan.descuento_monto)
        const porcentaje = numero(plan.descuento_porcentaje)

        if (descuento !== null && descuento > 0) {
            precios.push(precioRegular - descuento)
        } else if (porcentaje !== null && porcentaje > 0) {
            precios.push(precioRegular * (1 - porcentaje / 100))
        }
    }

    const validos = precios.filter(p =>
        p > 0 &&
        (precioRegular === null || p < precioRegular)
    )

    return validos.length ? Math.min(...validos) : null
}

function obtenerFoto(fotos: Registro[]): string | null {
    const principal = fotos.find(f =>
        Number(f.isPrincipal ?? f.is_principal ?? 0) === 1
    )

    const foto = principal || fotos.find(f => f.url)
    return typeof foto?.url === 'string' && foto.url
        ? foto.url
        : null
}

export function prepararEtiquetaArticulo(
    detalle: Registro,
    slug: string
): DatosEtiqueta {
    const articulo = detalle.articulo || {}
    const todos: Registro[] = Array.isArray(detalle.planes?.todos)
        ? detalle.planes.todos
        : []

    const precioRegular = numero(detalle.precio?.precio_contado)
    const precioPromocional = obtenerPrecioPromocional(todos, precioRegular)

    const planes = todos
        .filter(plan => {
            if (esPromocion(plan)) return false

            return String(plan.tipo_venta || '').toUpperCase() !== 'CONTADO'
        })
        .map(plan => String(
            plan.nombre || plan.nombre_plan || 'Plan de financiamiento'
        ))
        .filter(Boolean)

    return {
        slug,
        marca: String(articulo.marca?.nombre || 'Sin marca'),
        nombre: String(articulo.nombre_articulo || 'Artículo'),
        modelo: String(articulo.modelo || ''),
        codigo: String(articulo.codigo_sistema || ''),
        precioRegular,
        precioPromocional,
        precioMostrar: precioPromocional ?? precioRegular,
        planes,
        foto: obtenerFoto(
            Array.isArray(detalle.fotos) ? detalle.fotos : []
        ),
        urlCotizacion:
            `https://surtilainez.com/articulo/${encodeURIComponent(slug)}/cotizacion`
    }
}
