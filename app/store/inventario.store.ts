// @ts-ignore
import { defineStore } from "pinia";
import type {GetInventarioType} from "@apptypes/api/inventario/ArticuloType";
import {InventarioService} from "@/services/ventas/inventario.service";
import {InventarioResponse} from "@app/services/ventas/inventario.service";
import {InventarioRoutes} from "@apptypes/routes/inventario";
import {Tk2PrecioArticuloResponse} from "@apptypes/api/inventario/ArticuloType";

const {$api} = useNuxtApp();
export const useInventarioStore = defineStore("inventario",{
    state:() =>({
        INVENTARIO: [] as GetInventarioType[]
    }),

    actions:{
        async getInventario(){
            const service = InventarioService();
            const data:InventarioResponse = await service.getInventario();
            // @ts-ignore
            this.INVENTARIO = data.data.inventario
        },
        async getPrecioArticulo(cod: string) {
            const { $api } = useNuxtApp();
            const ruta = InventarioRoutes.inventario_precio_articulo_id(cod);

            console.log("GET PRECIO ARTICULO RUTA:", ruta);

            // @ts-ignore
            const { data } = await $api.get<Tk2PrecioArticuloResponse>(ruta);

            console.log("GET PRECIO ARTICULO DATA:", data);

            return data;
        },
        async storePrecio(cod: string, payload: any) {
            const ruta = InventarioRoutes.inventario_precio_articulo_id(cod)
            const { $api } = useNuxtApp()
            // @ts-ignore
            const data = await $api.post(ruta, payload)
            return data
        },
        async storePrecioPlan(cod: string, payload: any) {
            const ruta = InventarioRoutes.inventario_precio_articulo_plan(cod);
            const { $api } = useNuxtApp()
            // @ts-ignore
            const data = await $api.post(ruta, payload)
            return data
        },
        async desactivarPrecioPlan(planId: number) {
            const { $api } = useNuxtApp()
            const ruta = InventarioRoutes.inventario_precio_plan_desactivar()
            // @ts-ignore
            const data = await $api.post(ruta, {
                plan_id: planId,
            })
            return data
        },
        async historialPrecioArticulo(cod: string) {
            const { $api } = useNuxtApp()
            const ruta = InventarioRoutes.inventario_precio_articulo_historial_id(cod)
            // @ts-ignore
            const { data } = await $api.get(ruta)
            return data
        },
        async getPlanesArticulo(cod: string){
            const { $api } = useNuxtApp()
            const ruta = InventarioRoutes.inveentario_planes_articulo(cod)
            // @ts-ignore
            const { data } = await $api.get(ruta)
            return data
        },
        async getPlanesPrecioContados() {
            const { $api } = useNuxtApp()
            const ruta = InventarioRoutes.inventario_plane_impresion_precio_contados()
            // @ts-ignore
            const { data } = await $api.get(ruta)
            return data
        },
        async getPlanesPromoContado() {
            const { $api } = useNuxtApp()
            const ruta = InventarioRoutes.inventario_plane_impresion_promo_contado()
            // @ts-ignore
            const { data } = await $api.get(ruta)
            return data
        },

    }
})
