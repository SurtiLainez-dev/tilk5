<template>
  <div class="task-messages-wrap">
    <div class="task-messages-layout">

      <!-- CONTENIDO -->
      <div
          class="boxInfo"
          :style="{ background: vistaProject === VistaProjectEnum.new_task ? '#FFF' : 'transparent' }"
      >
        <TaskIndex v-if="vistaProject === VistaProjectEnum.index" :task="Task" />
        <TaskCheckList v-if="vistaProject === VistaProjectEnum.checklist" :task="Task" />
        <TaskDocuments v-if="vistaProject === VistaProjectEnum.documents" :task="Task" />
        <ProjectActivities v-if="vistaProject === VistaProjectEnum.activities" :activities="Task.activities" />
        <ProjectComments v-if="vistaProject === VistaProjectEnum.comments" :comments="Task.comments" @save-comment="saveProjectComment"/>
        <TaskListUser v-if="vistaProject === VistaProjectEnum.users_list" :task="Task" :current-user-id="userId" />
        <TaskEditBasic v-if="vistaProject === VistaProjectEnum.edit" :task="Task" />
        <TaskAuditor v-if="vistaProject === VistaProjectEnum.auditar" :task="Task" :current-user-id="userId" />
      </div>

      <!-- BARRA ABAJO -->
      <div class="task-bottom-bar">
        <v-bottom-navigation
            v-model="value"
            mode="shift"
            class="task-bottom-nav"
        >
          <v-btn @click="setVistaProject(VistaProjectEnum.index)">
            <v-icon>mdi-view-dashboard</v-icon><span>Inicio</span>
          </v-btn>

          <v-btn @click="setVistaProject(VistaProjectEnum.checklist)">
            <v-icon>mdi-format-list-checkbox</v-icon><span>Check List</span>
          </v-btn>

          <v-btn @click="setVistaProject(VistaProjectEnum.documents)">
            <v-icon>mdi-file-cloud</v-icon><span>Documentos</span>
          </v-btn>

          <v-btn @click="setVistaProject(VistaProjectEnum.activities)">
            <v-icon>mdi-view-list</v-icon><span>Actividad</span>
          </v-btn>

          <v-btn @click="setVistaProject(VistaProjectEnum.comments)">
            <v-icon>mdi-comment-multiple</v-icon><span>Comentarios</span>
          </v-btn>

          <v-btn v-if="TaskAssined == userId" @click="setVistaProject(VistaProjectEnum.edit)">
            <v-icon>mdi-clipboard-edit</v-icon><span>Editar</span>
          </v-btn>
        </v-bottom-navigation>
      </div>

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
/* CONTENEDOR PRINCIPAL */
.task-messages-wrap {
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* LAYOUT INTERNO */
.task-messages-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* CONTENIDO SCROLL */
.boxInfo {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 20px 24px 12px;
}

/* BARRA CONTENEDORA */
.task-bottom-bar {
  height: 56px;
  flex-shrink: 0;
  overflow: hidden;
}

/* 🔥 AQUÍ ESTÁ LA CLAVE 🔥 */
.task-bottom-nav {
  position: relative !important;   /* evita flotante */
  inset: auto !important;
  width: 100% !important;          /* SOLO ancho del padre */
  max-width: 100% !important;
  height: 56px !important;

  box-shadow: none !important;
  border-radius: 0 !important;
}
</style>
