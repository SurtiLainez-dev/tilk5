export const Top20OnlineService = ()=>{
    const { $api } = useNuxtApp()

    const loading = ref(false)

    const index = async (
        params: {
            search?: string
        } = {}
    )=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } =
                await $api.get(
                    'online/top20',
                    { params }
                )

            return data

        } finally {
            loading.value = false
        }
    }

    const agregar = async (
        articuloId: number
    )=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } =
                await $api.post(
                    `online/top20/${articuloId}`
                )

            return data

        } finally {
            loading.value = false
        }
    }

    const eliminar = async (
        articuloId: number
    )=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } =
                await $api.delete(
                    `online/top20/${articuloId}`
                )

            return data

        } finally {
            loading.value = false
        }
    }

    return {
        index,
        agregar,
        eliminar,
        loading
    }
}
