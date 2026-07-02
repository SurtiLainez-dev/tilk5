// @ts-ignore
import { defineStore } from 'pinia'
// @ts-ignore
import { ref } from 'vue'
import {
    TKProjetsInboxResType,
    TKTaskGrupoType,
    TKTaskProjectType,
    TKTasksInboxResType,
    TKTaskType
} from "@apptypes/tk/TKType";
import {TKRoutes} from "@apptypes/routes/tk";
import { useUiStore } from "@/store/ui"
import { useTkSound } from '@/composables/useTkSound'
import {useNotificacion} from "~/store/notificacion.store";

export enum VistaPrincipalesTaskEnum {
    index = 'index',
    admin = 'admin',
    newT = 'newT',
}
export enum VistaTaskEspacioEnum {
    new_type = 'new_type',
    index = 'index',
    newproject = 'newproject',
    projects = 'projects'
}
export enum VistaTaskInboxEnum {
    index = 'index',
    project = 'project',
    task = 'task',
    new_task = 'new_task',
    new_plantilla = 'new_plantilla',
    new_recordatorio = 'new_recordatorio',
    new_group = 'new_group',
    grupo = 'grupo'

}
export enum VistaProjectEnum {
    index = 'index',
    activities = 'activities',
    new_task = 'new_task',
    tasks = 'tasks',
    users_list = 'users_list',
    switch_responsable = 'switch_responsable',
    add_user = 'add_user',
    comments = 'comments',
    calendar = 'calendar',
    checklist = 'checklist',
    documents = 'documents',
    edit = 'edit',
    auditar = 'auditar',
    proceso = 'proceso'
}
type TKInboxRes = {
    data:{
        projects: TKProjetsInboxResType[],
        tasks: TKTasksInboxResType[]
    }
}
export const useTKStore = defineStore('tk', () => {
    const vista        = ref<VistaPrincipalesTaskEnum>(VistaPrincipalesTaskEnum.index);
    const vistaEspacio = ref<VistaTaskEspacioEnum | null>(VistaTaskEspacioEnum.index);
    const vistaInbox   = ref<VistaTaskInboxEnum>(VistaTaskInboxEnum.index);
    const vistaProject  = ref<VistaProjectEnum>(VistaProjectEnum.index);
    const Projects     = ref<TKProjetsInboxResType[]>([]);
    const Project      = ref<TKTaskProjectType | null>(null)
    const Grupos       = ref([]);
    const Grupo        = ref<TKTaskGrupoType>(null)
    const DetalleGrupo = ref(null);
    const Task         = ref<TKTaskType>(null)
    const Tasks        = ref<TKTasksInboxResType[]>([]);
    const loadProject  = ref(false);
    const useUi        = useUiStore()
    const TaskAuditor  = ref<number | null>(null);
    const TaskRequested  = ref<number | null>(null);
    const TaskAssined    = ref<number | null>(null);
    const TaskCreated    = ref<number | null>(null);
    const ProjectCreator = ref<number | null>(null);
    const ProjectResponsable = ref<number | null>(null)
    const { $api, $echo }     = useNuxtApp()
    const { playSound } = useTkSound();
    const notificacionStore = useNotificacion()
    const realtimeStarted = ref(false)
    const realtimeUserId = ref<string | null>(null)

    const setVistaPrincipal = (value: VistaPrincipalesTaskEnum) => {
        vista.value = value
        if (value === VistaPrincipalesTaskEnum.index)
            vistaEspacio.value = null;
    }
    const setVistaInbox = (value: VistaTaskInboxEnum) => {
      vistaInbox.value = value;
    }
    const setVistaEspacio = (value: string)=>{
        vistaEspacio.value = value;
    }
    const setVistaProject = (vista:VistaProjectEnum)=>{
        vistaProject.value = vista;
    }
    const getInbox = async ()=>{
        const ruta = TKRoutes.inbox;
        useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.get(ruta)
            Projects.value = data.projects;
            Tasks.value    = data.tasks;
            Grupos.value   = data.grupos;
            useUi.notify("Inbox cargado", "success")

            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al cargar el inbox"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }
    const fetchProject = async (id:number)=>{
        const ruta = TKRoutes.project_id(id);
        useUi.setLoadGlobal(true)
        loadProject.value = true;
        ProjectCreator.value = null;
        ProjectResponsable.value = null;
        try {
            // @ts-ignore
            const { data } = await $api.get(ruta)
            Project.value = data.project;
            ProjectCreator.value = data.project.created_by_user_id;
            ProjectResponsable.value = data.project.responsable_user_id;
            useUi.notify("Proyecto cargado exitosamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al cargar el proyecto"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false);
            loadProject.value = false;
        }
    }
    const fetchGrupo = async (id:number)=>{
        const ruta = TKRoutes.task_group+'/'+id;
        useUi.setLoadGlobal(true);
        try{
            // @ts-ignore
            const { data } = await $api.get(ruta)
            Grupo.value = data.grupo;
            DetalleGrupo.value = data;
        }catch (e:any){
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al cargar la tarea"

            useUi.notify(msg, "error")
            throw e
        }finally {
            useUi.setLoadGlobal(false);
        }
    }
    const fetchTask = async (id:number)=>{
        const ruta = TKRoutes.task_id(id);
        cleanIDs();
        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const { data } = await $api.get(ruta)
            Task.value = data.task;
            useUi.notify("Tarea cargado exitosamente", "success")
            setIDs(Task.value)
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al cargar la tarea"

            useUi.notify(msg, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false);
        }
    }
    const initRealtime = () => {
        if (!process.client) return

        const userId = localStorage.getItem("idUser")

        if (!userId) {
            realtimeStarted.value = false
            realtimeUserId.value = null
            return
        }

        if (realtimeStarted.value && realtimeUserId.value === userId) {
            return
        }

        if (realtimeStarted.value && realtimeUserId.value && realtimeUserId.value !== userId) {
            // @ts-ignore
            $echo.leave(`private-user.${realtimeUserId.value}`)
        }

        realtimeStarted.value = true
        realtimeUserId.value = userId

        // @ts-ignore
        $echo.private(`private-user.${userId}`)
            .listen('.task.created', async (e: { project_id: null | number, task_id: number, type: string }) => {
                console.log("se ha recibido un pushER")
                console.log(e)

                useUi.notify('Cargando datos', 'success')

                if (e.type === 'project_created' && e.project_id) {
                    if (Project.value?.id === e.project_id) {
                        await fetchProject(e.project_id)

                        if (e.task_id) {
                            setVistaProject(VistaProjectEnum.tasks)
                        }
                    }

                } else if (e.task_id && e.type === 'task_created') {
                    await fetchTask(e.task_id)

                } else if (e.task_id && e.type === 'task_reminder') {
                    alert("vamos a cargar el recordatorio")
                    await fetchTask(e.task_id)

                } else if (e.project_id && e.type === 'new_project') {
                    await getInbox()

                } else if (e.type === 'notificacion' && !e.project_id && !e.task_id) {
                    playSound('notification')
                    console.log("entrado a notificaciones")

                    setTimeout(async () => {
                        await notificacionStore.getNotificaciones()
                        localStorage.setItem('tk_notificaciones_sync', Date.now().toString())
                    }, 700)

                } else if (e.type === 'get_inbox' && !e.project_id && !e.task_id) {
                    await getInbox()
                }
            })
    }

    const stopRealtime = () => {
        if (!process.client) return

        if (realtimeUserId.value) {
            // @ts-ignore
            $echo.leave(`private-user.${realtimeUserId.value}`)
        }

        realtimeStarted.value = false
        realtimeUserId.value = null
    }
    const setIDs = (task: TKTaskType) =>{
        TaskAuditor.value   = task.auditor_id;
        TaskRequested.value = task.requested_by_user_id;
        TaskAssined.value   = task.assigned_to_user_id;
        TaskCreated.value   = task.created_by_user_id;
    }
    const cleanIDs = () =>{
        TaskAuditor.value   = null;
        TaskRequested.value = null;
        TaskAssined.value   = null;
        TaskCreated.value   = null;
    }

    return {
        vista,
        vistaEspacio,
        vistaInbox,
        vistaProject,
        Projects,
        Task,
        Tasks,
        loadProject,
        Project,
        TaskAuditor,
        TaskRequested,
        TaskAssined,
        TaskCreated,
        ProjectCreator,
        Grupos,
        Grupo,
        DetalleGrupo,
        setVistaPrincipal,
        setVistaEspacio,
        getInbox,
        setVistaInbox,
        fetchProject,
        fetchTask,
        setVistaProject,
        initRealtime,
        fetchGrupo,
        stopRealtime,
    }
})
