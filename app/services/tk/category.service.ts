import {TKRoutes} from "@apptypes/routes/tk";
import {TKCategoryType} from "@apptypes/tk/TKType";
import {useUiStore} from "@/store/ui";

type TKTypeRes = {
    data: TKCategoryType[]
}
type formRes = {
    nombre: string,
    detalle: string,
    color: string
}
export const TKCategoryService = () =>{
    const { $api } = useNuxtApp();
    const useUi    = useUiStore();
    const getCategoryTK = async () => {
        const url = TKRoutes.categroy
        // @ts-ignore
        const { data } = await $api.get<TKTypeRes>(url);
        return data;
    }

    const saveCategoryTK = async(form:formRes) =>{
        const url = TKRoutes.categroy;
        useUi.setLoadGlobal(true)
        try {
            // @ts-ignore
            const { data } = await $api.post(url, {
                nombre: form.nombre,
                detalle: form.detalle,
                color: form.color,
            })
            useUi.notify('Categoria de tarea creado exitosamente','success')
        }catch (e){
            useUi.notify('Hubo un error al registrar la categoria de tareas','error')
        }finally {
            useUi.setLoadGlobal(false)
        }
    }

    return{
        getCategoryTK,
        saveCategoryTK
    }
}
