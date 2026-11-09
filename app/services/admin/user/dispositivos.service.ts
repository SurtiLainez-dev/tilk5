import {UserRoutes} from "@apptypes/routes/user";

export type EstadoDispositivo =
    | 'DETECTADO'
    | 'PENDIENTE'
    | 'AUTORIZADO'
    | 'SUSPENDIDO'
    | 'REVOCADO'

export type TipoDispositivo =
    | 'WEB'
    | 'ELECTRON'
    | 'MOVIL'
    | 'TABLET'

export interface ApiResultado<T = any> {
    success: boolean
    message: string
    data?: T
    errors?: Record<string, string[]>
}

export interface Dispositivo {
    uuid: string
    nombre: string | null
    tipo: TipoDispositivo
    sistema_operativo: string | null
    navegador: string | null
    estado: EstadoDispositivo
    sucursal: string | null
    autorizado_por: string | null
    total_usuarios: number
    usuarios_autorizados: number
    detectado_at: string | null
    autorizado_at: string | null
    ultimo_acceso_at: string | null
    revocado_at: string | null
    ultima_ip: string | null
    created_at: string
}

export interface ResumenDispositivos {
    total: number
    detectados: number
    pendientes: number
    autorizados: number
    suspendidos: number
    revocados: number
}

export interface DispositivosPaginacion {
    resumen: ResumenDispositivos
    current_page: number
    per_page: number
    total: number
    last_page: number
    dispositivos: Dispositivo[]
}

export interface FiltrosDispositivos {
    buscar?: string
    estado?: EstadoDispositivo | null
    sucursal_id?: number | null
    page?: number
    per_page?: number
}

export interface DispositivoUsuario {
    usuario: string
    email: string
    nombre_completo: string
    sucursal: string | null
    usuario_estado: number
    active: boolean
    autorizado_at: string | null
    revocado_at: string | null
}

export interface DispositivoEvento {
    evento: string
    resultado: string | null
    ip: string | null
    descripcion: string | null
    created_at: string
    usuario: string | null
}

export interface DispositivoDetalle {
    dispositivo: {
        uuid: string
        nombre: string | null
        tipo: TipoDispositivo
        sistema_operativo: string | null
        navegador: string | null
        estado: EstadoDispositivo
        ultima_ip: string | null
        ultimo_acceso_at: string | null
        detectado_at: string | null
        autorizado_at: string | null
        revocado_at: string | null
    }
    usuarios: DispositivoUsuario[]
    eventos: DispositivoEvento[]
}

export interface CrearDispositivo {
    nombre: string
    tipo: TipoDispositivo
    sistema_operativo?: string | null
    navegador?: string | null
    sucursal_id?: number | null
}

export interface EditarDispositivo {
    nombre: string
    tipo: TipoDispositivo
    sucursal_id?: number | null
}

export const useDispositivosService = () => {
    const { $api } = useNuxtApp()
    const BASE = UserRoutes.usuariosV2+'/dispositivos';

    const listar = async (
        filtros: FiltrosDispositivos = {}
    ): Promise<DispositivosPaginacion> => {
        const params: Record<string, any> = {
            page: filtros.page || 1,
            per_page: filtros.per_page || 20
        }

        if (filtros.buscar?.trim()) {
            params.buscar = filtros.buscar.trim()
        }

        if (filtros.estado) {
            params.estado = filtros.estado
        }

        if (filtros.sucursal_id != null) {
            params.sucursal_id = filtros.sucursal_id
        }

        const resp = await $api.get<
            ApiResultado<DispositivosPaginacion>
        >(BASE, { params })

        if (!resp.data.success || !resp.data.data) {
            throw new Error(resp.data.message || 'Error al listar dispositivos')
        }

        return resp.data.data
    }

    const obtener = async (
        uuid: string
    ): Promise<DispositivoDetalle> => {
        const resp = await $api.get<
            ApiResultado<DispositivoDetalle>
        >(`${BASE}/${encodeURIComponent(uuid)}`)

        if (!resp.data.success || !resp.data.data) {
            throw new Error(resp.data.message || 'Error al obtener dispositivo')
        }

        return resp.data.data
    }

    const crear = async (
        datos: CrearDispositivo
    ): Promise<ApiResultado<{ uuid: string; estado: EstadoDispositivo }>> => {
        const resp = await $api.post(BASE, datos)
        return resp.data
    }

    const actualizar = async (
        uuid: string,
        datos: EditarDispositivo
    ): Promise<ApiResultado> => {
        const resp = await $api.put(
            `${BASE}/${encodeURIComponent(uuid)}`,
            datos
        )
        return resp.data
    }

    const cambiarEstado = async (
        uuid: string,
        estado: 'AUTORIZADO' | 'SUSPENDIDO' | 'REVOCADO',
        motivo?: string
    ): Promise<ApiResultado> => {
        const resp = await $api.put(
            `${BASE}/${encodeURIComponent(uuid)}/estado`,
            { estado, motivo: motivo || null }
        )
        return resp.data
    }

    const actualizarUsuario = async (
        uuid: string,
        usuario: string,
        active: boolean
    ): Promise<ApiResultado> => {
        const resp = await $api.put(
            `${BASE}/${encodeURIComponent(uuid)}/usuarios`,
            { usuario, active }
        )
        return resp.data
    }

    return {
        listar,
        obtener,
        crear,
        actualizar,
        cambiarEstado,
        actualizarUsuario
    }
}
