
// @ts-ignore
import { defineStore } from "pinia"
import { UserType } from "@apptypes/api/UserType"
import { UserRoutes } from "@apptypes/routes/user"
import { useUiStore } from "~/store/ui"

type FetchOptions = {
    force?: boolean
}

type resDataUsuariosType = {
    data: {
        usuarios: UserType[]
    }
}

export type SaveUsuarioPayload = {
    sucursal_id: number
    colaborador_id: number
    usuario: string
    email: string
    email_confirmation: string
}

export type SaveUsuarioResponse = {
    success: boolean
    message: string
    data?: {
        usuario: string
        email: string
        correo_encolado: boolean
    }
    errors?: Record<string, string[]>
}

export const useUsuarioStore = defineStore('usuario', () => {
    const loadUsuarios = ref(false)
    const saveUsuarioLoading = ref(false)
    const Usuarios = ref<UserType[]>([])
    const { $api } = useNuxtApp()
    const lastLoadedAt = ref<number | null>(null)
    const ONE_HOUR = 60 * 60 * 1000

    const fetchUsuarios = async (options: FetchOptions = {}) => {
        const { force = false } = options
        if (loadUsuarios.value) return

        if (!force && lastLoadedAt.value && (Date.now() - lastLoadedAt.value < ONE_HOUR)) {
            return Usuarios.value
        }

        loadUsuarios.value = true

        try {
            // @ts-ignore
            const resp: resDataUsuariosType = await $api.get<resDataUsuariosType>(UserRoutes.usuarios)
            Usuarios.value = resp.data.usuarios
            lastLoadedAt.value = Date.now()

            useUiStore().notify('Usuarios cargados', 'success')
            return Usuarios.value

        } catch (err: any) {
            useUiStore().notify('Hubo un error al cargar los usuarios', 'error')
            throw err

        } finally {
            loadUsuarios.value = false
        }
    }

    const saveUsuario = async (payload: SaveUsuarioPayload): Promise<SaveUsuarioResponse> => {
        if (saveUsuarioLoading.value) {
            throw new Error('Ya se está procesando la creación de un usuario.')
        }

        saveUsuarioLoading.value = true

        try {
            const resp = await $api.post<SaveUsuarioResponse>(UserRoutes.usuario_save, payload)
            const resultado = resp.data

            if (!resultado.success) {
                throw new Error(resultado.message || 'No se pudo crear el usuario.')
            }

            clearUsuarios()

            if (resultado.data?.correo_encolado) {
                useUiStore().notify('Usuario creado. Correo de activación en cola.', 'success')
            } else {
                useUiStore().notify(resultado.message || 'Usuario creado correctamente.', 'success')
            }

            return resultado

        } catch (err: any) {
            const mensaje = err.response?.data?.message || err.message || 'Hubo un error al guardar el usuario.'
            useUiStore().notify(mensaje, 'error')
            throw err

        } finally {
            saveUsuarioLoading.value = false
        }
    }

    const clearUsuarios = () => {
        Usuarios.value = []
        lastLoadedAt.value = null
    }

    const forceReloadUsuarios = () => {
        return fetchUsuarios({ force: true })
    }

    return {
        Usuarios,
        loadUsuarios,
        saveUsuarioLoading,
        fetchUsuarios,
        saveUsuario,
        clearUsuarios,
        forceReloadUsuarios
    }
})
