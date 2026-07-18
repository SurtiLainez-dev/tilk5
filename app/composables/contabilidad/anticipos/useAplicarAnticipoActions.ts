import type {
    AnticipoDisponible,
    ResultadoCalculoDXC,
    ResultadoCalculoPago,
    TipoAplicacionAnticipo
} from '~/types/api/AnticiposType'

import type {
    VentaType
} from '@apptypes/api/venta/VentaType'

import type {
    AplicarAnticipoState
} from '~/composables/contabilidad/anticipos/useAplicarAnticipoState'

import {
    redondearDinero
} from '~/utils/anticipos/aplicarAnticipo'

type ColorNotificacion =
    | 'success'
    | 'error'
    | 'warning'
    | 'info'

export const useAplicarAnticipoActions = (
    state: AplicarAnticipoState
) => {
    /*
    |--------------------------------------------------------------------------
    | Notificaciones
    |--------------------------------------------------------------------------
    */

    const notificar = (
        texto: string,
        color: ColorNotificacion = 'success'
    ) => {
        state.mensaje.value = texto
        state.colorMensaje.value = color
        state.mostrarMensaje.value = true
    }

    /*
    |--------------------------------------------------------------------------
    | Limpieza del proceso
    |--------------------------------------------------------------------------
    */

    const limpiarDesdeCliente = () => {
        state.cliente.value = null
        state.ventasClienteApi.value = []

        state.anticipos.value = []
        state.anticipoSeleccionado.value =
            null

        state.cuentas.value = []
        state.cuentaSeleccionada.value =
            null

        state.pagos.value = []
        state.documentosPorCobrar.value =
            []

        state.tipoAplicacion.value = null
    }

    const limpiarDesdeAnticipo = () => {
        /*
         * No limpiamos cuentas porque ya vinieron
         * dentro de la respuesta del cliente.
         */

        state.cuentaSeleccionada.value =
            null

        state.pagos.value = []
        state.documentosPorCobrar.value =
            []

        state.tipoAplicacion.value = null
    }

    const limpiarDesdeCuenta = () => {
        state.pagos.value = []

        state.documentosPorCobrar.value =
            []

        state.tipoAplicacion.value = null
    }

    /*
    |--------------------------------------------------------------------------
    | Selecciones
    |--------------------------------------------------------------------------
    */

    const seleccionarAnticipo = (
        anticipo: AnticipoDisponible
    ) => {
        limpiarDesdeAnticipo()

        state.anticipoSeleccionado.value =
            anticipo

        console.log(
            'ANTICIPO SELECCIONADO',
            anticipo
        )
    }

    const seleccionarCuenta = (
        cuenta: VentaType
    ) => {
        if (
            state.cargandoCuenta.value
        ) {
            return
        }

        limpiarDesdeCuenta()

        state.cuentaSeleccionada.value =
            cuenta

        console.log(
            'CUENTA SELECCIONADA',
            cuenta
        )
    }

    const seleccionarTipoAplicacion = (
        tipo: TipoAplicacionAnticipo
    ) => {
        state.tipoAplicacion.value = tipo

        console.log(
            'TIPO DE APLICACIÓN SELECCIONADO',
            tipo
        )

        state.paso.value = 5
    }

    /*
    |--------------------------------------------------------------------------
    | Pagos normales
    |--------------------------------------------------------------------------
    */

    const actualizarPago = (
        pagoId: number,
        resultado: ResultadoCalculoPago
    ) => {
        const pago = state.pagos.value.find(
            item => item.id === pagoId
        )

        if (!pago) {
            return
        }

        pago.montoAplicar =
            redondearDinero(
                resultado.montoAplicar
            )

        pago.aplicadoMora =
            redondearDinero(
                resultado.aplicadoMora
            )

        pago.aplicadoInteres =
            redondearDinero(
                resultado.aplicadoInteres
            )

        pago.aplicadoSaldo =
            redondearDinero(
                resultado.aplicadoSaldo
            )

        console.log(
            'PAGO ACTUALIZADO',
            pago
        )
    }

    const eliminarAplicacionPago = (
        pagoId: number
    ) => {
        const pago = state.pagos.value.find(
            item => item.id === pagoId
        )

        if (!pago) {
            return
        }

        pago.montoAplicar = 0
        pago.aplicadoMora = 0
        pago.aplicadoInteres = 0
        pago.aplicadoSaldo = 0

        console.log(
            'APLICACIÓN DEL PAGO ELIMINADA',
            pago
        )
    }

    /*
    |--------------------------------------------------------------------------
    | Documentos por cobrar
    |--------------------------------------------------------------------------
    */

    const actualizarDXC = (
        dxcId: number,
        resultado: ResultadoCalculoDXC
    ) => {
        const documento =
            state.documentosPorCobrar.value.find(
                item => item.id === dxcId
            )

        if (!documento) {
            return
        }

        documento.montoAplicar =
            redondearDinero(
                resultado.montoAplicar
            )

        console.log(
            'DXC ACTUALIZADO',
            documento
        )
    }

    const eliminarAplicacionDXC = (
        dxcId: number
    ) => {
        const documento =
            state.documentosPorCobrar.value.find(
                item => item.id === dxcId
            )

        if (!documento) {
            return
        }

        documento.montoAplicar = 0

        console.log(
            'APLICACIÓN DEL DXC ELIMINADA',
            documento
        )
    }

    /*
    |--------------------------------------------------------------------------
    | Navegación
    |--------------------------------------------------------------------------
    */

    const volverAAnticipos = () => {
        limpiarDesdeAnticipo()

        state.paso.value = 2
    }

    const volverACuentas = () => {
        state.tipoAplicacion.value = null

        state.pagos.value.forEach(
            pago => {
                pago.montoAplicar = 0
                pago.aplicadoMora = 0
                pago.aplicadoInteres = 0
                pago.aplicadoSaldo = 0
            }
        )

        state.documentosPorCobrar.value.forEach(
            documento => {
                documento.montoAplicar = 0
            }
        )

        state.paso.value = 3
    }

    const retroceder = () => {
        if (
            state.paso.value <= 1
        ) {
            return
        }

        if (
            state.paso.value === 5
        ) {
            state.tipoAplicacion.value =
                null

            state.paso.value = 4

            return
        }

        if (
            state.paso.value === 4
        ) {
            state.paso.value = 3

            return
        }

        if (
            state.paso.value === 3
        ) {
            volverAAnticipos()

            return
        }

        if (
            state.paso.value === 2
        ) {
            reiniciar()
        }
    }

    const reiniciar = () => {
        state.paso.value = 1
        state.identidad.value = ''
        state.resultadoAplicacion.value = null

        limpiarDesdeCliente()
    }

    const salirAplicacion = async () => {
        await navigateTo('/apps/contabilidad/')
    }

    const volverATipoAplicacion = () => {
        state.tipoAplicacion.value = null
        state.paso.value = 4
    }

    return {
        volverATipoAplicacion,
        notificar,

        limpiarDesdeCliente,
        limpiarDesdeAnticipo,
        limpiarDesdeCuenta,

        seleccionarAnticipo,
        seleccionarCuenta,
        seleccionarTipoAplicacion,

        actualizarPago,
        eliminarAplicacionPago,

        actualizarDXC,
        eliminarAplicacionDXC,

        volverAAnticipos,
        volverACuentas,
        retroceder,
        reiniciar,
        salirAplicacion
    }
}

export type AplicarAnticipoActions =
    ReturnType<
        typeof useAplicarAnticipoActions
    >
