
import type { AxiosError } from 'axios';

import { CajaService } from '@app/services/caja/caja.service';

export interface VentaContadoCarritoAbierto {
    slug: string;
    nombre: string;
    estado: string;
    tipo: string;
    subtotal: number;
    descuento: number;
    total_neto: number;
    cantidad_lineas: number;
    created_at: string;
    updated_at: string;
}

export interface VentaContadoCarritoMotocicleta {
    placa?: string | null;
    motor: string;
    chasis: string;
    cilindraje: string;
    anio: string;
    color: string;
    facturado?: number | null;
}

export interface VentaContadoCarritoRemisionArticulo {
    slug?: string | null;
    serie_fabricante?: string | null;
    motocicleta?: VentaContadoCarritoMotocicleta | null;
}
export interface VentaContadoCarritoPlan {
    slug: string;
    nombre: string | null;
    tipo_venta: string | null;
    tipo_calculo: string | null;
    precio_final: number;
}
export interface VentaContadoCarritoArticulo {
    linea_id?: number;
    articulo_slug: string;
    tk2_precio_id: string | number | null;
    tk2_precio_plan_id?: string | number | null;

    plan_slug?: string | null;
    plan?: VentaContadoCarritoPlan | null;

    nombre_articulo: string;
    modelo: string | null;
    codigo_sistema: string | null;

    es_motocicleta: boolean;
    tiene_serie?: boolean;
    requiere_vinculacion?: boolean;
    remision_articulo?: VentaContadoCarritoRemisionArticulo | null;
    regalias?: Record<string, unknown>[];

    cantidad: number;
    precio_contado: number;
    precio_final: number;
    subtotal: number;
    descuento: number;
    descuento_monto?: number;
    descuento_porcentaje?: number;
    total: number;
    tipo_linea: string | null;
    comentario: string | null;
}

export interface VentaContadoCarritoDetalle {
    slug: string;
    nombre: string;
    estado?: string;
    tipo?: string;
    cliente: {
        slug: string;
        nombre_completo: string;
    };
    subtotal: number;
    descuento: number;
    total_neto: number;
    cantidad_lineas?: number;
    cantidad_articulos?: number;
    articulos: VentaContadoCarritoArticulo[];
    regalias?: Record<string, unknown>[];
}

export interface AgregarArticuloContadoPayload {
    articulo_slug: string;
    tk2_precio_id: string;
}

interface GuardarLineaContadoPayload {
    articulo_slug: string;
    tk2_precio_id: string;
    cantidad: number;
    plan_slug: string | null;
}

export interface GuardarCarritoContadoPayload {
    cliente_slug: string;
    carrito_slug?: string | null;
    nombre?: string;
    articulos: GuardarLineaContadoPayload[];
}

interface RespuestaCarritos {
    success: boolean;
    message: string;
    tiene_carritos_abiertos: boolean;
    requiere_confirmacion: boolean;
    data: VentaContadoCarritoAbierto[];
}

interface RespuestaDetalle {
    success: boolean;
    message?: string;
    data: VentaContadoCarritoDetalle;
}

interface RespuestaOperacion {
    success: boolean;
    message: string;
    data: VentaContadoCarritoDetalle;
}

interface RespuestaError {
    message?: string | string[];
    msg?: string;
    error?: string;
}

export const CajaVentaContadoCarritosService = () => {
    const { $api2 } = useNuxtApp();
    const cajaService = CajaService();

    const headers = () => cajaService.headersSesionCaja();

    const buscarAbiertos = async (
        clienteSlug: string,
    ): Promise<VentaContadoCarritoAbierto[]> => {
        const { data } = await $api2.get<RespuestaCarritos>(
            `/carritos/cliente/${encodeURIComponent(clienteSlug)}/abiertos`,
            { headers: headers() },
        );

        if (!data?.success || !Array.isArray(data.data)) {
            throw new Error(
                data?.message ||
                'No fue posible consultar los carritos.',
            );
        }

        return data.data;
    };

    const obtenerDetalle = async (
        carritoSlug: string,
    ): Promise<VentaContadoCarritoDetalle> => {
        const { data } = await $api2.get<RespuestaDetalle>(
            `/carritos/${encodeURIComponent(carritoSlug)}`,
            {
                headers: headers(),
            },
        );

        if (!data?.success || !data.data) {
            throw new Error(
                data?.message ||
                'No fue posible obtener el carrito.',
            );
        }

        const detalle = data.data;

        if (!Array.isArray(detalle.articulos)) {
            throw new Error(
                'El carrito no contiene una lista válida de artículos.',
            );
        }

        return {
            ...detalle,

            regalias: Array.isArray(detalle.regalias)
                ? detalle.regalias
                : [],

            articulos: detalle.articulos.map((articulo) => ({
                ...articulo,

                es_motocicleta:
                    articulo.es_motocicleta === true,

                tiene_serie:
                    articulo.es_motocicleta === true ||
                    articulo.tiene_serie === true,

                requiere_vinculacion:
                    articulo.requiere_vinculacion === true,

                remision_articulo:
                    articulo.remision_articulo ?? null,

                regalias:
                    Array.isArray(articulo.regalias)
                        ? articulo.regalias
                        : [],
            })),
        };
    };

    const guardarContado = async (
        payload: GuardarCarritoContadoPayload,
    ): Promise<VentaContadoCarritoDetalle> => {
        const { data } = await $api2.post<RespuestaOperacion>(
            '/carritos/guardar-contado',
            payload,
            { headers: headers() },
        );

        if (!data?.success || !data.data) {
            throw new Error(
                data?.message ||
                'No fue posible guardar el carrito.',
            );
        }

        return data.data;
    };

    // Se conserva para otros consumidores del servicio.
    // La venta temporal NO debe llamarlo al agregar artículos.
    const agregarArticulo = async (
        carritoSlug: string,
        payload: AgregarArticuloContadoPayload,
    ): Promise<VentaContadoCarritoDetalle> => {
        const { data } = await $api2.post<RespuestaOperacion>(
            `/carritos/${encodeURIComponent(carritoSlug)}/articulos`,
            payload,
            { headers: headers() },
        );

        if (!data?.success || !data.data) {
            throw new Error(
                data?.message ||
                'No fue posible agregar el artículo.',
            );
        }

        return data.data;
    };

    // Esta operación elimina una línea completa en el backend.
    // La venta temporal debe modificar su estado local.
    const eliminarArticulo = async (
        carritoSlug: string,
        articuloSlug: string,
        precioId: string,
    ): Promise<VentaContadoCarritoDetalle> => {
        const { data } = await $api2.delete<RespuestaOperacion>(
            `/carritos/${encodeURIComponent(carritoSlug)}/articulos/${encodeURIComponent(articuloSlug)}/precio/${encodeURIComponent(precioId)}`,
            { headers: headers() },
        );

        if (!data?.success || !data.data) {
            throw new Error(
                data?.message ||
                'No fue posible eliminar el artículo.',
            );
        }

        return data.data;
    };

    const obtenerMensajeError = (error: unknown): string => {
        const axiosError = error as AxiosError<RespuestaError>;
        const respuesta = axiosError.response?.data;

        const mensaje = Array.isArray(respuesta?.message)
            ? respuesta.message.join(', ')
            : respuesta?.message ||
            respuesta?.msg ||
            respuesta?.error;

        if (mensaje) return mensaje;

        if (axiosError.response?.status === 401) {
            return 'La sesión de Caja ha expirado.';
        }

        if (axiosError.response?.status === 403) {
            return 'No tienes autorización para modificar este carrito.';
        }

        if (axiosError.response?.status === 404) {
            return 'No se encontró el carrito o artículo solicitado.';
        }

        if (axiosError.response?.status === 409) {
            return 'El artículo tiene un conflicto de precio, cantidad o disponibilidad.';
        }

        if (error instanceof Error) return error.message;

        return 'No fue posible realizar la operación del carrito.';
    };

    return {
        buscarAbiertos,
        obtenerDetalle,
        guardarContado,
        agregarArticulo,
        eliminarArticulo,
        obtenerMensajeError,
    };
};
