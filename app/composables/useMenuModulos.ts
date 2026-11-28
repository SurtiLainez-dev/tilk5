import { computed, ref, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { useRouter } from 'vue-router'

import { useGoInOrNew } from '@/composables/useGoInOrNew'
import type { MenuModulo, MenuOpcion } from '@/data/menus/menu.types'

export function useMenuModulos(data: MaybeRefOrGetter<readonly MenuModulo[]>) {

    // ==========================================
    // CONFIGURACIÓN
    // ==========================================

    const router = useRouter()
    const { goInOrNew } = useGoInOrNew()
    const openMenu = ref<string | null>(null)

    // ==========================================
    // FILTRAR MÓDULOS Y OPCIONES VISIBLES
    // ==========================================

    const modulos = computed(() => {
        return toValue(data)
            .filter(modulo => modulo.visible !== false)
            .map(modulo => ({
                ...modulo,
                options: modulo.options.filter(opcion => opcion.visible !== false),
            }))
    })

    // ==========================================
    // VALIDAR DISPONIBILIDAD DE UNA OPCIÓN
    // ==========================================

    function opcionDeshabilitada(opcion: MenuOpcion): boolean {
        return (
            opcion.disabled === true ||
            opcion.visible === false ||
            !opcion.path
        )
    }

    // ==========================================
    // ABRIR O CERRAR UN MÓDULO
    // ==========================================

    function toggleMenu(modulo: MenuModulo) {

        if (modulo.disabled || modulo.visible === false) return

        openMenu.value = openMenu.value === modulo.key
            ? null
            : modulo.key
    }

    // ==========================================
    // CERRAR MENÚ
    // ==========================================

    function cerrarMenu() {
        openMenu.value = null
    }

    // ==========================================
    // VALIDAR SI UN MÓDULO ESTÁ ABIERTO
    // ==========================================

    function isMenuAbierto(modulo: MenuModulo): boolean {
        return (
            !modulo.disabled &&
            modulo.visible !== false &&
            openMenu.value === modulo.key
        )
    }

    // ==========================================
    // ICONO DEL MÓDULO
    // ==========================================

    function iconoModulo(modulo: MenuModulo): string {

        if (modulo.disabled) return 'mdi-lock-outline'

        return isMenuAbierto(modulo)
            ? 'mdi-chevron-up'
            : 'mdi-chevron-down'
    }

    // ==========================================
    // ICONO DE NAVEGACIÓN DE LA OPCIÓN
    // ==========================================

    function iconoOpcion(opcion: MenuOpcion): string {

        if (opcionDeshabilitada(opcion)) return 'mdi-lock-outline'

        // Nueva pestaña del navegador.
        if (opcion.newBrowserTab === true) return 'mdi-open-in-new'

        // Navegación actual o pestaña interna de Tilk.
        return opcion.newTab === false
            ? 'mdi-chevron-right'
            : 'mdi-open-in-app'
    }

    // ==========================================
    // NAVEGAR A UNA OPCIÓN
    // ==========================================

    function navegar(modulo: MenuModulo, opcion: MenuOpcion, event: MouseEvent) {

        if (
            modulo.disabled ||
            modulo.visible === false ||
            opcionDeshabilitada(opcion) ||
            !opcion.path
        ) return

        // ==========================================
        // ABRIR NUEVA PESTAÑA DEL NAVEGADOR
        // ==========================================

        if (opcion.newBrowserTab === true) {

            if (!import.meta.client) return

            const url = router.resolve(opcion.path).href

            window.open(url, '_blank', 'noopener,noreferrer')

            return
        }

        // ==========================================
        // NAVEGAR EN LA PESTAÑA ACTUAL
        // ==========================================

        if (opcion.newTab === false) {
            return router.push(opcion.path)
        }

        // ==========================================
        // ABRIR NUEVA PESTAÑA INTERNA DE TILK
        // ==========================================

        return goInOrNew(event, {
            appKey: opcion.appKey ?? 'tilk',
            path: opcion.path,
            title: opcion.tabTitle ?? opcion.title,
            icon: opcion.tabIcon ?? opcion.icon,
            forceNew: true,
            focus: opcion.focus ?? true,
        })
    }

    // ==========================================
    // FUNCIONES DISPONIBLES
    // ==========================================

    return {
        modulos,
        openMenu,
        toggleMenu,
        cerrarMenu,
        isMenuAbierto,
        opcionDeshabilitada,
        iconoModulo,
        iconoOpcion,
        navegar,
    }
}