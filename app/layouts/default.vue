
<template>
  <v-app>
    <LeftSide v-if="side" id="tilk-open-tabs" expanded />

    <v-main class="main-layout">
      <ModuleHeader :title="headerTitle" :menu-open="side" @toggle-menu="ui.setSide()">
        <template v-if="activeTab?.appKey === 'reportes' || activeTab?.appKey === 'sac'" #default>
          <ReportesMenu v-if="activeTab.appKey === 'reportes'" />
          <MenuSac v-else :tab-id="activeTab.id" />
        </template>
        <template #actions>
          <ClientOnly>
            <ChatInternoDrawer v-if="mostrarChat" in-header />
          </ClientOnly>
          <NotificacionFloatingButton in-header />
        </template>
      </ModuleHeader>

      <div class="content-wrap">
        <div class="content-inner">
          <KeepAlive
              v-if="activeTab"
              :include="keepAliveNames"
          >
            <component
                v-if="rutaLogisticaLista"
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
        <v-btn variant="text" @click="ui.closeNotify()">
          Cerrar
        </v-btn>
      </template>
    </v-snackbar>

    <v-overlay
        :model-value="ui.loadGlobal"
        class="align-center justify-center"
    >
      <v-progress-circular
          color="primary"
          :size="64"
          indeterminate
      />
    </v-overlay>
  </v-app>
</template>

<script setup lang="ts">
import { onMounted, computed, watch, ref } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";

import { useUiStore } from "@/store/ui";
import { useTabsStore } from "@/store/tabs.store";
import { useTabStateStore } from "@/store/tabState.store";

import LeftSide from "@/components/layouts/LeftSide.vue";
import ChatInternoDrawer from "~/components/chat-interno/ChatInternoDrawer.vue";
import NotificacionFloatingButton from "~/components/notificaciones/NotificacionFloatingButton.vue";
import ModuleHeader from "~/components/layouts/ModuleHeader.vue";
import ReportesMenu from "~/components/layouts/menu/ReportesMenu.vue";
import MenuSac from "~/components/layouts/menu/MenuSac.vue";
import TabRenderer from "@/components/layouts/TabRenderer.vue";

import TodoApp from "@/pages/apps/todo.vue";
import WelcomeApp from "@/pages/inicio/index.vue";
import TilkApp from "@/pages/apps/tilk.vue";
import ReportesApp from "@/pages/apps/reportes.vue";


import { useVentasStore } from "@/store/ventas/ventas.store";

import ContabilidadApp from "@/pages/apps/contabilidad.vue";


import DireccionesApp from "@/pages/apps/direcciones";

import SacApp from "@/pages/apps/sac.vue";

import TKApp from "~/pages/apps/tk";

import FacturacionApp from "~/pages/apps/facturacion.vue";

import OnlineSurtilainez from "~/pages/apps/online_surtilainez.vue";

import Logistica_admin from "~/pages/apps/logistica_admin.vue";
import NuevaOrdenTraslado from "~/components/logistica/NuevaOrdenTraslado.vue";
import LogisticaApp from "~/pages/apps/logistica_user.vue";
import LogisticaDriver from "~/pages/apps/logistica_driver.vue";
import ColeccionApp from "@/pages/apps/coleccion.vue";
import ColeccionAdminApp from "@/pages/apps/coleccion_admin.vue";
import CicloCobrosTab from "@/components/cobros/CicloCobrosTab.vue";

import AuditoriaApp from "~/pages/apps/auditoria";
import AuditoriaCajaChica from "~/components/layouts/Shellls/AuditoriaCajaChicaTab.vue";
import AdminApp from "~/pages/apps/admin";

const ventasStore = useVentasStore();
const ui = useUiStore();
const tabsStore = useTabsStore();
const tabState = useTabStateStore();
const router = useRouter();

const {
  activeTab,
  keepAliveNames
} = storeToRefs(tabsStore);

const cerrandoSesion = ref(false);

const side = computed(() => ui.side);

const headerTitles: Partial<Record<import("~/store/tabs.store").AppKey, string>> = {
  welcome: "Inicio",
  tilk: "Ventas",
  contabilidad: "Contabilidad",
  auditoria: "Auditoría",
  auditoria_caja_chica: "Auditoría",
  direcciones: "API - Direcciones",
  sac: "SAC",
  blog: "Surti Lainez",
  logistica_admin: "Logística Administrador",
  traslado_nuevo: "Logística Administrador",
  admin: "Panel Administrativo",
  coleccion_admin: "Colección Admin",
};
const headerTitle = computed(() => {
  const tab = activeTab.value;
  return tab ? headerTitles[tab.appKey] ?? tab.title : "Inicio";
});
const route = useRoute();
const { disponible } = useChatInterno();
const mostrarChat = computed(() => disponible.value
  && (/^\/inicio\/?$/.test(route.path) || route.path.startsWith("/apps/")));


// Laravel valida X-Frontend-Path. Abrir la pestaña precede a la navegación
// asíncrona y las entregas se consultan al montar el panel.
const rutasLogistica: Partial<Record<import("~/store/tabs.store").AppKey, string>> = {
  logistica_admin: "/apps/logistica/admin",
  traslado_nuevo: "/apps/logistica/admin",
  logistica: "/apps/logistica_user",
  logistica_driver: "/apps/logistica_driver",
};
const rutaLogisticaLista = computed(() => {
  const tab = activeTab.value;
  const ruta = tab && rutasLogistica[tab.appKey];
  return !ruta || router.currentRoute.value.path.replace(/\/$/, "") === ruta;
});

const resolverComponent = (appKey: string) => {
  switch (appKey) {
    case "welcome": return WelcomeApp;
    case "tilk": return TilkApp;
    case "reportes": return ReportesApp;
    case "sac": return SacApp;
    case "todo": return TodoApp;
    case "contabilidad": return ContabilidadApp;
    case "coleccion": return ColeccionApp;
    case "coleccion_admin": return ColeccionAdminApp;
    case "coleccion_ciclo": return CicloCobrosTab;
    case "direcciones": return DireccionesApp;
    case "tk": return TKApp;
    case "facturacion": return FacturacionApp;
    case "blog": return OnlineSurtilainez;
    case "logistica_admin": return Logistica_admin;
    case "traslado_nuevo": return NuevaOrdenTraslado;
    case "logistica": return LogisticaApp;
    case "logistica_driver": return LogisticaDriver;
    case "auditoria": return AuditoriaApp;
    case "auditoria_caja_chica": return AuditoriaCajaChica;
    case "admin": return AdminApp;
    default: return WelcomeApp;
  }
};


async function cerrarSesion() {
  console.log("[TILK LOGOUT FRONT] 01 - Botón cerrar sesión presionado");

  if (cerrandoSesion.value) {
    console.warn("[TILK LOGOUT FRONT] 02 - Ya existe un cierre de sesión en proceso");
    return;
  }

  cerrandoSesion.value = true;

  const inicio = Date.now();

  console.log("[TILK LOGOUT FRONT] 03 - Iniciando cierre de sesión", {
    rutaActual: window.location.pathname,
    origen: window.location.origin,
    timestamp: new Date().toISOString()
  });

  try {
    console.log("[TILK LOGOUT FRONT] 04 - Enviando petición a Nitro", {
      endpoint: "/api/auth/session/logout",
      method: "POST",
      credentials: "same-origin"
    });

    // Nitro envía el refresh token a Laravel
    // y elimina la cookie HttpOnly.
    const respuesta = await $fetch("/api/auth/session/logout", {
      method: "POST",
      credentials: "same-origin"
    });

    console.log("[TILK LOGOUT FRONT] 05 - Respuesta recibida de Nitro", {
      respuesta,
      duracionMs: Date.now() - inicio
    });

    console.log("[TILK LOGOUT FRONT] 06 - Logout confirmado, redirigiendo al login");

    // Recargar la aplicación elimina los tokens
    // y estados que permanecen en memoria.
    window.location.replace("/login");

  } catch (error: any) {
    console.error("[TILK LOGOUT FRONT] ERROR - Falló el cierre de sesión", {
      endpoint: "/api/auth/session/logout",
      statusCode:
          error?.response?.status ??
          error?.statusCode ??
          null,
      statusMessage:
          error?.data?.statusMessage ??
          error?.statusMessage ??
          null,
      message:
          error?.data?.message ??
          error?.message ??
          null,
      duracionMs: Date.now() - inicio
    });

    console.warn(
        "[TILK LOGOUT FRONT] La redirección fue cancelada porque Nitro no confirmó el logout"
    );

    ui.notifyText = "No se pudo cerrar la sesión.";
    ui.notifyColor = "error";
    ui.notifyOpen = true;

  } finally {
    cerrandoSesion.value = false;

    console.log("[TILK LOGOUT FRONT] 07 - Función finalizada", {
      duracionMs: Date.now() - inicio
    });
  }
}


onMounted(() => {
  tabsStore.initDefault();

  const currentPath = router.currentRoute.value.fullPath;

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

      const rutaLogistica = rutasLogistica[t.appKey];
      if (rutaLogistica && t.params?.path?.split(/[?#]/)[0] !== rutaLogistica) {
        tabsStore.setTabPath(t.id, rutaLogistica);
      } else if (!t.params?.path) {
        const init =
            t.appKey === "tilk" ? "/apps/tilk/ventas" :
                t.appKey === "reportes" ? "/apps/reportes" :
                    t.appKey === "contabilidad" ? "/apps/contabilidad" :
                        t.appKey === "coleccion" ? "/apps/coleccion" :
                        t.appKey === "coleccion_admin" ? "/apps/coleccion_admin" :
                        t.appKey === "direcciones" ? "/apps/direcciones" :
                            t.appKey === "tk" ? "/apps/tk" :
                                t.appKey === "welcome" ? "/inicio" :
                                    t.appKey === "sac" ? "/apps/sac" :
                                        t.appKey === "notificaciones" ? "/apps/notificaciones" :
                                            t.appKey === "facturacion" ? "/apps/facturacion" :
                                                t.appKey === "blog" ? "/apps/online_surtilainez" :
                                                                t.appKey === "auditoria" ? "/apps/auditoria" :
                                                                    t.appKey === "admin" ? "/apps/admin":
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

      if (rutaLogisticaLista.value) tabsStore.setTabPath(t.id, fullPath);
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

.logout-toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 10px 24px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  min-height: 54px;
}

.content-inner {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.content-wrap {
  min-height: 100vh;
  height: auto;
  width: 100%;
  overflow-x: hidden;
}

@media (max-width: 1264px) {
  .main-layout {
    padding-top: 0 !important;
  }

  .content-inner {
    min-height: 100vh;
  }
}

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

@media (max-width: 600px) {
  .main-layout {
    padding-top: 0 !important;
    margin: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
  }

  .logout-toolbar {
    padding: 8px 12px;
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
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
  }
}

@media (max-height: 700px) {
  .content-wrap,
  .content-inner {
    min-height: 100vh;
  }
}
</style>
