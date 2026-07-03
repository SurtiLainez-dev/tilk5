<template>
  <div class="task-messages-wrap">
    <div class="task-messages-layout">

      <!-- CONTENIDO CON SCROLL -->
      <div
          class="boxInfo"
          :style="{ background: vistaProject === VistaProjectEnum.new_task ? '#FFF' : 'transparent' }"
      >
        <TaskIndex v-if="vistaProject === VistaProjectEnum.index" :task="Task" />
        <TaskCheckList v-if="vistaProject === VistaProjectEnum.checklist" :task="Task" />
        <TaskDocuments v-if="vistaProject === VistaProjectEnum.documents" :task="Task" />
        <ProjectActivities v-if="vistaProject === VistaProjectEnum.activities" :activities="Task.activities" />
        <ProjectComments
            v-if="vistaProject === VistaProjectEnum.comments"
            :comments="Task.comments"
            @save-comment="saveProjectComment"
        />
        <TaskListUser v-if="vistaProject === VistaProjectEnum.users_list" :task="Task" :current-user-id="userId" />
        <TaskEditBasic v-if="vistaProject === VistaProjectEnum.edit" :task="Task" />
        <TaskAuditor v-if="vistaProject === VistaProjectEnum.auditar" :task="Task" :current-user-id="userId" />
<!--        <TaskListUser v-if="vistaProject === VistaProjectEnum.users_list" :task="TaskListUser" type="task"/>-->

        <TaskRelacionado v-if="vistaProject === VistaProjectEnum.proceso" :task="Task"/>
      </div>

      <!-- BARRA FIJA ABAJO DEL ÁREA -->
      <div class="task-bottom-bar">
        <button type="button" class="task-nav-btn" :class="{ active: vistaProject === VistaProjectEnum.index }" @click="setVistaProject(VistaProjectEnum.index)">
          <v-icon size="20">mdi-view-dashboard</v-icon><span>Inicio</span></button>

        <button type="button" class="task-nav-btn" :class="{ active: vistaProject === VistaProjectEnum.checklist }" @click="setVistaProject(VistaProjectEnum.checklist)">
          <v-icon size="20">mdi-format-list-checkbox</v-icon><span>Check List</span>
        </button>

        <button type="button" class="task-nav-btn" :class="{ active: vistaProject === VistaProjectEnum.documents }" @click="setVistaProject(VistaProjectEnum.documents)">
          <v-icon size="20">mdi-file-document</v-icon><span>Documentos</span>
        </button>

        <button type="button" class="task-nav-btn" :class="{ active: vistaProject === VistaProjectEnum.activities }" @click="setVistaProject(VistaProjectEnum.activities)">
          <v-icon size="20">mdi-format-list-bulleted</v-icon><span>Actividad</span>
        </button>

        <button type="button" class="task-nav-btn" :class="{ active: vistaProject === VistaProjectEnum.comments }" @click="setVistaProject(VistaProjectEnum.comments)">
          <v-icon size="20">mdi-comment-multiple</v-icon><span>Comentarios</span>
        </button>

        <button
            v-if="mostrarResolucion"
            type="button"
            class="task-nav-btn"
            :class="{ active: vistaProject === VistaProjectEnum.edit }"
            @click="setVistaProject(VistaProjectEnum.edit)"
        >
          <v-icon size="20">mdi-clipboard-edit</v-icon>
          <span>Resolución</span>
        </button>

        <button v-if="Task?.relacion_tabla && Task?.relacion_id" type="button" class="task-nav-btn" :class="{ active: vistaProject === VistaProjectEnum.proceso }" @click="setVistaProject(VistaProjectEnum.proceso)">
          <v-icon size="20">mdi-tools</v-icon><span>Proceso</span>
        </button>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia"
import { useTKStore, VistaProjectEnum } from "~/store/tk/tk.store"
import { TKProjectService } from "~/services/tk/project.service"

import TaskIndex from "~/components/tasks/chat/task/TaskIndex.vue"
import TaskCheckList from "~/components/tasks/chat/task/TaskCheckList.vue"
import TaskDocuments from "~/components/tasks/chat/task/TaskDocuments.vue"
import ProjectActivities from "~/components/tasks/chat/project/ProjectActivities.vue"
import TaskListUser from "~/components/tasks/chat/task/TaskListUser.vue"
import ProjectComments from "~/components/tasks/chat/project/ProjectComments.vue"
import TaskEditBasic from "~/components/tasks/chat/task/TaskEditBasic.vue"
import TaskAuditor from "~/components/tasks/chat/task/TaskAuditor.vue"
import TaskRelacionado from "~/components/tasks/TaskRelacionado.vue";
import { onMounted, computed } from "vue"

const tkStore = useTKStore()

const {
  vistaProject,
  Task,
  TaskAssined,
} = storeToRefs(tkStore)

const { setVistaProject } = tkStore
const { saveComment } = TKProjectService()

const userId = localStorage.getItem("idUser")

onMounted(() => {
  setVistaProject(VistaProjectEnum.index)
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

const mostrarResolucion = computed(() => {
  const task: any = Task.value || {}
  console.log("userId"+userId)
  console.log("tak_auditor:"+task.auditor_id)
  const esResponsable =
      Number(TaskAssined.value) === Number(userId)

  const esAuditor =
      Number(task.auditor_id || 0) === Number(userId)

  const estaFinalizada =
      Number(task.status?.es_final ?? 0) === 1

  return (esResponsable && !estaFinalizada) || esAuditor
})
</script>

<style scoped>
.task-messages-wrap {
  width: 100%;
  height: calc(100vh - 72px);
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.task-messages-layout {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* AQUÍ VA EL SCROLL */
.boxInfo {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 20px 24px 12px;
}

/* BARRA PEGADA ABAJO */
.task-bottom-bar {
  width: 100%;
  height: 58px;
  min-height: 58px;
  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  padding: 6px 10px;
  background: #ffffff;
  border-top: 1px solid #e5e7eb;
  box-shadow: 0 -2px 8px rgba(15, 23, 42, 0.06);

  overflow-x: auto;
  overflow-y: hidden;
}

.task-nav-btn {
  height: 44px;
  min-width: 92px;
  padding: 4px 10px;

  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #64748b;

  cursor: pointer;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;

  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.task-nav-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.task-nav-btn.active {
  background: #dff3ff;
  color: #0284c7;
}

.task-nav-btn span {
  line-height: 1;
}

@media (max-width: 768px) {
  .task-messages-wrap {
    height: calc(100vh - 64px);
  }

  .boxInfo {
    padding: 14px 12px 10px;
  }

  .task-bottom-bar {
    justify-content: flex-start;
  }

  .task-nav-btn {
    min-width: 82px;
    font-size: 10px;
  }
}
.boxInfo {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 20px 24px 12px;

  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}

.boxInfo:hover {
  scrollbar-color: #cbd5e1 transparent;
}

.boxInfo::-webkit-scrollbar {
  width: 6px;
}

.boxInfo::-webkit-scrollbar-track {
  background: transparent;
}

.boxInfo::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 999px;
}

.boxInfo:hover::-webkit-scrollbar-thumb {
  background: #cbd5e1;
}
</style>
