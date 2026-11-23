
import { computed, ref } from 'vue'

import {
    CajaVentaContadoCarritosService,
    type VentaContadoCarritoAbierto,
    type VentaContadoCarritoDetalle,
} from '@app/services/caja/venta-contado/caja-venta-contado-carritos.service'

export const useVentaContadoCarritos = () => {
    const service = CajaVentaContadoCarritosService()

    const carritosAbiertos = ref<VentaContadoCarritoAbierto[]>([])
    const buscandoCarritos = ref(false)
    const cargandoCarrito = ref(false)
    const errorCarritos = ref<string | null>(null)

    const carritoSeleccionado = ref<VentaContadoCarritoDetalle | null>(null)

    const tieneCarritosAbiertos = computed(
        () => carritosAbiertos.value.length > 0,
    )

    let ultimaConsulta = 0

    const buscarCarritos = async (
        clienteSlug: string,
    ): Promise<VentaContadoCarritoAbierto[]> => {
        const consulta = ++ultimaConsulta

        buscandoCarritos.value = true
        errorCarritos.value = null
        carritosAbiertos.value = []

        try {
            const resultados = await service.buscarAbiertos(clienteSlug)

            if (consulta !== ultimaConsulta) return []

            carritosAbiertos.value = resultados
            return resultados
        } catch (error: unknown) {
            if (consulta !== ultimaConsulta) return []

            errorCarritos.value = service.obtenerMensajeError(error)
            return []
        } finally {
            if (consulta === ultimaConsulta) {
                buscandoCarritos.value = false
            }
        }
    }

    const cargarCarrito = async (
        slug: string,
    ): Promise<VentaContadoCarritoDetalle | null> => {
        cargandoCarrito.value = true
        errorCarritos.value = null

        try {
            const detalle = await service.obtenerDetalle(slug)
            carritoSeleccionado.value = detalle

            return detalle
        } catch (error: unknown) {
            errorCarritos.value = service.obtenerMensajeError(error)
            return null
        } finally {
            cargandoCarrito.value = false
        }
    }

    const limpiarCarritos = () => {
        ultimaConsulta++
        carritosAbiertos.value = []
        carritoSeleccionado.value = null
        buscandoCarritos.value = false
        cargandoCarrito.value = false
        errorCarritos.value = null
    }

    return {
        carritosAbiertos,
        buscandoCarritos,
        cargandoCarrito,
        errorCarritos,
        carritoSeleccionado,
        tieneCarritosAbiertos,
        buscarCarritos,
        cargarCarrito,
        limpiarCarritos,
    }
}
