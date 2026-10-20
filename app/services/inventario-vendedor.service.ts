
import { useNuxtApp } from '#app'
import { InventarioRoutes } from '@apptypes/routes/inventario'

import type {
    FiltrosInventario,
    RespuestaApi,
    RespuestaCatalogo,
    OpcionesFiltrosInventario,
    DetalleInventario
} from '@apptypes/response/inventario/inventario-vendedor'

function parametrosCatalogo(filtros: FiltrosInventario) {
    const params: Record<string, string | number> = {
        page: filtros.page,
        per_page: filtros.per_page,
        orden: filtros.orden,
        disponibilidad: filtros.disponibilidad
    }

    if (filtros.buscar?.trim()) {
        params.buscar = filtros.buscar.trim()
    }

    if (filtros.marca_id) {
        params.marca_id = filtros.marca_id
    }

    if (filtros.familia_id) {
        params.familia_id = filtros.familia_id
    }

    if (filtros.sub_familia_id) {
        params.sub_familia_id = filtros.sub_familia_id
    }

    if (filtros.sucursal_id) {
        params.sucursal_id = filtros.sucursal_id
    }

    if (filtros.promocion) {
        params.promocion = 1
    }

    if (filtros.precio_min !== null) {
        params.precio_min = filtros.precio_min
    }

    if (filtros.precio_max !== null) {
        params.precio_max = filtros.precio_max
    }

    return params
}

export function inventarioVendedorService() {
    const { $api } = useNuxtApp()

    async function filtros(): Promise<OpcionesFiltrosInventario> {
        const { data } = await $api.get<
            RespuestaApi<OpcionesFiltrosInventario>
        >(InventarioRoutes.inventario_filtros())

        return data.data
    }

    async function catalogo(
        filtrosInventario: FiltrosInventario
    ): Promise<RespuestaCatalogo> {
        const { data } = await $api.get<RespuestaCatalogo>(
            InventarioRoutes.inventario_catalogo(),
            {
                params: parametrosCatalogo(filtrosInventario)
            }
        )

        return data
    }

    async function articulo(
        slug: string,
        sucursalId?: number | null,
        tipoCliente?: string
    ): Promise<DetalleInventario> {
        const params: Record<string, string | number> = {}

        if (sucursalId) {
            params.sucursal_id = sucursalId
        }

        if (tipoCliente) {
            params.tipo_cliente = tipoCliente
        }

        const { data } = await $api.get<
            RespuestaApi<DetalleInventario>
        >(
            InventarioRoutes.inventario_articulo(slug),
            { params }
        )

        return data.data
    }

    return {
        filtros,
        catalogo,
        articulo
    }
}
