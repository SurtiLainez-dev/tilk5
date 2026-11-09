
<template>
  <section class="tilk-home">
    <div class="home-header">
      <div>
        <p class="home-kicker">Contabilidad</p>
        <h2 class="home-title">Espacio de Contabilidad</h2>
        <p class="home-subtitle">
          Selecciona un módulo para comenzar.
        </p>
      </div>
    </div>

    <v-row dense>
      <!-- AJUSTES -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div
              class="module-content"
              @click="toggleMenu('ajustes')"
          >
            <div class="module-icon">
              <v-icon size="32">mdi-tune-variant</v-icon>
            </div>

            <div class="module-text">
              <h3>Ajuste de Cuentas</h3>
              <p>Gestiones contable de cuentas</p>
            </div>

            <v-icon class="arrow-icon">
              {{ openMenu === 'ajustes' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div
                v-if="openMenu === 'ajustes'"
                class="submenu-list"
            >
              <button
                  @click="goTo('/apps/contabilidad/cuentas/nuevo_ajuste')"
              >
                <v-icon>mdi-file-plus-outline</v-icon>
                <span>Crear Nuevo Ajuste</span>
              </button>

              <button
                  @click="goTo('/apps/contabilidad/cuentas/ajustes')"
              >
                <v-icon>mdi-timer-sand</v-icon>
                <span>Ajustes</span>
              </button>

              <button>
                <v-icon>mdi-file-search-outline</v-icon>
                <span>Busqueda Profunda</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

      <!-- ANTICIPOS -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div
              class="module-content"
              @click="toggleMenu('anticipos')"
          >
            <div class="module-icon">
              <v-icon size="32">mdi-cash-check</v-icon>
            </div>

            <div class="module-text">
              <h3>Anticipos</h3>
              <p>Gestiones con Anticipos</p>
            </div>

            <v-icon class="arrow-icon">
              {{ openMenu === 'anticipos' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div
                v-if="openMenu === 'anticipos'"
                class="submenu-list"
            >
              <button
                  @click="goTo('/apps/contabilidad/anticipos/aplicar')"
              >
                <v-icon>mdi-cash-check</v-icon>
                <span>Aplicar Anticipo</span>
              </button>

              <button
                  @click="goTo('/apps/contabilidad/anticipos/pendientes')"
              >
                <v-icon>mdi-timer-sand</v-icon>
                <span>Anticipos Pendientes</span>
              </button>

              <button
                  @click="goTo('/apps/contabilidad/anticipos/')"
              >
                <v-icon>mdi-calendar-clock</v-icon>
                <span>Anticipos del {{ ano }}</span>
              </button>

              <button
                  @click="goTo('/apps/contabilidad/anticipos/busqueda')"
              >
                <v-icon>mdi-file-search-outline</v-icon>
                <span>Busqueda Profunda</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

      <!-- INVENTARIO -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div
              class="module-content"
              @click="toggleMenu('inventario')"
          >
            <div class="module-icon">
              <v-icon size="32">mdi-warehouse</v-icon>
            </div>

            <div class="module-text">
              <h3>Inventario</h3>
              <p>Gestiones con el Inventario</p>
            </div>

            <v-icon class="arrow-icon">
              {{ openMenu === 'inventario' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div
                v-if="openMenu === 'inventario'"
                class="submenu-list"
            >
              <button
                  @click="openNewTab(
                  '/apps/contabilidad/articulos/gestiones',
                  'Inventario',
                  'mdi-package-variant-closed'
                )"
              >
                <v-icon>mdi-package-variant-closed</v-icon>
                <span>Inventario</span>
              </button>

              <button
                  @click="openNewTab(
                  '/apps/contabilidad/articulos/precio/lista_impresion',
                  'Lista de Precios',
                  'mdi-printer-outline'
                )"
              >
                <v-icon>mdi-printer-outline</v-icon>
                <span>Imprimir Lista de Precio</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

      <!-- CAJAS GENERALES -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div
              class="module-content"
              @click="toggleMenu('cajas_generales')"
          >
            <div class="module-icon">
              <v-icon size="32">mdi-cash-register</v-icon>
            </div>

            <div class="module-text">
              <h3>Cajas Generales</h3>
              <p>Consulta y gestión de cajas generales</p>
            </div>

            <v-icon class="arrow-icon">
              {{ openMenu === 'cajas_generales' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div
                v-if="openMenu === 'cajas_generales'"
                class="submenu-list"
            >
              <button
                  @click="openNewTab(
                  '/apps/contabilidad/cajas-generales/hoy',
                  'Cajas de Hoy',
                  'mdi-calendar-today'
                )"
              >
                <v-icon>mdi-calendar-today</v-icon>
                <span>Ver Cajas Hoy</span>
              </button>

              <button
                  @click="openNewTab(
                  '/apps/contabilidad/cajas-generales',
                  'Cajas Generales',
                  'mdi-cash-register'
                )"
              >
                <v-icon>mdi-cash-register</v-icon>
                <span>Ver Cajas Generales</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

      <!-- CAJAS CHICAS -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div
              class="module-content"
              @click="toggleMenu('cajas_chicas')"
          >
            <div class="module-icon">
              <v-icon size="32">mdi-wallet-outline</v-icon>
            </div>

            <div class="module-text">
              <h3>Cajas Chicas</h3>
              <p>Administración y control de caja chica</p>
            </div>

            <v-icon class="arrow-icon">
              {{ openMenu === 'cajas_chicas' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div
                v-if="openMenu === 'cajas_chicas'"
                class="submenu-list"
            >
              <button
                  @click="openNewTab(
                  '/apps/contabilidad/cajas-chicas',
                  'Cajas Chicas',
                  'mdi-wallet-outline'
                )"
              >
                <v-icon>mdi-wallet-outline</v-icon>
                <span>Cajas Chicas</span>
              </button>

              <button
                  @click="openNewTab(
                  '/apps/contabilidad/cajas-chicas/asignaciones',
                  'Asignaciones de Caja Chica',
                  'mdi-account-cash-outline'
                )"
              >
                <v-icon>mdi-account-cash-outline</v-icon>
                <span>Asignaciones</span>
              </button>

              <button
                  @click="openNewTab(
                  '/apps/contabilidad/cajas-chicas/facturas/busqueda',
                  'Búsqueda Profunda de Facturas',
                  'mdi-file-search-outline'
                )"
              >
                <v-icon>mdi-file-search-outline</v-icon>
                <span>Búsqueda Profunda de una Factura</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>


      <!-- PROVEEDORES -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div
              class="module-content"
              @click="toggleMenu('proveedores')"
          >
            <div class="module-icon">
              <v-icon size="32">mdi-truck-delivery-outline</v-icon>
            </div>

            <div class="module-text">
              <h3>Proveedores</h3>
              <p>Gestión de notas de crédito de proveedores</p>
            </div>

            <v-icon class="arrow-icon">
              {{
                openMenu === 'proveedores'
                    ? 'mdi-chevron-up'
                    : 'mdi-chevron-down'
              }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div
                v-if="openMenu === 'proveedores'"
                class="submenu-list"
            >
              <!-- NUEVA NOTA DE CRÉDITO (DESHABILITADA) -->
              <button
                  type="button"
                  disabled
                  class="submenu-disabled"
              >
                <v-icon>mdi-file-plus-outline</v-icon>
                <span>Nueva Nota de Crédito</span>
                <v-icon size="16" class="ml-auto">
                  mdi-lock-outline
                </v-icon>
              </button>

              <!-- VER NOTAS DE CRÉDITO -->
              <button
                  type="button"
                  @click="openNewTab(
                  '/apps/contabilidad/proveedores/notas_creditos',
                  'Notas de Crédito',
                  'mdi-file-document-check-outline'
                )"
              >
                <v-icon>mdi-file-document-multiple-outline</v-icon>
                <span>NCP Pendites Aplicar</span>
                <v-icon size="16" class="ml-auto">
                  mdi-open-in-new
                </v-icon>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

    </v-row>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGoInOrNew } from '@/composables/useGoInOrNew'

const router = useRouter()
const { goInOrNew } = useGoInOrNew()

const openMenu = ref<string | null>(null)

const ano = computed(() => {
  return new Date().getFullYear()
})

function toggleMenu(menu: string) {
  openMenu.value = openMenu.value === menu ? null : menu
}

function goTo(path: string) {
  router.push(path)
}

const openNewTab = (
    path: string,
    title: string,
    icon: string
) => {
  goInOrNew(new MouseEvent('click'), {
    appKey: 'tilk',
    path,
    title,
    icon,
    forceNew: true,
    focus: true,
  })
}
</script>

<style scoped>
.tilk-home {
  width: 100%;
  box-sizing: border-box;
  padding: 24px;
}

.home-header {
  margin-bottom: 22px;
}

.home-kicker {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 700;
  color: #155a9c;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.home-title {
  margin: 0;
  font-size: 30px;
  font-weight: 800;
  color: #26313d;
}

.home-subtitle {
  margin: 6px 0 0;
  font-size: 15px;
  color: #6d7782;
}

.module-card {
  border: 1px solid #e5e9ee;
  border-radius: 18px;
  background: #fff;
  overflow: hidden;
  transition: 0.2s ease;
}

.module-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 32px rgba(15, 39, 71, 0.12);
}

.module-content {
  min-height: 118px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
}

.module-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: #eef5fc;
  color: #155a9c;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.module-text {
  flex: 1;
}

.module-content h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 750;
  color: #313b45;
}

.module-content p {
  margin: 5px 0 0;
  font-size: 14px;
  color: #77818c;
}

.arrow-icon {
  color: #8a939c;
  margin-left: auto;
}

.submenu-list {
  border-top: 1px solid #edf0f3;
  padding: 8px;
  background: #fafbfc;
}

.submenu-list button {
  width: 100%;
  border: 0;
  background: transparent;
  padding: 13px 12px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #404b56;
  font-size: 15px;
  text-align: left;
  cursor: pointer;
}

.submenu-list button:hover {
  background: #eef5fc;
  color: #155a9c;
}

.submenu-list .v-icon {
  color: #89939c;
}

.submenu-list button:hover .v-icon {
  color: #155a9c;
}

@media (max-width: 960px) {
  .tilk-home {
    padding: 18px;
  }

  .home-title {
    font-size: 26px;
  }

  .module-content {
    min-height: 106px;
  }
}

@media (max-width: 600px) {
  .tilk-home {
    padding: 0;
  }

  .home-header {
    padding: 14px;
    margin-bottom: 14px;
  }

  .v-row {
    margin: 0 !important;
  }

  .v-col {
    padding: 0 !important;
  }

  .module-card {
    width: 100%;
  }

  .home-title {
    font-size: 24px;
  }

  .home-subtitle {
    font-size: 14px;
  }

  .module-content {
    padding: 16px;
    min-height: 92px;
  }

  .module-icon {
    width: 48px;
    height: 48px;
    border-radius: 14px;
  }

  .module-content h3 {
    font-size: 18px;
  }

  .module-content p {
    font-size: 13px;
  }

  .submenu-list button {
    font-size: 14px;
    padding: 12px 10px;
  }
}
</style>
