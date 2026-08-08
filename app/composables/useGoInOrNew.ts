import { useRouter } from "vue-router";
import { useTabsStore } from "@/store/tabs.store";
import type { AppKey } from "@/store/tabs.store";

type GoInOrNewOptions = {
    appKey: AppKey;
    path: string;
    title: string;
    icon?: string;
    params?: Record<string, any>;
    focus?: boolean;
    forceNew?: boolean;
};

export function useGoInOrNew() {
    const router = useRouter();
    const tabs = useTabsStore();

    async function goInOrNew(event: MouseEvent | null | undefined, opts: GoInOrNewOptions) {
        const focus = opts.focus ?? true;

        const isNew =
            !!opts.forceNew ||
            !!event?.ctrlKey ||
            !!event?.metaKey ||
            event?.button === 1;

        if (isNew) {
            const newTabId = tabs.openTab(
                {
                    appKey: opts.appKey,
                    title: opts.title,
                    icon: opts.icon,
                    keepAlive: true,
                    closable: true,
                    params: {
                        ...(opts.params ?? {}),
                        path: opts.path
                    }
                },
                { focus: false }
            );

            if (focus) tabs.setActive(newTabId);

            await router.push({ path: opts.path });

            return newTabId;
        }

        const currentTabId = tabs.activeId;

        if (currentTabId) {
            tabs.setTabPath(currentTabId, opts.path);
        }

        await router.push({ path: opts.path });

        return currentTabId;
    }

    return {
        goInOrNew
    };
}
