import Pusher from 'pusher-js'
import { watch } from 'vue'
import { useAuthStore } from '~/store/auth.store'
import { useTKStore } from '~/store/tk/tk.store'
import { useTilkSession } from '~/composables/useTilkSession'

export default defineNuxtPlugin((nuxtApp) => {
    const session = useTilkSession()
    const auth = useAuthStore()
    const tareas = useTKStore()
    let conexion: Pusher | undefined
    let usuario: number | null = null
    let temporizador: ReturnType<typeof setTimeout> | undefined
    let reintento: ReturnType<typeof setTimeout> | undefined
    let intentos = 0

    function cerrar() {
        clearTimeout(temporizador)
        clearTimeout(reintento)
        if (conexion) {
            conexion.unsubscribe(`private-private-user.${usuario}`)
            conexion.disconnect()
            conexion = undefined
        }
        usuario = null
        intentos = 0
    }

    function programarRenovacion() {
        clearTimeout(temporizador)
        temporizador = setTimeout(renovar, Math.max(1000, session.expiresAt.value - Date.now() - 60_000))
    }

    async function renovar() {
        const tokenAnterior = session.token.value
        if (!tokenAnterior || !auth.idUser) return
        const token = await session.ensureToken().catch(() => null)
        if (token || session.token.value !== tokenAnterior) return
        const restante = session.expiresAt.value - Date.now()
        if (restante <= 0) cerrar()
        temporizador = setTimeout(renovar, restante > 0 ? Math.min(restante, 15_000) : 15_000)
    }

    function conectar() {
        const id = auth.idUser
        if (!id || !session.token.value || session.expiresAt.value <= Date.now()) {
            cerrar()
            return
        }
        programarRenovacion()
        if (conexion && usuario === id) return
        cerrar()
        usuario = id
        const cliente = new Pusher('51e6ca320029dfac6863', {
            cluster: 'mt1',
            forceTLS: true,
            channelAuthorization: {
                customHandler({ socketId, channelName }, callback) {
                    if (conexion !== cliente || auth.idUser !== id || !session.token.value) {
                        callback(new Error('Sesión de Tilk finalizada'), null)
                        return
                    }
                    const base = String(nuxtApp.$api.defaults.baseURL || '').replace(/\/+$/, '').replace(/\/api$/, '')
                    void nuxtApp.$api.post(base + '/broadcasting/auth', {
                        socket_id: socketId,
                        channel_name: channelName,
                    }).then(({ data }) => {
                        if (conexion !== cliente || auth.idUser !== id || !session.token.value || typeof data?.auth !== 'string') {
                            callback(new Error('No se pudo autorizar el canal de Tilk'), null)
                            return
                        }
                        callback(null, data)
                    }, error => callback(error, null))
                },
            },
        })
        conexion = cliente
        programarRenovacion()
        // Conserva el nombre de canal que utilizaba Echo al añadir el prefijo privado.
        const nombre = `private-private-user.${id}`
        const suscribir = () => {
            const canal = cliente.subscribe(nombre)
            canal.bind('pusher:subscription_succeeded', () => {
                if (conexion !== cliente) return
                intentos = 0
                tareas.resincronizarConexion()
            })
            canal.bind('pusher:subscription_error', () => {
                if (conexion !== cliente || intentos >= 4) return
                clearTimeout(reintento)
                reintento = setTimeout(() => {
                    if (conexion !== cliente || !session.token.value) return
                    cliente.unsubscribe(nombre)
                    suscribir()
                }, 1000 * 2 ** intentos++)
            })
            canal.bind('task.created', (evento: Parameters<typeof tareas.recibirEvento>[0]) => {
                if (conexion === cliente) tareas.recibirEvento(evento)
            })
            canal.bind('task.updated', (evento: Parameters<typeof tareas.recibirEvento>[0]) => {
                if (conexion === cliente) tareas.recibirEvento({ ...evento, type: evento.type || 'task_updated' })
            })
        }
        suscribir()
    }

    const detener = watch([session.token, session.expiresAt, () => auth.idUser], conectar, { immediate: true })
    const detenerLogout = watch(session.token, token => {
        if (!token) {
            cerrar()
            tareas.limpiarRealtime()
            auth.$patch({ idUser: null, usuario: null })
        }
    }, { flush: 'sync' })
    const sincronizarVisible = () => {
        if (document.visibilityState !== 'visible' || !auth.idUser || !session.token.value) return
        if (intentos >= 4) cerrar()
        if (!conexion) conectar()
        tareas.resincronizarConexion()
    }
    document.addEventListener('visibilitychange', sincronizarVisible)
    if (import.meta.hot) import.meta.hot.dispose(() => {
        detener()
        detenerLogout()
        document.removeEventListener('visibilitychange', sincronizarVisible)
        cerrar()
    })
})
