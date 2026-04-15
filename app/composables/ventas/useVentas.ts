import {VentasService} from "@/services/ventas/ventas.service";
// @ts-ignore
import type {VentasResponse} from "@/types/response/ventas/VentasResponse";

export function useVentas() {
    const ventas = ref<VentasResponse[]>([])
    const loading = ref(false)
    const error = ref<string | null>(null)

    const fetchVentas = async () => {
        loading.value = true
        error.value = null

        try {
            ventas.value = await VentasService().getVentas()
        } catch (e: any) {
            error.value = e?.message ?? "Error al cargar ventas"
        } finally {
            loading.value = false
        }
    }

    return {
        ventas,
        loading,
        error,
        fetchVentas
    }
}
