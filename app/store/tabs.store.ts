import { defineStore } from "pinia";
import { useVentasStore } from "@/store/ventas/ventas.store";

export type AppKey =
    | "welcome"
    | "tilk"
    | "drive"
    | "sac"
    | "chat"
    | "cash"
    | "contabilidad"
    | "coleccion"
    | "coleccion_admin"
    | "coleccion_ciclo"
    | "auditoria"
    | "auditoria_caja_chica"
    | "direcciones"
    | "tk"
    | "notificaciones"
    | "logistica_admin"
    | "traslado_nuevo"
    | "logistica"
    | "logistica_driver"
    | "settings";

export type Tab = {
    id: string;
    appKey: AppKey;
    title: string;
    icon?: string;
    params?: Record<string, any>;
    closable?: boolean;
    keepAlive?: boolean;
};

// @ts-ignore
// @ts-ignore
export const useTabsStore = defineStore("tabs", {
    state: () => ({
        tabs: [] as Tab[],
        activeId: "" as string,

        // ✅ contador SOLO para tilk
        _tilkSeq: 0,

        _onClosed: [] as Array<(tab: Tab) => void>,
    }),

    getters: {
        activeTab(state): Tab | null {
            return state.tabs.find(t => t.id === state.activeId) ?? null;
        },
        keepAliveNames(state): string[] {
            return state.tabs
                .filter(t => t.keepAlive !== false)
                .map(t => `TabView:${t.id}`);
        },
    },

    actions: {
        // ✅ genera ids solo para tilk: tilk-1, tilk-2...
        nextTilkId() {
            this._tilkSeq += 1;
            return `tilk-${this._tilkSeq}`;
        },

        setTabPath(tabId: string, path: string) {
            const t = this.tabs.find(x => x.id === tabId);
            if (!t) return;
            t.params = { ...(t.params ?? {}), path };
        },

        initDefault() {
            if (this.tabs.length) return;

            const t: Tab = {
                id: "welcome-1",
                appKey: "welcome",
                title: "Inicio",
                icon: "mdi-home",
                closable: false,
                keepAlive: true,
                params: { path: "/inicio" },
            };

            this.tabs = [t];
            this.activeId = t.id;
        },


        openTab(payload: Omit<Tab, "id"> & { id?: string }, opts?: { focus?: boolean }) {
            const focus = opts?.focus ?? true;

            if ((payload.appKey === "coleccion_ciclo" || payload.appKey === "auditoria_caja_chica") && payload.id && this.tabs.some(t => t.id === payload.id)) {
                if (focus) this.activeId = payload.id;
                return payload.id;
            }
            if (payload.appKey !== "traslado_nuevo" && payload.appKey !== "tilk" && payload.appKey !== "coleccion_ciclo" && payload.appKey !== "auditoria_caja_chica") {
                const found = this.tabs.find(t => t.appKey === payload.appKey);

                if (found) {
                    // si te mandan params nuevos, opcionalmente los mezclamos
                    if (payload.params) {
                        found.params = { ...(found.params ?? {}), ...(payload.params ?? {}) };
                    }
                    if (payload.title) found.title = payload.title;
                    if (payload.icon) found.icon = payload.icon;

                    if (focus) this.activeId = found.id;
                    return found.id;
                }
            }

            // aca es multi pestanas solo con tlk
            const id =
                payload.id ??
                (payload.appKey === "tilk" ? this.nextTilkId() : `${payload.appKey}-1`);


            const tab: Tab = {
                id,
                appKey: payload.appKey,
                title: payload.title,
                icon: payload.icon,
                params: payload.params ?? {},
                closable: payload.closable ?? true,
                keepAlive: payload.keepAlive ?? true,
            };

            this.tabs.push(tab);
            if (focus) this.activeId = id;
            return id;
        },

        setActive(id: string) {
            console.log("dentro de setActive")
            console.log(id)
            if (this.tabs.some(t => t.id === id)) this.activeId = id;
        },

        closeTab(id: string) {
            const idx = this.tabs.findIndex(t => t.id === id);
            if (idx < 0) return;

            const tab = this.tabs[idx];
            if (tab.closable === false) return;

            this._emitTabClosed(tab);
            this.tabs.splice(idx, 1);

            if (this.activeId === id) {
                const next = this.tabs[idx] ?? this.tabs[idx - 1] ?? this.tabs[0];
                this.activeId = next?.id ?? "";
            }
        },

        onTabClosed(cb: (tab: Tab) => void) {
            useVentasStore().clear()

            this._onClosed.push(cb);
            return () => {
                const i = this._onClosed.indexOf(cb);
                if (i >= 0) this._onClosed.splice(i, 1);
            };
        },

        _emitTabClosed(tab: Tab) {
            this._onClosed.forEach(fn => fn(tab));
        },
        updateTitle(tabId: string, title: string) {
            const t = this.tabs.find(x => x.id === tabId);
            if (!t) return;
            t.title = title;
        },

    },
});
