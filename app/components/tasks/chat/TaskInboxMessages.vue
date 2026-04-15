<template>
  <div class="task-messages-wrap">
    <div >


<!--      <TaskInboxMessageBubble-->
<!--          v-for="msg in messages"-->
<!--          :key="msg.id"-->
<!--          :message="msg"-->
<!--      />-->
      <div class="boxInfo" :style="{height: '926px',background: vistaProject === VistaProjectEnum.new_task ? '#FFF' : 'transparent'}">
        <ProjectActivities :activities="Project.activities" v-if="vistaProject === VistaProjectEnum.activities" />
        <ProjectNewTask :id="Project.id" :usuarios="Project.project_users" v-if="vistaProject === VistaProjectEnum.new_task" />
        <ProjectTasks :tasks="Project.tasks"   v-if="vistaProject === VistaProjectEnum.tasks"/>
        <ProjectIndex :project="Project" v-if="vistaProject === VistaProjectEnum.index"/>
        <ProjectUsersList :project="Project" v-if="vistaProject === VistaProjectEnum.users_list"/>
        <ProjectComments :comments="Project.comments" v-if="vistaProject === VistaProjectEnum.comments" @save-comment="saveProjectComment"/>
        <ProjectCalendarTimeline :tasks="Project.tasks" v-if="vistaProject === VistaProjectEnum.calendar"/>
        <ProjectSwitchReponsable :project="Project" v-if="vistaProject === VistaProjectEnum.switch_responsable"/>
        <ProjectAddUser :project="Project" v-if="vistaProject === VistaProjectEnum.add_user"/>
      </div>

      <v-layout style="height: 56px;">
        <v-bottom-navigation v-model="value" :bg-color="color" mode="shift">
          <v-btn @click="setVistaProject(VistaProjectEnum.index)"><v-icon>mdi-view-dashboard</v-icon><span>Inicio</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.tasks)"><v-icon>mdi-list-status</v-icon><span>Tareas</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.new_task)"><v-icon>mdi-playlist-plus</v-icon><span>Nueva Tarea</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.comments)"><v-icon>mdi-comment-multiple</v-icon><span>Comentarios</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.activities)"><v-icon>mdi-view-list</v-icon><span>Actividad</span></v-btn>
          <v-btn @click="setVistaProject(VistaProjectEnum.calendar)"><v-icon>mdi-calendar-clock</v-icon><span>Calendario</span></v-btn>
        </v-bottom-navigation>
      </v-layout>
    </div>
  </div>
</template>

<script setup lang="ts">
import TaskInboxMessageBubble from './TaskInboxMessageBubble.vue'
import {useTKStore} from "~/store/tk/tk.store";
import ProjectActivities from "~/components/tasks/chat/project/ProjectActivities.vue";
import ProjectNewTask from "~/components/tasks/chat/project/ProjectNewTask.vue";
import ProjectTasks from "~/components/tasks/chat/project/ProjectTasks.vue";
import ProjectIndex from "~/components/tasks/chat/project/ProjectIndex.vue";
import ProjectUsersList from "~/components/tasks/chat/project/ProjectUsersList.vue";
import ProjectComments from "~/components/tasks/chat/project/ProjectComments.vue";
import ProjectCalendarTimeline from "~/components/tasks/chat/project/ProjectCalendarTimeline.vue";
import ProjectSwitchReponsable from "~/components/tasks/chat/project/ProjectSwitchReponsable.vue";
import ProjectAddUser from "~/components/tasks/chat/project/ProjectAddUser.vue";
import {storeToRefs} from "pinia";
import {VistaProjectEnum} from "~/store/tk/tk.store";
import {TKProjectService} from "~/services/tk/project.service";

onMounted(()=>{
  setVistaProject(VistaProjectEnum.index)
})
const tkStore = useTKStore()
const { vistaProject, Project} = storeToRefs(tkStore);
const {saveComment} = TKProjectService();

const { setVistaProject } = tkStore
defineProps<{
  messages: any[]
}>()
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
    project_id: Project.value.id,
    comentario: payload.comentario,
    parent_id: payload.parent_id,
    task_id: null,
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
