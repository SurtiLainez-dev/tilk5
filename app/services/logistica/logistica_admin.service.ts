import { LogisticaRoutes } from "@apptypes/routes/logistica";
// @ts-ignore
import { ref, computed } from "vue";

export const LogisticaAdminService = () => {
    const { $api } = useNuxtApp()

    const loading = ref(false)
    const loadingOrden = ref(false)
    const loadingPendientes = ref(false)
    const loadingPendientesEntregar = ref(false)

    const ordenesPendientes = ref<any[]>([])
    const ordenesPendientesEntregar = ref<any[]>([])

    const totalOrdenesPendientes = computed(() => {
        return ordenesPendientes.value.length
    })

    const totalOrdenesPendientesEntregar = computed(() => {
        return ordenesPendientesEntregar.value.length
    })

    const index = async () => {
        loading.value = true

        try {
            await Promise.all([
                getOrdenesEntregaPendientes(),
                getOrdenesPendientesEntregar()
            ])
        } catch (error) {
            console.error('Error cargando logística admin:', error)
        } finally {
            loading.value = false
        }
    }

    const getOrdenesEntregaPendientes = async () => {
        if (loadingPendientes.value) return

        loadingPendientes.value = true

        try {
            // @ts-ignore
            const { data } = await $api.get(
                LogisticaRoutes.logistica_admin + 'ordenes-entrega/pendientes'
            )

            ordenesPendientes.value = Array.isArray(data?.data)
                ? data.data
                : []

            return ordenesPendientes.value
        } catch (error) {
            console.error(
                'Error cargando órdenes de entrega pendientes:',
                error
            )

            ordenesPendientes.value = []

            throw error
        } finally {
            loadingPendientes.value = false
        }
    }

    const getOrdenesPendientesEntregar = async () => {
        if (loadingPendientesEntregar.value) return

        loadingPendientesEntregar.value = true

        try {
            const ruta = `${LogisticaRoutes.logistica_admin}ordenes-entrega/pendientes-entregar`

            // @ts-ignore
            const { data } = await $api.get(ruta)

            ordenesPendientesEntregar.value = Array.isArray(data?.data)
                ? data.data
                : []

            return ordenesPendientesEntregar.value
        } catch (error) {
            console.error(
                'Error cargando órdenes pendientes de entregar:',
                error
            )

            ordenesPendientesEntregar.value = []

            throw error
        } finally {
            loadingPendientesEntregar.value = false
        }
    }

    const showOrdenEntrega = async (id: number) => {
        loadingOrden.value = true

        try {
            // @ts-ignore
            const { data } = await $api.get(
                `${LogisticaRoutes.logistica_admin}ordenes-entrega/${id}`
            )

            return data?.data ?? null
        } catch (error) {
            console.error(
                'Error cargando la orden de entrega:',
                error
            )

            throw error
        } finally {
            loadingOrden.value = false
        }
    }

    const asignarOrdenEntrega = async (
        id: number,
        payload: {
            colaborador_id: number
            fecha_programada: string
        }
    ) => {
        try {
            const ruta = `${LogisticaRoutes.logistica_admin}ordenes-entrega/${id}/asignar`

            // @ts-ignore
            const { data } = await $api.post(
                ruta,
                payload
            )

            return data
        } catch (error: any) {
            console.error(
                'Error asignando orden de entrega:',
                error
            )

            throw error
        }
    }

    const actualizarProgramacionEntrega = async (
        id: number,
        payload: {
            colaborador_id: number
            fecha_programada: string
        }
    ) => {
        try {
            const ruta = `${LogisticaRoutes.logistica_admin}ordenes-entrega/${id}/programacion`

            // @ts-ignore
            const { data } = await $api.put(ruta, payload)

            return data
        } catch (error: any) {
            console.error(
                'Error actualizando programación de entrega:',
                error
            )

            throw error
        }
    }

    return {
        loading,
        loadingOrden,
        loadingPendientes,
        loadingPendientesEntregar,

        ordenesPendientes,
        ordenesPendientesEntregar,

        totalOrdenesPendientes,
        totalOrdenesPendientesEntregar,

        index,
        getOrdenesEntregaPendientes,
        getOrdenesPendientesEntregar,
        showOrdenEntrega,
        asignarOrdenEntrega,
        actualizarProgramacionEntrega
    }
}
