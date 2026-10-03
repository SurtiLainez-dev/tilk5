import { LogisticaRoutes } from '@apptypes/routes/logistica'
// @ts-ignore
import { ref, computed } from 'vue'

export const LogisticaUserService = () => {
    const { $api } = useNuxtApp()

    const loading = ref(false)

    const sucursal = ref<any>(null)

    const ordenesSinColonia = ref<any[]>([])
    const ordenesListas = ref<any[]>([])
    const ordenesEnRuta = ref<any[]>([])
    const ordenesEntregadas = ref<any[]>([])

    const getOrdenesEntrega = async () => {
        if (loading.value) return

        loading.value = true

        try {
            const ruta = `${LogisticaRoutes.logistica_user}ordenes-entrega`

            // @ts-ignore
            const { data } = await $api.get(ruta)

            sucursal.value = data?.sucursal ?? null

            ordenesSinColonia.value =
                data?.data?.sin_colonia ?? []

            ordenesListas.value =
                data?.data?.listas ?? []

            ordenesEnRuta.value =
                data?.data?.en_ruta ?? []

            ordenesEntregadas.value =
                data?.data?.entregadas ?? []

            return data
        } catch (error) {
            console.error(
                'Error cargando logística del líder de piso:',
                error
            )

            sucursal.value = null
            ordenesSinColonia.value = []
            ordenesListas.value = []
            ordenesEnRuta.value = []
            ordenesEntregadas.value = []

            throw error
        } finally {
            loading.value = false
        }
    }

    const asignarDireccionEntrega = async (
        id: number,
        payload: {
            colonia_id: number
            direccion_cliente_id: number | null
            direccion_entrega: string
        }
    ) => {
        try {
            const ruta =
                `${LogisticaRoutes.logistica_user}ordenes-entrega/${id}/direccion`

            // @ts-ignore
            const { data } = await $api.post(
                ruta,
                {
                    colonia_id: payload.colonia_id,
                    direccion_cliente_id: payload.direccion_cliente_id,
                    direccion_entrega: payload.direccion_entrega
                }
            )

            return data
        } catch (error) {
            console.error(
                'Error asignando dirección de entrega:',
                error
            )

            throw error
        }
    }

    const totalSinColonia = computed(
        () => ordenesSinColonia.value.length
    )

    const totalListas = computed(
        () => ordenesListas.value.length
    )

    const totalEnRuta = computed(
        () => ordenesEnRuta.value.length
    )

    const totalEntregadas = computed(
        () => ordenesEntregadas.value.length
    )

    const index = async () => {
        await getOrdenesEntrega()
    }

    const actualizarDireccionEntrega = async (
        ordenId: number,
        payload: {
            colonia_id: number
        }
    ) => {
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.put(
                `logistica/ordenes-entrega/${ordenId}/direccion`,
                payload
            )

            return data
        } finally {
            loading.value = false
        }
    }

    const moverEnRuta = async (
        ordenId: number
    ) => {
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.post(
                `logistica/ordenes-entrega/${ordenId}/en-ruta`
            )

            return data
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        sucursal,

        ordenesSinColonia,
        ordenesListas,
        ordenesEnRuta,
        ordenesEntregadas,

        totalSinColonia,
        totalListas,
        totalEnRuta,
        totalEntregadas,

        index,
        getOrdenesEntrega,
        asignarDireccionEntrega,
        actualizarDireccionEntrega,
        moverEnRuta
    }
}
