<template>
  <div class="task-sidebar">
    <div class="task-sidebar-toolbar">
      <div class="user-box">
        {{ usuario }}
      </div>

      <div class="toolbar-icons">
        <v-btn
            icon="mdi-reload"
            @click="getInbox"
            variant="text"
            density="comfortable"
        />

        <v-btn
            icon="mdi-card-plus"
            variant="text"
            @click="setVistaInbox('new_recordatorio')"
            density="comfortable"
        />

        <v-btn
            icon="mdi-plus"
            variant="text"
            @click="setVistaInbox('new_task')"
            density="comfortable"
        />

        <v-btn
            icon="mdi-checkbox-marked-circle-plus-outline"
            variant="text"
            @click="setVistaInbox('new_group')"
            density="comfortable"
        />

        <v-btn
            icon="mdi-home-outline"
            v-if="vista === 'admin'"
            @click="setVistaPrincipal('index')"
            variant="text"
            density="comfortable"
        />

        <v-btn
            icon="mdi-format-list-bulleted"
            v-if="vista === 'index' && admin === 1"
            @click="setVistaPrincipal('admin')"
            variant="text"
            density="comfortable"
        />
      </div>
    </div>

    <div class="task-sidebar-body">
      <div v-if="vista === 'index'" class="sidebar-scroll-content">

        <div class="section-header-top">
          <div>
            <div class="section-title">
              Área de Trabajo
            </div>

            <div class="section-subtitle">
              Proyectos, Grupos y Tareas Asignadas
            </div>
          </div>

          <div class="section-actions">
            <v-btn
                icon="mdi-bell-off-outline"
                variant="text"
                density="comfortable"
            />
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

        <TaskInboxSidebarSection
            v-if="Projects.length"
            title="Proyectos"
        >
          <TaskInboxListItem
              v-for="item in Projects"
              :key="'project-' + item.id"
              :item="item"
              :active="item.id === activeId"
              mode="dark"
              type="project"
              @select-project="
              $emit('select', {
                id: item.id,
                type: 'project'
              })
            "
              @select-task="
              $emit('select', {
                id: $event.task.id,
                type: 'task'
              })
            "
          />
        </TaskInboxSidebarSection>

        <!-- GRUPOS -->
        <TaskInboxSidebarSection
            v-if="Grupos.length"
            title="Grupos"
        >
          <TaskInboxListItem
              v-for="item in Grupos"
              :key="'grupo-' + item.id"
              :item="item"
              :active="item.id === activeId"
              mode="dark"
              type="grupo"
              @select-project="
              $emit('select', {
                id: item.id,
                type: 'grupo'
              })
            "
              @select-task="
              $emit('select', {
                id: $event.task.id,
                type: 'task'
              })
            "
          />
        </TaskInboxSidebarSection>

        <!-- TAREAS SUELTAS -->
        <TaskInboxSidebarSection
            v-if="tasksSinProyecto.length"
            title="Tareas"
        >
          <TaskInboxListItem
              v-for="item in tasksSinProyecto"
              :key="'task-' + item.id"
              :item="item"
              type="task"
              :active="item.id === activeId"
              mode="dark"
              @select-project="
              $emit('select', {
                id: item.id,
                type: 'task'
              })
            "
          />
        </TaskInboxSidebarSection>

      </div>

      <div v-else-if="vista === 'admin'">
        <EspacioTrabajoSidebar />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'

import TaskInboxListItem from './TaskInboxListItem.vue'
import TaskInboxSidebarSection from './TaskInboxSidebarSection.vue'
import EspacioTrabajoSidebar from '~/components/tasks/admin/EspacioTrabajoSidebar.vue'

import { useTKStore } from '~/store/tk/tk.store'

const tkStore = useTKStore()
const admin = Number(localStorage.getItem("admin"))
const {
  vista,
  Projects,
  Tasks,
  Grupos
} = storeToRefs(tkStore)

const {
  setVistaPrincipal,
  getInbox,
  setVistaInbox
} = tkStore

const usuario =
    process.client
        ? localStorage.getItem('usuario')
        : ''

const props = defineProps<{
  activeId: number
}>()

defineEmits<{
  (
      e: 'select',
      payload: {
        id: number
        type: 'project' | 'task' | 'grupo'
      }
  ): void
}>()

const tasksSinProyecto = computed(() => {
  const taskIdsEnGrupos = new Set<number>()

  Grupos.value.forEach((grupo: any) => {
    if (Array.isArray(grupo.tasks)) {
      grupo.tasks.forEach((task: any) => {
        taskIdsEnGrupos.add(Number(task.id))
      })
    }
  })

  return Tasks.value.filter((item: any) => {
    const noTieneProyecto = !item.project_id
    const noEstaEnGrupo = !taskIdsEnGrupos.has(Number(item.id))

    return noTieneProyecto && noEstaEnGrupo
  })
})
</script>

<style scoped>
.task-sidebar {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-height: 100vh;

  background: #2a3040;
  color: #d8dde7;

  border-right: 1px solid rgba(255, 255, 255, 0.06);
  overflow: hidden;
}

.task-sidebar-toolbar {
  height: 72px;
  min-height: 72px;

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
  font-weight: 600;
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
  min-height: 0;

  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar-scroll-content {
  padding-bottom: 40px;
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
  color: white;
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

@media (max-width: 960px) {
  .section-title {
    font-size: 18px;
  }

  .task-sidebar-toolbar {
    padding: 0 10px;
  }
}

.task-sidebar-body {
  flex: 1;
  min-height: 0;

  overflow-y: auto;
  overflow-x: hidden;

  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,.18) transparent;
}

/* Chrome / Edge */
.task-sidebar-body::-webkit-scrollbar {
  width: 8px;
}

.task-sidebar-body::-webkit-scrollbar-track {
  background: transparent;
}

.task-sidebar-body::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,.15);
  border-radius: 20px;
  transition: all .2s ease;
}

.task-sidebar-body::-webkit-scrollbar-thumb:hover {
  background: rgba(255,255,255,.30);
}

.task-sidebar-body::-webkit-scrollbar-corner {
  background: transparent;
}
</style>
