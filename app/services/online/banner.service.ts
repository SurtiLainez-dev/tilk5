export const BannerService = () => {
    const { $api } = useNuxtApp()
    const loading = ref(false)
    const index = async () => {
        loading.value = true
        try {
            // @ts-ignore
            const { data } = await $api.get('online/banners')
            return data
        } finally {
            loading.value = false
        }
    }

    const show = async (id: number | string) => {
        loading.value = true
        try {
            // @ts-ignore
            const { data } = await $api.get(`online/banners/${id}`)
            return data
        } finally {
            loading.value = false
        }
    }

    const store = async (form: FormData) => {
        loading.value = true
        try {
            // @ts-ignore
            const { data } = await $api.post(
                'online/banners',
                form,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const update = async (
        id: number | string,
        form: FormData
    ) => {
        loading.value = true

        try {
            /*
             * Lo hacemos con POST + _method=PUT porque estamos
             * enviando archivos multipart/form-data.
             */
            form.set('_method', 'PUT')

            // @ts-ignore
            const { data } = await $api.post(
                `online/banners/${id}`,
                form,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const cambiarEstado = async (id: number | string) => {
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.put(
                `online/banners/${id}/estado`
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const eliminar = async (id: number | string) => {
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.delete(
                `online/banners/${id}`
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
        cambiarEstado,
        eliminar,
        loading
    }
}
