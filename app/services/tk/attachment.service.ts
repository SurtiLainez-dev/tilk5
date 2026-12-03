import {TKRoutes} from "@apptypes/routes/tk";
import {TKCategoryType} from "@apptypes/tk/TKType";
import {useUiStore} from "@/store/ui";
import { useTKStore } from '~/store/tk/tk.store'

export type StoreTaskAttachmentPayload = {
    task_id: number | string
    file: File
    nombre?: string | null
    detalle?: string | null
    comment_id?: number | string | null
    es_evidencia?: boolean | null
}
export const TKAttachmentService = () =>{
    const { $api } = useNuxtApp();
    const useUi    = useUiStore();
    const { refrescarTareaActual } = useTKStore()

    const saveAttachment = async (payload: {
        task_id: number | string
        file: File
        nombre?: string | null
        detalle?: string | null
        comment_id?: number | string | null
        es_evidencia?: boolean | null
    }) => {
        const formData = new FormData()

        formData.append("task_id", String(payload.task_id))
        formData.append("file", payload.file)

        if (payload.nombre) formData.append("nombre", payload.nombre)
        if (payload.detalle) formData.append("detalle", payload.detalle)
        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const res = await $api.post(TKRoutes.attachment, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            useUi.notify('El documento se cargó exitosamente','success')
            await refrescarTareaActual(Number(payload.task_id))
        }catch (e){
            useUi.notify('Hubo un error al registrar el documento','error')
        }finally {
            useUi.setLoadGlobal(false)
        }
    }

    return{
        saveAttachment
    }
}
