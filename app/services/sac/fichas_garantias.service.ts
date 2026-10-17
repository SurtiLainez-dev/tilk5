
import type {
    FichasGarantiasResponse,
    FichasGarantiasFiltrosType,
    FichasGarantiasIndicadoresResponse,
    FichasGarantiasConfiguracionResponse
} from '@apptypes/response/sac/FichasGarantiasResponse'

import { SacRoutes } from '@apptypes/routes/sac'
import { useUiStore } from '~/store/ui'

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

    const crearCampoPersonalizado = async (
        payload: GuardarCampoGarantia
    ) => {
        const { data } = await $api.post(
            '/sac/garantias/campos',
            payload
        )
        return data
    }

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

    const desactivarCampoPersonalizado = async (
        id: number
    ) => {
        const { data } = await $api.delete(
            `/sac/garantias/campos/${id}`
        )
        return data
    }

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

    return {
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
    }
}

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
