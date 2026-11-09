
import type {
    ApiResultado,
    TipoDispositivo
} from './dispositivos.service'
import {UserRoutes} from "@apptypes/routes/user";

export type EstadoSolicitud =
    | 'PENDIENTE'
    | 'APROBADA'
    | 'RECHAZADA'
    | 'CANCELADA'
    | 'EXPIRADA'

export interface SolicitudDispositivo {
    uuid: string
    estado: EstadoSolicitud
    motivo: string | null
    observacion_admin: string | null
    created_at: string
    revisado_at: string | null
    expira_at: string | null
    dispositivo_uuid: string
    dispositivo: string | null
    tipo: TipoDispositivo
    usuario: string
    nombres: string | null
    apellidos: string | null
}

export interface SolicitudesPaginacion {
    current_page: number
    data: SolicitudDispositivo[]
    per_page: number
    total: number
    last_page: number
}

export const useDispositivoSolicitudesService = () => {
    const { $api } = useNuxtApp()
    const BASE = UserRoutes.usuariosV2+'/dispositivos';

    const listar = async (
        estado?: EstadoSolicitud | null,
        page = 1,
        perPage = 20
    ): Promise<SolicitudesPaginacion> => {
        const params: Record<string, any> = {
            page,
            per_page: perPage
        }

        if (estado) params.estado = estado

        const resp = await $api.get<
            ApiResultado<SolicitudesPaginacion>
        >(BASE, { params })

        if (!resp.data.success || !resp.data.data) {
            throw new Error(resp.data.message || 'Error al cargar solicitudes')
        }

        return resp.data.data
    }

    const solicitar = async (
        dispositivoUuid: string,
        motivo?: string
    ): Promise<ApiResultado> => {
        const resp = await $api.post(BASE, {
            dispositivo_uuid: dispositivoUuid,
            motivo: motivo || null
        })

        return resp.data
    }

    const resolver = async (
        uuid: string,
        accion: 'APROBAR' | 'RECHAZAR',
        observacion?: string
    ): Promise<ApiResultado> => {
        const resp = await $api.put(
            `${BASE}/${encodeURIComponent(uuid)}/resolver`,
            {
                accion,
                observacion_admin: observacion || null
            }
        )

        return resp.data
    }

    return { listar, solicitar, resolver }
}
