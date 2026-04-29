<template>
  <div class="task-sidebar">
    <div class="task-sidebar-toolbar">
      <div class="user-box">
        {{usuario}}
      </div>

      <div class="toolbar-icons">
        <v-btn icon="mdi-reload" @click="getInbox" variant="text" density="comfortable" />
        <v-btn icon="mdi-card-plus" variant="text" @click="setVistaInbox('new_recordatorio')" density="comfortable" />
        <v-btn icon="mdi-plus" variant="text" @click="setVistaInbox('new_task')" density="comfortable" />
        <v-btn icon="mdi-home-outline" @click="setVistaPrincipal('index')" variant="text" density="comfortable" />
        <v-btn icon="mdi-format-list-bulleted" @click="setVistaPrincipal('admin')" variant="text" density="comfortable" />
<!--        <v-btn icon="mdi-square-edit-outline" variant="text" density="comfortable" />-->
<!--        <v-btn icon="mdi-dots-vertical" variant="text" density="comfortable" />-->
      </div>
    </div>
    <div class="task-sidebar-body">
      <div v-if="vista === 'index'">
        <div class="section-header-top">
          <div>
            <div class="section-title">Área de Trábajo</div>
            <div class="section-subtitle">Proyectos y Tareas Asignados</div>
          </div>

          <div class="section-actions">
            <v-btn icon="mdi-bell-off-outline" variant="text" density="comfortable" />
<!--            <v-btn icon="mdi-account-plus-outline" variant="text" density="comfortable" />-->
          </div>
        </div>

        <div class="search-wrap">
          <v-text-field
              placeholder="Buscar solicitud o área"
              prepend-inner-icon="mdi-magnify"
              density="comfortable"
              variant="solo-filled"
              flat
              hide-details
              class="dark-search"
          />
        </div>
        <TaskInboxSidebarSection title="Proyectos">
          <TaskInboxListItem
              v-for="item in Projects"
              :key="item.id"
              :item="item"
              :active="item.id === activeId"
              mode="dark"
              type="project"
              @select-project="$emit('select', {id:item.id, type:'project'})"
              @select-task="$emit('select', {id:$event.task.id, type:'task'})"
          />
        </TaskInboxSidebarSection>

        <TaskInboxSidebarSection title="Tareas">
          <TaskInboxListItem
              v-for="item in tasksSinProyecto"
              :key="item.id"
              :item="item"
              type="task"
              :active="item.id === activeId"
              mode="dark"
              @select-project="$emit('select', {id:item.id, type:'task'})"
          />
        </TaskInboxSidebarSection>
      </div>

      <div v-else-if="vista === 'admin'">
        <EspacioTrabajoSidebar/>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import TaskInboxListItem from './TaskInboxListItem.vue'
import TaskInboxSidebarSection from './TaskInboxSidebarSection.vue'
import EspacioTrabajoSidebar from "~/components/tasks/admin/EspacioTrabajoSidebar.vue";
import {useTKStore} from "@/store/tk/tk.store";


import { storeToRefs } from 'pinia'
import {useUiStore} from "~/store/ui";
const tkStore = useTKStore()
const { vista, Projects, Tasks } = storeToRefs(tkStore)
const { setVistaPrincipal, getInbox , setVistaInbox} = tkStore
const usuario = localStorage.getItem("usuario")
const useUi = useUiStore();
const openProject = (project: any) => {
  console.log("proyecto", project)
}

const openTask = (payload: { project: any; task: any }) => {
  console.log("proyecto", payload.project)
  console.log("tarea", payload.task)
}

const props = defineProps<{
  items: any[]
  activeId: number
}>()
const tasksSinProyecto = computed(() => {
  return Tasks.value.filter((item: any) => !item.project_id)
})
defineEmits<{
  (e: 'select', id: number, type: 'project' | 'task'): void
}>()

const channelItems = computed(() =>
    props.items.filter((x) => x.group === 'channels')
)

const directItems = computed(() =>
    props.items.filter((x) => x.group !== 'channels')
)
</script>

<style scoped>
.task-sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #2a3040;
  color: #d8dde7;
  border-right: 1px solid rgba(255, 255, 255, 0.06);
}

.task-sidebar-toolbar {
  height: 72px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #272d3a;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.user-box {
  display: flex;
  align-items: center;
}

.toolbar-icons {
  display: flex;
  align-items: center;
  gap: 2px;
}

.toolbar-icons :deep(.v-btn) {
  color: #eef3fb;
}

.task-sidebar-body {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 12px;
}

.section-header-top {
  padding: 18px 18px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-size: 20px;
  font-weight: 800;
  color: #ffffff;
}

.section-subtitle {
  font-size: 13px;
  color: #9fa8b8;
  margin-top: 2px;
}

.section-actions {
  display: flex;
  gap: 2px;
}

.section-actions :deep(.v-btn) {
  color: #d8dde7;
}

.search-wrap {
  padding: 0 16px 12px;
}

.dark-search :deep(.v-field) {
  background: #3a4253 !important;
  border-radius: 12px !important;
  box-shadow: none !important;
}

.dark-search :deep(.v-field__input) {
  color: #f2f5fb !important;
}

.dark-search :deep(.v-field__prepend-inner .v-icon) {
  color: #a7b0bf !important;
}

.dark-search :deep(input::placeholder) {
  color: #a7b0bf !important;
  opacity: 1;
}
</style>
