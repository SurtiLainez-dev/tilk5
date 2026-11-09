import {ColaboradoresRoutes} from "@apptypes/routes/colaboradores";

export interface ColaboradorActivo {
    user_id: string
    codigo: string | null
    nombre: string
    nombres: string
    apellidos: string
    usuario: string | null
    email: string | null
    sucursal: string
    seleccionado?: boolean
}

interface ApiResponse<T> {
    success: boolean
    message?: string
    data: T
}

export const ColaboradoresService = () => {
    const { $api2 } = useNuxtApp()
    const { $api } = useNuxtApp()

    const listarConUsuarioActivo = async (sucursalId: string): Promise<ColaboradorActivo[]> => {
        // @ts-ignore
        const response = await $api2.get<ApiResponse<ColaboradorActivo[]>>
        (ColaboradoresRoutes.listarConUsuarioActivo(sucursalId))

        return response.data.data
    }

    const obtenerMensajeError = (error: any): string => {
        const mensaje = error?.response?.data?.message

        if (Array.isArray(mensaje)) {
            return mensaje.join(', ')
        }

        if (typeof mensaje === 'string') {
            return mensaje
        }

        return error?.message || 'Ocurrió un error al consultar los colaboradores.'
    }

    const listarDisponiblesPorSucursal = async (sucursalId: string | number): Promise<ColaboradorDisponible[]> => {
        // @ts-ignore
        const response = await $api.get<ApiResponse<ColaboradorDisponible[]>>
        (ColaboradoresRoutes.cargar_x_sucursal(sucursalId))

        return response.data.data
    }

    return {
        listarConUsuarioActivo,
        obtenerMensajeError,
        listarDisponiblesPorSucursal
    }
}

export interface ColaboradorDisponible {
    id: number
    nombres: string
    apellidos: string
    codigo: string | null

    puesto_colaborador: {
        nombre: string | null
    } | null

    sucursal: {
        nombre: string | null
    } | null
}
