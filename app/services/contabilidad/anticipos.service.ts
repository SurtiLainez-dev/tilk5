import { ContabilidadRoutes } from '@apptypes/routes/contabilidad'

import type {
    AnticiposBusquedaResponseType,
    AnticiposResponseType,
    AnticiposPendientesResponseType,
    AnticipoDetalleResponseType,
    DocumentoPdfResponseType
} from '@apptypes/api/AnticiposType'

export interface ObtenerAnticiposPendientesParams {
    page?: number
    per_page?: number
    search?: string
}
export interface BuscarAnticiposParams {
    identidad?: string
    nombre?: string
}

export const AnticiposService = () => {
    const { $api } = useNuxtApp()

    const obtenerAnticipos = async (): Promise<AnticiposResponseType> => {
        // @ts-ignore
        const { data } = await $api.get<AnticiposResponseType>(ContabilidadRoutes.anticipos,)

        return data
    }
    const obtenerPendientes = async (params: ObtenerAnticiposPendientesParams = {}): Promise<AnticiposPendientesResponseType> => {
        const page = params.page ?? 1
        const perPage = params.per_page ?? 50
        const search = params.search?.trim() ?? ''

        // @ts-ignore
        const { data } = await $api.get<AnticiposPendientesResponseType>(
                ContabilidadRoutes.anticipos_pendientes,
                {
                    params: {
                        page,
                        per_page: perPage,
                        search
                    }
                }
            )

        return data
    }

    const buscarAnticipos = async (params: BuscarAnticiposParams): Promise<AnticiposBusquedaResponseType> => {
        const identidad =
            params.identidad?.trim() ?? ''

        const nombre =
            params.nombre?.trim() ?? ''

        // @ts-ignore
        const { data } = await $api.get<AnticiposBusquedaResponseType>(
                ContabilidadRoutes.anticipos_busqueda,
                {
                    params: {
                        identidad,
                        nombre
                    }
                }
            )

        return data
    }

    const obtenerAnticipoPorSlug = async (slug: string): Promise<AnticipoDetalleResponseType> => {
        // @ts-ignore
        const { data } = await $api.get<AnticipoDetalleResponseType>(ContabilidadRoutes.anticipos+'/'+slug)

        return data
    }

    const obtenerReciboAnticipoPdf = async (slug: string): Promise<DocumentoPdfResponseType> => {
        // @ts-ignore
        const { data } = await $api.get<DocumentoPdfResponseType>(ContabilidadRoutes.anticipos+'/'+slug)

        return data
    }

    return {
        obtenerPendientes,
        obtenerAnticipos,
        buscarAnticipos,
        obtenerAnticipoPorSlug,
        obtenerReciboAnticipoPdf
    }
}
