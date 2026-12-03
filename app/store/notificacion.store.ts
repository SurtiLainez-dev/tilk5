// @ts-ignore
import { defineStore } from 'pinia'
// @ts-ignore
import { computed, ref } from 'vue'

export const useNotificacion = defineStore('notificacion', () => {
    const Notificaciones = ref<NotificacionType[]>([])
    const loading = ref(false)
    const { $api } = useNuxtApp()
    let solicitud = 0

    const cantNotificaciones = computed(() => Notificaciones.value.length)
    const cantNotificacionesAbiertas = computed(() => Notificaciones.value.filter((n:any) => Boolean(n.abierta)).length)
    const cantNotificacionesPendientes = computed(() => Notificaciones.value.filter((n:any) => !Boolean(n.abierta)).length)

    const getNotificaciones = async () => {
        const actual = ++solicitud
        loading.value = true

        try {
            // @ts-ignore
            const { data } = await $api.get('tilk-notificaciones')

            if (actual === solicitud) Notificaciones.value = data?.notificaciones?.data || []

            return data
        } finally {
            if (actual === solicitud) loading.value = false
        }
    }

    const limpiar = () => {
        solicitud++
        Notificaciones.value = []
        loading.value = false
    }

    const marcarAbiertaLocal = (id: number) => {
        const item = Notificaciones.value.find(n => n.id === id)

        if (item) {
            item.abierta = 1
            item.abierta_at = new Date().toISOString()
        }
    }

    const abrirNotificacion = async (notificacion: NotificacionType) => {
        if (!notificacion.abierta) {
            // @ts-ignore
            await $api.put(`tilk-notificaciones/${notificacion.id}/abrir`)
            marcarAbiertaLocal(notificacion.id)

            localStorage.setItem('tk_notificaciones_sync', Date.now().toString())
        }

        return notificacion
    }

    const agregarNotificacion = (notificacion: NotificacionType) => {
        Notificaciones.value.unshift(notificacion)
    }

    const notificacionesOrdenadas = computed(() => {
        return [...Notificaciones.value].sort((a, b) => {
            const aAbierta = Boolean(a.abierta)
            const bAbierta = Boolean(b.abierta)

            if (aAbierta !== bAbierta) {
                return aAbierta ? 1 : -1
            }

            return b.id - a.id
        })
    })

    const refreshNotificaciones = async () => {
        await getNotificaciones()
    }

    return {
        Notificaciones,
        loading,
        cantNotificaciones,
        cantNotificacionesAbiertas,
        cantNotificacionesPendientes,
        notificacionesOrdenadas,
        getNotificaciones,
        limpiar,
        refreshNotificaciones,
        abrirNotificacion,
        agregarNotificacion,

    }
})

export type NotificacionType = {
    id: number
    uuid: string
    nombre: string
    detalle_breve: string | null
    detalle_largo: string | null
    user_crea_id: number | null
    user_destino_id: number | null
    ruta: string | null
    parametro: string | null
    abierta: number | boolean
    abierta_at: string | null
    created_at?: string
    updated_at?: string
}
