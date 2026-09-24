import { defineStore } from 'pinia'

interface Colaborador {
    id: number
    nombres: string
    apellidos: string
}

export const useColaboradoresStore = defineStore('colaboradores', () => {

    const { $api } = useNuxtApp()

    const colaboradores = ref<Colaborador[]>([])
    const loading = ref(false)
    const cargado = ref(false)

    const cargar = async (forzar = false) => {

        if (loading.value) return

        if (cargado.value && !forzar) {
            return
        }

        loading.value = true

        try {

            // @ts-ignore
            const { data } = await $api.get('colaboradores_2/')

            colaboradores.value =
                data?.colaboradores ?? []


            cargado.value = true


            return colaboradores.value

        } catch (error) {

            console.error(
                'Error cargando colaboradores:',
                error
            )

            throw error

        } finally {

            loading.value = false

        }
    }


    const opciones = computed(() => {

        return colaboradores.value.map(colaborador => ({
            id: colaborador.id,

            nombre: [
                colaborador.nombres,
                colaborador.apellidos
            ]
                .filter(Boolean)
                .join(' ')
        }))

    })


    return {
        colaboradores,
        opciones,

        loading,
        cargado,

        cargar,
    }
})
