import { computed, ref } from 'vue'

export type EstadoDriver =
    | 'PENDIENTE_CARGA'
    | 'EN_RUTA'
    | 'EN_DESTINO'
    | 'FINALIZADA'

export type EtapaEvidencia =
    | 'ANTES_CARGA'
    | 'CONTRA_ENTREGA'

export interface DriverResumenEvidencia {
    fotos: number
    videos: number
    total: number
    completa: boolean
}

export interface DriverEvidenciaArticulo {
    antes_carga: DriverResumenEvidencia
    contra_entrega: DriverResumenEvidencia
}

export interface DriverArticulo {
    detalle_id: number
    articulo_id: number
    remision_articulo_id: number | null

    codigo: string | null
    nombre: string
    marca: string | null
    modelo: string | null
    cantidad: number
    serie: string | null

    evidencia?: DriverEvidenciaArticulo
}

export interface DriverCliente {
    id: number | null
    nombre: string | null
    identidad: string | null
}

export interface DriverSucursal {
    id: number | null
    nombre: string | null
}

export interface DriverDireccion {
    colonia: string | null
    ciudad: string | null
    municipio: string | null
    departamento: string | null
    completa: string | null
}

export interface DriverMaps {
    disponible: boolean
    url: string | null
}

export interface DriverOrdenEntrega {
    id: number
    venta_id: number
    codigo: string

    estado_driver: EstadoDriver

    fecha_programada: string | null

    asignado_ruta_at: string | null
    en_ruta_at: string | null
    llegada_destino_at: string | null
    entregado_at: string | null

    evidencia_carga_completa?: boolean
    evidencia_entrega_completa?: boolean

    cliente: DriverCliente
    sucursal: DriverSucursal
    direccion: DriverDireccion
    maps: DriverMaps

    articulos: DriverArticulo[]
}

interface DriverOrdenesResponse {
    ok: boolean
    total: number
    data: DriverOrdenEntrega[]
}

interface DriverOrdenResponse {
    ok: boolean
    data: DriverOrdenEntrega
}

export const useLogisticaDriver = () => {

    const { $api } = useNuxtApp()

    /*
    |--------------------------------------------------------------------------
    | STATE
    |--------------------------------------------------------------------------
    */

    const ordenes =
        ref<DriverOrdenEntrega[]>([])

    const cargando =
        ref(false)

    const error =
        ref<string | null>(null)

    /*
    |--------------------------------------------------------------------------
    | COMPUTED
    |--------------------------------------------------------------------------
    */

    const totalOrdenes = computed(() => {
        return ordenes.value.length
    })

    const pendientesCarga = computed(() => {
        return ordenes.value.filter(
            orden =>
                orden.estado_driver === 'PENDIENTE_CARGA'
        ).length
    })

    const enRuta = computed(() => {
        return ordenes.value.filter(
            orden =>
                orden.estado_driver === 'EN_RUTA'
        ).length
    })

    const enDestino = computed(() => {
        return ordenes.value.filter(
            orden =>
                orden.estado_driver === 'EN_DESTINO'
        ).length
    })

    /*
    |--------------------------------------------------------------------------
    | CARGAR ÓRDENES
    |--------------------------------------------------------------------------
    */

    const cargarOrdenes = async () => {

        if (cargando.value) {
            return
        }

        cargando.value = true
        error.value = null

        try {

            const response =
                await $api.get<DriverOrdenesResponse>(
                    'logistica/driver/ordenes-entrega/pendientes'
                )

            ordenes.value =
                response.data.data || []

        } catch (e: any) {

            console.error(
                'Error cargando órdenes:',
                e
            )

            ordenes.value = []

            error.value =
                e?.response?.data?.message ||
                'No se pudieron cargar las órdenes.'

        } finally {

            cargando.value = false
        }
    }

    /*
    |--------------------------------------------------------------------------
    | CARGAR UNA ORDEN
    |--------------------------------------------------------------------------
    */

    const cargarOrden = async (
        ordenId: number
    ): Promise<DriverOrdenEntrega> => {

        const response =
            await $api.get<DriverOrdenResponse>(
                `logistica/driver/ordenes-entrega/${ordenId}`
            )

        return response.data.data
    }

    /*
    |--------------------------------------------------------------------------
    | ACTUALIZAR LOCAL
    |--------------------------------------------------------------------------
    */

    const actualizarOrdenLocal = (
        orden: DriverOrdenEntrega
    ) => {

        const index =
            ordenes.value.findIndex(
                item =>
                    item.id === orden.id
            )

        if (index === -1) {
            return
        }

        ordenes.value[index] =
            orden
    }

    /*
    |--------------------------------------------------------------------------
    | REFRESCAR UNA ORDEN
    |--------------------------------------------------------------------------
    */

    const refrescarOrden = async (
        ordenId: number
    ) => {

        const orden =
            await cargarOrden(
                ordenId
            )

        actualizarOrdenLocal(
            orden
        )

        return orden
    }
    const comenzarRuta = async (
        ordenId: number
    ) => {

        const { $api } = useNuxtApp()

        const { data } =
            await $api.post(
                `logistica/driver/ordenes-entrega/${ordenId}/comenzar-ruta`
            )

        return data
    }

    /*
|--------------------------------------------------------------------------
| REGISTRAR LLEGADA AL DESTINO
|--------------------------------------------------------------------------
*/

    const registrarLlegadaDestino = async (
        ordenId: number
    ) => {

        const { data } =
            await $api.post(
                `logistica/driver/ordenes-entrega/${ordenId}/llegada-destino`
            )

        return data
    }

    /*
|--------------------------------------------------------------------------
| FINALIZAR ENTREGA
|--------------------------------------------------------------------------
*/

    const finalizarEntrega = async (
        ordenId: number,
        comentarios?: string
    ) => {

        const { data } =
            await $api.post(
                `logistica/driver/ordenes-entrega/${ordenId}/finalizar-entrega`,
                {
                    comentarios:
                        comentarios?.trim() || null
                }
            )

        return data
    }

    return {
        ordenes,
        cargando,
        error,

        totalOrdenes,
        pendientesCarga,
        enRuta,
        enDestino,

        cargarOrdenes,
        cargarOrden,
        refrescarOrden,
        actualizarOrdenLocal,
        comenzarRuta,
        finalizarEntrega,
        registrarLlegadaDestino
    }
}
