import { useAuthStore } from '@/store/auth.store'
import { useModulosStore } from '@/store/modulos.store'
import { useTilkSession } from '@/composables/useTilkSession'

interface MeResponse {
    user: {
        id?: number
        usuario: string
        colaborador?: {
            nombre_completo: string
        }
    }
    is_admin?: boolean
    modulos: any[]
}

export default defineNuxtRouteMiddleware(async (to) => {
    if (import.meta.server) return

    const inicio = Date.now()
    const path = to.path
    const destinoLogin = /^\/apps\/tk\/manuales\/[1-9]\d{0,19}$/.test(path)
        ? { path: '/', query: { manual: path.split('/').at(-1) } }
        : '/'

    if (
        path === '/surtilainez' ||
        path.startsWith('/surtilainez/')
    ) {
        return
    }

    if (path === '/' || path === '/login') {
        try {
            await $fetch('/api/dispositivo/acceso', { cache: 'no-store' })
        } catch (error: any) {
            if (error?.response?.status === 403) {
                return navigateTo('/dispositivo-no-registrado', { replace: true })
            }
            throw createError({ statusCode: 503, statusMessage: 'No se pudo verificar el dispositivo', fatal: true })
        }
        return
    }

    if (path === '/dispositivo-no-registrado' || path === '/inscribir-equipo' || to.name === 'aprobar-recibo') {
        return
    }

    const session = useTilkSession()
    const auth = useAuthStore()
    const modulosStore = useModulosStore()

    console.log('[TILK MIDDLEWARE] Navegación', {
        path,
        tokenEnMemoria: !!session.getToken(),
        usuarioPresente: !!auth.usuario
    })

    let token: string | null = null

    try {
        token = await session.ensureToken()
    } catch (error) {
        console.error(
            '[TILK MIDDLEWARE] Error recuperando token',
            error
        )

        session.clearSession()
        return navigateTo(destinoLogin, { replace: true })
    }

    if (!token) {
        console.warn(
            '[TILK MIDDLEWARE] No se pudo recuperar sesión'
        )

        session.clearSession()
        return navigateTo(destinoLogin, { replace: true })
    }

    // Si ya están cargados los datos del usuario,
    // no es necesario consultar /me en cada navegación.
    if (auth.usuario && auth.idUser) {
        console.log(
            '[TILK MIDDLEWARE] Usuario ya restaurado',
            {
                duracionMs: Date.now() - inicio
            }
        )

        return
    }

    async function consultarMe(
        accessToken: string
    ): Promise<MeResponse> {
        return await $fetch<MeResponse>(
            '/api/auth/session/me',
            {
                method: 'GET',
                credentials: 'same-origin',
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }
        )
    }

    let data: MeResponse

    try {
        console.log(
            '[TILK MIDDLEWARE] Consultando /me'
        )

        try {
            data = await consultarMe(token)
        } catch (error: any) {
            const status =
                error?.response?.status ??
                error?.statusCode ??
                error?.status

            if (status !== 401) {
                throw error
            }

            console.warn(
                '[TILK MIDDLEWARE] /me devolvió 401, recuperando token'
            )

            const nuevoToken =
                await session.recoverAfter401(token)

            if (!nuevoToken) {
                throw error
            }

            console.log(
                '[TILK MIDDLEWARE] Token recuperado, reintentando /me'
            )

            // Un solo reintento para evitar ciclos infinitos.
            data = await consultarMe(nuevoToken)
        }

        if (!data?.user?.usuario) {
            throw new Error(
                'Laravel no devolvió un usuario válido'
            )
        }

        auth.saveDataAuth({
            usuario: data.user.usuario,
            idUser: data.user.id ?? null
        })

        modulosStore.setModulos(data.modulos ?? [])

        console.log(
            '[TILK MIDDLEWARE] Usuario restaurado',
            {
                usuario: data.user.usuario,
                idUserPresente: !!auth.idUser,
                modulos: data.modulos?.length ?? 0,
                duracionMs: Date.now() - inicio
            }
        )

    } catch (error: any) {
        console.error(
            '[TILK MIDDLEWARE] No se pudo restaurar usuario',
            {
                status:
                    error?.response?.status ??
                    error?.statusCode ??
                    null,
                message:
                    error?.data?.message ??
                    error?.message ??
                    null
            }
        )

        session.clearSession()

        return navigateTo(destinoLogin, { replace: true })
    }
})


