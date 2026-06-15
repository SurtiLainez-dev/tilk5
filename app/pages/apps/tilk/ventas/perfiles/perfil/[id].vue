<template>
  <div class="pa-4 cliente-page">
    <!-- BOTÓN REGRESAR -->
    <div class="mb-3">
      <v-btn
          variant="tonal"
          color="primary"
          rounded="xl"
          prepend-icon="mdi-arrow-left"
          class="btn-regresar"
          @click="regresarPerfiles"
      >
        Regresar a perfiles
      </v-btn>
    </div>

    <div v-if="st.loading">Cargando perfil...</div>
    <div v-else-if="st.error" class="text-red">{{ st.error }}</div>

    <div v-else-if="perfil">
      <ClienteProfileHeaderCard
          :cliente="perfil"
          v-model:active="active"
          @editar="() => console.log('editar')"
          @accion="() => console.log('accion')"
      />

      <div class="mt-4">
        <ClienteInfo v-if="active === 'info'" :cliente="perfil" />
        <DireccionesCliente v-if="active === 'direcciones'" :perfil="perfil" />
        <ClienteAgendaTelefonica  @actualizado="recargarPerfil" v-if="active === 'agenda'" :key="agendaKey" :perfil="perfil" />
        <ClienteBibliotecaDigital v-if="active === 'documentos'" :cliente="perfil" />
        <ClienteRegistroActualizaciones v-if="active === 'registros_datos'" :cliente="perfil"/>
        <ClienteCarritosCompra
            v-if="active === 'carritos'"
            :carritos="carritos"
            :slug-cliente="id"
            :perfil="perfil"
            @ver-carrito="verCarrito"
            @editar-nombre="abrirEditarNombreCarrito"
        />
        <ClienteInventario
            v-if="active === 'inventario'"
            :cliente="perfil"
            :carritos-abiertos="carritosAbiertos"
            @ver-articulo="verArticulo"
            @agregar-carrito-nuevo="crearCarritoNuevoConArticulo"
            @agregar-carrito-existente="agregarArticuloCarritoExistente"
        />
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


    <div v-else>
      No hay datos
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { CarritoCompraService } from "~/services/ventas/carritocompra.service";
import ClienteProfileHeaderCard from "@/components/tilk/perfiles/ClienteProfileHeaderCard.vue";
import ClienteInfo from "@/components/tilk/perfiles/ClienteInfo.vue";
import DireccionesCliente from "@/components/tilk/perfiles/DireccionesCliente.vue";
import ClienteAgendaTelefonica from "@/components/tilk/perfiles/ClienteAgendaTelefonica.vue";
import ClienteBibliotecaDigital from "@/components/tilk/perfiles/ClienteBibliotecaDigital.vue";
import ClienteRegistroActualizaciones from "@/components/tilk/perfiles/ClienteRegistroActualizaciones.vue";
import ClienteInventario from "@/components/tilk/perfiles/ClienteInventario.vue";
import ClienteCarritosCompra from "@/components/tilk/perfiles/ClienteCarritosCompra.vue";

import { useTabsStore } from "@/store/tabs.store";
import { useTilkPestanasStore } from "@/store/tilk.store";
import { useUiStore } from "~/store/ui";

const route = useRoute();
const router = useRouter();

const useCarritoCompra = CarritoCompraService();
const tabs = useTabsStore();
const tilk = useTilkPestanasStore();

const agendaKey = ref(0);
const reloadPerfilKey = ref(0);

const dialogEditarCarrito = ref(false);
const carritoEditando = ref<any | null>(null);
const nombreCarritoEditando = ref("");

const tabId = computed(() => tabs.activeId);

const id = computed(() => String(route.params.id || ""));

const payload = computed(() => ({
  id: id.value,
  reload: reloadPerfilKey.value,
}));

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

const active = ref<
    | "info"
    | "direcciones"
    | "agenda"
    | "registros_datos"
    | "documentos"
    | "carritos"
    | "inventario"
    | "sdc"
    | "ventas"
>("info");

const getCarrtioCompra = async () => {
  await useCarritoCompra.getCarritoCompra(id.value);
};

const recargarPerfil = async () => {
  reloadPerfilKey.value++;

  await tilk.fetchData(tabId.value, "perfiles_id", payload.value);

  agendaKey.value++;
};

watchEffect(() => {
  if (!tabId.value) return;
  if (!id.value) return;

  tilk.fetchData(tabId.value, "perfiles_id", payload.value);
});

watch(
    () => perfil.value?.slug,
    async (slug) => {
      if (!slug) return;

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

function regresarPerfiles() {
  router.push("/apps/tilk/ventas/perfiles");
}

async function crearCarritoNuevoConArticulo(payload: any) {
  try {
    const clienteId = payload.cliente?.slug;
    const articuloId = payload.articulo?.articulo;

    if (!clienteId || !articuloId) {
      useUiStore().notify(
          "No se puede agregar el articulo al carrtito. Por favor recarga el perfil nuevamente",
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
</style>
