import { useNuxtApp } from '#app'
import type { AxiosError } from 'axios'

import { CajaService } from '@app/services/caja/caja.service'

// ==========================================
// TIPOS
// ==========================================

export type TipoArticuloDisponible = 'SERIE' | 'INVENTARIO'

export interface ArticuloDisponible {
    clave: string
    articuloSlug: string
    nombreArticulo: string
    modelo: string | null
    codSistema: string | null
    serieSistema: string | null
    serieFabricante: string | null
    cantidadDisponible: number
    precio: number
    tk2PrecioId: string | null
    tipo: TipoArticuloDisponible
    esMotocicleta?: boolean
}

export interface ResultadoCargaArticulos {
    articulos: ArticuloDisponible[]
    errores: string[]
}

interface RespuestaError {
    message?: string | string[]
    msg?: string
    error?: string
}

type Registro = Record<string, unknown>

// ==========================================
// UTILIDADES
// ==========================================

const esRegistro = (valor: unknown): valor is Registro =>
    typeof valor === 'object' &&
    valor !== null &&
    !Array.isArray(valor)

const texto = (valor: unknown): string => {
    if (valor === null || valor === undefined) {
        return ''
    }

    return String(valor).trim()
}

const numero = (valor: unknown): number => {
    if (
        valor === null ||
        valor === undefined ||
        typeof valor === 'object'
    ) {
        return 0
    }

    const resultado = Number(valor)

    return Number.isFinite(resultado)
        ? resultado
        : 0
}

const obtener = (
    registro: Registro,
    ...claves: string[]
): unknown => {
    for (const clave of claves) {
        const valor = registro[clave]

        if (valor !== undefined && valor !== null) {
            return valor
        }
    }

    return undefined
}

// ==========================================
// EXTRAER LISTADO DE LA API
// ==========================================

const extraerListado = (
    respuesta: unknown,
): Registro[] => {
    let actual: unknown = respuesta

    for (let nivel = 0; nivel < 5; nivel++) {
        if (Array.isArray(actual)) {
            return actual.filter(esRegistro)
        }

        if (!esRegistro(actual)) {
            break
        }

        const siguiente =
            actual.articulos ??
            actual.items ??
            actual.resultados ??
            actual.data ??
            actual.inventario ??
            actual.series

        if (siguiente === undefined) {
            break
        }

        actual = siguiente
    }

    throw new Error(
        'La API no devolvió un listado de artículos reconocible.',
    )
}

// ==========================================
// OBTENER PRECIO DE CONTADO
// ==========================================

const obtenerPrecioContado = (
    registro: Registro,
): number => {
    const precioObjeto = esRegistro(registro.precio)
        ? registro.precio
        : null

    // Prioridad: precio de contado explícito.
    const precioDirecto = obtener(
        registro,
        'precio_contado',
        'precioContado',
    )

    if (precioDirecto !== undefined) {
        return numero(precioDirecto)
    }

    // El backend puede devolver:
    // precio: { precio_contado: 391, ... }
    if (precioObjeto) {
        const precioAnidado = obtener(
            precioObjeto,
            'precio_contado',
            'precioContado',
        )

        if (precioAnidado !== undefined) {
            return numero(precioAnidado)
        }
    }

    // Precio de la remisión u otros formatos.
    const precioAlternativo = obtener(
        registro,
        'precio_actual',
        'precioActual',
    )

    if (precioAlternativo !== undefined) {
        return numero(precioAlternativo)
    }

    // Formato antiguo: precio: 391
    if (
        typeof registro.precio === 'number' ||
        typeof registro.precio === 'string'
    ) {
        return numero(registro.precio)
    }

    return 0
}

// ==========================================
// NORMALIZAR ARTÍCULOS
// ==========================================

const normalizar = (
    registro: Registro,
    tipo: TipoArticuloDisponible,
): ArticuloDisponible | null => {
    const articulo = esRegistro(registro.articulo)
        ? registro.articulo
        : registro

    const slug = texto(
        obtener(
            registro,
            'articulo_slug',
            'articuloSlug',
        ) ??
        obtener(articulo, 'slug'),
    )

    if (!slug) {
        return null
    }

    const serieSistema = texto(
        obtener(
            registro,
            'serie_sistema',
            'serieSistema',
        ),
    ) || null

    const serieFabricante = texto(
        obtener(
            registro,
            'serie_fabricante',
            'serieFabricante',
        ),
    ) || null

    const claveRemision = texto(
        obtener(
            registro,
            'remision_slug',
            'remisionSlug',
            'slug',
        ),
    )

    // ========================================
    // IDENTIFICADOR ÚNICO
    // ========================================

    if (
        tipo === 'SERIE' &&
        !claveRemision &&
        !serieSistema &&
        !serieFabricante
    ) {
        return null
    }

    const clave = tipo === 'SERIE'
        ? `SERIE:${claveRemision || serieSistema || serieFabricante}`
        : `INVENTARIO:${slug}`

    // ========================================
    // IDENTIFICAR MOTOCICLETAS
    // ========================================

    const esMotocicleta =
        obtener(
            registro,
            'is_motocicleta',
            'es_motocicleta',
        ) ??
        obtener(
            articulo,
            'is_motocicleta',
            'es_motocicleta',
        )

    const requiereVincularMoto =
        esMotocicleta === true ||
        esMotocicleta === 1 ||
        esMotocicleta === '1'
    if (requiereVincularMoto && tipo === 'SERIE') {
        return null
    }

    // ========================================
    // PRECIO DE CONTADO
    // ========================================

    const precio = obtenerPrecioContado(registro)

    // ========================================
    // EXISTENCIAS
    // ========================================

    const cantidad = tipo === 'SERIE'
        ? 1
        : numero(
            obtener(
                registro,
                'stock_actual',
                'cantidadDisponible',
                'cantidad_disponible',
                'stock',
            ),
        )

    if (cantidad <= 0) {
        return null
    }

    const precioObjeto = esRegistro(registro.precio) ? registro.precio : null
    const precioIdRaw = obtener(registro, 'tk2_precio_id', 'tk2PrecioId') ??
        (precioObjeto ? obtener(precioObjeto, 'tk2_precio_id', 'tk2PrecioId', 'id') : undefined)
    const tk2PrecioId = texto(precioIdRaw) || null

    // ========================================
    // RESPUESTA NORMALIZADA
    // ========================================

    return {
        clave,
        esMotocicleta: requiereVincularMoto,

        articuloSlug: slug,

        nombreArticulo: texto(
            obtener(
                registro,
                'nombre_articulo',
                'nombreArticulo',
            ) ??
            obtener(
                articulo,
                'nombre',
                'articulo',
            ),
        ) || 'Artículo sin nombre',

        modelo: texto(
            obtener(registro, 'modelo') ??
            obtener(articulo, 'modelo'),
        ) || null,

        codSistema: texto(
            obtener(
                registro,
                'codigo_sistema',
                'cod_sistema',
                'codSistema',
                'cod',
            ) ??
            obtener(
                articulo,
                'cod',
                'codigo_sistema',
            ),
        ) || null,

        serieSistema,
        serieFabricante,

        cantidadDisponible: cantidad,
        precio,
        tk2PrecioId,
        tipo,
    }
}

// ==========================================
// SERVICIO PRINCIPAL
// ==========================================

export const useCajaVentaContadoArticulosService = () => {
    const { $api2 } = useNuxtApp()

    const cajaService = CajaService()

    // ========================================
    // MANEJO DE ERRORES
    // ========================================

    const obtenerMensajeError = (
        error: unknown,
    ): string => {
        const axiosError = error as AxiosError<RespuestaError>

        const respuesta = axiosError.response?.data

        const mensaje = Array.isArray(respuesta?.message)
            ? respuesta.message.join(', ')
            : respuesta?.message ||
            respuesta?.msg ||
            respuesta?.error

        if (mensaje) {
            return mensaje
        }

        if (axiosError.response?.status === 401) {
            return 'La sesión de Caja ha expirado. Vuelve a iniciar sesión.'
        }

        if (axiosError.response?.status === 403) {
            return 'No tienes autorización para consultar el inventario de esta Caja.'
        }

        if (axiosError.response?.status === 404) {
            return 'No se encontró el servicio de inventario solicitado.'
        }

        if (axiosError.response?.status === 500) {
            return 'El servidor presentó un error al consultar los artículos.'
        }

        if (error instanceof Error) {
            return error.message
        }

        return 'No fue posible consultar los artículos.'
    }

    // ========================================
    // CONSULTAR API CON TOKEN DE CAJA
    // ========================================

    const consultar = async (
        ruta: string,
        tipo: TipoArticuloDisponible,
    ): Promise<ArticuloDisponible[]> => {
        // Obtener siempre el token de Caja vigente.

        const { data } = await $api2.get<unknown>(
            ruta,
            {
                headers: cajaService.headersSesionCaja(),
            },
        )

        const registros = extraerListado(data)

        const articulos = registros
            .map(
                registro => normalizar(registro, tipo),
            )
            .filter(
                (articulo): articulo is ArticuloDisponible =>
                    articulo !== null,
            )

        // Evitar artículos duplicados.
        const claves = new Set<string>()

        return articulos.filter((articulo) => {
            if (claves.has(articulo.clave)) {
                return false
            }

            claves.add(articulo.clave)

            return true
        })
    }

    // ========================================
    // INVENTARIO GENERAL
    // ========================================

    const cargarInventario = async (): Promise<
        ArticuloDisponible[]
    > => {
        try {
            return await consultar(
                '/inventario/stock',
                'INVENTARIO',
            )
        } catch (error) {
            console.error(
                '[Caja] Error consultando inventario:',
                error,
            )

            throw new Error(
                obtenerMensajeError(error),
            )
        }
    }

    // ========================================
    // ARTÍCULOS CON SERIE / REMISIONES
    // ========================================

    const cargarRemisiones = async (): Promise<
        ArticuloDisponible[]
    > => {
        try {
            return await consultar(
                '/articulos/series',
                'SERIE',
            )
        } catch (error) {
            console.error(
                '[Caja] Error consultando remisiones:',
                error,
            )

            throw new Error(
                obtenerMensajeError(error),
            )
        }
    }

    // ========================================
    // CARGAR AMBAS FUENTES EN PARALELO
    // ========================================

    const cargarTodos = async (): Promise<
        ResultadoCargaArticulos
    > => {
        const [inventario, remisiones] =
            await Promise.allSettled([
                cargarInventario(),
                cargarRemisiones(),
            ])

        const articulos: ArticuloDisponible[] = []
        const errores: string[] = []

        // INVENTARIO
        if (inventario.status === 'fulfilled') {
            articulos.push(...inventario.value)
        } else {
            errores.push(
                `Inventario: ${obtenerMensajeError(inventario.reason)}`,
            )
        }

        // REMISIONES
        if (remisiones.status === 'fulfilled') {
            articulos.push(...remisiones.value)
        } else {
            errores.push(
                `Artículos con serie: ${obtenerMensajeError(remisiones.reason)}`,
            )
        }

        return {
            articulos,
            errores,
        }
    }

    // ========================================
    // MÉTODOS PÚBLICOS
    // ========================================

    return {
        cargarInventario,
        cargarRemisiones,
        cargarTodos,
        obtenerMensajeError,
    }
}
