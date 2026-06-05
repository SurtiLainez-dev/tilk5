<template>
  <div>
    <div class="precio-actions">
      <v-btn
          color="grey-darken-2"
          variant="tonal"
          prepend-icon="mdi-arrow-left"
          @click="cerrarPrecio"
      >
        Volver a gestiones
      </v-btn>
    </div>

    <Tk2PrecioForm
        v-if="cleanData"
        :articulo="cleanData.articulo"
        :precio="cleanData.precio"
        :planes="cleanData.planes"
        :impuestos="cleanData.impuestos"
        :ultimo-precio-costo="cleanData.ultimoPrecioCosto"
        :loading="st?.loading || saving"
        @guardar="guardarPrecio"
        @guardar-plan="guardarPlan"
        @desactivar-plan="desactivarPlan"
    />

    <v-card v-else class="pa-6" elevation="0">
      <v-progress-circular indeterminate />
      <span class="ml-3">Cargando precio...</span>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTabsStore } from '~/store/tabs.store'
import { useTilkPestanasStore } from '~/store/tilk.store'
import Tk2PrecioForm from '~/components/contabilidad/inventario/precios/Tk2PrecioForm.vue'
import { useInventarioStore } from '~/store/inventario.store'
import { useUiStore } from '~/store/ui'

type ActiveSection = 'inicio' | 'contado' | 'planes' | 'historial' | 'proveedor'

const route = useRoute()
const router = useRouter()
const tabs = useTabsStore()
const tilk = useTilkPestanasStore()
const useUi = useUiStore()

const saving = ref(false)
const activeSection = ref<ActiveSection>('inicio')

const tabId = computed(() => tabs.activeId)
const id = computed(() => String(route.params.cod || ''))
const payload = computed(() => ({ id: id.value }))

const st = computed(() => {
  if (!tabId.value || !id.value) return null

  return tilk.getState(
      tabId.value,
      'inventario_precio_articulo',
      payload.value
  )
})

const cleanData = computed(() => {
  const data = st.value?.data as any;

  return data?.data || data || null;
});
watch(
    () => [tabId.value, id.value],
    async ([currentTabId, currentId]) => {
      console.log("WATCH PRECIO:", {
        currentTabId,
        currentId,
        routeParams: route.params,
        payload: payload.value,
      });

      if (!currentTabId || !currentId) {
        console.warn("No hay tabId o id todavía");
        return;
      }

      await cargarPrecio();
    },
    { immediate: true }
);

async function cargarPrecio() {
  console.log("cargarPrecio ejecutado:", {
    tabId: tabId.value,
    id: id.value,
    payload: payload.value,
  });

  if (!tabId.value || !id.value) {
    console.warn("cargarPrecio detenido");
    return;
  }

  await tilk.fetchData(
      tabId.value,
      "inventario_precio_articulo",
      payload.value,
      { force: true }
  );

  console.log("Estado después de fetch:", st.value);
}

async function guardarPrecio(data: any) {
  try {
    saving.value = true

    const inventario = useInventarioStore()

    await inventario.storePrecio(id.value, data)

    await cargarPrecio()

    activeSection.value = 'inicio'

    useUi.notify(
        'Se ha guardado exitosamente el precio base',
        'success'
    )
  } catch (e: any) {
    useUi.notify(
        e?.response?.data?.message || 'Hubo un error al registrar el precio base',
        'error'
    )
  } finally {
    saving.value = false
  }
}

async function guardarPlan(data: any) {
  try {
    saving.value = true

    const inventario = useInventarioStore()

    await inventario.storePrecioPlan(id.value, data)

    await cargarPrecio()

    activeSection.value = 'inicio'

    useUi.notify(
        'Se ha guardado exitosamente el plan de pago',
        'success'
    )
  } catch (e: any) {
    useUi.notify(
        e?.response?.data?.message || 'Hubo un error al registrar el plan',
        'error'
    )
  } finally {
    saving.value = false
  }
}

async function cerrarPrecio() {
  const currentTabId = tabId.value

  if (currentTabId) {
    tilk.clearTab(currentTabId)
  }

  await router.push('/apps/contabilidad/articulos/gestiones')

  if (currentTabId) {
    tabs.closeTab(currentTabId)
  }
}
async function desactivarPlan(planId: number) {
  try {
    saving.value = true

    const inventario = useInventarioStore()

    await inventario.desactivarPrecioPlan(planId)

    await cargarPrecio()

    useUi.notify(
        'Plan desactivado correctamente',
        'success'
    )
  } catch (e: any) {
    useUi.notify(
        e?.response?.data?.message || 'Hubo un error al desactivar el plan',
        'error'
    )
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.precio-actions {
  display: flex;
  justify-content: flex-start;
  padding: 12px 18px 0;
}

@media (max-width: 700px) {
  .precio-actions {
    padding: 10px 12px 0;
  }

  .precio-actions .v-btn {
    width: 100%;
  }
}
</style>
