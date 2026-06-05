<template>
  <v-card class="task-inbox-shell" elevation="2">
    <div class="task-inbox-grid">
      <TaskInboxSidebar
          :active-id="activeConversationId"
          @select="selectConversation"
      />

      <div :style="vista === 'index' ?  'background: #f4efe8' :  'background: #ffffff'" class="task-chat-panel">
        <div v-if="vista === 'index'">
          <div v-if="vistaInbox === VistaTaskInboxEnum.project && Project && !loading">
            <TaskInboxHeader />
            <TaskInboxMessages/>
          </div>
          <div v-else-if="vistaInbox === VistaTaskInboxEnum.task && Task && !loading">
            <TaskInboxHeaderTask />
            <TaskLayout/>
          </div>
          <div v-else-if="vistaInbox === VistaTaskInboxEnum.new_task && !loading">
            <TaskHeaderNew titulo="Creando Nueva Tarea"/>
            <TaskNew/>
          </div>
          <div v-else-if="vistaInbox === VistaTaskInboxEnum.new_recordatorio && !loading">
            <TaskHeaderNew titulo="Creando Nuevo Recordatorio"/>
            <TaskNewRecordatorio />
          </div>
          <div v-else-if="vistaInbox === VistaTaskInboxEnum.new_group && !loading">
            <TaskHeaderNew titulo="Creando Nuevo Grupo de Tareas"/>
            <TaskNewGroup />
          </div>
        </div>

        <div v-else-if="vista === 'admin'">
          <NewTaskType    v-show="vistaEspacio === 'new_type'"/>
          <TaskCategory   v-show="vistaEspacio === 'task_category'"/>
          <TaskStatus     v-show="vistaEspacio === 'task_statuses'"/>
          <TaskPriority   v-show="vistaEspacio === 'task_priority'"/>
          <TaskTag        v-show="vistaEspacio === 'tags'"/>
          <TaksGrupos     v-show="vistaEspacio === 'groups'"/>
          <TaskProject    v-show="vistaEspacio === 'projects'"/>
          <TaksIndex      v-show="vistaEspacio === 'index'"/>
          <NewProject     v-show="vistaEspacio === 'newproject'"/>
        </div>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import TaskInboxSidebar from "~/components/tasks/chat/TaskInboxSidebar.vue";
import TaskInboxHeader from './TaskInboxHeader.vue'
import TaskInboxMessages from './TaskInboxMessages.vue'
import TaskInboxHeaderTask from "~/components/tasks/chat/task/TaskInboxHeaderTask.vue";
import {useTKStore} from "@/store/tk/tk.store";
import TaskCategory from "~/components/tasks/admin/espacio/TaskCategory.vue";
import NewTaskType from "~/components/tasks/admin/espacio/newTaskType.vue";
import TaskStatus from "~/components/tasks/admin/espacio/TaskStatus.vue";
import TaskPriority from "~/components/tasks/admin/espacio/TaskPriority.vue";
import TaskTag from "~/components/tasks/admin/espacio/TaskTag.vue";
import TaksGrupos from "~/components/tasks/admin/espacio/TaksGrupos.vue";
import TaskProject from "~/components/tasks/admin/espacio/TaskProject.vue";
import TaksIndex from "~/components/tasks/admin/espacio/TaksIndex.vue";
import NewProject from "~/components/tasks/admin/espacio/newProject.vue";
import TaskLayout from "~/components/tasks/chat/task/TaskLayout.vue";
import TaskHeaderNew from "~/components/tasks/chat/task/TaskHeaderNew.vue";
import TaskNew from "~/components/tasks/chat/task/TaskNew.vue";
import TaskNewRecordatorio from "~/components/tasks/chat/task/TaskNewRecordatorio.vue";
import TaskNewGroup from "~/components/tasks/chat/task/TaskNewGroup.vue";
import { storeToRefs } from 'pinia'
import  {VistaTaskInboxEnum} from "~/store/tk/tk.store.js";
import { useUsuarioStore } from "~/store/usuario.store"

const tkStore = useTKStore()
const { vista, vistaEspacio, vistaInbox, loadProject, Project, Task } = storeToRefs(tkStore)
const { setVistaPrincipal, getInbox, setVistaInbox, fetchProject, initRealtime, fetchTask} = tkStore
const usuarioStore = useUsuarioStore()

onMounted(async ()=>{
  await getInbox()
  await usuarioStore.fetchUsuarios()
  // initRealtime()
})


const draft = ref('')
const activeConversationId = ref(1)

const loading = ref(false);


const selectConversation = async (payload: { id: number; type: VistaTaskInboxEnum }) => {
  activeConversationId.value = payload.id;
  console.log(payload)
  loading.value = true
  try {
    if (payload.type === VistaTaskInboxEnum.project){
        if (!Project.value)
          await fetchProject(payload.id)
        else if (Project.value.id !== payload.id)
          await fetchProject(payload.id)
    } else if (payload.type === VistaTaskInboxEnum.task){
      if (!Task.value)
        await fetchTask(payload.id)
      else if (Task.value.id !== payload.id)
        await fetchTask(payload.id)
    }

  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
    setVistaInbox(payload.type)
  }
}

</script>

<style scoped>
.task-inbox-shell {
  width: 100%;
  min-height: 100vh;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.06);
  background: #1f2430;
}

.task-inbox-grid {
  display: grid;
  grid-template-columns: 380px minmax(0, 1fr);
  min-height: 100vh;
}

.task-chat-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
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
}
</style>
