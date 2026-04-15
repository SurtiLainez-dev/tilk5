<template>
  <div class="pa-4">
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
        <ClienteInfo v-if="active === 'info'" :cliente="perfil"/>
        <DireccionesCliente v-if="active === 'direcciones'" :perfil="perfil"/>
        <ClienteAgendaTelefonica v-if="active === 'agenda'" :perfil="perfil"/>
        <ClienteBibliotecaDigital v-if="active === 'documentos'" :cliente="perfil"/>
        <ClienteRegistroActualizaciones v-if="active === 'registros_datos'" :cliente="perfil"/>
        <ClienteInventario v-if="active === 'inventario'" :cliente="perfil"/>
      </div>
    </div>

    <div v-else>
      No hay datos
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watchEffect } from "vue";
import { useRoute } from "vue-router";
import ClienteProfileHeaderCard from "@/components/tilk/perfiles/ClienteProfileHeaderCard.vue";
import ClienteInfo from "@/components/tilk/perfiles/ClienteInfo.vue";
import DireccionesCliente from "@/components/tilk/perfiles/DireccionesCliente.vue";
import ClienteAgendaTelefonica from "@/components/tilk/perfiles/ClienteAgendaTelefonica.vue";
import ClienteBibliotecaDigital from "@/components/tilk/perfiles/ClienteBibliotecaDigital.vue";
import { useTabsStore } from "@/store/tabs.store";
import { useTilkPestanasStore } from "@/store/tilk.store";
import ClienteRegistroActualizaciones from "@/components/tilk/perfiles/ClienteRegistroActualizaciones.vue";
import ClienteInventario from "@/components/tilk/perfiles/ClienteInventario.vue";


const route = useRoute();
const tabs = useTabsStore();
const tilk = useTilkPestanasStore();

// 1) tabId = pestaña activa (tu sistema)
const tabId = computed(() => tabs.activeId);

// 2) id desde la ruta
const id = computed(() => Number(route.params.id));

// 3) payload para tu registry
const payload = computed(() => ({ id: id.value }));

// 4) estado cacheado
const st = computed(() => tilk.getState(tabId.value, "perfiles_id", payload.value));
const perfil = computed(() => st.value.data); // aquí debe ser ClienteType

// 5) cargar al entrar (y si cambia el id)
watchEffect(() => {
  if (!tabId.value) return;
  if (!Number.isFinite(id.value) || id.value <= 0) return;

  tilk.fetchData(tabId.value, "perfiles_id", payload.value);
});

// 6) opcional: actualiza el título del tab cuando ya tengas datos
watchEffect(() => {
  if (!perfil.value) return;
  const title = `${perfil.value.nombres ?? ""} ${perfil.value.apellidos ?? ""}`.trim();
  if (title) tabs.updateTitle(tabId.value, title);
});


const active = ref<
    | "info" | "direcciones" | "agenda" | "registros_datos"
    | "documentos" | "carritos" | "inventario" | "sdc" | "ventas"
>("info");

</script>
