export const ArticuloOnlineService = ()=>{
    const { $api } = useNuxtApp()

    const loading = ref(false)

    const index = async (params: {
        search?: string
        estado?: string
        page?: number
        per_page?: number
    } = {})=>{
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.get(
                'online/articulos',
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
            const { data } = await $api.get(
                `online/articulos/${encodeURIComponent(slug)}`
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const update = async (
        slug: string,
        payload: {
            is_online: boolean
            colores: string[]
            foto_principal_id: number | null
        }
    )=>{
        // @ts-ignore
        const { data } = await $api.post(
            `online/articulos/${encodeURIComponent(slug)}`,
            payload
        )

        return data
    }

    const subirFotos = async (
        slug: string,
        formData: FormData
    )=>{
        // @ts-ignore
        const { data } = await $api.post(
            `online/articulos/${encodeURIComponent(slug)}/fotos`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            }
        )

        return data
    }

    const eliminarFoto = async (
        slug: string,
        fotoId: number
    )=>{
        // @ts-ignore
        const { data } = await $api.delete(
            `online/articulos/${encodeURIComponent(slug)}/fotos/${fotoId}`
        )

        return data
    }

    const actualizarFoto = async (
        slug: string,
        fotoId: number,
        payload: {
            color: string | null
            detalle?: string | null
        }
    )=>{
        // @ts-ignore
        const { data } = await $api.post(
            `online/articulos/${encodeURIComponent(slug)}/fotos/${fotoId}`,
            payload
        )

        return data
    }

    const principal = async (
        slug: string,
        fotoId: number
    )=>{
        // @ts-ignore
        const { data } = await $api.post(
            `online/articulos/${encodeURIComponent(slug)}/fotos/${fotoId}/principal`
        )

        return data
    }

    return {
        index,
        loading,
        update,
        subirFotos,
        eliminarFoto,
        actualizarFoto,
        principal,
        show,
    }
}
