// @ts-ignore
import { defineStore } from "pinia";
import type { TilkRegistrys, TilkPestanaStoreKey } from "@/types/storesRegistros/TilkRegistrys";
import { PerfilesService } from "@/services/ventas/perfiles.service";
import {AjustesService} from "@/services/ventas/ajustes.service";
import {useDireccionesStore} from "@/store/direcciones.store";
import {TraspasosService} from "~/services/sac/traspasos/traspasos.service";
import {MotocicletaService} from "~/services/ventas/motocicleta.service";
import {VentasService} from "~/services/ventas/ventas.service";
import {InventarioResponse} from "~/services/ventas/inventario.service";
import {useInventarioStore} from "~/store/inventario.store";
import {SdcV2Service} from "~/services/ventas/sdc.service";

type TilkTabState<T> = {
    data: T | null;
    loading: boolean;
    error: string | null;
    loaded: boolean;
    lastFetchAt: number | null;

    tabId?: string;
    key?: string;
    cacheId?: string;
};

type StateByCache = Record<string, TilkTabState<any>>;

const stableStringify = (obj: any)=> {
    if (obj == null) return "";
    if (typeof obj !== "object") return String(obj);

    const keys: string[] = [];
    JSON.stringify(obj, (k, v) => (keys.push(k), v));
    keys.sort();
    return JSON.stringify(obj, keys);
}

const makeCacheId = (tabId: string, key: string, payload: any) => {
    return `${tabId}::${key}::${stableStringify(payload)}`;
}

export const useTilkPestanasStore = defineStore("tilk_p_s", {
    state: () => ({
        byCache: {} as StateByCache,
    }),

    actions: {
        ensure<T>(cacheId: string, meta?: { tabId?: string; key?: string }): TilkTabState<T> {
            // @ts-ignore
            if (!this.byCache[cacheId]) {
                // @ts-ignore
                this.byCache[cacheId] = {
                    data: null,
                    loading: false,
                    error: null,
                    loaded: false,
                    lastFetchAt: null,
                    tabId: meta?.tabId,
                    key: meta?.key,
                    cacheId,
                };
            }
            // @ts-ignore
            return this.byCache[cacheId] as TilkTabState<T>;
        },

        async fetchData<K extends TilkPestanaStoreKey>(
            tabId: string,
            key: K,
            payload: TilkRegistrys[K]["payload"],
            opts?: { force?: boolean; ttlMs?: number }
        ): Promise<void> {
            const cacheId = makeCacheId(tabId, String(key), payload);
            const st = this.ensure<TilkRegistrys[K]["response"]>(cacheId, { tabId, key: String(key) });
            const ttlMs = opts?.ttlMs ?? 30_001;
            const Tforce = opts?.force ?? false;
            const now = Date.now();

            if (!Tforce) {
                if (st.loading) return;
                if (st.loaded && st.lastFetchAt && now - st.lastFetchAt < ttlMs) return;
            }

            st.loading = true;
            st.error = null;

            try {
                const handlers: {
                    [H in TilkPestanaStoreKey]: (
                        p: TilkRegistrys[H]["payload"]
                    ) => Promise<TilkRegistrys[H]["response"]>;
                } = {
                    perfiles: () => PerfilesService().getPerfiles(),
                    perfiles_id: (p) => PerfilesService().getPerfil(p.id),
                    ajustes: () => AjustesService().getAjustesCuentas(),
                    ajuste_id: (p) => AjustesService().getAjusteCuenta(p.id),
                    direcciones: () => useDireccionesStore().loadAllDirecciones(),
                    sac_traspasos: () => TraspasosService().getDataTraspasos(),
                    sac_traspaso_id: (p) => TraspasosService().getDataTraspaso(p.id),
                    inventario_moto: (p) => MotocicletaService().getDataMotocicleta(p.id),
                    inventario: () => useInventarioStore().getInventario(),
                    inventario_precio_articulo: (p) => useInventarioStore().getPrecioArticulo(p.id),
                    venta_id: (p:{id:string, token:string}) => VentasService().getVenta(p.id, p.token),
                    venta_historial: async ({ slug }) => {
                        const { $api2 } = useNuxtApp();
                        const { data } = await $api2.get<{ data: { recibos: TilkRegistrys['venta_historial']['response'] } }>(
                            'cuentas/' + encodeURIComponent(slug) + '/recibos',
                        );
                        return data.data.recibos;
                    },
                    venta_nueva_from_sdc_and_perfil: (p:{id_cliente:string, id_sdc:string, token:string}) => SdcV2Service().cargarSdcToVenta(p.id_cliente, p.id_sdc, p.token)
                };
                st.data = await handlers[key](payload as any);
                st.loaded = true;
                st.lastFetchAt = now;
            } catch (e: any) {
                st.error = e?.message ?? "Error al cargar los datos de esta pestaña";
            } finally {
                st.loading = false;
            }
        },

        getState<K extends TilkPestanaStoreKey>(
            tabId: string,
            key: K,
            payload: TilkRegistrys[K]["payload"]
        ): TilkTabState<TilkRegistrys[K]["response"]> {
            const cacheId = makeCacheId(tabId, String(key), payload);
            return this.ensure<TilkRegistrys[K]["response"]>(cacheId, { tabId, key: String(key) });
        },

        clearTab(tabId: string) {
            const prefix = `${tabId}::`;
            // @ts-ignore
            for (const cacheId of Object.keys(this.byCache)) {
                if (cacheId.startsWith(prefix)) { // @ts-ignore
                    delete this.byCache[cacheId];
                }
            }
        },

        // dentro de actions: { ... }
        setData<K extends TilkPestanaStoreKey>(
            tabId: string,
            key: K,
            payload: TilkRegistrys[K]["payload"],
            data: TilkRegistrys[K]["response"]
        ) {
            const cacheId = makeCacheId(tabId, String(key), payload);
            const st = this.ensure<TilkRegistrys[K]["response"]>(cacheId, { tabId, key: String(key) });

            st.data = data;
            st.loaded = true;
            st.error = null;
            st.lastFetchAt = Date.now();
        },

        patchData<K extends TilkPestanaStoreKey>(
            tabId: string,
            key: K,
            payload: TilkRegistrys[K]["payload"],
            partial: Partial<TilkRegistrys[K]["response"]>
        ) {
            const cacheId = makeCacheId(tabId, String(key), payload);
            const st = this.ensure<any>(cacheId, { tabId, key: String(key) });

            if (st.data && typeof st.data === "object") {
                st.data = { ...st.data, ...partial };
            } else {
                st.data = partial;
            }

            st.loaded = true;
            st.error = null;
            st.lastFetchAt = Date.now();
        },


        clearAll() {
            // @ts-ignore
            this.byCache = {};
        },
    },
});
