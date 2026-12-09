
<template>
  <section class="admin-home">
    <!-- ENCABEZADO -->
    <header class="admin-header">
      <div class="header-icon">
        <v-icon icon="mdi-shield-account-outline" size="29" />
      </div>

      <div class="header-text">
        <div class="header-kicker">TILK · ADMINISTRACIÓN</div>
        <h1>Centro de Administración</h1>
        <p>
          Gestiona usuarios, dispositivos, certificados
          y seguridad del sistema.
        </p>
      </div>
    </header>

    <!-- GRUPOS -->
    <div
        v-for="grupo in grupos"
        :key="grupo.id"
        class="admin-group"
    >
      <div class="group-heading">
        <div class="group-heading-icon">
          <v-icon :icon="grupo.icon" size="20" />
        </div>

        <div class="group-heading-text">
          <h2>{{ grupo.nombre }}</h2>
          <p>{{ grupo.descripcion }}</p>
        </div>

        <div class="group-line" />
      </div>

      <div class="module-grid">
        <article
            v-for="menu in grupo.menus"
            :key="menu.id"
            class="module-card"
            :class="[
            `module-${menu.color}`,
            { 'module-expanded': openMenu === menu.id }
          ]"
        >
          <button
              type="button"
              class="module-main"
              :aria-expanded="openMenu === menu.id"
              @click="toggleMenu(menu.id)"
          >
            <div class="module-icon">
              <v-icon :icon="menu.icon" size="25" />
            </div>

            <div class="module-info">
              <h3>{{ menu.nombre }}</h3>
              <p>{{ menu.descripcion }}</p>
            </div>

            <div class="module-arrow">
              <v-icon
                  :icon="
                  openMenu === menu.id
                    ? 'mdi-chevron-up'
                    : 'mdi-chevron-down'
                "
                  size="21"
              />
            </div>
          </button>

          <v-expand-transition>
            <div
                v-if="openMenu === menu.id"
                class="module-submenus"
            >
              <button
                  v-for="item in menu.items"
                  :key="item.nombre"
                  type="button"
                  class="submenu-item"
                  :disabled="item.disabled"
                  @click="abrirPagina(item)"
              >
                <v-icon :icon="item.icon" size="19" />

                <span>{{ item.nombre }}</span>

                <v-icon
                    :icon="
                    item.disabled
                      ? 'mdi-lock-outline'
                      : 'mdi-arrow-top-right'
                  "
                    size="16"
                    class="submenu-end"
                />
              </button>
            </div>
          </v-expand-transition>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useGoInOrNew } from '@/composables/useGoInOrNew'

interface MenuItem {
  nombre: string
  icon: string
  path: string
  disabled?: boolean
}

interface Menu {
  id: string
  nombre: string
  descripcion: string
  icon: string
  color: string
  items: MenuItem[]
}

interface Grupo {
  id: string
  nombre: string
  descripcion: string
  icon: string
  menus: Menu[]
}

const { goInOrNew } = useGoInOrNew()

const openMenu = ref<string | null>(null)

const grupos: Grupo[] = [
  {
    id: 'notificaciones-salientes',
    nombre: 'Comunicaciones',
    descripcion: 'Historial de notificaciones enviadas a clientes',
    icon: 'mdi-message-text-outline',
    menus: [{
      id: 'notificaciones-salientes',
      nombre: 'Notificaciones salientes',
      descripcion: 'Consulta los envíos y reenvía comprobantes',
      icon: 'mdi-send-outline',
      color: 'blue',
      items: [{
        nombre: 'Abrir centro de notificaciones',
        icon: 'mdi-send-outline',
        path: '/apps/admin/notificaciones-salientes'
      }]
    }]
  },
  {
    id: 'usuarios',
    nombre: 'Gestión de usuarios',
    descripcion: 'Cuentas, permisos y módulos del sistema',
    icon: 'mdi-account-group-outline',
    menus: [
      {
        id: 'usuarios',
        nombre: 'Usuarios',
        descripcion: 'Administración de cuentas y credenciales',
        icon: 'mdi-account-group-outline',
        color: 'blue',
        items: [
          {
            nombre: 'Administrar usuarios',
            icon: 'mdi-account-multiple-outline',
            path: '/apps/admin/usuarios'
          },
          {
            nombre: 'Crear usuario',
            icon: 'mdi-account-plus-outline',
            path: '/apps/admin/usuarios/nuevo'
          },
          {
            nombre: 'Módulos del sistema',
            icon: 'mdi-view-dashboard-outline',
            path: '/apps/admin/usuarios/modulos'
          }
        ]
      }
    ]
  },
  {
    id: 'dispositivos',
    nombre: 'Seguridad de dispositivos',
    descripcion: 'Control de equipos y certificados digitales',
    icon: 'mdi-shield-lock-outline',
    menus: [
      {
        id: 'dispositivos',
        nombre: 'Dispositivos',
        descripcion: 'Equipos autorizados de la empresa',
        icon: 'mdi-monitor-cellphone',
        color: 'indigo',
        items: [
          {
            nombre: 'Administrar dispositivos',
            icon: 'mdi-monitor-dashboard',
            path: '/apps/admin/dispositivos'
          },
          {
            nombre: 'Registrar dispositivo',
            icon: 'mdi-monitor-plus',
            path: '/apps/admin/dispositivos/nuevo',
            disabled: true
          }
        ]
      },
      {
        id: 'certificados',
        nombre: 'Certificados digitales',
        descripcion: 'Credenciales y autorizaciones',
        icon: 'mdi-certificate-outline',
        color: 'teal',
        items: [
          {
            nombre: 'Administrar certificados',
            icon: 'mdi-certificate-outline',
            path: '/apps/admin/certificados'
          },
          {
            nombre: 'Emitir certificado',
            icon: 'mdi-file-key-outline',
            path: '/apps/admin/certificados/nuevo',
            disabled: true
          }
        ]
      }
    ]
  },
  {
    id: 'monitoreo',
    nombre: 'Monitoreo y auditoría',
    descripcion: 'Accesos, incidentes e historial de cambios',
    icon: 'mdi-shield-search',
    menus: [
      {
        id: 'accesos',
        nombre: 'Accesos',
        descripcion: 'Inicios de sesión y accesos rechazados',
        icon: 'mdi-login-variant',
        color: 'green',
        items: [
          {
            nombre: 'Historial de accesos',
            icon: 'mdi-history',
            path: '/apps/admin/accesos'
          }
        ]
      },
      {
        id: 'alertas',
        nombre: 'Alertas de seguridad',
        descripcion: 'Notificaciones e incidentes',
        icon: 'mdi-bell-alert-outline',
        color: 'orange',
        items: [
          {
            nombre: 'Ver alertas',
            icon: 'mdi-bell-outline',
            path: '/apps/admin/alertas'
          }
        ]
      },
      {
        id: 'auditoria',
        nombre: 'Auditoría administrativa',
        descripcion: 'Cambios y operaciones del sistema',
        icon: 'mdi-clipboard-text-clock-outline',
        color: 'purple',
        items: [
          {
            nombre: 'Historial de auditoría',
            icon: 'mdi-text-box-search-outline',
            path: '/apps/admin/auditoria',
            disabled: true
          }
        ]
      }
    ]
  },
  {
    id: 'configuracion',
    nombre: 'Configuración',
    descripcion: 'Parámetros y políticas administrativas',
    icon: 'mdi-cog-outline',
    menus: [
      {
        id: 'configuracion',
        nombre: 'Configuración de seguridad',
        descripcion: 'Políticas y parámetros del sistema',
        icon: 'mdi-shield-cog-outline',
        color: 'slate',
        items: [
          {
            nombre: 'Configuración general',
            icon: 'mdi-cog-outline',
            path: '/apps/admin/configuracion'
          }
        ]
      }
    ]
  }
]

function toggleMenu(id: string) {
  openMenu.value = openMenu.value === id ? null : id
}

function abrirPagina(item: MenuItem) {
  if (item.disabled) return

  goInOrNew(new MouseEvent('click'), {
    appKey: 'tilk',
    path: item.path,
    title: item.nombre,
    icon: item.icon,
    forceNew: true,
    focus: true
  })
}
</script>

<style scoped>
.admin-home {
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  padding: 22px 24px 48px;
  box-sizing: border-box;
  background: #fff;
  color: #26313d;
}

/* ENCABEZADO */

.admin-header {
  display: flex;
  align-items: center;
  gap: 17px;
  margin-bottom: 30px;
}

.header-icon {
  width: 58px;
  height: 58px;
  border-radius: 17px;
  background: #eaf2fb;
  color: #155a9c;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-text {
  min-width: 0;
}

.header-kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #155a9c;
  margin-bottom: 4px;
}

.header-text h1 {
  font-size: 25px;
  line-height: 1.2;
  font-weight: 800;
  margin: 0;
  color: #26313d;
}

.header-text p {
  font-size: 13px;
  color: #75808c;
  margin: 6px 0 0;
  line-height: 1.5;
}

/* GRUPOS */

.admin-group {
  margin-bottom: 28px;
}

.group-heading {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 13px;
}

.group-heading-icon {
  width: 35px;
  height: 35px;
  border-radius: 10px;
  background: #edf4fb;
  color: #155a9c;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.group-heading-text {
  flex-shrink: 0;
  min-width: 0;
}

.group-heading-text h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: #26313d;
}

.group-heading-text p {
  margin: 3px 0 0;
  font-size: 12px;
  color: #87919c;
}

.group-line {
  flex: 1;
  height: 1px;
  background: #e8edf2;
  margin-left: 10px;
}

/* GRID RESPONSIVO */

.module-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  align-items: start;
}

/* TARJETAS */

.module-card {
  min-width: 0;
  background: #fff;
  border: 1px solid #e5eaf0;
  border-radius: 14px;
  overflow: hidden;
  transition:
      border-color .2s ease,
      box-shadow .2s ease;
}

.module-card:hover {
  border-color: #cbd9e7;
  box-shadow: 0 5px 18px rgba(15, 39, 71, .06);
}

.module-expanded {
  border-color: #c5d7ea;
  box-shadow: 0 5px 18px rgba(15, 39, 71, .06);
}

.module-main {
  width: 100%;
  min-height: 90px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
  color: inherit;
}

.module-main:focus-visible,
.submenu-item:focus-visible {
  outline: 2px solid #155a9c;
  outline-offset: -3px;
}

.module-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: var(--module-bg);
  color: var(--module-color);
}

.module-info {
  flex: 1;
  min-width: 0;
}

.module-info h3 {
  font-size: 15px;
  line-height: 1.35;
  font-weight: 750;
  margin: 0 0 4px;
  color: #2c3743;
  overflow-wrap: break-word;
}

.module-info p {
  font-size: 12px;
  line-height: 1.45;
  color: #7b8793;
  margin: 0;
  overflow-wrap: break-word;
}

.module-arrow {
  color: #95a1ad;
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

/* SUBMENUS */

.module-submenus {
  padding: 6px;
  border-top: 1px solid #edf0f4;
  background: #fafbfd;
}

.submenu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  padding: 9px 10px;
  border: none;
  border-radius: 9px;
  background: transparent;
  text-align: left;
  font-size: 12.5px;
  color: #4a5663;
  cursor: pointer;
}

.submenu-item span {
  flex: 1;
  min-width: 0;
}

.submenu-item:hover:not(:disabled) {
  background: #edf4fb;
  color: #155a9c;
}

.submenu-item:disabled {
  opacity: .43;
  cursor: not-allowed;
}

.submenu-end {
  flex-shrink: 0;
  opacity: .65;
}

/* COLORES */

.module-blue {
  --module-bg: #eaf2fb;
  --module-color: #155a9c;
}

.module-indigo {
  --module-bg: #edf0ff;
  --module-color: #4759ad;
}

.module-teal {
  --module-bg: #e6f7f4;
  --module-color: #168577;
}

.module-green {
  --module-bg: #e9f7ed;
  --module-color: #28824b;
}

.module-orange {
  --module-bg: #fff3e5;
  --module-color: #c47b23;
}

.module-purple {
  --module-bg: #f2ebfb;
  --module-color: #7953ac;
}

.module-slate {
  --module-bg: #edf1f5;
  --module-color: #53677c;
}

/* TABLET */

@media (max-width: 1199px) {
  .admin-home {
    padding: 18px 18px 36px;
  }

  .module-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .module-main {
    min-height: 82px;
    padding: 12px;
    gap: 10px;
  }

  .module-icon {
    width: 40px;
    height: 40px;
    border-radius: 11px;
  }

  .module-info h3 {
    font-size: 14px;
  }

  .module-info p {
    font-size: 11.5px;
  }
}

/* TABLET ESTRECHA Y CELULAR */

@media (max-width: 650px) {
  .admin-home {
    padding: 12px 12px 30px;
  }

  .admin-header {
    gap: 12px;
    margin-bottom: 24px;
  }

  .header-icon {
    width: 46px;
    height: 46px;
    border-radius: 13px;
  }

  .header-text h1 {
    font-size: 20px;
  }

  .header-text p {
    font-size: 12px;
  }

  .admin-group {
    margin-bottom: 24px;
  }

  .group-heading {
    margin-bottom: 11px;
  }

  .group-heading-text h2 {
    font-size: 14px;
  }

  .group-heading-text p {
    font-size: 11px;
  }

  .module-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 9px;
  }

  .module-main {
    min-height: 74px;
    padding: 12px;
  }

  .module-info h3 {
    font-size: 14px;
  }

  .module-info p {
    font-size: 12px;
  }

  .module-icon {
    width: 42px;
    height: 42px;
  }
}
</style>
