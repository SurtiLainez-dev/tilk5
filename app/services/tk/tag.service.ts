import { useTKStore } from '~/store/tk/tk.store'
import { TKRoutes } from "@apptypes/routes/tk"
import { useUiStore } from "@/store/ui"
import type { TKTagType} from "@apptypes/tk/TKType";

type TKTagRes = {
    data: TKTagType[]
}

type FormTagRes = {
    nombre: string
    detalle: string
    color: string
}

type UpdateTagRes = {
    nombre: string
    detalle: string
    color: string
    activo: boolean
}

export const TKTagService = () => {
    const { $api } = useNuxtApp()
    const { refrescarTareaActual } = useTKStore()
    const useUi = useUiStore()

    const getTagTK = async () => {
        const url = TKRoutes.tag
        // @ts-ignore
        const { data } = await $api.get<TKTagRes>(url)
        return data
    }
    const saveTagTK = async (form: FormTagRes) => {
        const url = TKRoutes.tag
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                nombre: form.nombre,
                detalle: form.detalle,
                color: form.color,
            })

            useUi.notify("Tag creado exitosamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al registrar el tag"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const updateTagTK = async (id: number, form: UpdateTagRes) => {
        const url = TKRoutes.tag_edit(id)
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.put(url, {
                nombre: form.nombre,
                detalle: form.detalle,
                color: form.color,
                activo: form.activo,
            })

            useUi.notify("Tag actualizado correctamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al actualizar el tag"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const addTagsOnTask = async (task_id:number, tags:[])=>{
        const url = TKRoutes.task_add_tags;
        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                task_id,
                tags
            })

            useUi.notify("Etiquetas agregadas exitosamente", "success")
            await refrescarTareaActual(task_id)
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.data?.errors?.orden?.[0] ||
                "Hubo un error al ingresar las etiquetas"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const removeTagOnTask = async (task_id:number, tag_id:number)=>{
        const url = TKRoutes.task_remove_tag;
        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                task_id,
                tag_item_id:tag_id
            })

            useUi.notify("Etiquetas removida exitosamente", "success")
            await refrescarTareaActual(task_id)
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.data?.errors?.orden?.[0] ||
                "Hubo un error al rmover las etiqueta"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    return {
        getTagTK,
        saveTagTK,
        updateTagTK,
        addTagsOnTask,
        removeTagOnTask
    }
}
