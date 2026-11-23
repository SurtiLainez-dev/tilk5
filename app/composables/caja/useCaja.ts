
import { computed, ref } from 'vue'
import {
    CajaService,
    type CajaDisponible,
} from '@app/services/caja/caja.service'

interface SesionCaja {
    token: string
    token_type: string
    expires_in: number
    expires_at: number
    caja: CajaDisponible
}

export const useCaja = () => {
    const service = CajaService()

    const PIN_LENGTH = 5

    // Sesión compartida dentro de la aplicación Nuxt.
    // No utiliza localStorage ni sessionStorage.
    const sesionCaja = useState<SesionCaja | null>(
        'tilk-caja-sesion',
        () => null
    )

    const cajas = ref<CajaDisponible[]>([])
    const cargando = ref(false)
    const error = ref<string | null>(null)

    const modalLogin = ref(false)
    const cajaSeleccionada = ref<CajaDisponible | null>(null)

    const password = ref('')
    const mostrarPassword = ref(false)
    const iniciandoSesion = ref(false)
    const errorLogin = ref<string | null>(null)

    const totalCajas = computed(() => cajas.value.length)

    const cajasActivas = computed(() =>
        cajas.value.filter(
            caja => Number(caja.activa) === 1
        )
    )

    const pinCompleto = computed(
        () => password.value.length === PIN_LENGTH
    )

    const sesionActiva = computed(() => {
        const sesion = sesionCaja.value

        if (!sesion?.token) {
            return false
        }

        return Date.now() < sesion.expires_at
    })

    const cajaActual = computed(() => {
        if (!sesionActiva.value) {
            return null
        }

        return sesionCaja.value?.caja ?? null
    })

    const obtenerTokenCaja = (): string | null => {
        const sesion = sesionCaja.value

        if (!sesion?.token) {
            console.warn(
                '[TILK CAJA] No existe token de Caja.'
            )
            return null
        }

        if (Date.now() >= sesion.expires_at) {
            console.warn(
                '[TILK CAJA] La sesión de Caja expiró.'
            )
            return null
        }

        return sesion.token
    }

    const obtenerUsuarioActual = (): string | null => {
        if (!import.meta.client) {
            return null
        }

        const raw = localStorage.getItem('usuario')

        if (!raw) {
            return null
        }

        try {
            const valor: unknown = JSON.parse(raw)

            if (typeof valor === 'string') {
                return valor.trim() || null
            }

            if (
                valor &&
                typeof valor === 'object' &&
                'usuario' in valor &&
                typeof valor.usuario === 'string'
            ) {
                return valor.usuario.trim() || null
            }

            return null
        } catch {
            return raw.trim() || null
        }
    }

    const esUsuarioResponsable = (
        caja: CajaDisponible
    ): boolean => {
        const usuarioActual = obtenerUsuarioActual()

        return Boolean(
            usuarioActual &&
            caja.usuario &&
            caja.usuario.trim() === usuarioActual
        )
    }

    const cargarCajas = async () => {
        if (cargando.value) return

        cargando.value = true
        error.value = null

        try {
            cajas.value =
                await service.getCajasDisponibles()
        } catch (err) {
            cajas.value = []
            error.value =
                service.obtenerMensajeError(err)
        } finally {
            cargando.value = false
        }
    }

    const seleccionarCaja = (
        caja: CajaDisponible
    ) => {
        error.value = null

        if (Number(caja.activa) !== 1) {
            error.value =
                'Esta caja se encuentra inactiva.'
            return
        }

        const usuarioActual = obtenerUsuarioActual()

        if (!usuarioActual) {
            error.value =
                'No se encontró el usuario autenticado en TILK.'
            return
        }

        if (!esUsuarioResponsable(caja)) {
            error.value =
                `No tienes autorización para acceder a la Caja ${caja.codigo}. ` +
                `Está asignada al usuario ${caja.usuario || 'desconocido'}.`
            return
        }

        cajaSeleccionada.value = caja
        password.value = ''
        mostrarPassword.value = false
        errorLogin.value = null
        modalLogin.value = true
    }

    const agregarDigito = (
        digito: number | string
    ) => {
        if (
            iniciandoSesion.value ||
            !modalLogin.value
        ) {
            return
        }

        const valor = String(digito)

        if (!/^\d$/.test(valor)) return

        if (password.value.length >= PIN_LENGTH) {
            return
        }

        password.value += valor
        errorLogin.value = null
    }

    const borrarDigito = () => {
        if (iniciandoSesion.value) return

        password.value =
            password.value.slice(0, -1)

        errorLogin.value = null
    }

    const limpiarPin = () => {
        if (iniciandoSesion.value) return

        password.value = ''
        errorLogin.value = null
    }

    const establecerPin = (valor: string) => {
        if (iniciandoSesion.value) return

        password.value = valor
            .replace(/\D/g, '')
            .slice(0, PIN_LENGTH)

        errorLogin.value = null
    }

    const cerrarModal = () => {
        if (iniciandoSesion.value) return

        modalLogin.value = false
        cajaSeleccionada.value = null
        password.value = ''
        mostrarPassword.value = false
        errorLogin.value = null
    }

    const cerrarSesionCaja = () => {
        sesionCaja.value = null

        service.limpiarTokenCaja()

        modalLogin.value = false
        cajaSeleccionada.value = null
        password.value = ''
        mostrarPassword.value = false
        errorLogin.value = null

        console.info(
            '[TILK CAJA] Sesión local de Caja cerrada.'
        )
    }

    const iniciarSesion = async (): Promise<boolean> => {
        if (iniciandoSesion.value) {
            return false
        }

        const caja = cajaSeleccionada.value

        if (!caja) {
            errorLogin.value =
                'Selecciona una caja.'
            return false
        }

        if (!/^\d{5}$/.test(password.value)) {
            errorLogin.value =
                'El PIN debe contener exactamente 5 dígitos.'
            return false
        }

        if (Number(caja.activa) !== 1) {
            errorLogin.value =
                'Esta caja se encuentra inactiva.'
            return false
        }

        if (!esUsuarioResponsable(caja)) {
            errorLogin.value =
                'Esta caja no está asignada a tu usuario de TILK.'
            return false
        }

        iniciandoSesion.value = true
        errorLogin.value = null

        try {
            const response =
                await service.iniciarSesionCaja({
                    slug: caja.slug,
                    password: password.value,
                })

            if (!response.success) {
                errorLogin.value =
                    response.message ||
                    'PIN incorrecto.'
                return false
            }

            const data = response.data

            if (
                !data?.token ||
                !data.token.trim()
            ) {
                errorLogin.value =
                    'NestJS validó el PIN, pero no devolvió el token de Caja.'
                return false
            }

            const expiresIn =
                Number(data.expires_in)

            if (
                !Number.isFinite(expiresIn) ||
                expiresIn <= 0
            ) {
                errorLogin.value =
                    'NestJS devolvió una duración de sesión inválida.'
                return false
            }

            sesionCaja.value = {
                token: data.token.trim(),
                token_type:
                    data.token_type || 'Caja',
                expires_in: expiresIn,
                expires_at:
                    Date.now() + expiresIn * 1000,
                caja: {
                    ...caja,
                    ...(data.caja || {}),
                },
            }

            console.info(
                '[TILK CAJA] Sesión disponible en useState',
                {
                    tokenPresente: Boolean(
                        sesionCaja.value.token
                    ),
                    caja: sesionCaja.value.caja.codigo,
                    expiraEnSegundos: expiresIn,
                }
            )

            modalLogin.value = false
            cajaSeleccionada.value = null
            mostrarPassword.value = false

            return true
        } catch (err) {
            errorLogin.value =
                service.obtenerMensajeError(err)

            return false
        } finally {
            iniciandoSesion.value = false
            password.value = ''
        }
    }

    return {
        cajas,
        cargando,
        error,
        modalLogin,
        cajaSeleccionada,
        password,
        mostrarPassword,
        iniciandoSesion,
        errorLogin,
        totalCajas,
        cajasActivas,
        pinCompleto,
        sesionCaja,
        sesionActiva,
        cajaActual,
        obtenerTokenCaja,
        cerrarSesionCaja,
        cargarCajas,
        seleccionarCaja,
        cerrarModal,
        iniciarSesion,
        obtenerUsuarioActual,
        esUsuarioResponsable,
        agregarDigito,
        borrarDigito,
        limpiarPin,
        establecerPin,
    }
}
