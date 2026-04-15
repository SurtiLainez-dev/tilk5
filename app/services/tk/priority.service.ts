import { TKRoutes } from "@apptypes/routes/tk"
import { useUiStore } from "@/store/ui"
import type { TKPriorityType} from "@apptypes/tk/TKType";

type TKPriorityRes = {
    data: TKPriorityType[]
}

type FormPriorityRes = {
    nombre: string
    detalle: string
    color: string
    orden: number | null
}

type UpdatePriorityRes = {
    nombre: string
    detalle: string
    color: string
    orden: number
    activo: boolean
}

export const TKPriorityService = () => {
    const { $api } = useNuxtApp()
    const useUi = useUiStore()

    const getPriorityTK = async () => {
        const url = TKRoutes.priority
        // @ts-ignore
        const { data } = await $api.get<TKPriorityRes>(url)
        return data
    }

    const savePriorityTK = async (form: FormPriorityRes) => {
        const url = TKRoutes.priority
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                nombre: form.nombre,
                detalle: form.detalle,
                color: form.color,
                orden: form.orden,
            })

            useUi.notify("Prioridad creada exitosamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.data?.errors?.orden?.[0] ||
                "Hubo un error al registrar la prioridad"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    const updatePriorityTK = async (id: number, form: UpdatePriorityRes) => {
        const url = `${TKRoutes.priority}/${id}`
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.put(url, {
                nombre: form.nombre,
                detalle: form.detalle,
                color: form.color,
                orden: form.orden,
                activo: form.activo,
            })

            useUi.notify("Prioridad actualizada correctamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.data?.errors?.orden?.[0] ||
                "Hubo un error al actualizar la prioridad"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    return {
        getPriorityTK,
        savePriorityTK,
        updatePriorityTK,
    }
}
