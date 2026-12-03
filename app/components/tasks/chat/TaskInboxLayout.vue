<template>
  <v-card class="task-inbox-shell" elevation="2">
    <div class="task-inbox-grid">
      <TaskInboxSidebar
          v-show="!isMobileContentOpen"
          :active-id="activeConversationId"
          @select="selectConversation"
          @go-index="openIndex"
      />

      <div
          v-show="!isMobile || isMobileContentOpen"
          :style="vista === 'index' ? 'background: #f4efe8' : 'background: #ffffff'"
          class="task-chat-panel"
      >
        <div v-if="isMobile" class="mobile-back-bar">
          <v-btn
              icon="mdi-arrow-left"
              variant="text"
              @click="volverSidebar"
          />
          <strong>Volver</strong>
        </div>

        <div v-if="vista === 'index'">
          <div v-if="vistaInbox === VistaTaskInboxEnum.index">
            <IndexTask
                :is-mobile="isMobile"
                @open-sidebar="openSidebar"
            />
          </div>
          <div v-if="vistaInbox === VistaTaskInboxEnum.project && Project && !loading">
<!--            projects-->
            <TaskInboxHeader />
            <TaskInboxMessages />
          </div>

          <div v-else-if="vistaInbox === VistaTaskInboxEnum.task && Task && !loading">
            <TaskInboxHeaderTask />
            <TaskLayout />
          </div>

          <div v-else-if="vistaInbox === VistaTaskInboxEnum.grupo && Grupo && !loading">
            <GrupoInboxHeader />
            <GrupoIndex />
          </div>

          <div v-else-if="vistaInbox === VistaTaskInboxEnum.new_task && !loading">
            <TaskHeaderNew titulo="Creando Nueva Tarea" />
            <TaskNew />
          </div>

          <div v-else-if="vistaInbox === VistaTaskInboxEnum.new_recordatorio && !loading">
            <TaskHeaderNew titulo="Creando Nuevo Recordatorio" />
            <TaskNewRecordatorio />
          </div>

          <div v-else-if="vistaInbox === VistaTaskInboxEnum.new_group && !loading">
            <TaskHeaderNew titulo="Creando Nuevo Grupo de Tareas" />
            <TaskNewGroup />
          </div>
        </div>

        <div v-else-if="vista === 'admin'">
          <NewTaskType v-show="vistaEspacio === 'new_type'" />
          <TaskCategory v-show="vistaEspacio === 'task_category'" />
          <TaskStatus v-show="vistaEspacio === 'task_statuses'" />
          <TaskPriority v-show="vistaEspacio === 'task_priority'" />
          <TaskTag v-show="vistaEspacio === 'tags'" />
          <TaksGrupos v-show="vistaEspacio === 'groups'" />
          <TaskProject v-show="vistaEspacio === 'projects'" />
          <TaksIndex v-show="vistaEspacio === 'index'" />
          <NewProject v-show="vistaEspacio === 'newproject'" />
        </div>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { useTKStore, VistaTaskInboxEnum } from '~/store/tk/tk.store'
import { useUsuarioStore } from '~/store/usuario.store'

import TaskInboxSidebar from '~/components/tasks/chat/TaskInboxSidebar.vue'
import TaskInboxHeader from './TaskInboxHeader.vue'
import TaskInboxMessages from './TaskInboxMessages.vue'
import TaskInboxHeaderTask from '~/components/tasks/chat/task/TaskInboxHeaderTask.vue'
import TaskLayout from '~/components/tasks/chat/task/TaskLayout.vue'
import TaskHeaderNew from '~/components/tasks/chat/task/TaskHeaderNew.vue'
import TaskNew from '~/components/tasks/chat/task/TaskNew.vue'
import TaskNewRecordatorio from '~/components/tasks/chat/task/TaskNewRecordatorio.vue'
import TaskNewGroup from '~/components/tasks/chat/task/TaskNewGroup.vue'

import TaskCategory from '~/components/tasks/admin/espacio/TaskCategory.vue'
import NewTaskType from '~/components/tasks/admin/espacio/newTaskType.vue'
import TaskStatus from '~/components/tasks/admin/espacio/TaskStatus.vue'
import TaskPriority from '~/components/tasks/admin/espacio/TaskPriority.vue'
import TaskTag from '~/components/tasks/admin/espacio/TaskTag.vue'
import TaksGrupos from '~/components/tasks/admin/espacio/TaksGrupos.vue'
import TaskProject from '~/components/tasks/admin/espacio/TaskProject.vue'
import TaksIndex from '~/components/tasks/admin/espacio/TaksIndex.vue'
import NewProject from '~/components/tasks/admin/espacio/newProject.vue'
import IndexTask from "~/components/tasks/indexTask.vue";
import GrupoInboxHeader from '~/components/tasks/grupo/GrupoInboxHeader.vue'
import GrupoIndex from '~/components/tasks/grupo/GrupoIndex.vue'

const tkStore = useTKStore()
const usuarioStore = useUsuarioStore()

const {
  vista,
  vistaEspacio,
  vistaInbox,
  Project,
  Task,
  Grupo,
} = storeToRefs(tkStore)

const {
  getInbox,
  setVistaInbox,
  fetchProject,
  fetchTask,
  fetchGrupo,
} = tkStore

const activeConversationId = ref(1)
const loading = ref(false)
const isMobile = ref(false)
const isMobileContentOpen = ref(false)
let seleccion = 0

const checkMobile = () => {
  isMobile.value = window.innerWidth <= 960
}


const openIndex = () => {
  seleccion++
  loading.value = false
  setVistaInbox(VistaTaskInboxEnum.index)

  if (isMobile.value) {
    isMobileContentOpen.value = true
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const openSidebar = () => {
  if (isMobile.value) {
    isMobileContentOpen.value = false
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

onMounted(async () => {
  checkMobile()
  window.addEventListener('resize', checkMobile)

  await getInbox()
  await usuarioStore.fetchUsuarios()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', checkMobile)
})

const volverSidebar = () => {
  isMobileContentOpen.value = false
}

const selectConversation = async (payload: { id: number; type: VistaTaskInboxEnum }) => {
  const solicitud = ++seleccion
  activeConversationId.value = payload.id
  loading.value = true

  try {
    if (payload.type === VistaTaskInboxEnum.project) {
      if (!Project.value || Project.value.id !== payload.id) {
        await fetchProject(payload.id)
      }
    }

    if (payload.type === VistaTaskInboxEnum.task) {
      await fetchTask(payload.id)
    }

    if (payload.type === VistaTaskInboxEnum.grupo) {
      if (!Grupo.value || Grupo.value.id !== payload.id) {
        await fetchGrupo(payload.id)
      }
    }
    if (solicitud !== seleccion) return
    setVistaInbox(payload.type)

    if (isMobile.value) {
      isMobileContentOpen.value = true
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  } catch {
    // El store ya muestra el error. Se conserva la conversación abierta.
  } finally {
    if (solicitud === seleccion) loading.value = false
  }
}
</script>

<style scoped>
.task-inbox-shell {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.06);
  background: #1f2430;
}

.task-inbox-grid {
  display: grid;
  grid-template-columns: 380px minmax(0, 1fr);
  height: 100vh;
  overflow: hidden;
}

.task-chat-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100vh;
  overflow-y: auto;
}

.mobile-back-bar {
  height: 54px;
  min-height: 54px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  background: #f6f1ea;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  color: #263238;
}

@media (max-width: 1200px) {
  .task-inbox-grid {
    grid-template-columns: 350px minmax(0, 1fr);
  }
}

@media (max-width: 960px) {
  .task-inbox-grid {
    grid-template-columns: 1fr;
  }

  .task-inbox-shell {
    height: 100vh;
  }
}
</style>
