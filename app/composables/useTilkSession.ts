type TilkSessionResponse = {
    success: {
        token: string
        expires_in?: number
    }
    session_expires_at?: string
}

let refreshPromise: Promise<boolean> | null = null
let revisionSesion = 0

const CHANNEL_NAME = 'tilk_auth_sync'
const REFRESH_LOCK_KEY = 'tilk_refresh_lock'
const REFRESH_LOCK_MS = 15000

let channelInitialized = false
let authChannel: BroadcastChannel | null = null

export function useTilkSession() {
    const config = useRuntimeConfig()
    const enrollment = useBrowserEnrollment()
    const token = useState<string | null>(
        'tilk_access_token',
        () => null
    )

    const expiresAt = useState<number>(
        'tilk_token_expires_at',
        () => 0
    )

    const authenticated = computed(
        () => !!token.value && Date.now() < expiresAt.value
    )

    function setToken(
        value: string,
        expiresIn = 1500,
        broadcast = true
    ) {
        const clean = value.replace(/^Bearer\s+/i, '')

        token.value = clean
        expiresAt.value = Date.now() + expiresIn * 1000

        if (broadcast && authChannel) {
            authChannel.postMessage({
                type: 'TOKEN_UPDATED',
                token: clean,
                expiresAt: expiresAt.value
            })
        }

        console.log('[TILK SESSION] Token actualizado', {
            tokenPresente: !!token.value,
            expiresAt: expiresAt.value
        })
    }

    function clearSession(broadcast = false) {
        revisionSesion++
        token.value = null
        expiresAt.value = 0

        if (broadcast && authChannel) {
            authChannel.postMessage({
                type: 'SESSION_CLEARED'
            })
        }

        console.log('[TILK SESSION] Sesión local limpiada')
    }

    function getToken() {
        return token.value
    }

    function initChannel() {
        if (!import.meta.client || channelInitialized) return

        channelInitialized = true

        if (!('BroadcastChannel' in window)) return

        authChannel = new BroadcastChannel(CHANNEL_NAME)

        authChannel.onmessage = (event) => {
            const data = event.data

            if (data?.type === 'TOKEN_UPDATED') {
                if (
                    typeof data.token === 'string' &&
                    typeof data.expiresAt === 'number' &&
                    data.expiresAt > Date.now()
                ) {
                    token.value = data.token
                    expiresAt.value = data.expiresAt

                    console.log(
                        '[TILK SESSION] Token recibido de otra pestaña'
                    )
                }
            }

            if (data?.type === 'SESSION_CLEARED') {
                clearSession(false)
            }

            if (data?.type === 'TOKEN_REQUEST') {
                if (
                    token.value &&
                    expiresAt.value > Date.now() + 60000
                ) {
                    authChannel?.postMessage({
                        type: 'TOKEN_UPDATED',
                        token: token.value,
                        expiresAt: expiresAt.value
                    })
                }
            }
        }
    }

    function solicitarTokenOtraPestana() {
        initChannel()

        authChannel?.postMessage({
            type: 'TOKEN_REQUEST'
        })
    }

    function esperar(ms: number) {
        return new Promise<void>((resolve) => {
            setTimeout(resolve, ms)
        })
    }

    function obtenerLock(): number {
        try {
            return Number(
                localStorage.getItem(REFRESH_LOCK_KEY) || 0
            )
        } catch {
            return 0
        }
    }

    function guardarLock() {
        try {
            localStorage.setItem(
                REFRESH_LOCK_KEY,
                String(Date.now() + REFRESH_LOCK_MS)
            )
        } catch {
            // Continuar sin coordinación por localStorage.
        }
    }

    function liberarLock() {
        try {
            localStorage.removeItem(REFRESH_LOCK_KEY)
        } catch {
            // No afecta la sesión.
        }
    }

    async function refresh(): Promise<boolean> {
        if (!import.meta.client) return false

        initChannel()

        if (refreshPromise) {
            return refreshPromise
        }

        const revision = revisionSesion
        refreshPromise = (async () => {
            console.log('[TILK SESSION] Iniciando recuperación')

            const lock = obtenerLock()

            if (lock > Date.now()) {
                console.log(
                    '[TILK SESSION] Otra pestaña está renovando'
                )

                solicitarTokenOtraPestana()

                const limite = Date.now() + REFRESH_LOCK_MS

                while (Date.now() < limite) {
                    await esperar(250)
                    if (revision !== revisionSesion) return false

                    if (
                        token.value &&
                        expiresAt.value > Date.now() + 60000
                    ) {
                        return true
                    }

                    if (obtenerLock() <= Date.now()) {
                        break
                    }
                }
            }

            guardarLock()

            try {
                const navegador = config.public.tilkBrowserAccessRequired ? await enrollment.prueba() : undefined
                const response = await $fetch<TilkSessionResponse>(
                    '/api/auth/session/refresh',
                    {
                        method: 'POST',
                        credentials: 'same-origin',
                        ...(navegador ? { body: { navegador } } : {})
                    }
                )

                if (revision !== revisionSesion) return false
                if (!response?.success?.token) {
                    console.warn(
                        '[TILK SESSION] Refresh sin access token'
                    )

                    return false
                }

                setToken(
                    response.success.token,
                    response.success.expires_in ?? 1500
                )

                console.log(
                    '[TILK SESSION] Sesión renovada correctamente'
                )

                return true
            } catch (error: any) {
                console.warn(
                    '[TILK SESSION] No se pudo renovar',
                    {
                        status:
                            error?.statusCode ??
                            error?.response?.status ??
                            null
                    }
                )

                return false
            } finally {
                liberarLock()
            }
        })()

        try {
            return await refreshPromise
        } finally {
            refreshPromise = null
        }
    }

    async function ensureToken(): Promise<string | null> {
        if (!import.meta.client) return null

        initChannel()

        if (
            token.value &&
            Date.now() < expiresAt.value - 60000
        ) {
            return token.value
        }

        // Antes de renovar, preguntar si otra pestaña
        // ya tiene un token actualizado.
        solicitarTokenOtraPestana()

        const revision = revisionSesion
        await esperar(150)
        if (revision !== revisionSesion) return null

        if (
            token.value &&
            Date.now() < expiresAt.value - 60000
        ) {
            return token.value
        }

        const restored = await refresh()

        return restored ? token.value : null
    }

    // Se utiliza cuando una API devuelve 401.
    async function recoverAfter401(
        rejectedToken?: string | null
    ): Promise<string | null> {
        initChannel()

        // Si otra pestaña ya actualizó nuestro token,
        // no debemos hacer otro refresh.
        if (
            token.value &&
            rejectedToken &&
            token.value !== rejectedToken &&
            expiresAt.value > Date.now() + 60000
        ) {
            return token.value
        }

        const restored = await refresh()

        return restored ? token.value : null
    }

    if (import.meta.client) {
        initChannel()
    }

    return {
        token,
        authenticated,
        expiresAt,
        setToken,
        getToken,
        clearSession,
        refresh,
        ensureToken,
        recoverAfter401
    }
}
