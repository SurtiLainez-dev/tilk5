import {TKRoutes} from "@apptypes/routes/tk";
import {TKType} from "@apptypes/tk/TKType";
import {useUiStore} from "@/store/ui";

type TKTypeRes = {
    data: TKType[]
}
type formRes = {
    nombre: string,
    detalle: string,
    color: string
}
export const TKTypeService = () =>{
    const { $api } = useNuxtApp();
    const useUi    = useUiStore();
    const getTypeTK = async () => {
        const url = TKRoutes.type
        // @ts-ignore
        const { data } = await $api.get<TKTypeRes>(url);
        return data;
    }

    const saveTypeTK = async(form:formRes) =>{
        const url = TKRoutes.type;
        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                nombre: form.nombre,
                detalle: form.detalle,
                color: form.color,
            })
            useUi.notify('Tipo de tarea creado exitosamente','success')
        }catch (e){
            useUi.notify('Hubo un error al registrar el tipo de tareas','error')
        }finally {
            useUi.setLoadGlobal(false)
        }
    }

    return{
        getTypeTK,
        saveTypeTK
    }
}
