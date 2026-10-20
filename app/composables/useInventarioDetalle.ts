
import { ref } from 'vue'
import { inventarioVendedorService } from '~/services/inventario-vendedor.service'

import type {
    DetalleInventario
} from '@apptypes/response/inventario/inventario-vendedor'

export function useInventarioDetalle() {
    const service = inventarioVendedorService()

    const detalle = ref<DetalleInventario | null>(null)
    const cargando = ref(false)
    const error = ref('')

    let secuencia = 0

    async function cargarDetalle(
        slug: string,
        sucursalId?: number | null,
        tipoCliente?: string
    ) {
        const actual = ++secuencia

        cargando.value = true
        error.value = ''
        detalle.value = null

        try {
            const resultado = await service.articulo(
                slug,
                sucursalId,
                tipoCliente
            )

            if (actual !== secuencia) return

            detalle.value = resultado
        } catch (e: any) {
            if (actual !== secuencia) return

            console.error(
                '[INVENTARIO DETALLE]',
                e?.response?.data || e
            )

            error.value =
                e?.response?.data?.message ||
                'No se pudo cargar el artículo.'
        } finally {
            if (actual === secuencia) {
                cargando.value = false
            }
        }
    }

    return {
        detalle,
        cargando,
        error,
        cargarDetalle
    }
}
