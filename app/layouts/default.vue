<template>
  <v-app>
    <LeftSide v-if="side" />

    <SideTilk v-if="activeTab?.appKey === 'tilk'" :tab-id="activeTab.id" />
    <SideReportes :tab-id="activeTab.id" v-if="activeTab?.appKey === 'reportes'" />
    <ContabilidadSide :tab-id="activeTab.id" v-if="activeTab?.appKey === 'contabilidad'" />
    <DireccionesSide :tab-id="activeTab.id" v-if="activeTab?.appKey === 'direcciones'" />
    <SacSide :tab-id="activeTab.id" v-if="activeTab?.appKey === 'sac'"/>
    <SideGenerico :tab-id="activeTab.id" v-if="activeTab?.appKey === 'facturacion'"/>
    <SideOnline :tab-id="activeTab.id" v-if="activeTab?.appKey === 'blog'"/>
    <LogisticaSide :tab-id="activeTab.id" v-if="activeTab?.appKey === 'logistica_admin'"/>
    <!--    <TKApp :tab-id="activeTab.id" v-if="activeTab?.appKey === 'tk'"/>-->

    <v-main class="main-layout">
      <div class="content-wrap">
        <div class="content-inner">
          <KeepAlive v-if="activeTab" :include="keepAliveNames">
            <component
                :is="TabRenderer"
                :key="activeTab.id"
                :tab="activeTab"
                :inner-component="resolverComponent(activeTab.appKey)"
            />
          </KeepAlive>
        </div>
      </div>
    </v-main>

    <v-snackbar
        v-model="ui.notifyOpen"
        :timeout="ui.notifyTimeout"
        :color="ui.notifyColor"
        class="text-white"
        location="top"
    >
      {{ ui.notifyText }}
      <template #actions>
        <v-btn variant="text" @click="ui.closeNotify()">Cerrar</v-btn>
      </template>
    </v-snackbar>

    <v-overlay
        :model-value="ui.loadGlobal"
        class="align-center justify-center"
    >
      <v-progress-circular
          color="primary"
          size="64"
          indeterminate
      ></v-progress-circular>
    </v-overlay>
  </v-app>
</template>

<script setup lang="ts">
import { onMounted, computed, watch } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";

import { useUiStore } from "@/store/ui";
import { useTabsStore } from "@/store/tabs.store";
import { useTabStateStore } from "@/store/tabState.store";

import LeftSide from "@/components/layouts/LeftSide.vue";
import TopHeader from "@/components/layouts/TopHeader.vue";
import TabRenderer from "@/components/layouts/TabRenderer.vue";

/* Apps */
import ChatApp from "@/pages/apps/chat.vue";
import EmailApp from "@/pages/apps/email.vue";
import TodoApp from "@/pages/apps/todo.vue";
import WelcomeApp from "@/pages/inicio/index.vue";
import TilkApp from "@/pages/apps/tilk.vue";
import ReportesApp from "@/pages/apps/reportes.vue";
import SideTilk from "@/components/layouts/SideTilk.vue";
import { useVentasStore } from "@/store/ventas/ventas.store";
import SideReportes from "@/components/layouts/SideReportes.vue";
import ContabilidadApp from "@/pages/apps/contabilidad.vue";
import ContabilidadSide from "@/components/layouts/Sides/ContabilidadSide.vue";
import DireccionesApp from "@/pages/apps/direcciones";
import SacApp from "@/pages/apps/sac.vue"
import DireccionesSide from "@/components/layouts/Sides/DireccionesSide.vue";
import TKApp from "~/pages/apps/tk";
import TKSides from "~/components/layouts/Sides/TKSides.vue";
import SacSide from "~/components/layouts/Sides/SacSide.vue";
import FacturacionApp from "~/pages/apps/facturacion.vue"
import SideGenerico from "@app/components/layouts/Sides/SideGenerico.vue";
import OnlineSurtilainez from "~/pages/apps/online_surtilainez.vue";
import SideOnline from "~/components/layouts/Sides/SideOnline.vue";
import LogisticaSide from "~/components/layouts/Sides/LogisticaSide.vue";
import Logistica_admin from "~/pages/apps/logistica_admin.vue";
import LogisticaApp from "~/pages/apps/logistica_user"
import AuditoriaApp from  "~/pages/apps/auditoria"

const ventasStore = useVentasStore();

const ui = useUiStore();
const tabsStore = useTabsStore();
const tabState = useTabStateStore();
const router = useRouter();

const { tabs, activeId, activeTab, keepAliveNames } = storeToRefs(tabsStore);

const chipModel = computed({
  get: () => activeId.value,
  set: (val: string) => tabsStore.setActive(val),
});
const side = computed(()=>{
  return ui.side;
})
const resolverComponent = (appKey: string) => {
  switch (appKey) {
    case "welcome": return WelcomeApp;
    case "tilk": return TilkApp;
    case "reportes": return ReportesApp;
    case "sac": return SacApp;
    case "todo": return TodoApp;
    case "contabilidad": return ContabilidadApp;
    case "direcciones": return DireccionesApp;
    case "tk": return TKApp;
    case "facturacion": return FacturacionApp
    case "blog": return OnlineSurtilainez;
    case "logistica_admin": return  Logistica_admin;
    case "logistica": return LogisticaApp;
    case "auditoria": return AuditoriaApp;
    default: return WelcomeApp;
  }
};

function setActive(id: string) {
  tabsStore.setActive(id);
}
function closeTab(id: string) {
  tabsStore.closeTab(id);
}

onMounted(() => {
  tabsStore.initDefault();

  const currentPath = router.currentRoute.value.fullPath;

  // 🔥 SI ENTRA DIRECTO POR URL (otra pestaña)
  if (currentPath.startsWith("/apps/tk")) {
    const id = tabsStore.openTab({
      appKey: "tk",
      title: "TK",
      icon: "mdi-format-list-checks",
      keepAlive: true,
      closable: true,
      params: {
        path: currentPath
      }
    });

    tabsStore.setActive(id);
    return;
  }
  tabsStore.onTabClosed((tab) => tabState.clear(tab.id));

  tabsStore.initDefault();

  tabsStore.onTabClosed((tab) => {
    tabState.clear(tab.id);
    ventasStore.clear(tab.id);
  });
});

watch(
    () => activeTab.value?.id,
    () => {
      const t = activeTab.value;
      if (!t) return;

      if (!t.params?.path) {
        const init =
            t.appKey === "tilk" ? "/apps/tilk/ventas" :
                t.appKey === "reportes" ? "/apps/reportes" :
                    t.appKey === "contabilidad" ? "/apps/contabilidad" :
                        t.appKey === "direcciones" ? "/apps/direcciones" :
                            t.appKey === "tk" ? "/apps/tk" :
                                t.appKey === "welcome" ? "/inicio" :
                                    t.appKey === "sac" ? "/apps/sac" :
                                        t.appKey === "notificaciones" ? "/apps/notificaciones":
                                            t.appKey === "facturacion" ? "/apps/facturacion":
                                                t.appKey === "blog" ? "/apps/online_surtilainez":
                                                    t.appKey === "logistica_admin" ? "/apps/logistica_admin":
                                                        t.appKey === "logistica" ? "/apps/logistica_user":
                                                            t.appKey === "logistica_driver" ? "apps/logistica_driver":
                                                                t.appKey === "auditoria" ? "apps/auditoria":
                                    "/inicio";

        tabsStore.setTabPath(t.id, init);
      }

      const target = t.params!.path as string;

      if (router.currentRoute.value.fullPath !== target) {
        router.replace(target);
      }
    },
    { immediate: true }
);

watch(
    () => router.currentRoute.value.fullPath,
    (fullPath) => {
      const t = activeTab.value;
      if (!t) return;

      tabsStore.setTabPath(t.id, fullPath);
    },
    { immediate: true }
);
</script>

<style scoped>
:global(:root) {
  --left-layout-width: 72px;
}

:global(html, body, #__nuxt) {
  height: 100%;
  min-height: 100%;
  overflow-x: hidden;
}

:global(.v-application) {
  min-height: 100vh;
  overflow-x: hidden;
}

.content-wrap {
  //min-height: 100%;
  //width: 100%;
  //display: flex;
  //flex-direction: column;
}

.content-inner {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.main-layout {
  //padding: 0 !important;
  //padding-left: var(--left-layout-width) !important;
  //padding-top: 0 !important;
  //min-height: 100vh;
  //box-sizing: border-box;
  //overflow-x: hidden;
}

.content-wrap {
  min-height: 100vh;
  height: auto;
  width: 100%;
  overflow-x: hidden;
}

/* ===== TABLET ===== */
@media (max-width: 1264px) {
  .main-layout {
    padding-left: 72px !important;
    padding-top: 0 !important;
  }

  .content-inner {
    min-height: 100vh;
  }
}

/* ===== MOBILE / TABLET PEQUEÑA ===== */
@media (max-width: 960px) {
  .main-layout {
    padding-left: 0 !important;
    padding-top: 0 !important;
  }

  .content-wrap {
    min-height: 100vh;
    padding: 0;
  }

  .content-inner {
    min-height: 100vh;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
  }
}

/* ===== CELULAR ===== */
@media (max-width: 600px) {
  .main-layout {
    padding: 0 !important;
    margin: 0 !important;
    padding-left: 0 !important;
    padding-top: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
  }

  .content-wrap {
    min-height: 100vh;
    padding: 0 !important;
    margin: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
  }

  .content-inner {
    min-height: 100vh;
    padding: 0 !important;
    margin: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
  }
}

/* ===== PANTALLAS MUY BAJAS ===== */
@media (max-height: 700px) {
  .content-wrap,
  .content-inner {
    min-height: 100vh;
  }
}
</style>
