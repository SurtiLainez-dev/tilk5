import {
    computed,
    ref
} from 'vue'

import type {
    ApiVentaCliente,
    AnticipoDisponible,
    DocumentoPorCobrarAplicable,
    PagoAplicable,
    TipoAplicacionAnticipo
} from '~/types/api/AnticiposType'

import type {
    ClienteType
} from '@apptypes/api/cliente/ClienteType'

import type {
    VentaType
} from '@apptypes/api/venta/VentaType'

import {redondearDinero} from '~/utils/anticipos/aplicarAnticipo'
import type {ResultadoAplicacionAnticipo} from '~/types/api/AnticiposType'
export const useAplicarAnticipoState = () => {
    const paso = ref(1)
    const resultadoAplicacion = ref<ResultadoAplicacionAnticipo | null>(null)
    const identidad = ref(
        ''
    )

    const cliente =
        ref<ClienteType | null>(
            null
        )

    const ventasClienteApi =
        ref<ApiVentaCliente[]>(
            []
        )

    const anticipos =
        ref<AnticipoDisponible[]>(
            []
        )

    const anticipoSeleccionado =
        ref<AnticipoDisponible | null>(
            null
        )

    const cuentas =
        ref<VentaType[]>(
            []
        )

    const cuentaSeleccionada =
        ref<VentaType | null>(
            null
        )

    const pagos =
        ref<PagoAplicable[]>(
            []
        )

    const documentosPorCobrar =
        ref<DocumentoPorCobrarAplicable[]>(
            []
        )

    const tipoAplicacion =
        ref<TipoAplicacionAnticipo | null>(
            null
        )

    const cargandoCliente = ref(false)
    const cargandoCuentas = ref(false)
    const cargandoCuenta = ref(false)
    const guardando = ref(false)

    const mensaje = ref('')

    const colorMensaje = ref<
        'success' |
        'error' |
        'warning' |
        'info'
    >('success')

    const mostrarMensaje = ref(false)



    const nombreCliente = computed(() => {
        if (!cliente.value) {
            return ''
        }

        return [
            cliente.value.nombres,
            cliente.value.apellidos
        ]
            .filter(Boolean)
            .join(' ')
            .trim()
    })

    const totalAnticipo = computed(() => {
        return redondearDinero(
            anticipoSeleccionado.value
                ?.montoDisponible
        )
    })

    const totalAplicadoPagos =
        computed(() => {
            return redondearDinero(
                pagos.value.reduce(
                    (total, pago) => {
                        return total + Number(
                            pago.montoAplicar || 0
                        )
                    },
                    0
                )
            )
        })

    const totalAplicadoDXC =
        computed(() => {
            return redondearDinero(
                documentosPorCobrar.value.reduce(
                    (
                        total,
                        documento
                    ) => {
                        return total + Number(
                            documento.montoAplicar || 0
                        )
                    },
                    0
                )
            )
        })

    const totalAplicado = computed(() => {
        if (
            tipoAplicacion.value === 'dxc'
        ) {
            return totalAplicadoDXC.value
        }

        return totalAplicadoPagos.value
    })

    const totalDisponible = computed(() => {
        return redondearDinero(
            totalAnticipo.value -
            totalAplicado.value
        )
    })

    const totalAplicadoMora =
        computed(() => {
            return redondearDinero(
                pagos.value.reduce(
                    (total, pago) => {
                        return total + Number(
                            pago.aplicadoMora || 0
                        )
                    },
                    0
                )
            )
        })

    const totalAplicadoInteres =
        computed(() => {
            return redondearDinero(
                pagos.value.reduce(
                    (total, pago) => {
                        return total + Number(
                            pago.aplicadoInteres || 0
                        )
                    },
                    0
                )
            )
        })

    const totalAplicadoSaldo =
        computed(() => {
            return redondearDinero(
                pagos.value.reduce(
                    (total, pago) => {
                        return total + Number(
                            pago.aplicadoSaldo || 0
                        )
                    },
                    0
                )
            )
        })

    const cantidadRegistrosAplicados =
        computed(() => {
            if (
                tipoAplicacion.value === 'dxc'
            ) {
                return documentosPorCobrar.value
                    .filter(documento => {
                        return Number(
                            documento.montoAplicar || 0
                        ) > 0
                    })
                    .length
            }

            return pagos.value
                .filter(pago => {
                    return Number(
                        pago.montoAplicar || 0
                    ) > 0
                })
                .length
        })

    const puedeContinuarAnticipo =
        computed(() => {
            return Boolean(
                anticipoSeleccionado.value
            )
        })

    const puedeContinuarCuenta =
        computed(() => {
            return Boolean(
                cuentaSeleccionada.value
            )
        })

    const puedeGuardar = computed(() => {
        return (
            totalAplicado.value > 0 &&
            totalDisponible.value >= 0 &&
            cantidadRegistrosAplicados.value > 0 &&
            Boolean(tipoAplicacion.value) &&
            Boolean(cliente.value) &&
            Boolean(
                anticipoSeleccionado.value
            ) &&
            Boolean(
                cuentaSeleccionada.value
            )
        )
    })

    return {
        paso,

        identidad,
        cliente,
        ventasClienteApi,
        nombreCliente,

        anticipos,
        anticipoSeleccionado,

        cuentas,
        cuentaSeleccionada,

        pagos,
        documentosPorCobrar,
        tipoAplicacion,

        cargandoCliente,
        cargandoCuentas,
        cargandoCuenta,
        guardando,

        mensaje,
        colorMensaje,
        mostrarMensaje,

        totalAnticipo,
        totalAplicadoPagos,
        totalAplicadoDXC,
        totalAplicado,
        totalDisponible,
        totalAplicadoMora,
        totalAplicadoInteres,
        totalAplicadoSaldo,

        cantidadRegistrosAplicados,
        puedeContinuarAnticipo,
        puedeContinuarCuenta,
        puedeGuardar,
        resultadoAplicacion
    }
}

export type AplicarAnticipoState =
    ReturnType<
        typeof useAplicarAnticipoState
    >
