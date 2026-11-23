
export interface ArticuloRegaliaInventario {
    slug: string;
    nombre_articulo: string;
    modelo: string | null;
    codigo_sistema: string;
    codigo_barras: string | null;
    stock_actual: number;
    es_motocicleta: boolean;
    permite_venta_caja: boolean;
    precio: unknown | null;
    promociones: unknown[];
}

interface RespuestaInventario {
    success: boolean;
    data: ArticuloRegaliaInventario[];
    message?: string;
}

export const InventarioRegaliasService = () => {
    const { $api2 } = useNuxtApp();

    const buscarPorSucursal = async (sucursalId: number | string): Promise<ArticuloRegaliaInventario[]> => {
        if (!sucursalId || !/^\d+$/.test(String(sucursalId))) throw new Error('ID de sucursal inválido.');

        const { data } = await $api2.get<RespuestaInventario>(
            `/inventario/stock_x_sucursal/${sucursalId}`
        );

        if (!data.success) throw new Error(data.message || 'No se pudo consultar el inventario.');

        return Array.isArray(data.data) ? data.data : [];
    };

    return { buscarPorSucursal };
};
