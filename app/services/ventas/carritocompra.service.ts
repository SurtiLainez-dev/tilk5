import {useUiStore} from "~/store/ui";
import {VentasRoutes} from "@apptypes/routes/ventas";
import {CarritoCompraType} from "@apptypes/api/cliente/CarritoCompraType";


export const CarritoCompraService = () => {
    const {$api} = useNuxtApp();
    const useUi = useUiStore();
    const CARRITOS = ref<CarritoCompraType>()
    const guardarCarrito = async (payload: GuardarCarritoPayload) => {
        const ruta = VentasRoutes.carrtito_compra;
        useUi.setLoadGlobal(true);
        try {
            // @ts-ignore
            const {data} = await $api.post(ruta, {
                nombre: payload.nombre,
                cliente_id: payload.cliente_id,
                articulo_id: payload.articulo_id,
                sucursal_id: payload.sucursal_id ?? null,
                cantidad: payload.cantidad ?? 1,
            });
            return data;
        } catch (error: any) {
            useUi.notify('Hubo un error al crear el carrtio','error')
            console.error("Error guardando carrito:", error);
            throw error;
        } finally {
            useUi.setLoadGlobal(false);
        }
    }

    const getCarritoCompra = async (slug: string)=>{
        const ruta = VentasRoutes.carrtito_compra+'/'+slug;
        useUi.setLoadGlobal(true);
        try {
            // @ts-ignore
            const {data} = await $api.get(ruta);
            CARRITOS.value = data.carritos ?? [];
        } catch (error: any) {
            useUi.notify('Hubo un error al cargar el carrito de carrtio','error')
            throw error;
        } finally {
            useUi.setLoadGlobal(false);
        }
    }

    const actualizarNombreCarrito = async (payload: {
        carrito_id: number;
        nombre: string;
    }) => {
        const ruta = `${VentasRoutes.carrtito_compra}/${payload.carrito_id}/nombre`;

        useUi.setLoadGlobal(true);

        try {
            // @ts-ignore
            const { data } = await $api.put(ruta, {
                nombre: payload.nombre,
            });

            return data;
        } catch (error: any) {
            useUi.notify("Hubo un error al actualizar el nombre del carrito", "error");
            throw error;
        } finally {
            useUi.setLoadGlobal(false);
        }
    };

    const agregarArticuloCarrito = async (payload: {
        carrito_id: number;
        articulo_id: number;
        cantidad?: number;
    }) => {
        const ruta = `${VentasRoutes.carrtito_compra}/${payload.carrito_id}/articulos`;

        useUi.setLoadGlobal(true);

        try {
            // @ts-ignore
            const { data } = await $api.post(ruta, {
                articulo_id: payload.articulo_id,
                cantidad: payload.cantidad ?? 1,
            });

            return data;
        } catch (error: any) {
            useUi.notify("Hubo un error al agregar el artículo al carrito", "error");
            throw error;
        } finally {
            useUi.setLoadGlobal(false);
        }
    };

    return{
        guardarCarrito,
        getCarritoCompra,
        actualizarNombreCarrito,
        agregarArticuloCarrito,
        CARRITOS
    }
}


type GuardarCarritoPayload = {
    nombre: string;
    cliente_id: number;
    articulo_id: number;
    sucursal_id?: number | null;
    cantidad?: number;
};
