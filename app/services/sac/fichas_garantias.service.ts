import type {
    FichasGarantiasResponse,
    FichasGarantiasFiltrosType,
    FichasGarantiasIndicadoresResponse,
    FichasGarantiasConfiguracionResponse
} from '@apptypes/response/sac/FichasGarantiasResponse'

import { SacRoutes } from '@apptypes/routes/sac'
import { useUiStore } from '~/store/ui'

/*
|--------------------------------------------------------------------------
| TIPOS PARA EL NUEVO ADMINISTRADOR
|--------------------------------------------------------------------------
*/

export interface FiltrosAdministrableGarantias {
    page?: number
    per_page?: number
    buscar?: string
    estado?: string
    ubicacion_articulo?: string

    sucursales?: number[]
    proveedores?: number[]
    marcas?: number[]
    modelos?: string[]

    notificado_proveedor?: boolean
    is_rechazado?: boolean
    is_nota_aplicada?: boolean
    con_nota_credito?: boolean
    solo_activas?: boolean

    venta_id?: number
    factura_proveedor_id?: number

    campo_id?: number
    campo_valor?: string

    ordenar_por?: string
    orden?: 'asc' | 'desc',
    fecha_desde?: string
    fecha_hasta?: string
}

export interface OpcionSucursalGarantia {
    id: number
    nombre: string
}

export interface OpcionProveedorGarantia {
    id: number
    nombre: string
}

export interface OpcionMarcaGarantia {
    id: number
    nombre: string
    proveedor_id: number | null
}

export interface OpcionModeloGarantia {
    modelo: string
    marca_id: number | null
}

export interface OpcionesAdministradorGarantiasResponse {
    ok: boolean
    message: string
    data: {
        sucursales: OpcionSucursalGarantia[]
        proveedores: OpcionProveedorGarantia[]
        marcas: OpcionMarcaGarantia[]
        modelos: OpcionModeloGarantia[]
    }
}

/*
|--------------------------------------------------------------------------
| SERVICIO DE FICHAS DE GARANTÍA
|--------------------------------------------------------------------------
*/

export const FichasGarantiasService = () => {
    const { $api } = useNuxtApp()
    const useUi = useUiStore()

    /**
     * Obtener fichas de garantía.
     *
     * Soporta:
     * - Paginación
     * - Búsqueda
     * - Estado
     * - Ubicación
     * - Notas de crédito
     * - Campos dinámicos
     * - Fichas activas
     *
     * IMPORTANTE:
     * Esta función permanece sin modificaciones.
     * La utiliza la primera pantalla.
     */
    const getDataFichasGarantias = async (
        filtros: FichasGarantiasFiltrosType = {}
    ): Promise<FichasGarantiasResponse> => {
        const url = SacRoutes.fichas_garantias

        // @ts-ignore - Tipado del plugin $api existente
        const { data } = await $api.get<FichasGarantiasResponse>(
            url,
            {
                params: filtros
            }
        )

        return data
    }

    /**
     * Obtener indicadores generales.
     *
     * Utilizado en el workspace principal.
     */
    const getIndicadoresFichasGarantias =
        async (): Promise<FichasGarantiasIndicadoresResponse> => {
            const url = SacRoutes.fichas_garantias_indicadores

            // @ts-ignore - Tipado del plugin $api existente
            const { data } =
                await $api.get<FichasGarantiasIndicadoresResponse>(url)

            return data
        }

    const cerrarDesdeEstados = async (slug: string, comentario: string) => {
        const { data } = await $api.post(
            `/sac/garantias/${encodeURIComponent(slug)}/cerrar`,
            { comentario }
        )

        return data
    }

    /**
     * Obtener configuración de filtros.
     *
     * Incluye:
     * - Estados
     * - Ubicaciones
     * - Campos dinámicos
     * - Opciones de los campos personalizados
     */
    const getFiltrosFichasGarantias =
        async (): Promise<FichasGarantiasConfiguracionResponse> => {
            const url = SacRoutes.fichas_garantias_filtros

            // @ts-ignore - Tipado del plugin $api existente
            const { data } =
                await $api.get<FichasGarantiasConfiguracionResponse>(url)

            return data
        }

    /**
     * Recargar información principal del workspace.
     *
     * Ejecuta las peticiones en paralelo para
     * reducir el tiempo de espera.
     */
    const getWorkspaceFichasGarantias = async (
        filtros: FichasGarantiasFiltrosType = {}
    ) => {
        const [fichas, indicadores] = await Promise.all([
            getDataFichasGarantias(filtros),
            getIndicadoresFichasGarantias()
        ])

        return {
            fichas,
            indicadores
        }
    }

    /**
     * Recargar información completa del administrador.
     *
     * Incluye fichas y configuración de columnas.
     *
     * IMPORTANTE:
     * Se conserva exactamente su funcionamiento anterior.
     */
    const getAdministradorFichasGarantias = async (
        filtros: FichasGarantiasFiltrosType = {}
    ) => {
        const [fichas, configuracion] = await Promise.all([
            getDataFichasGarantias(filtros),
            getFiltrosFichasGarantias()
        ])

        return {
            fichas,
            configuracion
        }
    }

    /**
     * Mostrar errores utilizando el sistema
     * de notificaciones de TILK.
     *
     * Se puede utilizar desde las páginas
     * cuando una petición falle.
     */
    const notificarError = (
        error: any,
        mensaje = 'Hubo un error al cargar la información.'
    ) => {
        const texto =
            error?.response?.data?.message ||
            error?.message ||
            mensaje

        useUi.notify(texto, 'error')
    }

    /**
     * Obtener campos personalizados.
     */
    const getCamposPersonalizados = async (
        incluirInactivos = false
    ) => {
        const { data } = await $api.get(
            '/sac/garantias/campos',
            {
                params: {
                    incluir_inactivos: incluirInactivos ? 1 : 0
                }
            }
        )

        return data
    }

    /**
     * Crear campo personalizado.
     */
    const crearCampoPersonalizado = async (
        payload: GuardarCampoGarantia
    ) => {
        const { data } = await $api.post(
            '/sac/garantias/campos',
            payload
        )

        return data
    }

    /**
     * Actualizar campo personalizado.
     */
    const actualizarCampoPersonalizado = async (
        id: number,
        payload: GuardarCampoGarantia
    ) => {
        const { data } = await $api.put(
            `/sac/garantias/campos/${id}`,
            payload
        )

        return data
    }

    /**
     * Desactivar campo personalizado.
     */
    const desactivarCampoPersonalizado = async (
        id: number
    ) => {
        const { data } = await $api.delete(
            `/sac/garantias/campos/${id}`
        )

        return data
    }

    /**
     * Guardar valor personalizado de una ficha.
     */
    const guardarValorPersonalizado = async (
        fichaId: number,
        campoId: number,
        valor: string | number | boolean | null
    ) => {
        const valorNormalizado =
            typeof valor === 'boolean'
                ? (valor ? '1' : '0')
                : valor

        const { data } = await $api.put(
            `/sac/garantias/${fichaId}/campos/${campoId}`,
            {
                valor: valorNormalizado
            }
        )

        return data
    }

    /*
    |--------------------------------------------------------------------------
    | NUEVO: LISTADO DEL ADMINISTRADOR PARA AG GRID
    |--------------------------------------------------------------------------
    |
    | Endpoint:
    | GET /sac/garantias/administrable
    |
    | Esta función NO utiliza getDataFichasGarantias().
    | Consulta exclusivamente el nuevo endpoint administrativo.
    |
    | Soporta filtros múltiples por:
    | - Sucursales
    | - Proveedores
    | - Marcas
    | - Modelos
    |
    | Conserva la paginación del backend.
    */

    const getListadoAdministrableFichasGarantias = async (
        filtros: FiltrosAdministrableGarantias = {}
    ): Promise<FichasGarantiasResponse> => {

        const params = new URLSearchParams()

        Object.entries(filtros).forEach(([key, value]) => {

            if (
                value === undefined ||
                value === null ||
                value === ''
            ) {
                return
            }

            if (Array.isArray(value)) {

                value.forEach((item) => {
                    params.append(
                        `${key}[]`,
                        String(item)
                    )
                })

            } else {

                params.append(
                    key,
                    String(value)
                )
            }
        })

        const urlBase = '/sac/garantias/administrable'
        const queryString = params.toString()

        const url = queryString
            ? `${urlBase}?${queryString}`
            : urlBase

        // @ts-ignore - Tipado del plugin $api existente
        const { data } = await $api.get<FichasGarantiasResponse>(url)

        return data
    }

    /*
    |--------------------------------------------------------------------------
    | NUEVO: OPCIONES DE FILTROS DEL ADMINISTRADOR
    |--------------------------------------------------------------------------
    |
    | Endpoint:
    | GET /sac/garantias/administrable/opciones
    |
    | Devuelve:
    | - Sucursales
    | - Proveedores
    | - Marcas
    | - Modelos
    |
    | Se utiliza para los filtros con checkboxes.
    */

    const getOpcionesAdministradorFichasGarantias =
        async (): Promise<OpcionesAdministradorGarantiasResponse> => {

            const url = '/sac/garantias/administrable/opciones'

            // @ts-ignore - Tipado del plugin $api existente
            const { data } =
                await $api.get<OpcionesAdministradorGarantiasResponse>(url)

            return data
        }

    /*
    |--------------------------------------------------------------------------
    | RETORNAR FUNCIONES
    |--------------------------------------------------------------------------
    */

    return {
        // Funciones existentes
        getDataFichasGarantias,
        getIndicadoresFichasGarantias,
        getFiltrosFichasGarantias,
        getWorkspaceFichasGarantias,
        getAdministradorFichasGarantias,
        notificarError,
        guardarValorPersonalizado,
        desactivarCampoPersonalizado,
        actualizarCampoPersonalizado,
        crearCampoPersonalizado,
        getCamposPersonalizados,

        // Nuevas funciones para AG Grid
        getListadoAdministrableFichasGarantias,
        getOpcionesAdministradorFichasGarantias,
        cerrarDesdeEstados
    }
}

/*
|--------------------------------------------------------------------------
| TIPOS EXISTENTES PARA CAMPOS PERSONALIZADOS
|--------------------------------------------------------------------------
*/

type TipoCampoGarantia =
    | 'texto'
    | 'select'
    | 'numero'
    | 'fecha'
    | 'boolean'

export interface OpcionCampoGarantia {
    etiqueta: string
    valor: string
    orden?: number
}

export interface GuardarCampoGarantia {
    nombre: string
    tipo: TipoCampoGarantia
    requerido?: boolean
    visible_en_tabla?: boolean
    editable?: boolean
    activo?: boolean
    orden?: number
    opciones?: OpcionCampoGarantia[]
}
