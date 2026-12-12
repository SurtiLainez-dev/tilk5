// @ts-ignore
import { useNuxtApp } from '#app'
import {TKRoutes} from "@apptypes/routes/tk";
import {useUiStore} from "@/store/ui";
import {useTKStore} from "~/store/tk/tk.store";;
import {VistaTaskInboxEnum} from "~/store/tk/tk.store";
export type TaskReminderPayload = {
    titulo: string
    detalle?: string | null
    fecha_inicio?: string | null
    fecha_fin?: string | null
    hora_generacion?: string | null
    hora_vencimiento?: string | null
    es_recurrente?: boolean
    frecuencia?: 'DIARIO' | 'SEMANAL' | 'MENSUAL' | 'PERSONALIZADO' | null
    intervalo?: number
    dias_semana?: number[]
    dia_mes?: number | null
    zona_horaria?: string
    cerrar_automatica?: boolean
    generar_nueva_instancia?: boolean
    activo?: boolean
    observacion?: string | null
}

export const useTaskReminderService = () => {
    const { $api2 } = useNuxtApp()
    const useUi    = useUiStore();
    const {setVistaInbox} = useTKStore()
    const saveReminder = async (payload: TaskReminderPayload) => {
        useUi.setLoadGlobal(true)
        try {
            const res = await $api2.post(TKRoutes.task_reminder, payload)
            useUi.notify('Recordatorio agregado exitosamente','success');
            setVistaInbox(VistaTaskInboxEnum.index)
            return res.data
        } catch (error: any) {
            useUi.notify('Hubo un error al registrar el recordatorio','error')
            throw error?.response?.data || error
        }finally {
            useUi.setLoadGlobal(false)
        }
    }

    return {
        saveReminder,
    }
}
