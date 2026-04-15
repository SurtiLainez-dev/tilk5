<template>
  <div class="tk-workspace-menu">
    <div class="tk-workspace-menu__header">
      <h2 class="tk-workspace-menu__title">Espacio de trabajo</h2>

      <v-btn
          icon
          @click="setVistaPrincipal('index')"
          variant="text"
          density="comfortable"
          size="small"
          class="tk-workspace-menu__close"
      >
        <v-icon size="24">mdi-close</v-icon>
      </v-btn>
    </div>

    <v-list bg-color="transparent" class="tk-workspace-menu__list py-0">
      <v-list-item
          v-for="item in menuItems"
          :key="item.key"
          :active="vistaEspacio === item.key"
          class="tk-workspace-menu__item"
          @click="setVistaEspacio(item.key)"
      >
        <template #prepend>
          <v-icon size="20" class="tk-workspace-menu__icon">
            {{ item.icon }}
          </v-icon>
        </template>

        <v-list-item-title class="tk-workspace-menu__label">
          {{ item.title }}
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue"
import {useTKStore} from "@/store/tk/tk.store";

import { storeToRefs } from 'pinia'

const tkStore = useTKStore()
const { vista, vistaEspacio } = storeToRefs(tkStore)
const { setVistaPrincipal, setVistaEspacio } = tkStore

type MenuItem = {
  key: string
  title: string
  icon: string
}

const menuItems: MenuItem[] = [
  { key: "index", title: "Inicio", icon: "mdi-view-dashboard" },
  { key: "newproject", title: "Nuevo Proyecto", icon: "mdi-plus" },
  { key: "projects", title: "Proyectos", icon: "mdi-briefcase-outline" },
  { key: "groups", title: "Grupos", icon: "mdi-account-group-outline" },
  { key: "all_tasks", title: "Todas las tareas", icon: "mdi-format-list-checks" },
  { key: "tags", title: "Tags", icon: "mdi-tag-outline" },
  { key: "new_type", title: "Tipos de tarea", icon: "mdi-shape-outline" },
  { key: "task_category", title: "Categorías", icon: "mdi-view-grid-outline" },
  { key: "task_statuses", title: "Estados", icon: "mdi-progress-clock" },
  { key: "task_priority", title: "Prioridades", icon: "mdi-flag-outline" },
  { key: "reports", title: "Informes", icon: "mdi-chart-box-outline" },
]
</script>

<style scoped>
.tk-workspace-menu {
  width: 100%;
  height: 100%;
  background: transparent;
  border-radius: 0;
  overflow: hidden;
}

.tk-workspace-menu__header {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.tk-workspace-menu__title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: 0;
  color: rgba(255, 255, 255, 0.92);
}

.tk-workspace-menu__close {
  color: rgba(255, 255, 255, 0.72);
}

.tk-workspace-menu__list {
  background: transparent !important;
  padding-top: 6px;
}

.tk-workspace-menu__item {
  min-height: 46px;
  padding: 0 18px !important;
  margin: 0 !important;
  background: transparent !important;
  color: inherit;
}

.tk-workspace-menu__item :deep(.v-list-item__prepend) {
  width: 28px;
  margin-right: 10px;
}

.tk-workspace-menu__icon {
  color: rgba(255, 255, 255, 0.62);
}

.tk-workspace-menu__label {
  font-size: 0.98rem;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.82);
}

.tk-workspace-menu__item:hover {
  background: rgba(255, 255, 255, 0.035) !important;
}

.tk-workspace-menu__item.v-list-item--active {
  background: transparent !important;
}

.tk-workspace-menu__item.v-list-item--active .tk-workspace-menu__label {
  color: #ffffff;
  font-weight: 600;
}

.tk-workspace-menu__item.v-list-item--active .tk-workspace-menu__icon {
  color: rgba(255, 255, 255, 0.9);
}

.tk-workspace-menu__item :deep(.v-list-item__overlay) {
  display: none;
}
</style>
