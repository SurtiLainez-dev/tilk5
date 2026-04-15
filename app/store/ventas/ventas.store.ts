import { defineStore } from "pinia";
import { VentasService } from "@/services/ventas/ventas.service";
import type {VentasResponse} from "@/types/response/ventas/VentasReponse";

type VentasTabState = {
  data: VentasResponse[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  lastFetchAt: number | null;
};

type StateByTab = Record<string, VentasTabState>;

export const useVentasStore = defineStore("ventas", {
  state: () => ({
    byTab: {} as StateByTab,
  }),

  actions: {
    ensure(tabId: string): VentasTabState {
      if (!this.byTab[tabId]) {
        this.byTab[tabId] = {
          data: [],
          loading: false,
          error: null,
          loaded: false,
          lastFetchAt: null,
        };
      }
      return this.byTab[tabId];
    },

    async fetch(tabId: string, opts?: { force?: boolean; ttlMs?: number }) {
      const st = this.ensure(tabId);

      const force = opts?.force ?? false;
      const ttlMs = opts?.ttlMs ?? 30_000; // cache 30s (ajusta)
      const now = Date.now();

      // evita llamadas repetidas
      if (!force) {
        if (st.loading) return;
        if (st.loaded && st.lastFetchAt && now - st.lastFetchAt < ttlMs) return;
      }

      st.loading = true;
      st.error = null;

      try {
        // 👇 aquí pega a tu API
        st.data = await VentasService().getVentas();
        st.loaded = true;
        st.lastFetchAt = now;
      } catch (e: any) {
        st.error = e?.message ?? "Error al cargar ventas";
      } finally {
        st.loading = false;
      }
    },

    clear(tabId: string) {
      delete this.byTab[tabId];
    },

    clearAll() {
      this.byTab = {};
    },
  },
});
