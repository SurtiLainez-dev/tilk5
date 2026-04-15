// src/stores/tabState.store.ts
import { defineStore } from "pinia";

type TabState = Record<string, any>;

export const useTabStateStore = defineStore("tabState", {
    state: () => ({
        byTab: {} as Record<string, TabState>,
    }),

    actions: {
        ensure(tabId: string) {
            if (!this.byTab[tabId]) this.byTab[tabId] = {};
            return this.byTab[tabId];
        },

        set(tabId: string, key: string, value: any) {
            const st = this.ensure(tabId);
            st[key] = value;
        },

        get<T = any>(tabId: string, key: string, fallback?: T): T {
            const st = this.byTab[tabId];
            if (!st) return fallback as T;
            return (st[key] ?? fallback) as T;
        },

        clear(tabId: string) {
            delete this.byTab[tabId];
        },
    },
});
