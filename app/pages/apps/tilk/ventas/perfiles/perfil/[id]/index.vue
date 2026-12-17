<template>
  <div class="pa-4 cliente-page">
    <div v-if="st.loading && !actualizandoPerfil">Cargando perfil...</div>
    <div v-else-if="st.error && !perfil" class="text-red">{{ st.error }}</div>

    <div v-else-if="perfil">
      <ClienteProfileHeaderCard
          :cliente="perfil"
          :actualizando="actualizandoPerfil"
          @actualizar="actualizarPerfilVisible"
          v-model:active="active"
          @editar="() => console.log('editar')"
          @accion="() => console.log('accion')"
      />

      <!-- NAV RESPONSIVE -->
      <v-card class="cliente-nav-card mt-3">
        <v-slide-group show-arrows class="cliente-nav-scroll">
          <v-slide-group-item
              v-for="item in visibleNavItems"
              :key="item.value"
          >
            <v-btn
                class="cliente-nav-btn"
                :class="{ active: active === item.value }"
                variant="text"
                rounded="lg"
                :prepend-icon="item.icon"
                @click="active = item.value"
            >
              {{ item.label }}
            </v-btn>
          </v-slide-group-item>

          <v-slide-group-item v-if="extraNavItems.length">
            <v-menu location="bottom end">
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    class="cliente-nav-btn"
                    variant="text"
                    rounded="lg"
                    prepend-icon="mdi-dots-horizontal"
                >
                  Más
                </v-btn>
              </template>

              <v-list class="rounded-xl" density="comfortable">
                <v-list-item
                    v-for="item in extraNavItems"
                    :key="item.value"
                    @click="active = item.value"
                >
                  <template #prepend>
                    <v-icon :icon="item.icon" />
                  </template>

                  <v-list-item-title>
                    {{ item.label }}
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </v-slide-group-item>
        </v-slide-group>
      </v-card>

      <div class="mt-4">
        <ClienteInfo v-if="active === 'info'" :cliente="perfil" @crear-precalificacion="active = 'precalificaciones'" @perfil-guardado="actualizarPerfilVisible" />
        <DireccionesCliente v-if="active === 'direcciones'" :perfil="perfil" @actualizar="actualizarPerfilVisible" />
        <ClienteAgendaTelefonica v-if="active === 'agenda'" :key="agendaKey" :perfil="perfil" @actualizado="recargarPerfil"/>
        <ClienteBibliotecaDigital v-if="active === 'documentos'" :cliente="perfil" />
        <ClienteRegistroActualizaciones v-if="active === 'registros_datos'" :cliente="perfil" />
        <ClienteCarritosCompra v-if="active === 'carritos'" :carritos="carritos" :slug-cliente="id" :perfil="perfil" @ver-carrito="verCarrito" @editar-nombre="abrirEditarNombreCarrito" @actualizado="recargarPerfil"/>
        <ClienteInventario v-if="active === 'inventario'" :cliente="perfil" :carritos-abiertos="carritosAbiertos" @ver-articulo="verArticulo" @agregar-carrito-nuevo="crearCarritoNuevoConArticulo" @agregar-carrito-existente="agregarArticuloCarritoExistente"/>

        <v-card v-if="active === 'sdc'" variant="flat" class="pa-4 pa-md-6">
          <ClienteSdc :cliente-id="perfil.slug" :solicitudes="perfil?.solicitudes_credito || []"/>
        </v-card>

        <v-card v-if="active === 'ventas'" class="pa-4 rounded-xl">
          <ClienteVentas :ventas="perfil.ventas"/>
        </v-card>

        <ClientePrecalificaciones v-if="active === 'precalificaciones'" :cliente="perfil" @actualizado="recargarPerfil"/>
      </div>

      <v-dialog v-model="dialogEditarCarrito" max-width="420">
        <v-card class="rounded-xl">
          <v-card-title class="d-flex align-center ga-2">
            <v-icon icon="mdi-pencil-outline" />
            <span>Editar nombre del carrito</span>
          </v-card-title>

          <v-card-text>
            <v-text-field
                v-model="nombreCarritoEditando"
                label="Nombre del carrito"
                variant="outlined"
                density="comfortable"
                hide-details
            />
          </v-card-text>

          <v-card-actions>
            <v-spacer />
            <v-btn variant="text" @click="dialogEditarCarrito = false">
              Cancelar
            </v-btn>
            <v-btn
                color="primary"
                variant="flat"
                :disabled="!nombreCarritoEditando"
                @click="guardarNombreCarrito"
            >
              Guardar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>

    <div v-else>No hay datos</div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDisplay } from "vuetify";
import { CarritoCompraService } from "~/services/ventas/carritocompra.service";

import ClienteProfileHeaderCard from "~/components/tilk/perfiles/ClienteProfileHeaderCard.vue";
import ClienteInfo from "~/components/tilk/perfiles/ClienteInfo.vue";
import DireccionesCliente from "~/components/tilk/perfiles/DireccionesCliente.vue";
import ClienteAgendaTelefonica from "~/components/tilk/perfiles/ClienteAgendaTelefonica.vue";
import ClienteBibliotecaDigital from "~/components/tilk/perfiles/ClienteBibliotecaDigital.vue";
import ClienteRegistroActualizaciones from "~/components/tilk/perfiles/ClienteRegistroActualizaciones.vue";
import ClienteInventario from "~/components/tilk/perfiles/ClienteInventario.vue";
import ClienteCarritosCompra from "~/components/tilk/perfiles/ClienteCarritosCompra.vue";
import ClientePrecalificaciones from "~/components/tilk/perfiles/ClientePrecalificaciones.vue";
import ClienteVentas from "~/components/tilk/perfiles/ClienteVentas.vue";
import { useGoInOrNew } from "~/composables/useGoInOrNew"

const { goInOrNew } = useGoInOrNew()
import { useTabsStore } from "~/store/tabs.store";
import { useTilkPestanasStore } from "~/store/tilk.store";
import { useUiStore } from "~/store/ui";
import ClienteSdc from "~/components/tilk/perfiles/ClienteSdc.vue";

type ActiveTab =
    | "info"
    | "direcciones"
    | "agenda"
    | "registros_datos"
    | "documentos"
    | "carritos"
    | "inventario"
    | "sdc"
    | "ventas"
    | "precalificaciones";

const route = useRoute();
const router = useRouter();
const display = useDisplay();

const useCarritoCompra = CarritoCompraService();
const tabs = useTabsStore();
const tilk = useTilkPestanasStore();

const agendaKey = ref(0);
const reloadPerfilKey = ref(0);
const actualizandoPerfil = ref(false);
const ui = useUiStore();

const dialogEditarCarrito = ref(false);
const carritoEditando = ref<any | null>(null);
const nombreCarritoEditando = ref("");

const active = ref<ActiveTab>("info");

const navItems = computed(() => [
  { value: "info" as ActiveTab, label: "Info", icon: "mdi-account-details-outline" },
  { value: "direcciones" as ActiveTab, label: "Direcciones", icon: "mdi-map-marker-outline" },
  { value: "documentos" as ActiveTab, label: "Documentos", icon: "mdi-file-document-outline" },
  { value: "carritos" as ActiveTab, label: "Carritos", icon: "mdi-cart-outline" },
  { value: "sdc" as ActiveTab, label: "SDC", icon: "mdi-file-sign" },
  { value: "agenda" as ActiveTab, label: "Agenda", icon: "mdi-card-account-phone-outline" },
  { value: "registros_datos" as ActiveTab, label: "Actualizaciones", icon: "mdi-history" },
  { value: "inventario" as ActiveTab, label: "Inventario", icon: "mdi-warehouse" },
  { value: "ventas" as ActiveTab, label: "Ventas", icon: "mdi-receipt-text-outline" },
  { value: "precalificaciones" as ActiveTab, label: "Precalificaciones", icon: "mdi-credit-card-check-outline" },
]);

const maxVisibleItems = computed(() => {
  if (display.mobile.value) return 3;
  if (display.smAndDown.value) return 4;
  if (display.mdAndDown.value) return 5;
  return navItems.value.length;
});

const visibleNavItems = computed(() => {
  return navItems.value.slice(0, maxVisibleItems.value);
});

const extraNavItems = computed(() => {
  return navItems.value.slice(maxVisibleItems.value);
});

const tabId = ref(String(tabs.activeId || ""))
const id = ref(String(route.params.id || ""))

const payload = computed(() => ({
  id: id.value,
  reload: reloadPerfilKey.value
}))

const st = computed(() => {
  return tilk.getState(tabId.value, "perfiles_id", payload.value);
});

const perfil = computed(() => st.value.data);

const carritos = computed(() => {
  return useCarritoCompra.CARRITOS.value || [];
});

const carritosAbiertos = computed(() => {
  return carritos.value.filter((c: any) => c.estado === "ABIERTO");
});

const getCarrtioCompra = async () => {
  await useCarritoCompra.getCarritoCompra(id.value);
};

const recargarPerfil = async () => {
  reloadPerfilKey.value++;
  await tilk.fetchData(tabId.value, "perfiles_id", payload.value);
  agendaKey.value++;
};

const esTabActivo = computed(() => tabs.activeId === tabId.value)

const cargarPerfil = async (force = false) => {
  if (!tabId.value || !id.value) return;
  await tilk.fetchData(tabId.value, "perfiles_id", payload.value, { force });
};

const actualizarPerfilVisible = async () => {
  if (!tabId.value || !id.value || actualizandoPerfil.value || st.value.loading) return;
  const pestaña = tabId.value;
  const consulta = payload.value;
  actualizandoPerfil.value = true;
  try {
    await tilk.fetchData(pestaña, "perfiles_id", consulta, { force: true });
    const resultado = tilk.getState(pestaña, "perfiles_id", consulta);
    if (resultado.error || !resultado.data) {
      ui.notify("No se pudo actualizar la información del cliente.", "error");
      return;
    }
    ui.notify("Información del cliente actualizada.", "success");
  } finally {
    actualizandoPerfil.value = false;
  }
};

onMounted(async () => {
  await cargarPerfil();
});

// onActivated(async () => {
//   if (tabs.activeId !== tabId.value) return;
//   await cargarPerfil();
// });

watch(
    () => perfil.value?.slug,
    async (slug) => {
      if (!slug) return;

      // await cargarPerfil();
      await getCarrtioCompra();
    },
    { immediate: true }
);

watchEffect(() => {
  if (!tabId.value) return;
  if (!perfil.value) return;

  const title = `${perfil.value.nombres ?? ""} ${perfil.value.apellidos ?? ""}`.trim();

  if (title) {
    tabs.updateTitle(tabId.value, title);
  }
});

async function crearCarritoNuevoConArticulo(payload: any) {
  try {
    const clienteId = payload.cliente?.slug;
    const articuloId = payload.articulo?.articulo;

    if (!clienteId || !articuloId) {
      useUiStore().notify(
          "No se puede agregar el artículo al carrito. Por favor recarga el perfil nuevamente",
          "error"
      );
      return;
    }

    await useCarritoCompra.guardarCarrito({
      nombre: payload.nombre,
      cliente_id: clienteId,
      articulo_id: articuloId,
      sucursal_id: payload.cliente?.sucursal_id ?? null,
      cantidad: 1,
    });

    await getCarrtioCompra();
  } catch (error) {
    console.error("Error creando carrito", error);
  }
}

function verArticulo(articulo: any) {
  console.log("Ver artículo", articulo);
}

async function agregarArticuloCarritoExistente(payload: any) {
  try {
    const carritoId = payload.carrito?.id;
    const articuloId = payload.articulo?.articulo;

    if (!carritoId || !articuloId) {
      useUiStore().notify(
          "No se puede agregar el artículo al carrito. Por favor recarga el perfil nuevamente",
          "error"
      );
      return;
    }

    await useCarritoCompra.agregarArticuloCarrito({
      carrito_id: carritoId,
      articulo_id: articuloId,
      cantidad: 1,
    });

    await getCarrtioCompra();
  } catch (error) {
    console.error("Error agregando artículo al carrito", error);
  }
}

function verCarrito(carrito: any) {
  console.log("Ver carrito", carrito);
}

function abrirEditarNombreCarrito(carrito: any) {
  carritoEditando.value = carrito;
  nombreCarritoEditando.value = carrito.nombre || "";
  dialogEditarCarrito.value = true;
}

async function guardarNombreCarrito() {
  if (!carritoEditando.value?.id) return;

  await useCarritoCompra.actualizarNombreCarrito({
    carrito_id: carritoEditando.value.id,
    nombre: nombreCarritoEditando.value,
  });

  dialogEditarCarrito.value = false;
  await getCarrtioCompra();
}
</script>

<style scoped>
.cliente-page {
  width: 100%;
}

.btn-regresar {
  text-transform: none;
  font-weight: 600;
  letter-spacing: 0;
  box-shadow: none;
}

.cliente-nav-card {
  border-radius: 18px;
  border: 1px solid rgba(20, 30, 45, 0.08);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  overflow: hidden;
}

.cliente-nav-scroll {
  padding: 8px;
}

.cliente-nav-btn {
  text-transform: none;
  font-weight: 700;
  letter-spacing: 0;
  margin-right: 6px;
  color: #374151;
}

.cliente-nav-btn.active {
  background: #e0f7ff;
  color: #00a9d6;
}

@media (max-width: 600px) {
  .cliente-page {
    padding: 10px !important;
  }

  .cliente-nav-scroll {
    padding: 6px;
  }

  .cliente-nav-btn {
    min-width: auto;
    padding-inline: 10px;
    font-size: 12px;
  }

  .btn-regresar {
    width: 100%;
  }
}
</style>
