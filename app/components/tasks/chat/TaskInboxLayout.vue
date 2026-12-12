<template>
  <v-card class="task-inbox-shell" elevation="2">
    <div class="task-inbox-grid">
      <TaskInboxSidebar
          v-show="!isMobile || !isMobileContentOpen"
          class="tk-navigation"
          :active-id="activeConversationId"
          @select="selectConversation"
          @go-index="openIndex"
      />

      <div
          v-show="!isMobile || isMobileContentOpen"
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
          <section v-if="apertura" class="pa-5" aria-live="polite">
            <v-progress-linear v-if="loading" indeterminate />
            <p v-if="loading" class="mt-3">Abriendo tarea…</p>
            <v-alert v-else type="error" variant="tonal">{{ errorApertura }}</v-alert>
            <v-btn variant="text" @click="openIndex">Volver a la bandeja</v-btn>
            <v-btn v-if="!loading" color="primary" @click="reintentar">Reintentar</v-btn>
          </section>
          <div v-else-if="vistaInbox === VistaTaskInboxEnum.index">
            <IndexTask
                :is-mobile="isMobile" :es-admin="esAdmin" :es-equipo="esEquipo"
                @open-sidebar="openSidebar"
                @open-task="id => selectConversation({ id, type: VistaTaskInboxEnum.task })"
            />
          </div>
          <div v-else-if="vistaInbox === VistaTaskInboxEnum.project && Project && !loading">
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

        <div v-else-if="vista === 'admin' && esAdmin">
          <NewTaskType v-if="vistaEspacio === 'new_type'" />
          <TaskCategory v-if="vistaEspacio === 'task_category'" />
          <TaskStatus v-if="vistaEspacio === 'task_statuses'" />
          <TaskPriority v-if="vistaEspacio === 'task_priority'" />
          <TaskTag v-if="vistaEspacio === 'tags'" />
          <TaksGrupos v-if="vistaEspacio === 'groups'" />
          <TaskProject v-if="vistaEspacio === 'projects'" />
          <TaksIndex v-if="vistaEspacio === 'index'" />
          <NewProject v-if="vistaEspacio === 'newproject'" />
        </div>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useTKStore, VistaTaskInboxEnum, VistaPrincipalesTaskEnum } from '~/store/tk/tk.store'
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

const ruta = useRoute()
const { $api2 } = useNuxtApp()
const esAdmin = ref(false)
const esEquipo = ref(false)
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
const apertura = ref<{ id: number; type: VistaTaskInboxEnum } | null>(null)
const errorApertura = ref('')
const isMobile = ref(false)
const isMobileContentOpen = ref(false)
let seleccion = 0

const checkMobile = () => {
  isMobile.value = window.innerWidth <= 960
}


const openIndex = () => {
  seleccion++
  apertura.value = null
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
  isMobileContentOpen.value = true
  window.addEventListener('resize', checkMobile)

  void $api2.get<{ es_admin: boolean; es_equipo: boolean }>('tk/permisos').then(({ data }) => {
    esAdmin.value = data.es_admin === true
    esEquipo.value = data.es_equipo === true
    if (!esAdmin.value && vista.value === 'admin') tkStore.setVistaPrincipal(VistaPrincipalesTaskEnum.index)
  }).catch(() => {
    esAdmin.value = false
    if (vista.value === 'admin') tkStore.setVistaPrincipal(VistaPrincipalesTaskEnum.index)
  })
  await getInbox()
  await abrirRecordatorio()
  await usuarioStore.fetchUsuarios()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', checkMobile)
})

const volverSidebar = () => {
  isMobileContentOpen.value = false
}

const selectConversation = async (payload: { id: number; type: VistaTaskInboxEnum }) => {
  if (loading.value && apertura.value?.id === payload.id && apertura.value.type === payload.type) return
  const solicitud = ++seleccion
  errorApertura.value = ''
  apertura.value = payload.type === VistaTaskInboxEnum.task ? payload : null
  if (apertura.value && isMobile.value) isMobileContentOpen.value = true
  activeConversationId.value = payload.id
  loading.value = true

  try {
    if (payload.type === VistaTaskInboxEnum.project) {
      if (!Project.value || Project.value.id !== payload.id) {
        await fetchProject(payload.id)
      }
    }

    if (payload.type === VistaTaskInboxEnum.task) {
      const resultado = await fetchTask(payload.id)
      if (solicitud !== seleccion) return
      if (!resultado?.task || Number(resultado.task.id) !== payload.id) throw new Error('La tarea no está disponible.')
    }

    if (payload.type === VistaTaskInboxEnum.grupo) {
      if (!Grupo.value || Grupo.value.id !== payload.id) {
        await fetchGrupo(payload.id)
      }
    }
    if (solicitud !== seleccion) return
    setVistaInbox(payload.type)
    apertura.value = null

    if (isMobile.value) {
      isMobileContentOpen.value = true
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  } catch (error: unknown) {
    if (solicitud !== seleccion || !apertura.value) return
    const respuesta = error as { response?: { status?: number }; code?: string }
    errorApertura.value = respuesta.response?.status === 403 || respuesta.response?.status === 404
      ? 'La tarea ya no está disponible o tu usuario no tiene acceso.'
      : respuesta.code === 'ECONNABORTED'
        ? 'El servidor tardó demasiado en responder.'
        : 'No se pudo cargar la ficha completa de la tarea.'
  } finally {
    if (solicitud === seleccion) loading.value = false
  }
}

function reintentar() {
  if (apertura.value) void selectConversation(apertura.value)
}

async function abrirRecordatorio() {
  const id = Number(ruta.query.tarea)
  if (!Number.isSafeInteger(id) || id < 1 || !tkStore.Tasks.some(tarea => Number(tarea.id) === id)) return
  await selectConversation({ id, type: VistaTaskInboxEnum.task })
}

watch(() => ruta.query.tarea, abrirRecordatorio)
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
  grid-template-columns: clamp(230px, 23vw, 320px) minmax(0, 1fr);
  grid-template-areas: "nav principal";
  height: 100vh;
  overflow: hidden;
}

.tk-navigation { grid-area: nav; min-width: 0; }
.task-chat-panel {
  grid-area: principal;
  background: rgb(var(--v-theme-background));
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



@media (max-width: 960px) {
  .task-inbox-grid {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "principal";
  }

  .tk-navigation { grid-area: principal; }
  .task-inbox-shell {
    height: 100vh;
  }
}
</style>
