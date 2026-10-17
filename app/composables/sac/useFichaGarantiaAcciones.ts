
import { ref } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'

export function useFichaGarantiaAcciones(slug: string) {
    const service = FichaGarantiaService()

    const loading = ref(false)
    const error = ref('')

    async function ejecutar<T>(
        accion: () => Promise<T>
    ): Promise<T> {
        loading.value = true
        error.value = ''

        try {
            return await accion()
        } catch (e: any) {
            error.value =
                e?.response?.data?.message ||
                e?.message ||
                'No fue posible completar la operación.'

            throw e
        } finally {
            loading.value = false
        }
    }

    const cargarFacturas = () =>
        ejecutar(() => service.getFacturasProveedor(slug))

    const vincularFactura = (id: number) =>
        ejecutar(() => service.vincularFacturaProveedor(slug, id))

    const rechazar = (
        rechazado_por: 'PROVEEDOR' | 'SURTIDORA_LAINEZ',
        motivo_rechazo: string
    ) =>
        ejecutar(() =>
            service.rechazarFicha(slug, {
                rechazado_por,
                motivo_rechazo
            })
        )

    const cargarComentarios = () =>
        ejecutar(() => service.getComentarios(slug))

    const guardarComentario = (comentario: string) =>
        ejecutar(() => service.agregarComentario(slug, comentario))

    return {
        loading,
        error,
        cargarFacturas,
        vincularFactura,
        rechazar,
        cargarComentarios,
        guardarComentario
    }
}
