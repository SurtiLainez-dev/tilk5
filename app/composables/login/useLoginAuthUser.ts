
import { useAuthStore } from '~/store/auth.store'
import { useModulosStore } from '~/store/modulos.store'
import { useTilkSession } from '~/composables/useTilkSession'

export type LoginResponse = {
    success: {
        token: string
        expires_in?: number
    }
    user: {
        id: number
        usuario: string
        tipo_usuario_id: number
        email: string
        cod_verificacion?: string
    }
    modulos?: any[]
    permisos?: any
    inicios?: any
    contactos?: any[]
    impuesto?: number
    session_expires_at?: string
}

export function useLoginAuthUser() {
    const session = useTilkSession()
    const config = useRuntimeConfig()
    const enrollment = useBrowserEnrollment()

    const login = async (
        email: string,
        password: string
    ): Promise<LoginResponse> => {

        console.log('[TILK AUTH] LOGIN 01 - Iniciando solicitud', {
            endpoint: '/api/auth/session/login',
            emailPresente: !!email,
            passwordPresente: !!password
        })

        let data: LoginResponse

        try {
            const navegador = config.public.tilkBrowserAccessRequired ? await enrollment.prueba() : undefined
            data = await $fetch<LoginResponse>(
                '/api/auth/session/login',
                {
                    method: 'POST',
                    credentials: 'same-origin',
                    body: {
                        email,
                        password,
                        navegador
                    }
                }
            )

            console.log('[TILK AUTH] LOGIN 02 - Respuesta recibida', {
                tokenPresente: !!data?.success?.token,
                expiresIn: data?.success?.expires_in,
                usuarioPresente: !!data?.user,
                modulosCantidad: data?.modulos?.length ?? 0,
                sessionExpiresAt: data?.session_expires_at
            })

        } catch (error: any) {
            console.error('[TILK AUTH] LOGIN ERROR - Solicitud fallida', {
                statusCode: error?.statusCode,
                statusMessage: error?.statusMessage,
                message: error?.message,
                responseMessage: error?.data?.message
            })

            throw error
        }

        if (!data?.success?.token || !data?.user) {
            console.error(
                '[TILK AUTH] LOGIN ERROR - Respuesta incompleta',
                {
                    tokenPresente: !!data?.success?.token,
                    usuarioPresente: !!data?.user
                }
            )

            throw new Error(
                'Respuesta de autenticación inválida'
            )
        }

        console.log('[TILK AUTH] LOGIN 03 - Guardando access token')

        // Guardar primero el access token para que
        // los middleware, watchers e interceptores
        // puedan utilizarlo inmediatamente.
        session.setToken(
            data.success.token,
            data.success.expires_in ?? 1500
        )

        console.log('[TILK AUTH] LOGIN 04 - Token guardado', {
            tokenEnMemoria: !!session.getToken(),
            autenticado: session.authenticated.value,
            expiresAt: session.expiresAt.value
        })

        const auth = useAuthStore()
        const modulosStore = useModulosStore()

        console.log('[TILK AUTH] LOGIN 05 - Limpiando módulos anteriores')

        modulosStore.limpiarModulos()

        console.log('[TILK AUTH] LOGIN 06 - Guardando usuario en Pinia')

        auth.saveDataAuth({
            usuario: data.user.usuario,
            idUser: data.user.id
        })

        console.log('[TILK AUTH] LOGIN 07 - Usuario guardado', {
            idUserPresente: !!auth.idUser,
            usuarioPresente: !!auth.usuario
        })

        modulosStore.setModulos(data.modulos ?? [])

        localStorage.setItem("usuario", data.user.usuario)
        localStorage.setItem("colaborador", data.user?.colaborador.nombre_completo)
        localStorage.setItem("admin", data.is_admin)

        return data
    }

    const saveToken = (token: string) => {
        console.log('[TILK AUTH] SAVE TOKEN 01 - Guardando token', {
            tokenPresente: !!token
        })

        session.setToken(token)

        console.log('[TILK AUTH] SAVE TOKEN 02 - Resultado', {
            tokenEnMemoria: !!session.getToken(),
            autenticado: session.authenticated.value
        })
    }

    const logout = async () => {

        console.log('[TILK AUTH] LOGOUT 01 - Iniciando cierre de sesión', {
            rutaActual: import.meta.client
                ? window.location.pathname
                : null,
            tokenPresente: !!session.getToken(),
            autenticado: session.authenticated.value
        })

        // No eliminar el token local antes de solicitar
        // a Laravel la revocación de la sesión.
        try {
            console.log('[TILK AUTH] LOGOUT 02 - Enviando solicitud a Nitro', {
                endpoint: '/api/auth/session/logout',
                metodo: 'POST',
                bearerPresente: !!session.getToken(),
                credentials: 'same-origin'
            })

            const response = await $fetch(
                '/api/auth/session/logout',
                {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: session.getToken()
                        ? {
                            Authorization:
                                `Bearer ${session.getToken()}`
                        }
                        : {}
                }
            )

            console.log('[TILK AUTH] LOGOUT 03 - Respuesta exitosa de Nitro', {
                respuestaRecibida: response !== undefined
            })

        } catch (error: any) {
            console.error('[TILK AUTH] LOGOUT ERROR - Falló la solicitud', {
                statusCode:
                    error?.response?.status ??
                    error?.statusCode ??
                    null,
                statusMessage: error?.statusMessage,
                message: error?.message,
                responseMessage: error?.data?.message,
                responseStatusMessage: error?.data?.statusMessage,
                endpoint: '/api/auth/session/logout'
            })

            console.warn(
                '[TILK AUTH] LOGOUT - Se conserva la sesión local porque Laravel no confirmó la revocación'
            )

            // No limpiar el estado local si Laravel
            // no confirmó la revocación.
            throw error
        }

        console.log('[TILK AUTH] LOGOUT 04 - Limpiando access token local')

        // Limpiar el estado solamente después
        // de que el servidor confirme el logout.
        session.clearSession(true)

        console.log('[TILK AUTH] LOGOUT 05 - Estado del token', {
            tokenPresente: !!session.getToken(),
            autenticado: session.authenticated.value
        })

        const auth = useAuthStore()
        const modulosStore = useModulosStore()

        console.log('[TILK AUTH] LOGOUT 06 - Limpiando módulos')

        modulosStore.limpiarModulos()

        console.log('[TILK AUTH] LOGOUT 07 - Limpiando usuario')

        auth.saveDataAuth({
            usuario: '',
            idUser: 0
        })

        console.log('[TILK AUTH] LOGOUT 08 - Estado de Pinia', {
            usuarioVacio: !auth.usuario,
            idUserVacio: !auth.idUser
        })

        // Limpiar los datos heredados de sesiones antiguas.
        if (import.meta.client) {
            console.log(
                '[TILK AUTH] LOGOUT 09 - Limpiando localStorage heredado'
            )

            for (const key of [
                'auth_token',
                'idUser',
                'usuario',
                'admin',
                'modulos'
            ]) {
                localStorage.removeItem(key)
            }

            console.log(
                '[TILK AUTH] LOGOUT 10 - localStorage limpiado'
            )
        }

        console.log(
            '[TILK AUTH] LOGOUT 11 - Redirigiendo al login'
        )

        return navigateTo('/', {
            replace: true
        })
    }

    return {
        login,
        logout,
        saveToken
    }
}
