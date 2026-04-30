
import {useUiStore} from "~/store/ui";
import {ColoniasReponse} from "@apptypes/response/DireccionesResponse";

export const DireccionesService = () => {
    const { $api } = useNuxtApp()
    const loading = ref(false)

    const fecthGlobal = async (search: string): Promise<ColoniasReponse> => {
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.get<ColoniasReponse>('direcciones/search', {
                params: {
                    search
                }
            })

            return data
        } finally {
            loading.value = false
        }
    }

    return {
        fecthGlobal,
        loading
    }
}
