import { defineStore } from 'pinia'

export type LauncherColor =
    | 'cyan'
    | 'amber'
    | 'green'
    | 'violet'
    | 'rose'
    | 'red'
    | 'slate'

export type LauncherApp = {
    key: string
    title: string
    icon: string
    description: string
    color: LauncherColor
    reuse?: boolean
    params?: {
        path?: string
        [key: string]: any
    }
    disable: boolean
    external_window?: boolean
}

export type ModuloFromApi = {
    key: string
    title: string
    icon: string
    description: string
    color: LauncherColor | string
    params: string | null
    disable: boolean | number
    external_window: boolean | number
}

export const useModulosStore = defineStore('modulos', {
    state: () => ({
        modulos: [] as ModuloFromApi[],
    }),

    getters: {
        activos: (state): LauncherApp[] => {
            return state.modulos
                .filter((m) => Number(m.disable) === 0)
                .map((m) => ({
                    key: m.key,
                    title: m.title,
                    icon: m.icon,
                    description: m.description,
                    color: (m.color || 'slate') as LauncherColor,
                    disable: Boolean(Number(m.disable)),
                    external_window: Boolean(Number(m.external_window)),
                    params: {
                        path: m.params || '',
                    },
                }))
        },
    },

    actions: {
        setModulos(modulos: ModuloFromApi[]) {
            this.modulos = [...(modulos || [])]

            if (process.client) {
                localStorage.setItem('modulos', JSON.stringify(this.modulos))
            }
        },

        cargarDesdeLocalStorage() {
            if (!process.client) return

            const raw = localStorage.getItem('modulos')
            this.modulos = raw ? JSON.parse(raw) : []
        },

        limpiarModulos() {
            this.modulos = []

            if (process.client) {
                localStorage.removeItem('modulos')
            }
        },
    },
})
