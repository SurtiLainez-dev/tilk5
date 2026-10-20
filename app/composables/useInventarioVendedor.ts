
import { computed, reactive, ref } from 'vue'
import { inventarioVendedorService } from '~/services/inventario-vendedor.service'

import type {
    ArticuloInventario,
    FiltrosInventario,
    OpcionesFiltrosInventario,
    PaginacionInventario,
} from '@apptypes/response/inventario/inventario-vendedor'

// ==========================================
// FILTROS INICIALES
// ==========================================

export function crearFiltrosInventario(): FiltrosInventario {
    return {
        buscar: '',
        marca_id: null,
        familia_id: null,
        sub_familia_id: null,
        sucursal_id: null,
        disponibilidad: 'todos',
        promocion: false,
        precio_min: null,
        precio_max: null,
        orden: 'nombre_asc',
        page: 1,
        per_page: 24,
    }
}

// ==========================================
// COMPOSABLE INVENTARIO VENDEDORES
// ==========================================

export function useInventarioVendedor() {

    // Instanciar el service una sola vez por composable.
    const service = inventarioVendedorService()

    const articulos = ref<ArticuloInventario[]>([])

    const opciones = ref<OpcionesFiltrosInventario>({
        marcas: [],
        familias: [],
        sub_familias: [],
        sucursales: [],
    })

    const filtros = reactive<FiltrosInventario>(
        crearFiltrosInventario()
    )

    const paginacion = ref<PaginacionInventario>({
        current_page: 1,
        last_page: 1,
        per_page: 24,
        total: 0,
        from: null,
        to: null,
    })

    const cargando = ref(false)
    const cargandoFiltros = ref(false)

    const error = ref('')
    const errorFiltros = ref('')

    // Evita que una respuesta antigua sobrescriba
    // los resultados de una búsqueda más reciente.
    let secuencia = 0

    // ========================================
    // CONTADOR DE FILTROS ACTIVOS
    // ========================================

    const filtrosActivos = computed(() => [
        filtros.buscar.trim().length > 0,
        filtros.marca_id !== null,
        filtros.familia_id !== null,
        filtros.sub_familia_id !== null,
        filtros.sucursal_id !== null,
        filtros.disponibilidad !== 'todos',
        filtros.promocion,
        filtros.precio_min !== null,
        filtros.precio_max !== null,
    ].filter(Boolean).length)

    // ========================================
    // CARGAR OPCIONES DE FILTROS
    // ========================================

    async function cargarFiltros() {
        if (cargandoFiltros.value) return

        cargandoFiltros.value = true
        errorFiltros.value = ''

        try {
            console.log('[INVENTARIO] Solicitando filtros')

            opciones.value = await service.filtros()

            console.log('[INVENTARIO] Filtros cargados')
        } catch (e: any) {
            console.error(
                '[INVENTARIO] Error filtros:',
                e?.response?.data || e
            )

            errorFiltros.value =
                e?.response?.data?.message ||
                e?.message ||
                'No se pudieron cargar los filtros.'
        } finally {
            cargandoFiltros.value = false
        }
    }

    // ========================================
    // CARGAR CATÁLOGO
    // ========================================

    async function cargarCatalogo() {
        const actual = ++secuencia

        cargando.value = true
        error.value = ''

        try {
            console.log(
                '[INVENTARIO] Solicitando catálogo',
                { ...filtros }
            )

            const resultado = await service.catalogo({
                ...filtros,
            })

            // Ignorar respuestas de solicitudes anteriores.
            if (actual !== secuencia) return

            articulos.value = resultado.data || []

            paginacion.value = resultado.pagination

            console.log(
                '[INVENTARIO] Catálogo cargado:',
                articulos.value.length,
                'artículos'
            )
        } catch (e: any) {
            if (actual !== secuencia) return

            console.error(
                '[INVENTARIO] Error catálogo:',
                e?.response?.data || e
            )

            articulos.value = []

            paginacion.value = {
                current_page: 1,
                last_page: 1,
                per_page: filtros.per_page,
                total: 0,
                from: null,
                to: null,
            }

            error.value =
                e?.response?.data?.message ||
                e?.message ||
                'No fue posible cargar el inventario.'
        } finally {
            if (actual === secuencia) {
                cargando.value = false
            }
        }
    }

    // ========================================
    // LIMPIAR FILTROS
    // ========================================

    function limpiarFiltros() {
        Object.assign(
            filtros,
            crearFiltrosInventario()
        )
    }

    // ========================================
    // RETORNAR
    // ========================================

    return {
        articulos,
        opciones,
        filtros,
        paginacion,
        cargando,
        cargandoFiltros,
        error,
        errorFiltros,
        filtrosActivos,
        cargarFiltros,
        cargarCatalogo,
        limpiarFiltros,
    }
}
