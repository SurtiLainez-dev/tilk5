import { computed, ref } from 'vue';

import {
    CajaVentaContadoCarritosService,
    type VentaContadoCarritoDetalle,
    type GuardarLineaContadoPayload,
} from '@app/services/caja/venta-contado/caja-venta-contado-carritos.service';

export interface LineaTemporalContado {
    articulo_slug: string;
    tk2_precio_id: string;
    nombre_articulo: string;
    modelo: string | null;
    cantidad: number;
    stock_disponible: number;
    precio_contado: number;
}

export const useVentaContadoCarritoTemporal = () => {
    const service = CajaVentaContadoCarritosService();

    const clienteSlug = ref<string | null>(null);
    const carritoSlug = ref<string | null>(null);
    const nombreCarrito = ref('');
    const lineas = ref<LineaTemporalContado[]>([]);
    const guardando = ref(false);
    const error = ref<string | null>(null);

    const subtotal = computed(() =>
        Math.round(
            lineas.value.reduce(
                (total, linea) =>
                    total + linea.precio_contado * linea.cantidad,
                0,
            ) * 100,
        ) / 100,
    );

    const cantidadArticulos = computed(() =>
        lineas.value.reduce(
            (total, linea) => total + linea.cantidad,
            0,
        ),
    );

    const iniciarNuevo = (slugCliente: string) => {
        clienteSlug.value = slugCliente;
        carritoSlug.value = null;
        nombreCarrito.value = '';
        lineas.value = [];
        error.value = null;
    };

    const cargarExistente = (
        detalle: VentaContadoCarritoDetalle,
    ) => {
        clienteSlug.value = detalle.cliente.slug;
        carritoSlug.value = detalle.slug;
        nombreCarrito.value = detalle.nombre;

        lineas.value = detalle.articulos.map((articulo) => ({
            articulo_slug: articulo.articulo_slug,
            tk2_precio_id: String(articulo.tk2_precio_id ?? ''),
            nombre_articulo: articulo.nombre_articulo,
            modelo: articulo.modelo,
            cantidad: articulo.cantidad,
            stock_disponible: 0,
            precio_contado: articulo.precio_contado,
        }));

        error.value = null;
    };

    const actualizarDisponibilidad = (
        articuloSlug: string,
        stockDisponible: number,
    ) => {
        for (const linea of lineas.value) {
            if (linea.articulo_slug === articuloSlug) {
                linea.stock_disponible = stockDisponible;
            }
        }
    };

    const agregar = (
        articulo: Omit<LineaTemporalContado, 'cantidad'>,
    ): boolean => {
        error.value = null;

        if (!articulo.tk2_precio_id) {
            error.value = 'El artículo no tiene un precio válido.';
            return false;
        }

        const existente = lineas.value.find(
            (linea) =>
                linea.articulo_slug === articulo.articulo_slug,
        );

        if (existente) {
            if (
                existente.tk2_precio_id !==
                articulo.tk2_precio_id
            ) {
                error.value =
                    'El artículo ya está agregado con otro precio.';
                return false;
            }

            if (
                existente.cantidad + 1 >
                articulo.stock_disponible
            ) {
                error.value =
                    'No hay suficientes unidades disponibles.';
                return false;
            }

            existente.stock_disponible =
                articulo.stock_disponible;
            existente.cantidad += 1;

            return true;
        }

        if (articulo.stock_disponible < 1) {
            error.value = 'El artículo no tiene existencias.';
            return false;
        }

        lineas.value.push({
            ...articulo,
            cantidad: 1,
        });

        return true;
    };

    const disminuir = (articuloSlug: string) => {
        const indice = lineas.value.findIndex(
            (linea) => linea.articulo_slug === articuloSlug,
        );

        if (indice === -1) return;

        const linea = lineas.value[indice];

        if (linea.cantidad > 1) {
            linea.cantidad -= 1;
        } else {
            lineas.value.splice(indice, 1);
        }
    };

    const quitar = (articuloSlug: string) => {
        lineas.value = lineas.value.filter(
            (linea) => linea.articulo_slug !== articuloSlug,
        );
    };

    const guardar = async ():
        Promise<VentaContadoCarritoDetalle | null> => {
        error.value = null;

        if (!clienteSlug.value) {
            error.value = 'Selecciona un cliente.';
            return null;
        }

        if (!lineas.value.length) {
            error.value = 'Agrega al menos un artículo.';
            return null;
        }

        if (guardando.value) return null;

        guardando.value = true;

        try {
            const articulos: GuardarLineaContadoPayload[] =
                lineas.value.map((linea) => ({
                    articulo_slug: linea.articulo_slug,
                    tk2_precio_id: linea.tk2_precio_id,
                    cantidad: linea.cantidad,
                }));

            const detalle = await service.guardarContado({
                cliente_slug: clienteSlug.value,
                carrito_slug: carritoSlug.value,
                nombre: nombreCarrito.value || undefined,
                articulos,
            });

            carritoSlug.value = detalle.slug;
            nombreCarrito.value = detalle.nombre;

            return detalle;
        } catch (err: unknown) {
            error.value = service.obtenerMensajeError(err);
            return null;
        } finally {
            guardando.value = false;
        }
    };

    return {
        clienteSlug,
        carritoSlug,
        nombreCarrito,
        lineas,
        guardando,
        error,
        subtotal,
        cantidadArticulos,
        iniciarNuevo,
        cargarExistente,
        actualizarDisponibilidad,
        agregar,
        disminuir,
        quitar,
        guardar,
    };
};
