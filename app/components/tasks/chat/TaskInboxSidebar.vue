<template>
  <div class="task-sidebar">
    <div class="task-sidebar-toolbar">
      <div class="user-box">
        {{ usuario || 'Usuario' }}
      </div>

      <div class="toolbar-icons">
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

        <v-btn
            icon="mdi-home-outline"
            variant="text"
            density="comfortable"
            @click="goIndex"
        />
      </div>

      <NotificacionModal
          v-model="modalNotificacion"
          :notificacion="notificacionSeleccionada"
      />
    </div>

    <div class="search-wrap">
      <v-text-field
          v-model="search"
          placeholder="Buscar tarea agregada"
          prepend-inner-icon="mdi-magnify"
          density="comfortable"
          variant="solo-filled"
          flat
          hide-details
          class="dark-search"
      />
    </div>

    <div class="task-sidebar-body">
      <div v-if="vista === 'index'" class="sidebar-scroll-content">
        <div class="mini-title">
          Tareas agregadas
        </div>

        <div v-if="filteredPinnedTasks.length === 0" class="empty-box-sidebar">
          <v-icon size="36">mdi-playlist-plus</v-icon>
          <p>No has agregado tareas al nav.</p>
        </div>

        <button
            v-for="task in filteredPinnedTasks"
            :key="'task-' + task.id"
            type="button"
            class="task-item"
            :class="{ active: Number(task.id) === Number(activeId) }"
            @click="selectTask(task)"
        >
          <div class="avatar">
            {{ getInitials(task.titulo || task.nombre || 'TK') }}
          </div>

          <div class="task-info">
            <div class="task-title">
              {{ task.titulo || task.nombre || 'Tarea sin título' }}
            </div>

            <div class="task-chips">
              <v-chip
                  v-if="task.status?.nombre"
                  size="x-small"
                  class="task-chip"
                  :style="{
        backgroundColor: task.status?.color || task.estado_color || '#0ea5e9',
        color: '#fff'
      }"
              >
                {{ task.status.nombre }}
              </v-chip>

              <v-chip
                  v-if="task.rol"
                  size="x-small"
                  class="task-chip"
                  color="purple"
                  variant="flat"
              >
                {{ task.rol }}
              </v-chip>

              <v-chip
                  v-if="task.prioridad"
                  size="x-small"
                  class="task-chip"
                  :style="{
        backgroundColor: task.prioridad_color || '#64748b',
        color: '#fff'
      }"
              >
                {{ task.prioridad }}
              </v-chip>

<!--              <v-chip-->
<!--                  v-if="task.origen_tipo && task.origen_nombre"-->
<!--                  size="x-small"-->
<!--                  class="task-chip"-->
<!--                  color="indigo"-->
<!--                  variant="flat"-->
<!--              >-->
<!--                {{ task.origen_tipo }}: {{ task.origen_nombre }}-->
<!--              </v-chip>-->

<!--              <v-chip-->
<!--                  v-else-->
<!--                  size="x-small"-->
<!--                  class="task-chip"-->
<!--                  color="grey"-->
<!--                  variant="tonal"-->
<!--              >-->
<!--                Tarea suelta-->
<!--              </v-chip>-->
            </div>
          </div>

          <v-btn
              icon="mdi-close"
              size="x-small"
              variant="text"
              class="remove-btn"
              @click.stop="removePinnedTask(task.id)"
          />
        </button>
      </div>

      <div v-else-if="vista === 'admin'">
        <EspacioTrabajoSidebar />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { useTKStore, VistaTaskInboxEnum } from '~/store/tk/tk.store'
import { useNotificacion, type NotificacionType } from '~/store/notificacion.store'
import EspacioTrabajoSidebar from '~/components/tasks/admin/EspacioTrabajoSidebar.vue'
import NotificacionModal from '~/components/notificaciones/NotificacionModal.vue'

const tkStore = useTKStore()
const notificacionStore = useNotificacion()

const admin = process.client ? Number(localStorage.getItem('admin')) : 0
const usuario = process.client ? localStorage.getItem('usuario') : ''
const userId = process.client ? String(localStorage.getItem('idUser') || '') : ''

const {
  vista,
  vistaInbox,
  Projects,
  Tasks,
  Grupos,
} = storeToRefs(tkStore)

const {
  setVistaPrincipal,
  setVistaInbox,
  getInbox,
} = tkStore

const {
  notificacionesOrdenadas,
  loading: loadingNotificaciones,
  cantNotificacionesPendientes,
} = storeToRefs(notificacionStore)

const {
  getNotificaciones,
  abrirNotificacion,
} = notificacionStore

const props = defineProps<{
  activeId: number
}>()

const emit = defineEmits<{
  (
      e: 'select',
      payload: {
        id: number
        type: 'project' | 'task' | 'grupo'
      }
  ): void,
  (e: 'go-index'): void
}>()

const search = ref('')
const pinnedTasks = ref<any[]>([])

const menuNotificaciones = ref(false)
const modalNotificacion = ref(false)
const notificacionSeleccionada = ref<NotificacionType | null>(null)

const storageKey = computed(() => {
  return `tk_sidebar_tasks_user_${userId}`
})

const getCurrentUserId = () => {
  return String(localStorage.getItem('idUser') || '')
}

const normalizeTask = (task: any) => {
  const status = task.status || {
    nombre: task.estado || 'SIN ESTADO',
    cod: task.estado_cod || null,
    color: task.estado_color || '#0ea5e9',
    es_final: task.es_final || 0,
  }

  return {
    id: Number(task.id),
    uuid: task.uuid || task.cod || null,
    cod: task.cod || null,
    titulo: task.titulo || task.nombre || 'Tarea sin título',
    nombre: task.nombre || task.titulo || null,

    status,

    estado: task.estado || status.nombre,
    estado_color: task.estado_color || status.color,
    estado_cod: task.estado_cod || status.cod,
    es_final: task.es_final || status.es_final,

    rol: task.rol || null,
    es_responsable: task.es_responsable ?? null,

    prioridad: task.prioridad || null,
    prioridad_color: task.prioridad_color || null,

    fecha_programada: task.fecha_programada || null,
    fecha_limite: task.fecha_limite || null,
    project_id: task.project_id || null,

    origen_tipo: task.origen_tipo || null,
    origen_nombre: task.origen_nombre || null,
  }
}

const loadPinnedTasks = () => {
  if (!process.client) return

  const currentUser = getCurrentUserId()

  if (!currentUser) {
    pinnedTasks.value = []
    return
  }

  const lastUser = localStorage.getItem('tk_sidebar_last_user')

  if (lastUser && lastUser !== currentUser) {
    pinnedTasks.value = []
    localStorage.setItem(`tk_sidebar_tasks_user_${currentUser}`, JSON.stringify([]))
  }

  localStorage.setItem('tk_sidebar_last_user', currentUser)

  const raw = localStorage.getItem(`tk_sidebar_tasks_user_${currentUser}`)

  try {
    pinnedTasks.value = raw ? JSON.parse(raw) : []
  } catch {
    pinnedTasks.value = []
    localStorage.setItem(`tk_sidebar_tasks_user_${currentUser}`, JSON.stringify([]))
  }
}

const savePinnedTasks = () => {
  if (!process.client) return

  const currentUser = getCurrentUserId()
  if (!currentUser) return

  localStorage.setItem(
      `tk_sidebar_tasks_user_${currentUser}`,
      JSON.stringify(pinnedTasks.value)
  )
}

const addPinnedTask = (task: any) => {
  const normalized = normalizeTask(task)

  const exists = pinnedTasks.value.some((item) => {
    return Number(item.id) === Number(normalized.id)
  })

  if (!exists) {
    pinnedTasks.value.unshift(normalized)
    savePinnedTasks()
  }
}

const removePinnedTask = (taskId: number) => {
  pinnedTasks.value = pinnedTasks.value.filter((item) => {
    return Number(item.id) !== Number(taskId)
  })

  savePinnedTasks()
}

const allInboxTasks = computed(() => {
  const map = new Map<number, any>()

  ;(Tasks.value || []).forEach((task: any) => {
    map.set(Number(task.id), task)
  })

  ;(Projects.value || []).forEach((project: any) => {
    ;(project.tasks || []).forEach((task: any) => {
      map.set(Number(task.id), task)
    })
  })

  ;(Grupos.value || []).forEach((grupo: any) => {
    ;(grupo.tasks || []).forEach((task: any) => {
      map.set(Number(task.id), task)
    })
  })

  return map
})

const pinnedTasksHydrated = computed(() => {
  return pinnedTasks.value.map((task) => {
    const fresh = allInboxTasks.value.get(Number(task.id))
    return fresh ? normalizeTask(fresh) : task
  })
})

const filteredPinnedTasks = computed(() => {
  const q = search.value.trim().toLowerCase()

  if (!q) return pinnedTasksHydrated.value

  return pinnedTasksHydrated.value.filter((task: any) => {
    const text = [
      task.titulo,
      task.nombre,
      task.cod,
      task.uuid,
      task.status?.nombre,
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

    return text.includes(q)
  })
})

const selectTask = (task: any) => {
  emit('select', {
    id: Number(task.id),
    type: 'task',
  })
}

const goIndex = () => {
  setVistaInbox(VistaTaskInboxEnum.index)
  emit('go-index')
}

const reloadInbox = async () => {
  await getInbox()
  loadPinnedTasks()
}

const onAddSidebarTask = (event: Event) => {
  const customEvent = event as CustomEvent
  if (!customEvent.detail) return

  addPinnedTask(customEvent.detail)
}

const onStorageSync = (event: StorageEvent) => {
  if (event.key === storageKey.value) {
    loadPinnedTasks()
  }

  if (event.key === 'tk_notificaciones_sync') {
    syncNotificaciones()
  }
}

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

const getInitials = (text: string) => {
  return String(text)
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0])
      .join('')
      .toUpperCase()
}

onMounted(() => {
  loadPinnedTasks()
  getNotificaciones()

  window.addEventListener('tk:add-sidebar-task', onAddSidebarTask)
  window.addEventListener('focus', syncNotificaciones)
  window.addEventListener('storage', onStorageSync)
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('tk:add-sidebar-task', onAddSidebarTask)
  window.removeEventListener('focus', syncNotificaciones)
  window.removeEventListener('storage', onStorageSync)
  document.removeEventListener('visibilitychange', onVisibilityChange)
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
  height: 70px;
  min-height: 70px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #272d3a;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.user-box {
  font-weight: 800;
  color: #ffffff;
  max-width: 145px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.toolbar-icons {
  display: flex;
  align-items: center;
  gap: 2px;
}

.toolbar-icons :deep(.v-btn) {
  color: #eef3fb;
}

.search-wrap {
  padding: 14px 14px 10px;
}

.dark-search :deep(.v-field) {
  background: #3a4253 !important;
  border-radius: 14px !important;
  box-shadow: none !important;
}

.dark-search :deep(.v-field__input) {
  color: #ffffff !important;
  font-size: 14px;
}

.dark-search :deep(.v-icon) {
  color: #a7b0bf !important;
}

.dark-search :deep(input::placeholder) {
  color: #a7b0bf !important;
  opacity: 1;
}

.task-sidebar-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,.18) transparent;
}

.sidebar-scroll-content {
  padding: 4px 10px 36px;
}

.mini-title {
  color: #9fa8b8;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .04em;
  padding: 6px 6px 10px;
}

.task-item {
  width: 100%;
  border: 0;
  background: transparent;
  color: #d8dde7;
  cursor: pointer;
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) 30px;
  align-items: center;
  gap: 10px;
  padding: 10px 8px;
  border-radius: 14px;
  text-align: left;
  margin-bottom: 6px;
}

.task-item:hover {
  background: rgba(255, 255, 255, 0.07);
}

.task-item.active {
  background: #4b5568;
}

.avatar {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  background: #6366f1;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 900;
}

.task-info {
  min-width: 0;
}

.task-title {
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.task-meta {
  margin-top: 4px;
  color: #aeb7c8;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.remove-btn {
  color: #9fa8b8 !important;
}

.remove-btn:hover {
  color: #ff5252 !important;
}

.empty-box-sidebar {
  padding: 34px 14px;
  color: #9fa8b8;
  font-size: 13px;
  text-align: center;
}

.empty-box-sidebar p {
  margin-top: 8px;
}

.task-sidebar-body::-webkit-scrollbar {
  width: 8px;
}

.task-sidebar-body::-webkit-scrollbar-track {
  background: transparent;
}

.task-sidebar-body::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,.15);
  border-radius: 20px;
}

.task-sidebar-body::-webkit-scrollbar-thumb:hover {
  background: rgba(255,255,255,.30);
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

@media (max-width: 960px) {
  .task-sidebar-toolbar {
    height: 62px;
    min-height: 62px;
    padding: 0 10px;
  }

  .user-box {
    max-width: 130px;
    font-size: 14px;
  }

  .task-item {
    grid-template-columns: 40px minmax(0, 1fr) 28px;
  }

  .avatar {
    width: 36px;
    height: 36px;
  }
}

.task-chips {
  margin-top: 7px;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.task-chip {
  max-width: 180px;
  font-size: 10px !important;
  font-weight: 800 !important;
}

.task-chip :deep(.v-chip__content) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
