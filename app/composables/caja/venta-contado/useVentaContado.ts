import { computed } from 'vue'

import {
    CajaVentaContadoClientesService,
    type VentaContadoCliente,
} from '@app/services/caja/venta-contado/caja-venta-contado-clientes.service'

import {
    useBuscarClientes
} from "@app/composables/cliente/useBuscarClientes";

export const useVentaContado = () => {

    // ==========================================
    // ESTADO COMPARTIDO DE CAJA
    // ==========================================

    const clienteSeleccionado =
        useState<VentaContadoCliente | null>(
            'venta-contado-cliente',
            () => null
        )

    const drawerBuscarCliente =
        useState<boolean>(
            'venta-contado-drawer-cliente',
            () => false
        )

    // ==========================================
    // SERVICIO DE CLIENTES
    // ==========================================

    const clientesService =
        CajaVentaContadoClientesService()

    // ==========================================
    // COMPOSABLE GENERAL DE BÚSQUEDA
    // ==========================================

    const {
        terminoBusqueda,
        clientesEncontrados,
        buscandoClientes,
        errorBusqueda,
        buscarClientes,
        limpiarBusqueda,
    } = useBuscarClientes({

        buscarClientes:
        clientesService.buscarClientes,

        obtenerMensajeError:
        clientesService.obtenerMensajeError,

        debounce: 350,
    })

    // ==========================================
    // DATOS CALCULADOS
    // ==========================================

    const tieneCliente = computed(
        () => clienteSeleccionado.value !== null
    )

    const nombreCliente = computed(() => {

        const cliente = clienteSeleccionado.value

        if (!cliente) {
            return ''
        }

        return cliente.nombre_completo ||
            [
                cliente.nombres,
                cliente.apellidos,
            ].filter(Boolean).join(' ')
    })

    // ==========================================
    // SELECCIONAR CLIENTE
    // ==========================================

    const seleccionarCliente = (
        cliente: VentaContadoCliente
    ): void => {

        clienteSeleccionado.value = {
            ...cliente,
        }

        drawerBuscarCliente.value = false

        limpiarBusqueda()
    }

    // ==========================================
    // QUITAR CLIENTE
    // ==========================================

    const quitarCliente = (): void => {

        clienteSeleccionado.value = null
    }

    // ==========================================
    // ABRIR DRAWER
    // ==========================================

    const abrirBuscarCliente = (): void => {

        drawerBuscarCliente.value = true
    }

    // ==========================================
    // CERRAR DRAWER
    // ==========================================

    const cerrarBuscarCliente = (): void => {

        drawerBuscarCliente.value = false

        limpiarBusqueda()
    }

    // ==========================================
    // MÉTODOS DISPONIBLES
    // ==========================================

    return {

        clienteSeleccionado,
        drawerBuscarCliente,

        terminoBusqueda,
        clientesEncontrados,
        buscandoClientes,
        errorBusqueda,

        tieneCliente,
        nombreCliente,

        buscarClientes,
        seleccionarCliente,
        quitarCliente,

        abrirBuscarCliente,
        cerrarBuscarCliente,
        limpiarBusqueda,
    }
}
