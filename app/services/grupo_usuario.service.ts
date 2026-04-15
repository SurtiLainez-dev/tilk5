import { useUiStore } from "@/store/ui"
import {GrupoUsuarioType} from "@apptypes/api/UserType";
import {UserRoutes} from "@apptypes/routes/user";

type GrupoUsuarioRes = {
    ok: boolean
    data: GrupoUsuarioType[]
}

type GrupoStoreForm = {
    nombre: string
    descripcion: string
}

type GrupoEditUsuarioForm = {
    tipo: "add" | "delete"
    user_id: number
    grupo_usuario_id: number
}

export const GrupoUsuarioService = () => {
    const { $api } = useNuxtApp()
    const useUi = useUiStore()

    const getGruposUsuarios = async () => {
        const ruta     = UserRoutes.grupo_usuario
        // @ts-ignore
        const { data } = await $api.get<GrupoUsuarioRes>(ruta)
        return data
    }

    const saveGrupoUsuario = async (form: GrupoStoreForm) => {
        useUi.setLoadGlobal(true)
        const ruta     = UserRoutes.grupo_usuario

        try {
            // @ts-ignore
            const { data } = await $api.post(ruta, {
                nombre: form.nombre,
                descripcion: form.descripcion,
            })

            useUi.notify("Grupo creado correctamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al registrar el grupo"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    const editUsuarioGrupo = async (form: GrupoEditUsuarioForm) => {
        useUi.setLoadGlobal(true)
        const ruta     = UserRoutes.grupo_usuario_adddelete
        try {
            // @ts-ignore
            const { data } = await $api.post(ruta, {
                tipo: form.tipo,
                user_id: form.user_id,
                grupo_usuario_id: form.grupo_usuario_id,
            })

            useUi.notify(
                form.tipo === "add"
                    ? "Usuario agregado al grupo"
                    : "Usuario desactivado del grupo",
                "success"
            )

            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al actualizar el integrante del grupo"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    return {
        getGruposUsuarios,
        saveGrupoUsuario,
        editUsuarioGrupo,
    }
}
