
export default defineNuxtRouteMiddleware((to) => {
    // La inscripción de dispositivos es pública.
    // No requiere sesión del portal.
    if (
        /^\/surtilainez\/herramientas\/dispositivos\/inscribir\/[^/]+\/?$/.test(
            to.path
        )
    ) {
        return
    }

    if (import.meta.server) return

    const { isSessionValid, clearSession } = usePortalSession()

    if (!isSessionValid()) {
        clearSession()
        return navigateTo('/surtilainez')
    }
})
