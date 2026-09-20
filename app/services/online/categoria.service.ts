export const CategoriaService = ()=>{
    const { $api } = useNuxtApp()
    const loading = ref(false)

    const index = async ()=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.get(
                'online/categorias'
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const actualizarFamilia = async (
        id: number,
        formData: FormData
    )=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.post(
                `online/categorias/familia/${id}`,
                formData
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const actualizarSubfamilia = async (
        id: number,
        formData: FormData
    )=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.post(
                `online/categorias/subfamilia/${id}`,
                formData
            )

            return data
        } finally {
            loading.value = false
        }
    }

    return {
        index,
        actualizarFamilia,
        actualizarSubfamilia,
        loading
    }
}
