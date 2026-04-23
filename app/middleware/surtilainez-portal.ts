export default defineNuxtRouteMiddleware(() => {
    if (process.server) return

    const { isSessionValid, clearSession } = usePortalSession()

    if (!isSessionValid()) {
        clearSession()
        return navigateTo('/surtilainez')
    }
})
