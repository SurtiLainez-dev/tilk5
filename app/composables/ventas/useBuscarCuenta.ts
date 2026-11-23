import {computed, ref, onBeforeUnmount,} from 'vue'

import {VentasService,} from '@app/services/ventas/ventas.service'

import type {VentaCuentaActiva, VentasResumenCuentas} from "@apptypes/response/ventas/VentasReponse";

type FiltroEstado = 'TODAS' | 'AL_DIA' | 'EN_MORA'

export const useBuscarCuenta = () => {

    const servicio = VentasService()

    // ==========================================
    // ESTADO
    // ==========================================

    const cuentas = ref<VentaCuentaActiva[]>([])

    const resumen =
        ref<VentasResumenCuentas | null>(null)

    const cargando = ref(false)

    const error = ref<string | null>(null)

    const terminoBusqueda = ref('')

    const filtroEstado =
        ref<FiltroEstado>('TODAS')

    const clienteSlugActual =
        ref<string | null>(null)

    let versionConsulta = 0

    // ==========================================
    // MONEDA
    // ==========================================

    function dinero(valor: unknown): string {

        return new Intl.NumberFormat('es-HN', {

            style: 'currency',

            currency: 'HNL',

            minimumFractionDigits: 2,

            maximumFractionDigits: 2,

        }).format(Number(valor ?? 0))

    }

    // ==========================================
    // FORMATEAR FECHA
    // ==========================================

    function formatearFecha(
        fecha: string | null,
    ): string {

        if (!fecha) return 'Sin fecha'

        const valor = fecha.slice(0, 10)

        const partes = valor.split('-')

        if (partes.length !== 3) {

            return fecha

        }

        return [
            partes[2],
            partes[1],
            partes[0],
        ].join('/')

    }

    // ==========================================
    // CUENTAS FILTRADAS
    // ==========================================

    const cuentasFiltradas = computed(() => {

        const buscar = terminoBusqueda.value
            .trim()
            .toLocaleLowerCase()

        return cuentas.value.filter(cuenta => {

            if (
                filtroEstado.value === 'AL_DIA' &&
                cuenta.estado !== 1
            ) {

                return false

            }

            if (
                filtroEstado.value === 'EN_MORA' &&
                cuenta.estado !== 2
            ) {

                return false

            }

            if (!buscar) return true

            const texto = [

                cuenta.cod,

                cuenta.sucursal?.nombre,

                cuenta.sucursal?.abreviatura,

                cuenta.colaborador?.nombre_completo,

                cuenta.segmento?.nombre,

                cuenta.segmento?.alias,

                cuenta.portafolio?.nombre,

                cuenta.portafolio?.codigo,

                cuenta.tipo_venta_nombre,

                cuenta.estado_nombre,

            ]
                .filter(Boolean)
                .join(' ')
                .toLocaleLowerCase()

            return texto.includes(buscar)

        })

    })

    const totalCuentas = computed(
        () => cuentas.value.length,
    )

    const totalFiltradas = computed(
        () => cuentasFiltradas.value.length,
    )

    // ==========================================
    // CARGAR CUENTAS ACTIVAS
    // ==========================================

    async function cargarCuentas(
        clienteSlug: string,
    ): Promise<void> {

        const slug = clienteSlug.trim()

        const version = ++versionConsulta

        clienteSlugActual.value = slug || null

        cuentas.value = []

        resumen.value = null

        error.value = null

        cargando.value = false

        if (!slug) {

            error.value =
                'Selecciona un cliente primero.'

            return

        }

        cargando.value = true

        try {

            const respuesta =
                await servicio.obtenerCuentasActivas(
                    slug,
                )

            if (version !== versionConsulta) {

                return

            }

            cuentas.value = respuesta.data

            resumen.value = respuesta.resumen

        } catch (e: unknown) {

            if (version !== versionConsulta) {

                return

            }

            cuentas.value = []

            resumen.value = null

            error.value =
                servicio.obtenerMensajeError(e)

        } finally {

            if (version === versionConsulta) {

                cargando.value = false

            }

        }

    }

    // ==========================================
    // RECARGAR CUENTAS
    // ==========================================

    async function recargar(): Promise<void> {

        if (!clienteSlugActual.value) return

        await cargarCuentas(
            clienteSlugActual.value,
        )

    }

    // ==========================================
    // CANCELAR CONSULTA ACTUAL
    // ==========================================

    function cancelarConsulta(): void {

        ++versionConsulta

        cargando.value = false

    }

    // ==========================================
    // LIMPIAR FILTROS
    // ==========================================

    function limpiarFiltros(): void {

        terminoBusqueda.value = ''

        filtroEstado.value = 'TODAS'

    }

    // ==========================================
    // LIMPIAR ESTADO
    // ==========================================

    function limpiar(): void {

        cancelarConsulta()

        cuentas.value = []

        resumen.value = null

        error.value = null

        clienteSlugActual.value = null

        limpiarFiltros()

    }

    onBeforeUnmount(() => {

        cancelarConsulta()

    })

    // ==========================================
    // MÉTODOS DISPONIBLES
    // ==========================================

    return {

        cuentas,

        resumen,

        cargando,

        error,

        terminoBusqueda,

        filtroEstado,

        cuentasFiltradas,

        totalCuentas,

        totalFiltradas,

        clienteSlugActual,

        dinero,

        formatearFecha,

        cargarCuentas,

        recargar,

        cancelarConsulta,

        limpiarFiltros,

        limpiar,

    }

}
