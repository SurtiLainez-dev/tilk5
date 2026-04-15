<template>
  <div class="task-messages-wrap">
    <div >
      <div class="boxInfo" :style="{height: '926px',background: vistaProject === VistaProjectEnum.new_task ? '#FFF' : 'transparent'}">
        <TaskIndex :task="Task" v-if="vistaProject === VistaProjectEnum.index" />
        <TaskCheckList :task="Task" v-if="vistaProject === VistaProjectEnum.checklist" />
        <TaskDocuments :task="Task" v-if="vistaProject === VistaProjectEnum.documents"/>
        <ProjectActivities :activities="Task.activities" v-if="vistaProject === VistaProjectEnum.activities"/>
        <ProjectComments :comments="Task.comments" v-if="vistaProject === VistaProjectEnum.comments" @save-comment="saveProjectComment"/>
        <TaskListUser  :current-user-id="userId" :task="Task" v-if="vistaProject === VistaProjectEnum.users_list" />
        <TaskEditBasic :task="Task" v-if="vistaProject === VistaProjectEnum.edit" />
        <TaskAuditor :task="Task" :current-user-id="userId" v-if="vistaProject === VistaProjectEnum.auditar"/>
      </div>

      <v-layout style="height: 56px;">
        <v-bottom-navigation v-model="value" :bg-color="color" mode="shift">
          <v-btn @click="setVistaProject(VistaProjectEnum.index)"><v-icon>mdi-view-dashboard</v-icon><span>Inicio</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.checklist)"><v-icon>mdi-format-list-checkbox</v-icon><span>Check List</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.documents)"><v-icon>mdi-file-cloud</v-icon><span>Documentos</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.activities)"><v-icon>mdi-view-list</v-icon><span>Actividad</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.comments)"><v-icon>mdi-comment-multiple</v-icon><span>Comentarios</span></v-btn>
          <v-btn v-if="Task.status?.nombre !== 'CERRADA POR EL USUARIO' && Task.status?.nombre !== 'COMPLETADA'" @click="setVistaProject(VistaProjectEnum.users_list)"><v-icon>mdi-account-group</v-icon><span>Integrantes</span></v-btn>
          <v-btn v-if="TaskAssined == userId && Task.status?.nombre !== 'CERRADA POR EL USUARIO' && Task.status?.nombre !== 'COMPLETADA'" @click="setVistaProject(VistaProjectEnum.edit)">
            <v-icon>mdi-clipboard-edit</v-icon>
            <span>Editar</span>
          </v-btn>
          <v-btn v-if="TaskAudor1 == userId && Task.status?.nombre === 'CERRADA POR EL USUARIO'" @click="setVistaProject(VistaProjectEnum.auditar)"><v-icon>mdi-check-all</v-icon><span>Auditar</span></v-btn>
        </v-bottom-navigation>
      </v-layout>
    </div>
  </div>
</template>

<script setup lang="ts">
import {useTKStore} from "~/store/tk/tk.store";
import {storeToRefs} from "pinia";
import {VistaProjectEnum} from "~/store/tk/tk.store";
import {TKProjectService} from "~/services/tk/project.service";
import TaskIndex from "~/components/tasks/chat/task/TaskIndex.vue";
import TaskCheckList from "~/components/tasks/chat/task/TaskCheckList.vue";
import TaskDocuments from "~/components/tasks/chat/task/TaskDocuments.vue";
import ProjectActivities from "~/components/tasks/chat/project/ProjectActivities.vue";
import TaskListUser from "~/components/tasks/chat/task/TaskListUser.vue";
import ProjectComments from "~/components/tasks/chat/project/ProjectComments.vue";
import TaskEditBasic from "~/components/tasks/chat/task/TaskEditBasic.vue";
import TaskAuditor from "~/components/tasks/chat/task/TaskAuditor.vue";

onMounted(()=>{
  setVistaProject(VistaProjectEnum.index)
})
const tkStore = useTKStore()
const { vistaProject, Task, Project, TaskAuditor: TaskAudor1, TaskRequested, TaskAssined, TaskCreated} = storeToRefs(tkStore);
const {saveComment} = TKProjectService();
const userId = localStorage.getItem("idUser")

const { setVistaProject } = tkStore
const value = ref(0)
const color = computed(() => {
  switch (value.value) {
    case 0: return 'blue-grey'
    case 1: return 'teal'
    case 2: return 'brown'
    case 3: return 'indigo'
    default: return 'blue-grey'
  }
})

const saveProjectComment = async (payload: {
  comentario: string
  parent_id: number | null
  temp_key: string
}) => {
  await saveComment({
    project_id: null,
    comentario: payload.comentario,
    parent_id: payload.parent_id,
    task_id: Task.value.id,
  })
}
</script>

<style scoped>
.task-messages-wrap {
  flex: 1;
  overflow-y: auto;
  background:
      radial-gradient(circle at 1px 1px, rgba(120, 120, 120, 0.06) 1px, transparent 0);
  background-size: 18px 18px;
}
.boxInfo{
  padding: 20px 24px;
}
.task-messages-bg {
  max-width: 980px;
  margin: 0 auto;
}

.date-chip-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 18px;
}
.task-messages-wrap {
  flex: 1;
  background:
      radial-gradient(circle at 1px 1px, rgba(120, 120, 120, 0.06) 1px, transparent 0);
  background-size: 18px 18px;
  overflow: hidden;
}

.task-messages-bg {
  max-width: 980px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 🔥 AQUÍ VA EL SCROLL REAL */
.boxInfo {
  height: 926px; /* la altura fija que tú quieres */
  overflow-y: auto;
  overflow-x: hidden;
  padding: 20px 24px 12px;
}

/* barra inferior fija debajo */
.task-bottom-bar {
  height: 56px;
  flex-shrink: 0;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
  background: #fff;
}

.empty-project-view {
  color: #6b7280;
  text-align: center;
  padding: 40px 16px;
}
</style>
