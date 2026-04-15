// @ts-ignore
import { defineStore } from "pinia";
import { SucursalesService } from "@/services/ventas/sucursales.service";
import type {SucursalType} from "@/types/api/SucursalType";

export const useSucursalStore = defineStore("sucursales", {
    state: () => ({
        sucursales: [] as SucursalType[]
    }),

    actions: {
        async fetchSucursales() {
            const service = SucursalesService();
            const {data} = await service.getSucursales();
            // @ts-ignore
            this.sucursales = data.suc
        },

        getSucursalById(id:number|null):SucursalType | null{
            if (!id) return null;

            // @ts-ignore
            let sucursal:SucursalType = this.sucursales.find((suc:SucursalType)=>suc.id === id)
            if (sucursal) return sucursal
            else return null;
        }
    },
});
