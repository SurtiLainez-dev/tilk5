// @ts-ignore
import { defineStore } from "pinia"
import { UserType } from "@apptypes/api/UserType"
import { UserRoutes } from "@apptypes/routes/user"
import { useUiStore } from "~/store/ui"

type FetchOptions = {
    force?: boolean
}
type resDataUsuariosType = {
    data:{
        usuarios: UserType[]
    }
}
export const useUsuarioStore = defineStore('usuario', () => {
    const loadUsuarios = ref(false)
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
            const resp:resDataUsuariosType = await $api.get<resDataUsuariosType>(UserRoutes.usuarios)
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
        fetchUsuarios,
        clearUsuarios,
        forceReloadUsuarios
    }
})
