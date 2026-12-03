import { useTKStore } from '~/store/tk/tk.store'
import {TKRoutes} from "@apptypes/routes/tk";
import {TKCategoryType} from "@apptypes/tk/TKType";
import {useUiStore} from "@/store/ui";
// @ts-ignore
import { useNuxtApp } from "#app"
export const TKCheckListService = () =>{
    const { $api } = useNuxtApp()
    const { refrescarTareaActual } = useTKStore()
    const ui = useUiStore()

    const saveChecklistState = async (payload: {task_id: number, changes: { checklist_id?: number,temp_key?: string,completado: boolean }[] }) => {
        ui.setLoadGlobal(true)
        const ruta = TKRoutes.task_checklist_edit
        try {
            const { data } = await $api.post(ruta, {
                task_id: payload.task_id,
                changes: payload.changes.map((c) => ({
                    checklist_id: c.checklist_id,
                    completado: c.completado,
                })),
            })

            ui.notify("Checklist actualizado", "success")

            await refrescarTareaActual(payload.task_id)
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Error al actualizar checklist"

            ui.notify(msg, "error")
            throw e
        } finally {
            ui.setLoadGlobal(false)
        }
    }
    const addChecklistItem = async (payload: { task_id: number, titulo: string}) => {
        ui.setLoadGlobal(true)
        const ruta = TKRoutes.task_checklist_new
        try {
            const { data } = await $api.post(ruta, {
                task_id: payload.task_id,
                titulo: payload.titulo,
            })

            ui.notify("Item agregado al checklist", "success")
            await refrescarTareaActual(payload.task_id)
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Error al agregar item al checklist"

            ui.notify(msg, "error")
            throw e
        } finally {
            ui.setLoadGlobal(false)
        }
    }

    const deactivateChecklistItem = async (payload: { task_id: number,checklist_id: number }) => {
        ui.setLoadGlobal(true)
        const ruta = TKRoutes.task_checklist_desactivate

        try {
            const { data } = await $api.post(ruta, {
                task_id: payload.task_id,
                checklist_id: payload.checklist_id,
            })

            ui.notify("Item desactivado", "success")
            await refrescarTareaActual(payload.task_id)
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Error al desactivar item"

            ui.notify(msg, "error")
            throw e
        }finally {
            ui.setLoadGlobal(false)
        }
    }

    return {
        saveChecklistState,
        addChecklistItem,
        deactivateChecklistItem
    }
}
