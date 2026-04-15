import {defineStore} from "pinia"
import type {DataClientesReponse} from "@/types/response/ventas/ClientesReponse";

type VentasTabState = {
    data: DataClientesReponse;
    loading: boolean;
    error: string | null;
    loaded: boolean;
    lastFetchAt: number | null;
};

type StateByTab = Record<string, VentasTabState>;

export const usePerfilesStore = defineStore("perfiles",{

})
