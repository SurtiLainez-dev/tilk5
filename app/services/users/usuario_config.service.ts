import { UserRoutes } from '@apptypes/routes/user'

export interface UsuarioConfig {
    id: number
    usuario: string
    email: string
    estado: number
    colaborador_id: number | null
    nombres: string | null
    apellidos: string | null
    nombre_completo: string
    colaborador_estado: number | null
    sucursal_id: number | null
    sucursal: string | null
    created_at?: string
    updated_at?: string
}

export interface UsuariosConfigFiltros {
    buscar?: string
    estado?: number | null
    sucursal_id?: number | null
    per_page?: number
    page?: number
}

export interface UsuariosConfigPaginacion {
    current_page: number
    data: UsuarioConfig[]
    per_page: number
    total: number
    last_page: number
}

export interface ApiResultado<T = any> {
    success: boolean
    message: string
    data?: T
    errors?: Record<string, string[]>
}

export interface ModuloUsuarioConfig {
    id: number
    key: string
    nombre: string
    icon: string | null
    descripcion: string | null
    disponible: boolean
    asignado: boolean
    activo: boolean
}

export interface VinculacionCloudron {
    email: string
    cuenta: { id: string; usuario: string }
    vinculada: boolean
    sincronizacion_habilitada: boolean
}

export interface ModulosUsuarioConfigData {
    modulos: ModuloUsuarioConfig[]
}

export const useUsuarioConfigService = () => {
    const { $api, $api2 } = useNuxtApp()
    const BASE = UserRoutes.usuariosV2

    const listar = async (filtros: UsuariosConfigFiltros = {}): Promise<UsuariosConfigPaginacion> => {
        const params: Record<string, any> = { page: filtros.page || 1, per_page: filtros.per_page || 24 }
        if (filtros.buscar?.trim()) params.buscar = filtros.buscar.trim()
        if (filtros.estado !== null && filtros.estado !== undefined) params.estado = filtros.estado
        if (filtros.sucursal_id !== null && filtros.sucursal_id !== undefined) params.sucursal_id = filtros.sucursal_id
        const resp = await $api.get<ApiResultado<UsuariosConfigPaginacion>>(BASE, { params })
        return resp.data.data!
    }

    const cambiarEmail = async (id: number, email: string): Promise<ApiResultado> => {
        const resp = await $api.put<ApiResultado>(`${BASE}/${id}/email`, {
            email: email.trim().toLowerCase(),
            email_confirmation: email.trim().toLowerCase()
        })
        return resp.data
    }

    const resetearPassword = async (id: number): Promise<ApiResultado<{ token: string }>> => {
        const resp = await $api2.post<ApiResultado<{ token: string }>>(`usuarios/password/enlace/${id}`, undefined, { timeout: 65000 })
        return resp.data
    }

    const consultarVinculacionCloudron = async (id: number) => {
        const resp = await $api2.get<{ data: VinculacionCloudron }>(`usuarios/password/cloudron/${id}`, { timeout: 95000 })
        return resp.data.data
    }

    const vincularCloudron = async (id: number, vinculacion: VinculacionCloudron) => {
        const resp = await $api2.post<{ data: VinculacionCloudron }>(`usuarios/password/cloudron/${id}`, {
            email: vinculacion.email,
            cloudron_user_id: vinculacion.cuenta.id
        }, { timeout: 95000 })
        return resp.data.data
    }

    const desactivar = async (id: number): Promise<ApiResultado> => {
        const resp = await $api.put<ApiResultado>(`${BASE}/${id}/desactivar`)
        return resp.data
    }

    const revocarSesiones = async (id: number): Promise<ApiResultado> => {
        const resp = await $api.post<ApiResultado>(`${BASE}/${id}/revocar-sesiones`)
        return resp.data
    }

    const obtenerModulos = async (id: number): Promise<ApiResultado<ModulosUsuarioConfigData>> => {
        const resp = await $api.get<ApiResultado<ModulosUsuarioConfigData>>(`${BASE}/${id}/modulos`)
        return resp.data
    }

    const actualizarModulo = async (id: number, moduloId: number, activo: boolean): Promise<ApiResultado> => {
        const resp = await $api.put<ApiResultado>(`${BASE}/${id}/modulos`, {
            modulo_id: moduloId,
            activo
        })
        return resp.data
    }

    const reactivar = async (id: number): Promise<ApiResultado> => {
        const resp = await $api.put<ApiResultado>(
            `${BASE}/${id}/reactivar`
        )

        return resp.data
    }

    return {
        listar,
        cambiarEmail,
        resetearPassword,
        consultarVinculacionCloudron,
        vincularCloudron,
        desactivar,
        revocarSesiones,
        obtenerModulos,
        actualizarModulo,
        reactivar
    }
}
