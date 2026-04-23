export const usePortalSession = () => {
    const STORAGE_KEY = 'surtilainez_portal_session'

    type PortalSession = {
        identidad: string
        fechaNacimiento: string
        expiresAt: number
    }

    const createSession = (payload: { identidad: string; fechaNacimiento: string }) => {
        // @ts-ignore
        if (process.server) return

        const oneHour = 60 * 60 * 1000
        const session: PortalSession = {
            identidad: payload.identidad,
            fechaNacimiento: payload.fechaNacimiento,
            expiresAt: Date.now() + oneHour
        }

        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    }

    const getSession = (): PortalSession | null => {
        // @ts-ignore
        if (process.server) return null

        const raw = sessionStorage.getItem(STORAGE_KEY)
        if (!raw) return null

        try {
            return JSON.parse(raw) as PortalSession
        } catch {
            clearSession()
            return null
        }
    }

    const isSessionValid = (): boolean => {
        const session = getSession()
        if (!session) return false

        if (Date.now() >= session.expiresAt) {
            clearSession()
            return false
        }

        return true
    }

    const getRemainingTimeMs = (): number => {
        const session = getSession()
        if (!session) return 0

        const remaining = session.expiresAt - Date.now()

        if (remaining <= 0) {
            clearSession()
            return 0
        }

        return remaining
    }

    const clearSession = () => {
        // @ts-ignore
        if (process.server) return
        sessionStorage.removeItem(STORAGE_KEY)
    }

    const forceRedirectIfExpired = async (redirectTo = '/surtilainez') => {
        if (!isSessionValid()) {
            clearSession()
            return navigateTo(redirectTo)
        }
    }

    return {
        createSession,
        getSession,
        isSessionValid,
        getRemainingTimeMs,
        clearSession,
        forceRedirectIfExpired
    }
}
