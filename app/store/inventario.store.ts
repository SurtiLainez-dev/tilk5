// @ts-ignore
import { defineStore } from "pinia";
import type {GetInventarioType} from "@apptypes/api/inventario/ArticuloType";
import {InventarioService} from "@/services/ventas/inventario.service";
import {InventarioResponse} from "@app/services/ventas/inventario.service";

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
        }
    }
})
