import { CajaService } from '@app/services/caja/caja.service'

import {
    ClientesService,
    type ClienteBusqueda,
    type ClientesBusquedaResponse,
} from "@app/services/cliente/clientes.service";

// Mantener compatibilidad con los componentes existentes.

export type VentaContadoCliente = ClienteBusqueda

export type VentaContadoClientesResponse =
    ClientesBusquedaResponse

export const CajaVentaContadoClientesService = () => {

    const cajaService = CajaService()
    const clientesService = ClientesService()

    const buscarClientes = async (
        buscar: string,
        tokenCaja?: string
    ): Promise<VentaContadoCliente[]> => {

        const termino = buscar.trim()

        if (termino.length < 3) {
            return []
        }

        return clientesService.buscarClientes(
            termino
        )
    }

    const obtenerMensajeError =
        clientesService.obtenerMensajeError

    return {
        buscarClientes,
        obtenerMensajeError,
    }
}
