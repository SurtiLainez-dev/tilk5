import { TKRoutes } from "@apptypes/routes/tk"
import { useUiStore } from "@/store/ui"
import type { } from "@apptypes/tk/TKType";
import {useTKStore} from "@/store/tk/tk.store";

type FormTaskGrupoRes = {
    nombre: string
    detalle: string
}

export const TKTaskGrupoService = () =>{
    const { $api } = useNuxtApp()
    const useUi = useUiStore()
    const tkStore = useTKStore()
    const { setVistaPrincipal, getInbox , setVistaInbox} = tkStore

    const saveTaskGrupo = async (form: FormTaskGrupoRes) =>{
        const url = TKRoutes.task_group;
        useUi.setLoadGlobal(true);

        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                nombre: form.nombre,
                detalle: form.detalle,
            })

            useUi.notify("Grupo creado exitosamente", "success");
            // setVistaPrincipal('index');
            setVistaInbox('index');
            getInbox();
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

    const getMisGrupos = async ()=>{
        const url = TKRoutes.task_group_mis_grupos;
        // @ts-ignore
        const { data } = await $api.get(url);
        return data;
    }

    type AddTaskToGroupForm = {
        t_k_task_id: number
        t_k_task_grupo_id: number
    }

    const agregarTareaAGrupo = async (form: AddTaskToGroupForm) => {
        const url = TKRoutes.task_group_add_task

        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post(url, form)

            useUi.notify(
                data?.message || 'Tarea agregada al grupo exitosamente',
                'success'
            )

            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                'Hubo un error al agregar la tarea al grupo'

            useUi.notify(msg, 'error')
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const agregarUsuarioAGrupo = async (form: AddUserToGroupForm) => {
        const url = TKRoutes.task_group_add_user

        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post(url, form)
            useUi.notify(data?.message || 'Usuario agregado al grupo exitosamente', 'success')

            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                'Hubo un error al agregar el usuario al grupo'

            useUi.notify(msg, 'error')
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    return{
        saveTaskGrupo,
        getMisGrupos,
        agregarTareaAGrupo,
        agregarUsuarioAGrupo
    }
}

type AddUserToGroupForm = {
    t_k_task_grupo_id: number
    user_id: number
    rol?: 'RESPONSABLE' | 'PARTICIPANTE'
    es_responsable?: boolean
}
