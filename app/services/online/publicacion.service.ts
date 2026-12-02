export const PublicacionOnlineService = ()=>{
    const { $api2 } = useNuxtApp()

    const loading = ref(false)

    const index = async (params: {
        search?: string
        estado?: string
        tipo?: string
        page?: number
        per_page?: number
    } = {})=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api2.get(
                'online/publicaciones',
                { params }
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const show = async (slug: string)=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api2.get(
                `online/publicaciones/${encodeURIComponent(slug)}`
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const store = async (formData: FormData)=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api2.post(
                'online/publicaciones',
                formData,
                {
                    transformRequest: [
                        (data, headers)=>{
                            if (headers) {
                                delete headers['Content-Type']
                            }

                            return data
                        }
                    ]
                }
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const update = async (
        slug: string,
        formData: FormData
    )=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api2.post(
                `online/publicaciones/${encodeURIComponent(slug)}`,
                formData,
                {
                    transformRequest: [
                        (data, headers)=>{
                            if (headers) {
                                delete headers['Content-Type']
                            }

                            return data
                        }
                    ]
                }
            )

            return data
        } finally {
            loading.value = false
        }
    }

    return {
        index,
        show,
        store,
        update,
        loading
    }
}
