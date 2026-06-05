<template>
  <div class="welcome-page">
    <div class="welcome-shell">
      <section class="hero-panel">
        <button
            type="button"
            class="hero-left hero-left--button"
            @click="toggleLeftDrawer"
            aria-label="Abrir menú lateral"
        >
          <img
              src="/tilk-logo.png"
              alt="Tilk"
              class="hero-logo"
          />
        </button>

        <div class="hero-right">
          <div class="hero-kicker">Tilk Workspace</div>
          <h1 class="hero-title">Bienvenido a Tilk</h1>
          <p class="hero-subtitle">
            Selecciona un módulo para comenzar
          </p>
        </div>
      </section>

      <section class="apps-section">
        <div class="apps-grid">
          <button
              v-for="app in apps"
              :key="`${app.key}-${app.title}`"
              type="button"
              class="app-tile"
              :class="[
              `app-tile--${app.color}`,
              { 'app-tile--disabled': app.disable }
            ]"
              :disabled="app.disable"
              @click="open(app)"
          >
            <div class="app-tile__accent"></div>

            <div class="app-tile__icon-wrap">
              <v-icon size="34" class="app-tile__icon">{{ app.icon }}</v-icon>
            </div>

            <div class="app-tile__body">
              <div class="app-tile__title">
                {{ app.title }}
              </div>

              <div class="app-tile__desc">
                {{ app.description }}
              </div>
            </div>

            <div class="app-tile__action">
              <v-icon size="22">mdi-chevron-right</v-icon>
            </div>
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue"
import { useTabsStore } from "@/store/tabs.store"
import { useTKStore } from "@/store/tk/tk.store"
import {useUiStore} from "~/store/ui";

type LauncherApp = {
  key: string
  title: string
  icon: string
  description: string
  color: "cyan" | "amber" | "green" | "violet" | "rose" | "red" | "slate"
  reuse?: boolean
  params?: Record<string, any>
  disable: boolean
  external_window?: boolean
}

const tabsStore = useTabsStore()
const useUi = useUiStore();
const { initRealtime } = useTKStore()

onMounted(() => {
  initRealtime()
})
const apps: LauncherApp[] = [
  // {
  //   key: "notificaciones",
  //   title: "Notificaciones",
  //   icon: "mdi-bell",
  //   description: `${2} pendientes de ${10}`,
  //   color: "red",
  //   params: { path: "/apps/notificaciones" },
  //   disable: false,
  //   external_window: false,
  // },
  {
    key: "tilk",
    title: "Tilk",
    icon: "mdi-view-dashboard-outline",
    description: "Panel principal del sistema",
    color: "cyan",
    params: { path: "/apps/tilk" },
    disable: false,
    external_window: false,
  },
  {
    key: "reportes",
    title: "Reportes",
    icon: "mdi-chart-box-outline",
    description: "Análisis y reportes generales",
    color: "amber",
    params: { path: "/apps/reportes" },
    disable: false,
    external_window: false,
  },
  {
    key: "sac",
    title: "SAC",
    icon: "mdi-email-outline",
    description: "Panel de SAC",
    color: "slate",
    disable: false,
    external_window: false,
  },
  {
    key: "chat",
    title: "Chat",
    icon: "mdi-chat-processing-outline",
    description: "Comunicación en tiempo real",
    color: "green",
    disable: false,
    external_window: true,
    params: { path: "https://chat.tilk.cloud" },
  },
  {
    key: "cash",
    title: "Caja",
    icon: "mdi-cash-register",
    description: "Movimientos y control de caja",
    color: "slate",
    disable: true,
    external_window: false,
  },
  {
    key: "tk",
    title: "TK",
    icon: "mdi-format-list-checks",
    description: "Tareas, tickets y seguimiento",
    color: "violet",
    disable: false,
    external_window: true,
    params: { path: "/apps/tk" },
  },
  {
    key: "direcciones",
    title: "Tilk-Direcciones",
    icon: "mdi-map-marker-path",
    description: "Gestión geográfica y ubicaciones",
    color: "rose",
    reuse: true,
    disable: false,
    external_window: false,
    params: { path: "/apps/direcciones" },
  },
  {
    key: "contabilidad",
    title: "Contabilidad",
    icon: "mdi-calculator-variant-outline",
    description: "Módulo contable del sistema",
    color: "red",
    disable: false,
    external_window: false,
    params: { path: "/apps/contabilidad" },
  },
  {
    key: "drive",
    title: "Mis Archivos",
    icon: "mdi-cloud-outline",
    description: "Documentos y almacenamiento",
    color: "slate",
    disable: true,
    external_window: false,
  },
  {
    key: "support",
    title: "Soporte",
    icon: "mdi-lifebuoy",
    description: "Asistencia y ayuda técnica",
    color: "slate",
    disable: true,
    external_window: false,
  },
  {
    key: "home",
    title: "Resumen",
    icon: "mdi-view-grid-outline",
    description: "Vista consolidada del negocio",
    color: "slate",
    disable: true,
    external_window: false,
  },
  {
    key: "sales",
    title: "Ventas",
    icon: "mdi-point-of-sale",
    description: "Operaciones comerciales",
    color: "slate",
    disable: true,
    external_window: false,
  },
]
const open = async (app: LauncherApp) => {
  if (app.disable) return

  if (!app.external_window) {
    const id = tabsStore.openTab({
      appKey: app.key as any,
      title: app.title,
      icon: app.icon,
      keepAlive: true,
      closable: true,
      params: {
        ...(app.params ?? {}),
        path: app.params?.path,
      },
    })

    if (app.key === "tilk" || app.key === "contabilidad") {
      tabsStore.setActive(id)
    }

    return
  }

  if (process.client && app.params?.path) {
    window.open(app.params.path, "_blank", "noopener,noreferrer")
  }
}

const toggleLeftDrawer = () =>{
  useUi.setSide();
}
</script>

<style scoped>
.welcome-page {
  width: 100%;
  min-height: calc(100vh - 56px);
  background:
      linear-gradient(135deg, #f8fbff 0%, #eef4f8 42%, #f4f7fb 100%);
  display: flex;
}

.welcome-shell {
  width: 100%;
  max-width: 1520px;
  margin: 0 auto;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 26px;
  box-sizing: border-box;
}

.hero-panel {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 22px;
  align-items: center;
  padding: 26px 28px;
  background: #ffffff;
  border: 1px solid #e4ebf2;
}

.hero-left {
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-logo {
  width: 84px;
  height: 84px;
  object-fit: contain;
  display: block;
}

.hero-right {
  min-width: 0;
}

.hero-kicker {
  font-size: 13px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #4b647c;
  margin-bottom: 12px;
}

.hero-title {
  margin: 0;
  font-size: 48px;
  line-height: 1.05;
  font-weight: 800;
  color: #1f2a37;
}

.hero-subtitle {
  margin: 12px 0 0;
  max-width: 920px;
  font-size: 18px;
  line-height: 1.5;
  color: #5b6978;
}

.apps-section {
  width: 100%;
}

.apps-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.app-tile {
  position: relative;
  width: 100%;
  min-height: 184px;
  padding: 22px;
  border: 1px solid #e4ebf2;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  cursor: pointer;
  transition:
      transform 0.18s ease,
      border-color 0.18s ease,
      box-shadow 0.18s ease,
      background 0.18s ease;
  overflow: hidden;
}

.app-tile:hover {
  transform: translateY(-3px);
  border-color: #ccd8e4;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

.app-tile:disabled {
  cursor: not-allowed;
}

.app-tile--disabled {
  opacity: 0.5;
  filter: grayscale(0.12);
}

.app-tile__accent {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 5px;
  background: #dbe5ef;
}

.app-tile__icon-wrap {
  width: 72px;
  height: 72px;
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f6f9;
  border: 1px solid #e4ebf2;
  flex-shrink: 0;
}

.app-tile__icon {
  opacity: 0.95;
}

.app-tile__body {
  width: 100%;
  min-width: 0;
}

.app-tile__title {
  font-size: 22px;
  line-height: 1.2;
  font-weight: 800;
  color: #1f2a37;
  word-break: break-word;
}

.app-tile__desc {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.45;
  color: #667586;
  word-break: break-word;
}

.app-tile__action {
  margin-top: auto;
  padding-top: 18px;
  color: #94a3b8;
  align-self: flex-end;
}

/* variantes de color */
.app-tile--cyan .app-tile__accent {
  background: #06b6d4;
}
.app-tile--cyan .app-tile__icon-wrap {
  background: #ecfeff;
  color: #0891b2;
  border-color: #c9f4fb;
}

.app-tile--amber .app-tile__accent {
  background: #f59e0b;
}
.app-tile--amber .app-tile__icon-wrap {
  background: #fffbeb;
  color: #d97706;
  border-color: #fde7b0;
}

.app-tile--green .app-tile__accent {
  background: #22c55e;
}
.app-tile--green .app-tile__icon-wrap {
  background: #f0fdf4;
  color: #16a34a;
  border-color: #ccefd8;
}

.app-tile--violet .app-tile__accent {
  background: #8b5cf6;
}
.app-tile--violet .app-tile__icon-wrap {
  background: #f5f3ff;
  color: #7c3aed;
  border-color: #ddd2fe;
}

.app-tile--rose .app-tile__accent {
  background: #ec4899;
}
.app-tile--rose .app-tile__icon-wrap {
  background: #fff1f7;
  color: #db2777;
  border-color: #f9c9df;
}

.app-tile--red .app-tile__accent {
  background: #ef4444;
}
.app-tile--red .app-tile__icon-wrap {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}

.app-tile--slate .app-tile__accent {
  background: #94a3b8;
}
.app-tile--slate .app-tile__icon-wrap {
  background: #f8fafc;
  color: #64748b;
  border-color: #e2e8f0;
}

/* 1400 */
@media (max-width: 1400px) {
  .hero-title {
    font-size: 42px;
  }

  .hero-subtitle {
    font-size: 17px;
  }

  .app-tile {
    min-height: 170px;
  }

  .app-tile__title {
    font-size: 20px;
  }
}

/* 1180 */
@media (max-width: 1180px) {
  .welcome-shell {
    padding: 22px;
    gap: 20px;
  }

  .hero-panel {
    grid-template-columns: 96px minmax(0, 1fr);
    padding: 22px;
  }

  .hero-logo {
    width: 72px;
    height: 72px;
  }

  .hero-title {
    font-size: 36px;
  }

  .hero-subtitle {
    font-size: 16px;
  }

  .apps-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* 900 */
@media (max-width: 900px) {
  .hero-panel {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .hero-left {
    justify-content: center;
  }

  .hero-right {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .hero-title {
    font-size: 30px;
  }

  .hero-subtitle {
    font-size: 15px;
    max-width: 100%;
  }

  .apps-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .app-tile {
    min-height: 156px;
    padding: 18px;
  }

  .app-tile__icon-wrap {
    width: 64px;
    height: 64px;
    margin-bottom: 14px;
  }

  .app-tile__title {
    font-size: 18px;
  }
}

/* 600 -> lista vertical */
@media (max-width: 600px) {
  .welcome-page {
    min-height: calc(100vh - 56px);
  }

  .welcome-shell {
    padding: 14px;
    gap: 14px;
  }

  .hero-panel {
    padding: 16px;
    gap: 14px;
  }

  .hero-logo {
    width: 58px;
    height: 58px;
  }

  .hero-kicker {
    font-size: 11px;
    margin-bottom: 8px;
  }

  .hero-title {
    font-size: 24px;
  }

  .hero-subtitle {
    margin-top: 8px;
    font-size: 14px;
    line-height: 1.45;
  }

  .apps-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .app-tile {
    min-height: 92px;
    padding: 14px;
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) 22px;
    align-items: center;
    column-gap: 14px;
  }

  .app-tile__accent {
    width: 4px;
    height: 100%;
  }

  .app-tile__icon-wrap {
    width: 56px;
    height: 56px;
    margin-bottom: 0;
  }

  .app-tile__body {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .app-tile__title {
    font-size: 16px;
  }

  .app-tile__desc {
    margin-top: 4px;
    font-size: 12px;
    line-height: 1.35;
  }

  .app-tile__action {
    margin-top: 0;
    padding-top: 0;
    align-self: center;
    justify-self: end;
  }
}

/* 380 */
@media (max-width: 380px) {
  .hero-title {
    font-size: 21px;
  }

  .hero-subtitle {
    font-size: 13px;
  }

  .app-tile {
    grid-template-columns: 50px minmax(0, 1fr) 20px;
    column-gap: 10px;
    padding: 12px;
  }

  .app-tile__icon-wrap {
    width: 50px;
    height: 50px;
  }

  .app-tile__title {
    font-size: 15px;
  }

  .app-tile__desc {
    font-size: 11.5px;
  }
}
</style>
