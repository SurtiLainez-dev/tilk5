import { TKRoutes } from "@apptypes/routes/tk"
import { useUiStore } from "~/store/ui"
import type {TKEstadoProjecto, TKTaskProjectType} from "@apptypes/tk/TKType";
import {useTKStore} from "~/store/tk/tk.store";
import {VistaProjectEnum} from "~/store/tk/tk.store";

type TKProjectRes = {
    ok: boolean
    data: TKTaskProjectType[]
}

type FormProjectRes = {
    nombre: string
    detalle: string | null
    responsable_user_id: number | null
    estado: TKEstadoProjecto
    color: string
    fecha_fin: string | null
}
type FormCommentRes = {
    comentario: string,
    project_id: number | null,
    task_id: number | null,
    parent_id: number | null,
    temp_key?: string
}
export const TKProjectService = () => {
    const { $api } = useNuxtApp()
    const useUi = useUiStore()
    const useTk = useTKStore();
    const getProjectTK = async () => {
        const url = TKRoutes.project
        // @ts-ignore
        const { data } = await $api.get<TKProjectRes>(url)
        return data
    }
    const saveProjectTK = async (form: FormProjectRes) => {
        const url = TKRoutes.project
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                nombre: form.nombre,
                detalle: form.detalle,
                responsable_user_id: form.responsable_user_id,
                estado: form.estado,
                color: form.color,
                fecha_fin: form.fecha_fin,
            })

            useUi.notify("Proyecto creado correctamente", "success")
            useTk.setVistaEspacio('projects');
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al registrar el proyecto"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const addUserToProject = async (form: { project_id: number,user_id: number,rol: string,es_responsable: boolean }) => {
        const url = TKRoutes.project_user_add
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.post(url, form)
            useUi.notify("Usuario agregado al proyecto", "success")
            return data
        } catch (e: any) {
            const msg = e?.response?.data?.message || "Hubo un error al agregar el usuario"
            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const updateUserProject = async (form: {
        project_id: number
        user_id: number
        rol: string
        es_responsable: boolean
        estado: boolean
    }) => {
        const url = TKRoutes.project_user_update
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.put(url, form)
            useUi.notify("Usuario del proyecto actualizado", "success")
            return data
        } catch (e: any) {
            const msg = e?.response?.data?.message || "Hubo un error al actualizar el usuario"
            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const saveTaskFromProject = async (form:FormTaskRes)=>{
        const url = TKRoutes.task_from_project
        useUi.setLoadGlobal(true);
        try {
            // @ts-ignore
            const {data} = await $api.post(url,{
                project_id: form.project_id,
                assigned_to_user_id: form.assigned_to_user_id,
                auditor_id: form.auditor_id,
                t_k_task_type_id: form.t_k_task_type_id,
                t_k_task_category_id: form.t_k_task_category_id,
                t_k_task_priority_id: form.t_k_task_priority_id,
                tag_ids: form.tag_ids,
                titulo: form.titulo,
                detalle: form.detalle,
                es_checklist: form.es_checklist,
                checklist: form.checklist,
                fecha_limite: form.fecha_limite,
            })
            useUi.notify("Tarea creada correctamente", "success")
            // useUi.notify("El proyecto se está actualizando", "success")
            // await useTk.fetchProject(form.project_id)
            return data
        }catch (e:any){
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al registrar la tarea"

            useUi.notify(msg, "error")
            throw e
        }finally {
            useUi.setLoadGlobal(false);
        }
    }
    const saveComment = async (form:FormCommentRes)=>{
        const url = TKRoutes.comment
        useUi.setLoadGlobal(true);
        try {
            // @ts-ignore
            const {data} = await $api.post(url,{
                comentario: form.comentario,
                project_id: form.project_id,
                task_id: form.task_id,
                parent_id: form.parent_id,
                temp_key: form.temp_key
            })
            useUi.notify("Comentario creado correctamente", "success")
            // useUi.notify("El proyecto se está actualizando", "success")
            // await useTk.fetchProject(form.project_id)
            return data
        }catch (e:any){
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al registrar el comentario"

            useUi.notify(msg, "error")
            throw e
        }finally {
            useUi.setLoadGlobal(false);
        }
    }
    const swtichResponsable = async (project_id: number, new_responsable: number)=>{
        const ruta = TKRoutes.project_user_switch(project_id);
        useUi.setLoadGlobal(true);
        try {
            // @ts-ignore
            await $api.put(ruta, {
                responsable_user_id: new_responsable
            })
            useUi.notify("Intercamnio se hizo correctamente", "success");
            useTk.setVistaProject(VistaProjectEnum.index)
        } catch (e) {
            console.error(e)
            useUi.notify('Hubo un error al intercambiar el responsable del proyecto', "error")
        } finally {
            useUi.setLoadGlobal(false);
        }
    }
    const fetchUsersProject = async (project_id: number)=>{
        const url = TKRoutes.project_users(project_id);
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.get(url)
            useUi.notify("Lista de usuarios cargados exitosamente", "success")
            return data
        } catch (e: any) {
            const msg = e?.response?.data?.message || "Hubo un error al cargar los usuarios"
            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    return {
        getProjectTK,
        saveProjectTK,
        updateUserProject,
        addUserToProject,
        saveTaskFromProject,
        saveComment,
        swtichResponsable,
        fetchUsersProject
    }
}


type FormTaskRes = {
    project_id: number | null
    assigned_to_user_id: number | null
    auditor_id: number | null
    t_k_task_type_id: number | null
    t_k_task_category_id: number | null
    t_k_task_priority_id: number | null
    t_k_task_status_id: number | null
    tag_ids: number[]
    titulo: string
    detalle: string | null
    es_checklist: boolean
    checklist: { text: string }[]
    fecha_limite: string | null
    es_recordatorio: boolean
}
