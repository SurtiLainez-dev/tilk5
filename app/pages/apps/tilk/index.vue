<template>
  <section class="tilk-home" >
    <div class="home-header">
      <div>
        <p class="home-kicker">Tilk Workspace</p>
        <h2 class="home-title">Tilk Home</h2>
        <p class="home-subtitle">
          Selecciona un módulo para comenzar.
        </p>
      </div>
    </div>

    <v-row dense>
      <v-col cols="12" sm="6" md="4">
        <v-card class="module-card" elevation="0">
          <button class="module-content w-100 text-left" type="button" :aria-expanded="openMenu === 'gestiones'" @click="toggleMenu('gestiones')">
            <div class="module-icon"><v-icon size="32">mdi-clipboard-text-outline</v-icon></div>
            <div class="module-text"><h3>Gestiones</h3><p>Documentos de posventa</p></div>
            <v-icon class="arrow-icon">{{ openMenu === 'gestiones' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
          </button>
          <v-expand-transition>
            <div v-if="openMenu === 'gestiones'" class="submenu-list">
              <button @click="goTo('/apps/tilk/gestiones/permisos-sin-placa')">
                <v-icon>mdi-motorbike</v-icon>
                <span>Imprimir permiso para circular sin placa</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

      <!-- PERFILES -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card
            class="module-card"
            elevation="0"
            @click="goTo('/apps/tilk/ventas/perfiles/nuevo')"
        >
          <div class="module-content">
            <div class="module-icon">
              <v-icon size="32">mdi-account-plus</v-icon>
            </div>

            <div>
              <h3>Nuevo Perfil</h3>
              <p>Cliente Nuevo</p>
            </div>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card
            class="module-card"
            elevation="0"
            @click="goTo('/apps/tilk/ventas/perfiles')"
        >
          <div class="module-content">
            <div class="module-icon">
              <v-icon size="32">mdi-account-group</v-icon>
            </div>

            <div>
              <h3>Perfiles</h3>
              <p>Gestión de perfiles de clientes.</p>
            </div>
          </div>
        </v-card>
      </v-col>

      <!-- VENTAS -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div class="module-content" @click="toggleMenu('ventas')">
            <div class="module-icon">
              <v-icon size="32">mdi-cart</v-icon>
            </div>

            <div class="module-text">
              <h3>Ventas</h3>
              <p>Gestiones con ventas</p>
            </div>

            <v-icon class="arrow-icon">
              {{ openMenu === 'ventas' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div v-if="openMenu === 'ventas'" class="submenu-list">
              <button @click="goTo('/apps/tilk/ventas')">
                <v-icon>mdi-calendar</v-icon>
                <span>Ventas 6 meses</span>
              </button>

              <button @click="goTo('/apps/tilk/ventas/mora')">
                <v-icon>mdi-alert</v-icon>
                <span>Ventas en mora</span>
              </button>

              <button @click="goTo('/apps/tilk/ventas/canceladas')">
                <v-icon>mdi-cancel</v-icon>
                <span>Ventas canceladas</span>
              </button>

              <button @click="goTo('/apps/tilk/ventas/search')">
                <v-icon>mdi-magnify</v-icon>
                <span>Búsqueda de venta</span>
              </button>

              <button @click="goTo('/apps/tilk/ventas/buscar-serie')">
                <v-icon>mdi-barcode-scan</v-icon>
                <span>Búsqueda por serie</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

      <!-- SOLICITUDES -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0" disabled>
          <div class="module-content" @click="toggleMenu('solicitudes')">
            <div class="module-icon">
              <v-icon size="32">mdi-file-document-outline</v-icon>
            </div>

            <div class="module-text">
              <h3>Solicitudes</h3>
              <p>Carrito de compra</p>
            </div>

            <v-icon class="arrow-icon">
              {{ openMenu === 'solicitudes' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div v-if="openMenu === 'solicitudes'" class="submenu-list">
              <button @click="goTo('/apps/tilk/solicitudes/mis-solicitudes')">
                <v-icon>mdi-clipboard-account</v-icon>
                <span>Mis solicitudes</span>
              </button>

              <button @click="goTo('/apps/tilk/solicitudes/sucursal')">
                <v-icon>mdi-store</v-icon>
                <span>Solicitudes de la sucursal</span>
              </button>

              <button @click="goTo('/apps/tilk/solicitudes/buscar-cliente')">
                <v-icon>mdi-account-search</v-icon>
                <span>Buscar solicitud por cliente</span>
              </button>

              <button @click="goTo('/apps/tilk/solicitudes/buscar-serie')">
                <v-icon>mdi-barcode-scan</v-icon>
                <span>Buscar solicitud por serie</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>


      <!-- GARANTÍAS -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div class="module-content" @click="toggleMenu('garantias')">
            <div class="module-icon">
              <v-icon size="32">mdi-shield-check-outline</v-icon>
            </div>
            <div class="module-text">
              <h3>Garantías</h3>
              <p>Gestión de fichas de garantía</p>
            </div>
            <v-icon class="arrow-icon">
              {{ openMenu === 'garantias' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>
          <v-expand-transition>
            <div v-if="openMenu === 'garantias'" class="submenu-list">
              <button @click="abrirGarantia('nueva')">
                <v-icon>mdi-file-plus-outline</v-icon>
                <span>Nueva ficha de garantía</span>
              </button>
              <button @click="abrirGarantia('listado')">
                <v-icon>mdi-clipboard-list-outline</v-icon>
                <span>Fichas de garantía</span>
              </button>
              <button @click="abrirGarantia('buscar')">
                <v-icon>mdi-file-search-outline</v-icon>
                <span>Buscar ficha de garantía</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>


      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div class="module-content" role="button" tabindex="0"
            :aria-expanded="openMenu === 'ordenes-entrada'"
            @click="toggleMenu('ordenes-entrada')"
            @keydown.enter.prevent="toggleMenu('ordenes-entrada')"
            @keydown.space.prevent="toggleMenu('ordenes-entrada')">
            <div class="module-icon">
              <v-icon size="32">mdi-package-down</v-icon>
            </div>
            <div class="module-text">
              <h3>Órdenes de Entradas</h3>
              <p>Recepción de artículos por sucursal</p>
            </div>
            <v-icon class="arrow-icon">
              {{ openMenu === 'ordenes-entrada' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div v-if="openMenu === 'ordenes-entrada'" class="submenu-list">
              <button type="button" @click="abrirOrdenes(true)">
                <v-icon>mdi-plus</v-icon>
                <span>Crear orden</span>
              </button>
              <button type="button" @click="abrirOrdenes(false)">
                <v-icon>mdi-format-list-bulleted</v-icon>
                <span>Ver órdenes de la sucursal</span>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

      <!-- INVENTARIO -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card
            class="module-card"
            elevation="0"
            @click="abrirInventario"
        >
          <div class="module-content">
            <div class="module-icon">
              <v-icon size="32">mdi-package-variant-closed</v-icon>
            </div>

            <div>
              <h3>Inventario</h3>
              <p>Consulta de artículos y disponibilidad</p>
            </div>
          </div>
        </v-card>
      </v-col>

    </v-row>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useGoInOrNew } from "@/composables/useGoInOrNew";

const router = useRouter();
const { goInOrNew } = useGoInOrNew();

const openMenu = ref<string | null>(null);

function toggleMenu(menu: string) {
  openMenu.value = openMenu.value === menu ? null : menu;
}

function goTo(path: string) {
  router.push(path);
}

function abrirOrdenes(nueva: boolean) {
  void goInOrNew(null, {
    appKey: "tilk",
    path: nueva ? "/apps/tilk/ordenes-entrada/nueva" : "/apps/tilk/ordenes-entrada",
    title: nueva ? "Crear orden de entrada" : "Órdenes de la sucursal",
    icon: "mdi-package-down",
    forceNew: true,
  });
}

function abrirInventario(event: MouseEvent) {
  goInOrNew(event, {
    appKey: "tilk",
    path: "/apps/tilk/inventario",
    title: "Inventario",
    icon: "mdi-package-variant-closed",
    forceNew: true,
    focus: true,
  });
}

type GarantiaOpcion = "nueva" | "listado" | "buscar";

const opcionesGarantia: Record<
    GarantiaOpcion,
    {
      path: string;
      title: string;
      icon: string;
    }
> = {
  nueva: {
    path: "/apps/tilk/garantias/nueva_ficha",
    title: "Nueva ficha de garantía",
    icon: "mdi-file-plus-outline",
  },
  listado: {
    path: "/apps/tilk/garantias",
    title: "Fichas de garantía",
    icon: "mdi-clipboard-list-outline",
  },
  buscar: {
    path: "/apps/tilk/garantias/buscar",
    title: "Buscar ficha de garantía",
    icon: "mdi-file-search-outline",
  },
};

function abrirGarantia(opcion: GarantiaOpcion) {
  const config = opcionesGarantia[opcion];

  goInOrNew(new MouseEvent("click"), {
    appKey: "tilk",
    path: config.path,
    title: config.title,
    icon: config.icon,
    forceNew: true,
    focus: true,
  });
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
