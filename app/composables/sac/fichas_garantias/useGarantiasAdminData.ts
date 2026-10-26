
import { ref } from 'vue'
import {
    FichasGarantiasService,
    type FiltrosAdministrableGarantias
} from '~/services/sac/fichas_garantias.service'

export function useGarantiasAdminData() {
    const service = FichasGarantiasService()

    const fichas = ref<any[]>([])
    const cargando = ref(false)
    const error = ref('')

    const pagina = ref(1)
    const porPagina = ref(50)
    const total = ref(0)
    const totalPaginas = ref(1)

    // Incluye el nuevo filtro múltiple de estados
    // sin modificar los filtros anteriores.
    type FiltrosGarantias = FiltrosAdministrableGarantias & {
        estados?: string[]
    }

    const cargarFichas = async (
        filtros: FiltrosGarantias = {}
    ) => {
        cargando.value = true
        error.value = ''

        try {
            const respuesta =
                await service.getListadoAdministrableFichasGarantias({
                    page: pagina.value,
                    per_page: porPagina.value,
                    ordenar_por: 'created_at',
                    orden: 'desc',
                    ...filtros
                })

            if (!respuesta.ok) {
                throw new Error(
                    respuesta.message || 'Error al obtener las fichas'
                )
            }

            fichas.value = Array.isArray(respuesta.data)
                ? respuesta.data
                : []

            const paginacion = (respuesta as any).pagination

            total.value = Number(
                paginacion?.total ?? fichas.value.length
            )

            totalPaginas.value = Number(
                paginacion?.last_page ?? 1
            )

        } catch (e: any) {
            console.error('Error cargando fichas:', e)

            error.value =
                e?.response?.data?.message ||
                e?.message ||
                'No se pudieron cargar las fichas'

            fichas.value = []
            total.value = 0
            totalPaginas.value = 1

        } finally {
            cargando.value = false
        }
    }

    return {
        fichas,
        cargando,
        error,
        pagina,
        porPagina,
        total,
        totalPaginas,
        cargarFichas
    }
}
