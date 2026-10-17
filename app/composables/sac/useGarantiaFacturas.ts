
import { ref, computed, watch, toValue, type MaybeRefOrGetter } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'

export interface GarantiaFacturaProveedor {
    id: number
    cod: string | null
    num_factura: string | null
    fecha_facturada: string | null
    total: number | string
    proveedor_id: number | null
    file_subir: string | null
    ficha_uso_id: number | null
    ficha_uso_cod: string | null
    es_actual: boolean
    usada_otra_ficha: boolean
    seleccionable: boolean
}

export function useGarantiaFacturas(
    slug: MaybeRefOrGetter<string>
) {
    const service = FichaGarantiaService()

    const facturas = ref<GarantiaFacturaProveedor[]>([])
    const cargando = ref(false)
    const guardando = ref(false)
    const error = ref('')
    const seleccionada = ref<number | null>(null)

    const facturaSeleccionada = computed(() =>
        facturas.value.find(
            factura => factura.id === seleccionada.value
        ) || null
    )

    async function cargar() {
        cargando.value = true
        error.value = ''

        try {
            const respuesta = await service.getFacturasProveedor(
                toValue(slug)
            )

            if (!respuesta.ok) {
                throw new Error(
                    respuesta.message || 'No se pudieron cargar las facturas.'
                )
            }

            facturas.value = respuesta.data || []
        } catch (e: any) {
            error.value =
                e?.response?.data?.message ||
                e?.message ||
                'Error al cargar las facturas.'
        } finally {
            cargando.value = false
        }
    }

    async function vincular(facturaId: number) {
        guardando.value = true
        error.value = ''

        try {
            const respuesta = await service.vincularFacturaProveedor(
                toValue(slug),
                facturaId
            )

            if (!respuesta.ok) {
                throw new Error(
                    respuesta.message || 'No se pudo vincular la factura.'
                )
            }

            await cargar()
            return true
        } catch (e: any) {
            error.value =
                e?.response?.data?.message ||
                e?.message ||
                'No se pudo vincular la factura.'

            return false
        } finally {
            guardando.value = false
        }
    }

    watch(
        () => toValue(slug),
        () => {
            seleccionada.value = null
            facturas.value = []
        }
    )

    return {
        facturas,
        cargando,
        guardando,
        error,
        seleccionada,
        facturaSeleccionada,
        cargar,
        vincular
    }
}
