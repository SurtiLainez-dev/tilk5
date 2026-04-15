import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'

const tilkTheme = {
    dark: false,
    colors: {
        // Brand
        primary: '#14B5D9',        // Azul Tilk
        'primary-darken-1': '#0E8FB0', // Hover/active
        secondary: '#6FD3EA',      // Azul claro

        // Fondos
        background: '#FFFFFF',
        surface: '#F9FBFC',

        // Tipografía
        'on-background': '#1F2933',
        'on-surface': '#1F2933',

        // Estados
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#38C6E8',

        // Bordes / divisores
        outline: '#E6EDF2',
    },
}

export default defineNuxtPlugin((nuxtApp) => {
    const vuetify = createVuetify({
        components,
        directives,
        theme: {
            defaultTheme: 'tilkTheme',
            themes: {
                tilkTheme,
            },
        },
    })

    nuxtApp.vueApp.use(vuetify)
})
