export type LoginResponse = {
    success: {
        token: string
    }
    user: {
        id: number
        usuario: string
        tipo_usuario_id: number
        email: string
        cod_verificacion?: string
    }
    modulos?: any[]
}

import { useAuthStore } from "~/store/auth.store"
import { useModulosStore } from "~/store/modulos.store"

export function useLoginAuthUser() {
    const { $api } = useNuxtApp()

    const login = async (email: string, password: string): Promise<LoginResponse> => {
        // @ts-ignore
        const { data } = await $api.post("login", { email, password })

        const auth = useAuthStore()
        const modulosStore = useModulosStore()

        modulosStore.limpiarModulos()

        auth.saveDataAuth({
            usuario: data.user.usuario,
            idUser: data.user.id,
        })

        modulosStore.setModulos(data.modulos ?? [])

        localStorage.setItem("idUser", String(data.user.id))
        localStorage.setItem("usuario", data.user.usuario)
        localStorage.setItem("admin", "1")

        return data
    }

    const saveToken = (token: string) => {
        const clean = token.startsWith("Bearer ")
            ? token.replace("Bearer ", "")
            : token

        localStorage.setItem("auth_token", clean)
    }

    const logout = () => {
        const modulosStore = useModulosStore()

        localStorage.removeItem("auth_token")
        localStorage.removeItem("idUser")
        localStorage.removeItem("usuario")
        localStorage.removeItem("admin")
        localStorage.removeItem("modulos")

        modulosStore.limpiarModulos()
    }

    return {
        logout,
        login,
        saveToken,
    }
}
