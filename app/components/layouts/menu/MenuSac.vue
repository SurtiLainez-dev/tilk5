<template>
  <v-menu open-on-hover :close-on-content-click="false" offset="10">
    <template #activator="{ props }">
      <v-btn v-bind="props" variant="text" class="menu-btn text-white" density="comfortable">
        Sac
        <v-icon size="16" class="ml-1">mdi-chevron-down</v-icon>
      </v-btn>
    </template>

    <v-card class="menu-card" elevation="12">
      <v-list density="compact">
        <v-list-item
            title="Traspasos"
            @click="open('sac:traspasos')"
        />
        <v-list-item title="Ver políticas de garantía" @click="open('sac:politicas')" />
        <v-list-item title="Nueva política de garantía" @click="open('sac:politicas:nueva')" />
      </v-list>
    </v-card>


  </v-menu>

<!--  <v-menu open-on-hover :close-on-content-click="false" offset="10">-->
<!--    <template #activator="{ props }">-->
<!--      <v-btn v-bind="props" variant="text" class="menu-btn" density="comfortable">-->
<!--        Ventas-->
<!--        <v-icon size="16" class="ml-1">mdi-chevron-down</v-icon>-->
<!--      </v-btn>-->
<!--    </template>-->

<!--    <v-card class="menu-card" elevation="12">-->
<!--      <v-list density="compact">-->

<!--        <v-menu open-on-hover location="end" offset="10">-->
<!--          <template #activator="{ props }">-->
<!--            <v-list-item v-bind="props" title="Ajuste de Cuentas" prepend-icon="mdi-cart" append-icon="mdi-chevron-right" />-->
<!--          </template>-->

<!--          <v-card class="menu-card" elevation="12">-->
<!--            <v-list density="compact">-->
<!--              <v-list-item title="Ajustes Creados" @click="open('contabilidad:ventas:ajustes')" />-->
<!--              <v-list-item title="Nuevo Ajuste" @click="open('contabilidad:ventas:nuevo_ajuste')" />-->
<!--              <v-list-item title="Busqueda Profunda" @click="open('contabilidad:ventas:nuevo_ajuste')" />-->
<!--              &lt;!&ndash;              <v-divider class="my-1" />&ndash;&gt;-->
<!--              &lt;!&ndash;              <v-list-item title="Búsqueda de venta" prepend-icon="mdi-magnify" @click="open('ventas:buscar')" />&ndash;&gt;-->
<!--              &lt;!&ndash;              <v-list-item title="Búsqueda por serie" prepend-icon="mdi-barcode-scan" @click="open('ventas:serie')" />&ndash;&gt;-->
<!--            </v-list>-->
<!--          </v-card>-->
<!--        </v-menu>-->
<!--      </v-list>-->
<!--    </v-card>-->
<!--  </v-menu>-->
  <v-menu offset="10">
    <template #activator="{ props }">
      <v-btn v-bind="props" variant="text" class="menu-btn text-white" prepend-icon="mdi-headset" append-icon="mdi-chevron-down">Gestiones</v-btn>
    </template>
    <v-list density="comfortable" class="menu-card">
      <v-list-item title="Crear preguntas" prepend-icon="mdi-text-box-edit-outline" to="/apps/sac/gestiones?vista=preguntas" />
      <v-list-item title="Gestiones pendientes" prepend-icon="mdi-phone-clock-outline" to="/apps/sac/gestiones?vista=pendientes" />
      <v-list-item title="Gestiones realizadas" prepend-icon="mdi-check-circle-outline" to="/apps/sac/gestiones?vista=realizadas" />
      <v-list-item title="Informes" prepend-icon="mdi-chart-box-outline" to="/apps/sac/gestiones?vista=informes" />
    </v-list>
  </v-menu>
</template>

<script lang="ts" setup>
import { useRouter } from "vue-router";
import { useTabsStore } from "@/store/tabs.store";

const router = useRouter();
const tabsStore = useTabsStore();

const props = defineProps<{ tabId: string }>();

const open = (key: string)=> {
  const map: Record<string, { to: string; title: string }> = {
    "sac:traspasos":          { to: "/apps/sac/traspasos",      title: "SAC - Traspasos" },
    "sac:politicas":          { to: "/apps/sac/politicas-garantia", title: "SAC - Políticas de garantía" },
    "sac:politicas:nueva":    { to: "/apps/sac/politicas-garantia?nueva=1", title: "SAC - Nueva política de garantía" },
  };

  const item = map[key];
  if (!item) return;

  router.push(item.to);
  tabsStore.updateTitle(props.tabId, item.title);
}
</script>

<style scoped>
.menu-btn {
  color: rgba(255, 255, 255, 0.9) !important;
  text-transform: none;
  font-weight: 600;
  border-radius: 10px;
}
.menu-btn:hover {
  background: rgba(255, 255, 255, 0.12);
}
.menu-card {
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  min-width: 260px;
}
:deep(.v-btn--icon) {
  color: rgba(255, 255, 255, 0.92);
}
</style>
