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
            <v-menu
                v-model="menuNotificaciones"
                location="bottom end"
                :close-on-content-click="false"
            >
              <template #activator="{ props }">
                <v-badge
                    v-if="cantNotificacionesPendientes > 0"
                    :content="cantNotificacionesPendientes"
                    color="red"
                    floating
                >
                  <v-btn
                      v-bind="props"
                      icon="mdi-bell-ring-outline"
                      variant="text"
                      density="comfortable"
                      class="header-notification-btn shake"
                  />
                </v-badge>

                <v-btn
                    v-else
                    v-bind="props"
                    icon="mdi-bell-outline"
                    variant="text"
                    density="comfortable"
                    class="header-notification-btn"
                />
              </template>

              <v-card class="notif-panel-mobile" elevation="8">
                <div class="notif-panel-header">
                  <div>
                    <h3>Notificaciones</h3>
                    <p>{{ cantNotificacionesPendientes }} pendientes</p>
                  </div>

                  <v-btn
                      icon="mdi-refresh"
                      variant="text"
                      size="small"
                      @click="getNotificaciones"
                  />
                </div>

                <v-divider />

                <div v-if="loadingNotificaciones" class="pa-6 text-center">
                  <v-progress-circular indeterminate color="cyan-darken-1" />
                </div>

                <div v-else-if="notificacionesOrdenadas.length === 0" class="empty-box">
                  <v-icon size="42">mdi-bell-off-outline</v-icon>
                  <p>No hay notificaciones</p>
                </div>

                <div v-else class="notif-list">
                  <div
                      v-for="item in notificacionesOrdenadas"
                      :key="item.id"
                      class="notif-item"
                      :class="{ unread: !Number(item.abierta) }"
                      @click="seleccionarNotificacion(item)"
                  >
                    <div class="notif-icon">
                      <v-icon>
                        {{ Number(item.abierta) ? 'mdi-bell-check-outline' : 'mdi-bell-ring-outline' }}
                      </v-icon>
                    </div>

                    <div class="notif-info">
                      <div class="notif-title">
                        {{ item.nombre }}
                      </div>

                      <div class="notif-detail">
                        {{ item.detalle_breve || 'Sin detalle' }}
                      </div>

                      <div class="notif-date">
                        {{ formatFecha(item.created_at) }}
                      </div>
                    </div>

                    <div v-if="!Number(item.abierta)" class="notif-dot" />
                  </div>
                </div>
              </v-card>
            </v-menu>

            <NotificacionModal
                v-model="modalNotificacion"
                :notificacion="notificacionSeleccionada"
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
import { storeToRefs } from 'pinia'

import TaskInboxListItem from './TaskInboxListItem.vue'
import TaskInboxSidebarSection from './TaskInboxSidebarSection.vue'
import EspacioTrabajoSidebar from '~/components/tasks/admin/EspacioTrabajoSidebar.vue'

import { useTKStore } from '~/store/tk/tk.store'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useNotificacion, type NotificacionType } from '~/store/notificacion.store'
import NotificacionModal from '~/components/notificaciones/NotificacionModal.vue'

const tkStore = useTKStore()
const admin = Number(localStorage.getItem("admin"))
const notificacionStore = useNotificacion()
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


const {
  notificacionesOrdenadas,
  loading: loadingNotificaciones,
  cantNotificacionesPendientes,
} = storeToRefs(notificacionStore)

const {
  getNotificaciones,
  abrirNotificacion,
} = notificacionStore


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

const menuNotificaciones = ref(false)
const modalNotificacion = ref(false)
const notificacionSeleccionada = ref<NotificacionType | null>(null)

const seleccionarNotificacion = async (item: NotificacionType) => {
  await abrirNotificacion(item)
  await getNotificaciones()

  notificacionSeleccionada.value = {
    ...item,
    abierta: 1,
    abierta_at: new Date().toISOString(),
  }

  menuNotificaciones.value = false
  modalNotificacion.value = true

  localStorage.setItem('tk_notificaciones_sync', Date.now().toString())
}

const formatFecha = (fecha?: string) => {
  if (!fecha) return ''

  return new Date(fecha).toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const syncNotificaciones = async () => {
  await getNotificaciones()
}

const onVisibilityChange = () => {
  if (!document.hidden) {
    syncNotificaciones()
  }
}

const onStorageSync = (event: StorageEvent) => {
  if (event.key === 'tk_notificaciones_sync') {
    syncNotificaciones()
  }
}

onMounted(() => {
  getNotificaciones()

  window.addEventListener('focus', syncNotificaciones)
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('storage', onStorageSync)
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', syncNotificaciones)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('storage', onStorageSync)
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
.header-notification-btn {
  color: #d8dde7 !important;
}

.header-notification-btn.shake {
  color: #ff5252 !important;
  animation: bellShake 1.4s infinite;
}

@keyframes bellShake {
  0% { transform: rotate(0); }
  10% { transform: rotate(12deg); }
  20% { transform: rotate(-12deg); }
  30% { transform: rotate(8deg); }
  40% { transform: rotate(-8deg); }
  50% { transform: rotate(4deg); }
  60% { transform: rotate(0); }
  100% { transform: rotate(0); }
}

.notif-panel-mobile {
  width: 380px;
  max-width: calc(100vw - 24px);
  border-radius: 14px;
  overflow: hidden;
}

.notif-panel-header {
  padding: 16px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f3efe8;
}

.notif-panel-header h3 {
  margin: 0;
  font-size: 18px;
  color: #263238;
}

.notif-panel-header p {
  margin: 3px 0 0;
  color: #607d8b;
  font-size: 13px;
}

.notif-list {
  max-height: 420px;
  overflow-y: auto;
}

.notif-item {
  display: grid;
  grid-template-columns: 42px 1fr 10px;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  border-bottom: 1px solid #eef1f4;
  background: white;
}

.notif-item.unread {
  background: #effbff;
}

.notif-icon {
  width: 38px;
  height: 38px;
  background: #e0f7fa;
  color: #00acc1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.notif-title {
  font-weight: 700;
  color: #263238;
  font-size: 14px;
}

.notif-detail {
  color: #607d8b;
  font-size: 13px;
  margin-top: 3px;
  line-height: 1.3;
}

.notif-date {
  color: #9aa6b2;
  font-size: 11px;
  margin-top: 5px;
}

.notif-dot {
  width: 9px;
  height: 9px;
  background: #00acc1;
  border-radius: 50%;
  align-self: center;
}

.empty-box {
  text-align: center;
  padding: 34px 18px;
  color: #8a97a5;
}
</style>
