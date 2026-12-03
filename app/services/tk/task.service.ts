import {TKRoutes} from "@apptypes/routes/tk";
import {TKType} from "@apptypes/tk/TKType";
import {useUiStore} from "@/store/ui";
import {useTKStore} from "~/store/tk/tk.store";
import {VistaProjectEnum} from "~/store/tk/tk.store";

export const TKTaskService = () =>{
    const { $api } = useNuxtApp();
    const useUi    = useUiStore();
    const {setVistaProject, setVistaInbox, getInbox, refrescarTareaActual} = useTKStore()

    const addUser = async (payload:{user_id:number,rol:string, task_id:number, project_id:number|null, es_responsable:boolean}) => {
        const url = TKRoutes.task_user_add;

        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                user_id: payload.user_id,
                rol: payload.rol,
                task_id: payload.task_id,
                project_id: payload.project_id,
                es_responsable: payload.es_responsable
            })
            useUi.notify('Usuario agregado exitosamente','success');
            await refrescarTareaActual(payload.task_id)
            setVistaProject(VistaProjectEnum.index)
        }catch (e){
            useUi.notify('Hubo un error al registrar el usuario','error')
        }finally {
            useUi.setLoadGlobal(false)
        }
    }

    const cambiarResponsable = async (payload: {
        task_id: number;
        user_id: number;
        project_id?: number | null;
    }) => {
        const url = TKRoutes.task_user_change_responsable;

        useUi.setLoadGlobal(true);

        try {
            // @ts-ignore
            const res: any = await $api.post(url, {
                task_id: payload.task_id,
                user_id: payload.user_id,
                project_id: payload.project_id ?? null,
            });

            useUi.notify(res?.message || "Responsable cambiado exitosamente", "success");
            await refrescarTareaActual(payload.task_id)

            setVistaProject(VistaProjectEnum.index);
            await getInbox();

            return res;
        } catch (e: any) {
            const message =
                e?.data?.message ||
                e?.response?._data?.message ||
                "Hubo un error al cambiar el responsable";

            useUi.notify(message, "error");
            throw e;
        } finally {
            useUi.setLoadGlobal(false);
        }
    };

    const saveTaskTK = async (data: any) => {
        const url = TKRoutes.task
        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const res: any = await $api.post(url, data)
            useUi.notify(res?.message || "Tarea creada exitosamente", "success")
            setVistaInbox('index');
            return res
        } catch (e: any) {
            const message =
                e?.data?.message ||
                e?.response?._data?.message ||
                "Hubo un error al registrar la tarea"

            useUi.notify(message, "error")
            throw e
        } finally {
            useUi.setLoadGlobal(false)
        }
    }

    return{
        addUser,
        saveTaskTK,
        cambiarResponsable
    }
}
