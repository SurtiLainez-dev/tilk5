import { usersDbService, type LoginUser } from '@/services/login/usersDb.client'

export function useLoginUsers() {
    const users = ref<LoginUser[]>([])
    const loading = ref(false)
    const error = ref<string | null>(null)

    // dialogs
    const dlgLogin = ref(false)
    const dlgNew = ref(false)
    const dlgRecover = ref(false)

    // login state
    const selected = ref<LoginUser | null>(null)
    const password = ref('')
    const showPassword = ref(false)

    // new user state
    const newEmail = ref('')
    const creating = ref(false)
    const newEmailError = ref('')

    // recover state
    const recoverEmail = ref('')
    const recoverError = ref('')

    // Vuetify rules (NO olvidarnos)
    const emailRules = [
        (v: string) => (!!v && v.trim().length > 0) || 'Correo requerido',
        (v: string) =>
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) || 'Correo inválido',
    ]

    function initials(email: string) {
        // @ts-ignore
        const base = (email || '').split('@')[0].replace(/[^a-z0-9]/gi, ' ')
        const parts = base.trim().split(/\s+/).filter(Boolean)
        const a = (parts[0]?.[0] || '').toUpperCase()
        const b = (parts[1]?.[0] || parts[0]?.[1] || '').toUpperCase()
        return (a + b) || 'U'
    }

    function shortName(email: string) {
        return (email || '').split('@')[0]
    }

    async function loadUsers() {
        loading.value = true
        error.value = null
        try {
            users.value = await usersDbService.list()
        } catch (e: any) {
            error.value = e?.message || 'ERROR_LOAD_USERS'
        } finally {
            loading.value = false
        }
    }

    function openLogin(u: LoginUser) {
        selected.value = u
        password.value = ''
        showPassword.value = false
        dlgLogin.value = true
    }

    function closeLogin() {
        dlgLogin.value = false
    }

    function openNewUserDialog() {
        newEmail.value = ''
        newEmailError.value = ''
        dlgNew.value = true
    }

    function closeNewUserDialog() {
        dlgNew.value = false
    }

    async function createUser() {
        const email = newEmail.value.trim().toLowerCase()

        // Validación con regex (y también con rules en el input)
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newEmailError.value = 'Escribe un email válido.'
            return
        }

        // Validación duplicados en UI
        if (users.value.some((u:any) => u.email.toLowerCase() === email)) {
            newEmailError.value = 'Ese email ya existe.'
            return
        }

        creating.value = true
        newEmailError.value = ''
        error.value = null

        try {
            const user = await usersDbService.add(email)
            users.value = [user, ...users.value]
            dlgNew.value = false
            newEmail.value = ''
        } catch (e: any) {
            const msg = e?.message || 'ERROR_CREATE_USER'
            // mensajes amigables
            if (msg === 'EMAIL_EXISTS') newEmailError.value = 'Ese email ya existe.'
            else if (msg === 'EMAIL_INVALID') newEmailError.value = 'Correo inválido.'
            else newEmailError.value = 'No se pudo crear el usuario.'
        } finally {
            creating.value = false
        }
    }

    async function deleteUser(id: number) {
        error.value = null
        try {
            await usersDbService.remove(id)
            users.value = users.value.filter((u:any) => u.id !== id)
        } catch (e: any) {
            error.value = e?.message || 'ERROR_DELETE_USER'
        }
    }

    function openRecover(fromEmail?: string) {
        recoverEmail.value = (fromEmail || selected.value?.email || '').trim()
        recoverError.value = ''
        dlgRecover.value = true
    }

    function sendRecover() {
        const email = recoverEmail.value.trim().toLowerCase()
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            recoverError.value = 'Escribe un email válido.'
            return
        }
        // aquí luego lo conectamos a tu API real
        dlgRecover.value = false
    }

    // menu actions placeholders
    function onTipoUso() {}
    function onRutaAlmacenamiento() {}
    function onRutaUtilidades() {}
    function onHistorial() {}
    function onCambiarServidor() {}
    function onConfig() {}

    return {
        // state
        users, loading, error,

        // dialogs
        dlgLogin, dlgNew, dlgRecover,

        // login
        selected, password, showPassword,
        openLogin, closeLogin,

        // new user
        newEmail, creating, newEmailError,
        openNewUserDialog, closeNewUserDialog, createUser,

        // recover
        recoverEmail, recoverError,
        openRecover, sendRecover,

        // ui helpers
        initials, shortName, emailRules,

        // actions
        loadUsers, deleteUser,

        // menu
        onTipoUso, onRutaAlmacenamiento, onRutaUtilidades, onHistorial,
        onCambiarServidor, onConfig,
    }
}
