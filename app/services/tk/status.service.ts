import { TKRoutes } from "@apptypes/routes/tk"
import { useUiStore } from "@/store/ui"
import type { TKStatusType} from "@apptypes/tk/TKType";
import {useTKStore} from "~/store/tk/tk.store";
import {VistaProjectEnum} from "@app/store/tk/tk.store";

type TKStatusRes = {
    data: TKStatusType[]
}

type FormStatusRes = {
    nombre: string
    detalle: string
    color: string
    orden: number | null
    es_final: boolean
}

export const TKStatusService = () => {
    const { $api } = useNuxtApp()
    const useUi = useUiStore()
    const {setVistaProject, refrescarTareaActual} = useTKStore();

    const getStatusTK = async () => {
        const url = TKRoutes.status
        // @ts-ignore
        const { data } = await $api.get<TKStatusRes>(url)
        return data
    }
    const saveStatusTK = async (form: FormStatusRes) => {
        const url = TKRoutes.status
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                nombre: form.nombre,
                detalle: form.detalle,
                color: form.color,
                orden: form.orden,
                es_final: form.es_final,
            })

            useUi.notify("Estado creado exitosamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.data?.errors?.orden?.[0] ||
                "Hubo un error al registrar el estado"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const updateOrderStatusTK = async (id: number, orden: number) => {
        const url = TKRoutes.status_edit_orden(id)
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.put(url, { orden })
            useUi.notify("Orden actualizado correctamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.data?.errors?.orden?.[0] ||
                "Hubo un error al actualizar el orden"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const updateStatusOnTask = async (task_id:number, status_id:number, comentario:string)=>{
        const url = TKRoutes.task_switch_status;
        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                task_id,
                status_id,
                comentario
            })

            useUi.notify("Estado cambiado exitosamente", "success")
            if (data.data === 'CERRADA POR EL USUARIO')
                setVistaProject(VistaProjectEnum.index);

            await refrescarTareaActual(task_id)
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.data?.errors?.orden?.[0] ||
                "Hubo un error al intercambiar el estado"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    const revisarCierreAuditor = async (
        task_id: number,
        tarea_cerrada: boolean | null,
        comentario: string | null
    ) => {
        const url = TKRoutes.task_revisar_cierre_auditor

        const { data } = await $api.post(url, {
            task_id,
            tarea_cerrada,
            comentario,
        })

        await refrescarTareaActual(task_id)
        return data
    }

    return {
        getStatusTK,
        saveStatusTK,
        updateOrderStatusTK,
        updateStatusOnTask,
        revisarCierreAuditor
    }
}
