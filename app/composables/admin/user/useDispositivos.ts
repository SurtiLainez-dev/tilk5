
import { computed, ref } from 'vue'

import {
    useDispositivosService,
    type Dispositivo,
    type DispositivoDetalle,
    type EstadoDispositivo,
    type ResumenDispositivos
} from '~/services/admin/user/dispositivos.service'

const resumenInicial = (): ResumenDispositivos => ({
    total: 0,
    detectados: 0,
    pendientes: 0,
    autorizados: 0,
    suspendidos: 0,
    revocados: 0
})

export const useDispositivos = () => {
    const service = useDispositivosService()

    const dispositivos = ref<Dispositivo[]>([])
    const resumen = ref<ResumenDispositivos>(resumenInicial())

    const buscar = ref('')
    const estado = ref<EstadoDispositivo | null>(null)
    const pagina = ref(1)
    const totalPaginas = ref(1)
    const total = ref(0)

    const cargando = ref(false)
    const cargandoDetalle = ref(false)
    const error = ref('')

    const drawer = ref(false)
    const seleccionado = ref<Dispositivo | null>(null)
    const detalle = ref<DispositivoDetalle | null>(null)

    const hayDispositivos = computed(
        () => dispositivos.value.length > 0
    )

    const cargar = async () => {
        cargando.value = true
        error.value = ''

        try {
            const resultado = await service.listar({
                buscar: buscar.value,
                estado: estado.value,
                page: pagina.value,
                per_page: 20
            })

            dispositivos.value = resultado.dispositivos || []
            resumen.value = resultado.resumen || resumenInicial()
            total.value = resultado.total || 0
            totalPaginas.value = resultado.last_page || 1
        } catch (e: any) {
            error.value =
                e?.response?.data?.message ||
                e?.message ||
                'No se pudieron cargar los dispositivos'
        } finally {
            cargando.value = false
        }
    }

    const cargarDetalle = async (uuid: string) => {
        cargandoDetalle.value = true
        detalle.value = null

        try {
            detalle.value = await service.obtener(uuid)
        } catch (e: any) {
            error.value =
                e?.response?.data?.message ||
                e?.message ||
                'No se pudo cargar el detalle'
        } finally {
            cargandoDetalle.value = false
        }
    }

    const abrir = (dispositivo: Dispositivo) => {
        seleccionado.value = dispositivo
        detalle.value = null
        drawer.value = true
    }

    const cerrar = () => {
        drawer.value = false
    }

    const limpiarSeleccion = () => {
        seleccionado.value = null
        detalle.value = null
    }

    const cambiarFiltro = async (
        nuevoEstado: EstadoDispositivo | null
    ) => {
        estado.value = nuevoEstado
        pagina.value = 1
        await cargar()
    }

    const cambiarPagina = async (nuevaPagina: number) => {
        pagina.value = nuevaPagina
        await cargar()
    }

    return {
        dispositivos,
        resumen,
        buscar,
        estado,
        pagina,
        totalPaginas,
        total,
        cargando,
        cargandoDetalle,
        error,
        drawer,
        seleccionado,
        detalle,
        hayDispositivos,
        cargar,
        cargarDetalle,
        abrir,
        cerrar,
        limpiarSeleccion,
        cambiarFiltro,
        cambiarPagina
    }
}
