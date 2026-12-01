import type {
    ApiAnticiposResponse,
    ApiClienteResponse
} from '~/types/api/AnticiposType'

import type {
    AplicarAnticipoState
} from './useAplicarAnticipoState'

import type {
    AplicarAnticipoActions
} from './useAplicarAnticipoActions'

import {
    normalizarAnticipo,
    normalizarClienteAnticipo,
    normalizarCuentasCliente,
    normalizarDocumentosPorCobrar,
    normalizarPagosContrato
} from '~/utils/anticipos/normalizarAplicarAnticipo'

import {
    limpiarIdentidad
} from '~/utils/anticipos/aplicarAnticipo'

import {
    VentasRoutes
} from '@apptypes/routes/ventas'

import {
    ContabilidadRoutes
} from '@apptypes/routes/contabilidad'

export const useAplicarAnticipoApi = (
    state: AplicarAnticipoState,
    actions: AplicarAnticipoActions
) => {
    const {
        $api
    } = useNuxtApp()

    /*
    |--------------------------------------------------------------------------
    | Buscar cliente y anticipos
    |--------------------------------------------------------------------------
    */

    const buscarAnticiposCliente =
        async () => {
            if (
                state.cargandoCliente.value
            ) {
                return
            }

            const identidadLimpia =
                limpiarIdentidad(
                    state.identidad.value
                )

            if (!identidadLimpia) {
                actions.notificar(
                    'Debe ingresar la identidad del cliente.',
                    'warning'
                )

                return
            }

            if (
                identidadLimpia.length !== 13
            ) {
                actions.notificar(
                    'La identidad debe contener 13 números.',
                    'warning'
                )

                return
            }

            state.cargandoCliente.value =
                true

            actions.limpiarDesdeCliente()

            try {
                /*
                |--------------------------------------------------------------------------
                | Cliente y ventas
                |--------------------------------------------------------------------------
                */

                const {
                    data
                } = await $api.get<ApiClienteResponse>(
                    VentasRoutes.clientes_id(
                        identidadLimpia
                    )
                )

                if (!data?.cliente) {
                    actions.notificar(
                        'No se encontró el cliente.',
                        'warning'
                    )

                    return
                }

                state.cliente.value =
                    normalizarClienteAnticipo(
                        data.cliente
                    )

                state.ventasClienteApi.value =
                    Array.isArray(
                        data.cliente.ventas
                    )
                        ? data.cliente.ventas
                        : []

                state.cuentas.value =
                    normalizarCuentasCliente(
                        state.ventasClienteApi.value
                    )

                /*
                |--------------------------------------------------------------------------
                | Anticipos
                |--------------------------------------------------------------------------
                */

                const clienteSlug =
                    state.cliente.value.slug

                const {
                    data: dataAnticipos
                } =
                    await $api.get<ApiAnticiposResponse>(
                        ContabilidadRoutes
                            .anticpos_cliente(
                                clienteSlug
                            )
                    )

                const listaAnticipos =
                    Array.isArray(
                        dataAnticipos?.anticipos
                    )
                        ? dataAnticipos.anticipos
                        : []

                state.anticipos.value =
                    listaAnticipos
                        .map(
                            normalizarAnticipo
                        )
                        .filter(
                            anticipo => {
                                return (
                                    anticipo
                                        .montoDisponible >
                                    0 &&
                                    anticipo.estado ===
                                    0
                                )
                            }
                        )

                console.log(
                    'CLIENTE NORMALIZADO',
                    state.cliente.value
                )

                console.log(
                    'CUENTAS DEL CLIENTE',
                    state.cuentas.value
                )

                console.log(
                    'ANTICIPOS NORMALIZADOS',
                    state.anticipos.value
                )

                if (
                    state.anticipos.value
                        .length === 0
                ) {
                    actions.notificar(
                        'No hay anticipos pendientes para ese cliente.',
                        'warning'
                    )

                    return
                }

                state.paso.value = 2

                actions.notificar(
                    'Se encontraron anticipos pendientes.',
                    'success'
                )
            } catch (error) {
                console.error(
                    'ERROR AL BUSCAR ANTICIPOS',
                    error
                )

                actions.notificar(
                    'Ocurrió un error al buscar los anticipos.',
                    'error'
                )
            } finally {
                state.cargandoCliente.value =
                    false
            }
        }

    /*
    |--------------------------------------------------------------------------
    | Mostrar cuentas ya cargadas
    |--------------------------------------------------------------------------
    */

    const cargarCuentasCliente = () => {
        if (!state.cliente.value) {
            actions.notificar(
                'No hay un cliente seleccionado.',
                'warning'
            )

            return
        }

        if (
            !state.anticipoSeleccionado.value
        ) {
            actions.notificar(
                'Seleccione un anticipo.',
                'warning'
            )

            return
        }

        /*
         * Las cuentas ya se cargaron junto
         * con el cliente.
         */
        if (
            state.cuentas.value.length === 0
        ) {
            state.cuentas.value =
                normalizarCuentasCliente(
                    state.ventasClienteApi.value
                )
        }

        if (
            state.cuentas.value.length === 0
        ) {
            actions.notificar(
                'El cliente no tiene cuentas asociadas.',
                'warning'
            )

            return
        }

        console.log(
            'MOSTRAR CUENTAS DEL CLIENTE',
            state.cuentas.value
        )

        state.paso.value = 3
    }

    /*
    |--------------------------------------------------------------------------
    | Cargar venta completa
    |--------------------------------------------------------------------------
    */

    const continuarDesdeCuenta =
        async () => {
            if (
                !state.cuentaSeleccionada.value
            ) {
                actions.notificar(
                    'Seleccione una cuenta.',
                    'warning'
                )

                return
            }

            if (
                state.cargandoCuenta.value
            ) {
                return
            }

            state.cargandoCuenta.value =
                true

            state.pagos.value = []

            state.documentosPorCobrar.value =
                []

            try {
                const cuenta = state.cuentaSeleccionada.value
                const slug = cuenta.slug

                /*
                 * Ruta solicitada:
                 *
                 * GET venta/{slug}
                 */
                const {
                    data
                } = await $api.get(
                    `venta/${encodeURIComponent(slug)}`
                )

                const venta =
                    data?.venta ||
                    data?.cuenta ||
                    data

                if (state.cuentaSeleccionada.value !== cuenta || state.paso.value !== 3) return

                if (!venta || String(venta.id) !== String(cuenta.id)) {
                    actions.notificar(
                        'El servidor devolvió una venta distinta a la cuenta seleccionada. No se cargaron sus pagos.',
                        'error'
                    )
                    return
                }

                const pagosContrato =
                    Array.isArray(
                        venta?.pagos_contratos
                    )
                        ? venta.pagos_contratos
                        : []

                const pagosDXC =
                    Array.isArray(
                        venta
                            ?.pagos_extras_ventas
                    )
                        ? venta
                            .pagos_extras_ventas
                        : []

                state.pagos.value =
                    normalizarPagosContrato(
                        pagosContrato
                    )

                state.documentosPorCobrar.value =
                    normalizarDocumentosPorCobrar(
                        pagosDXC
                    )

                console.log(
                    'PAGOS NORMALIZADOS',
                    state.pagos.value
                )

                console.log(
                    'DXC NORMALIZADOS',
                    state.documentosPorCobrar
                        .value
                )

                /*
                 * Solo avanzamos cuando finalizó
                 * correctamente la petición.
                 */
                state.paso.value = 4
            } catch (error) {
                console.error(
                    'ERROR AL CARGAR LA CUENTA',
                    error
                )

                actions.notificar(
                    'No fue posible cargar los pagos de la cuenta.',
                    'error'
                )
            } finally {
                state.cargandoCuenta.value =
                    false
            }
        }

    return {
        buscarAnticiposCliente,
        cargarCuentasCliente,
        continuarDesdeCuenta
    }
}

export type AplicarAnticipoApi =
    ReturnType<
        typeof useAplicarAnticipoApi
    >
