// @ts-ignore
import { defineStore } from 'pinia'
// @ts-ignore
import { ref, watch } from 'vue'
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
    const { $api }     = useNuxtApp()
    const { playSound } = useTkSound();
    const notificacionStore = useNotificacion()
    let sesionVersion = 0
    let solicitudInbox = 0
    let solicitudProyecto = 0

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
    const getInbox = async (silencioso = false)=>{
        const ruta = TKRoutes.inbox;
        const sesion = sesionVersion;
        const solicitud = ++solicitudInbox;
        if (!silencioso) useUi.setLoadGlobal(true)

        try {
            // @ts-ignore
            const { data } = await $api.get(ruta)
            if (sesion !== sesionVersion || solicitud !== solicitudInbox) return;
            Projects.value = data.projects;
            Tasks.value    = data.tasks;
            Grupos.value   = data.grupos;
            if (!silencioso) useUi.notify("Inbox cargado", "success")

            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al cargar el inbox"

            if (!silencioso) useUi.notify(msg, "error")
            throw e
        } finally {
            if (!silencioso) useUi.setLoadGlobal(false)
        }
    }
    const fetchProject = async (id:number, silencioso = false)=>{
        const sesion = sesionVersion;
        const solicitud = ++solicitudProyecto;
        const ruta = TKRoutes.project_id(id);
        if (!silencioso) {
            useUi.setLoadGlobal(true)
            loadProject.value = true;
            ProjectCreator.value = null;
            ProjectResponsable.value = null;
        }
        try {
            // @ts-ignore
            const { data } = await $api.get(ruta)
            if (sesion !== sesionVersion || solicitud !== solicitudProyecto) return
            if (silencioso && (vistaInbox.value !== VistaTaskInboxEnum.project || Number(Project.value?.id) !== id || vistaProject.value === VistaProjectEnum.edit)) return
            Project.value = data.project;
            ProjectCreator.value = data.project.created_by_user_id;
            ProjectResponsable.value = data.project.responsable_user_id;
            if (!silencioso) useUi.notify("Proyecto cargado exitosamente", "success")
            return data
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                "Hubo un error al cargar el proyecto"

            if (!silencioso) useUi.notify(msg, "error")
            throw e
        } finally {
            if (!silencioso && solicitud === solicitudProyecto) {
                useUi.setLoadGlobal(false);
                loadProject.value = false;
            }
        }
    }
    const fetchGrupo = async (id:number)=>{
        const sesion = sesionVersion;
        const ruta = TKRoutes.task_group+'/'+id;
        useUi.setLoadGlobal(true);
        try{
            // @ts-ignore
            const { data } = await $api.get(ruta)
            if (sesion !== sesionVersion) return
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
    let solicitudTarea = 0
    let abriendoTarea = false
    let limpiezaNotificaciones: ReturnType<typeof setTimeout> | undefined
    let refrescoInbox: ReturnType<typeof setTimeout> | undefined
    let refrescoTarea: ReturnType<typeof setTimeout> | undefined
    let refrescoProyecto: ReturnType<typeof setTimeout> | undefined
    let tareaPendiente: number | null = null

    const fetchTask = async (id: number, silencioso = false, remoto = false) => {
        if (silencioso && abriendoTarea) return
        const solicitud = ++solicitudTarea
        const sesion = sesionVersion
        if (!silencioso) {
            abriendoTarea = true
        }
        try {
            const { data } = await $api.get(TKRoutes.task_id(id))
            if (solicitud !== solicitudTarea || sesion !== sesionVersion) return
            if (silencioso && (vistaInbox.value !== VistaTaskInboxEnum.task || Number(Task.value?.id) !== Number(id))) return
            if (remoto && vistaConEdicion()) {
                tareaPendiente = id
                return
            }
            if (!data?.task || Number(data.task.id) !== Number(id)) throw new Error('Respuesta de tarea inválida')
            Task.value = data.task
            setIDs(data.task)
            return data
        } catch (error: any) {
            if (!silencioso && solicitud === solicitudTarea && sesion === sesionVersion) {
                useUi.notify(error?.response?.data?.message || 'Hubo un error al cargar la tarea', 'error')
            }
            throw error
        } finally {
            if (!silencioso && solicitud === solicitudTarea) {
                abriendoTarea = false
            }
        }
    }

    const refrescarTareaActual = async (id: number, remoto = false) => {
        if (Number(Task.value?.id) !== Number(id) || vistaInbox.value !== VistaTaskInboxEnum.task) return
        await fetchTask(id, true, remoto).catch(() => {
            if (!remoto) useUi.notify('No se pudo actualizar la tarea. Puedes volver a abrirla para intentar de nuevo.', 'warning')
        })
    }

    const vistaConEdicion = () => [
        VistaProjectEnum.edit, VistaProjectEnum.checklist, VistaProjectEnum.auditar,
        VistaProjectEnum.users_list, VistaProjectEnum.documents, VistaProjectEnum.proceso,
    ].includes(vistaProject.value)

    const programarTarea = (id: number) => {
        if (vistaInbox.value !== VistaTaskInboxEnum.task || Number(Task.value?.id) !== id) return
        tareaPendiente = id
        clearTimeout(refrescoTarea)
        if (vistaConEdicion()) return
        refrescoTarea = setTimeout(() => {
            if (vistaConEdicion()) return
            tareaPendiente = null
            void refrescarTareaActual(id, true)
        }, 250)
    }

    watch(vistaProject, () => {
        if (tareaPendiente !== null && !vistaConEdicion()) programarTarea(tareaPendiente)
    })

    const sincronizarRealtime = (conSonido = false) => {
        clearTimeout(limpiezaNotificaciones)
        const sesion = sesionVersion
        limpiezaNotificaciones = setTimeout(async () => {
            try {
                await notificacionStore.getNotificaciones()
                if (sesion === sesionVersion && conSonido) playSound('notification')
            } catch {
                // El siguiente evento, reconexión o vuelta a la pestaña reintenta la consulta.
            }
        }, 300)
    }

    const recibirEvento = (evento: { type?: string; task_id?: number | string | null; project_id?: number | string | null }) => {
        if (evento.type === 'notificacion' || evento.type === 'task_reminder') sincronizarRealtime(true)
        const id = Number(evento.task_id)
        if (id > 0) programarTarea(id)
        const proyecto = Number(evento.project_id)
        if (proyecto > 0 && Number(Project.value?.id) === proyecto && vistaInbox.value === VistaTaskInboxEnum.project) {
            clearTimeout(refrescoProyecto)
            refrescoProyecto = setTimeout(() => {
                if (!loadProject.value && vistaProject.value !== VistaProjectEnum.edit && Number(Project.value?.id) === proyecto && vistaInbox.value === VistaTaskInboxEnum.project) {
                    void fetchProject(proyecto, true).catch(() => {})
                }
            }, 250)
        }
        if (id > 0 || evento.project_id || evento.type === 'get_inbox') {
            clearTimeout(refrescoInbox)
            refrescoInbox = setTimeout(() => { void getInbox(true).catch(() => {}) }, 300)
        }
    }

    const resincronizarConexion = () => {
        sincronizarRealtime()
        if (vistaInbox.value === VistaTaskInboxEnum.task && Task.value?.id) programarTarea(Number(Task.value.id))
    }

    const limpiarRealtime = () => {
        sesionVersion++
        tareaPendiente = null
        clearTimeout(limpiezaNotificaciones)
        clearTimeout(refrescoInbox)
        clearTimeout(refrescoTarea)
        clearTimeout(refrescoProyecto)
        Task.value = null
        Tasks.value = []
        Project.value = null
        Projects.value = []
        Grupo.value = null
        Grupos.value = []
        DetalleGrupo.value = null
        vistaInbox.value = VistaTaskInboxEnum.index
        cleanIDs()
        notificacionStore.limpiar()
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
        recibirEvento,
        sincronizarRealtime,
        resincronizarConexion,
        refrescarTareaActual,
        fetchGrupo,
        limpiarRealtime,
    }
})
