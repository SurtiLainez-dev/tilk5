<template>
  <v-container fluid class="tk-index pa-4 pa-md-6">
    <v-card rounded="xl" elevation="0" class="hero-card">
      <v-card-text class="pa-5 pa-md-8">
        <v-btn
            v-if="props.isMobile"
            icon="mdi-menu"
            variant="tonal"
            class="mobile-menu-btn"
            @click="emit('open-sidebar')"
        />

        <div class="hero-layout">
          <div>
            <div class="text-overline hero-kicker">SISTEMA TK</div>
            <h1 class="hero-title">Bienvenido al Área de Trabajo TK</h1>
            <p class="hero-subtitle">
              Hola <strong>{{ nombreUsuario }}</strong>, administra tus tareas,
              proyectos, grupos, auditorías y seguimiento de actividades.
            </p>
          </div>

          <div class="hero-actions">
            <v-btn color="primary" prepend-icon="mdi-plus" @click="setVistaInbox(VistaTaskInboxEnum.new_task)">
              Nueva tarea
            </v-btn>

            <v-btn variant="tonal" prepend-icon="mdi-card-plus" @click="setVistaInbox(VistaTaskInboxEnum.new_recordatorio)">
              Recordatorio
            </v-btn>

            <v-btn variant="tonal" prepend-icon="mdi-account-group-outline" @click="setVistaInbox(VistaTaskInboxEnum.new_group)">
              Grupo
            </v-btn>

            <v-btn icon="mdi-refresh" variant="tonal" @click="getInbox" />

            <v-btn
                v-if="admin === 1"
                icon="mdi-cog-outline"
                variant="tonal"
                @click="setVistaPrincipal('admin')"
            />
          </div>
        </div>
      </v-card-text>
    </v-card>

    <v-card rounded="xl" elevation="0" class="main-card mt-4">
      <v-card-text class="pa-4 pa-md-5">
        <div class="top-line">
          <div>
            <h2>Inbox de trabajo</h2>
            <p>Selecciona una tarea para agregarla al nav izquierdo.</p>
          </div>

          <v-text-field
              v-model="search"
              placeholder="Buscar por título, código, estado..."
              prepend-inner-icon="mdi-magnify"
              density="comfortable"
              variant="outlined"
              hide-details
              clearable
              class="search"
          />
        </div>

        <div class="chips-row mt-5">
          <v-chip
              v-for="tab in tabsVisibles"
              :key="tab.value"
              :color="activeTab === tab.value ? 'primary' : undefined"
              :variant="activeTab === tab.value ? 'flat' : 'tonal'"
              class="chip-tab"
              @click="activeTab = tab.value"
          >
            <v-icon start size="18">{{ tab.icon }}</v-icon>
            {{ tab.label }}
            <span class="chip-count">{{ tab.count }}</span>
          </v-chip>

          <v-chip
              color="red"
              variant="tonal"
              class="chip-tab"
              @click="filterMode = filterMode === 'closed' ? 'all' : 'closed'"
          >
            Cerradas
            <span class="chip-count">{{ closedTasks.length }}</span>
          </v-chip>

          <v-chip
              color="orange"
              variant="tonal"
              class="chip-tab"
              @click="filterMode = filterMode === 'not_opened' ? 'all' : 'not_opened'"
          >
            Pendientes de abrir
            <span class="chip-count">{{ notOpenedTasks.length }}</span>
          </v-chip>
        </div>

        <v-divider class="my-5" />

        <div v-if="activeTab === 'tasks'" class="items-grid">
          <button
              v-for="task in filteredTasks"
              :key="'task-' + task.id"
              type="button"
              class="work-card"
              @click="agregarTareaAlNav(task)"
          >
            <div class="work-avatar task">
              {{ initials(task.titulo || task.nombre || 'TK') }}
            </div>

            <div class="work-info">
              <div class="work-title">
                {{ task.titulo || task.nombre || 'Tarea sin título' }}
              </div>

              <TaskChips :task="task" />

              <div class="work-origin">
                <v-icon size="15">mdi-pin-outline</v-icon>
                Agregar al nav
              </div>
            </div>
          </button>

          <div v-if="filteredTasks.length === 0" class="empty">
            No hay tareas para mostrar.
          </div>
        </div>

        <div v-if="activeTab === 'projects'" class="items-grid">
          <v-card
              v-for="project in filteredProjects"
              :key="'project-' + project.id"
              rounded="xl"
              elevation="0"
              class="group-card"
          >
            <div class="group-head">
              <div class="work-avatar project">
                {{ initials(project.nombre || 'PR') }}
              </div>

              <div>
                <div class="work-title">{{ project.nombre }}</div>
                <div class="work-meta">{{ project.tasks?.length || 0 }} tareas relacionadas</div>
              </div>
            </div>

            <div class="mini-task-list">
              <button
                  v-for="task in project.tasks || []"
                  :key="'project-task-' + task.id"
                  type="button"
                  class="mini-task"
                  @click="agregarTareaAlNav(task, 'Proyecto', project.nombre)"
              >
                <div class="mini-main">
                  <strong>{{ task.titulo || task.nombre }}</strong>
                  <TaskChips :task="task" origen-tipo="Proyecto" :origen-nombre="project.nombre" />
                </div>

                <v-icon size="16">mdi-pin-outline</v-icon>
              </button>
            </div>
          </v-card>
        </div>

        <div v-if="activeTab === 'groups'" class="items-grid">
          <v-card
              v-for="grupo in filteredGrupos"
              :key="'grupo-' + grupo.id"
              rounded="xl"
              elevation="0"
              class="group-card"
          >
            <div class="group-head">
              <div class="work-avatar group">
                {{ initials(grupo.nombre || 'GR') }}
              </div>

              <div>
                <div class="work-title">{{ grupo.nombre }}</div>
                <div class="work-meta">{{ grupo.tasks?.length || 0 }} tareas relacionadas</div>
              </div>
            </div>

            <div class="mini-task-list">
              <button
                  v-for="task in grupo.tasks || []"
                  :key="'grupo-task-' + task.id"
                  type="button"
                  class="mini-task"
                  @click="agregarTareaAlNav(task, 'Grupo', grupo.nombre)"
              >
                <div class="mini-main">
                  <strong>{{ task.titulo || task.nombre }}</strong>
                  <TaskChips :task="task" origen-tipo="Grupo" :origen-nombre="grupo.nombre" />
                </div>

                <v-icon size="16">mdi-pin-outline</v-icon>
              </button>
            </div>
          </v-card>
        </div>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useUsuarioStore } from '~/store/usuario.store'
import { useTKStore, VistaTaskInboxEnum } from '~/store/tk/tk.store'

const usuarioStore = useUsuarioStore()
const tkStore = useTKStore()

const props = defineProps<{
  isMobile?: boolean
}>()

const emit = defineEmits<{
  (e: 'open-sidebar'): void
}>()

const { Projects, Tasks, Grupos } = storeToRefs(tkStore)

const {
  setVistaInbox,
  setVistaPrincipal,
  getInbox,
} = tkStore

const admin = process.client ? Number(localStorage.getItem('admin')) : 0

const search = ref('')
const activeTab = ref<'tasks' | 'projects' | 'groups'>('tasks')
const filterMode = ref<'all' | 'closed' | 'not_opened'>('all')

const nombreUsuario = computed(() => {
  const usuario = usuarioStore.Usuario
  if (!usuario) return 'Usuario'
  return `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim() || 'Usuario'
})

const allTasks = computed(() => {
  const map = new Map<number, any>()

  ;(Tasks.value || []).forEach((task: any) => {
    map.set(Number(task.id), task)
  })

  return Array.from(map.values())
})

const closedTasks = computed(() => {
  return allTasks.value.filter((task: any) => isClosed(task))
})

const notOpenedTasks = computed(() => {
  return allTasks.value.filter((task: any) => isNotOpened(task))
})

const tabsVisibles = computed(() => [
  {
    label: 'Tareas',
    value: 'tasks',
    icon: 'mdi-clipboard-text-outline',
    count: allTasks.value.length,
  },
  {
    label: 'Proyectos',
    value: 'projects',
    icon: 'mdi-folder-outline',
    count: Projects.value.length,
  },
  {
    label: 'Grupos',
    value: 'groups',
    icon: 'mdi-account-group-outline',
    count: Grupos.value.length,
  },
])

const getStatusName = (task: any) => {
  return task.status?.nombre || task.estado || 'SIN ESTADO'
}

const getStatusColor = (task: any) => {
  return task.status?.color || task.estado_color || '#0ea5e9'
}

const getStatusCod = (task: any) => {
  return task.status?.cod || task.estado_cod || null
}

const getEsFinal = (task: any) => {
  return Number(task.status?.es_final ?? task.es_final ?? 0)
}

const getOrden = (task: any) => {
  return Number(task.status?.orden ?? task.orden ?? 0)
}

const isClosed = (task: any) => {
  return getEsFinal(task) === 1 || String(task.estado_general || '').toUpperCase() === 'CERRADA'
}

const isNotOpened = (task: any) => {
  return getOrden(task) === 1 || Number(task.no_abierta || 0) === 1
}

const makeStatusObject = (task: any) => {
  return {
    id: task.status?.id || task.estado_id || null,
    nombre: getStatusName(task),
    cod: getStatusCod(task),
    color: getStatusColor(task),
    es_final: getEsFinal(task),
    orden: getOrden(task),
  }
}

const normalizeForSearch = (task: any) => {
  return [
    task.titulo,
    task.nombre,
    task.cod,
    task.uuid,
    task.estado,
    task.estado_general,
    task.rol,
    task.prioridad,
  ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
}

const applyFilters = (items: any[]) => {
  let data = [...items]

  if (filterMode.value === 'closed') {
    data = data.filter((task) => isClosed(task))
  }

  if (filterMode.value === 'not_opened') {
    data = data.filter((task) => isNotOpened(task))
  }

  const q = search.value.trim().toLowerCase()

  if (q) {
    data = data.filter((task) => normalizeForSearch(task).includes(q))
  }

  return data
}

const filteredTasks = computed(() => {
  return applyFilters(allTasks.value)
})

const filteredProjects = computed(() => {
  const q = search.value.trim().toLowerCase()

  return (Projects.value || []).filter((project: any) => {
    const tasks = applyFilters(project.tasks || [])
    project._filteredTasks = tasks

    const text = [
      project.nombre,
      project.cod,
      ...(project.tasks || []).map((x: any) => normalizeForSearch(x)),
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

    return q ? text.includes(q) : true
  })
})

const filteredGrupos = computed(() => {
  const q = search.value.trim().toLowerCase()

  return (Grupos.value || []).filter((grupo: any) => {
    const tasks = applyFilters(grupo.tasks || [])
    grupo._filteredTasks = tasks

    const text = [
      grupo.nombre,
      grupo.cod,
      ...(grupo.tasks || []).map((x: any) => normalizeForSearch(x)),
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

    return q ? text.includes(q) : true
  })
})

const agregarTareaAlNav = (
    task: any,
    origenTipo: string | null = null,
    origenNombre: string | null = null
) => {
  const status = makeStatusObject(task)

  const payload = {
    id: Number(task.id),
    uuid: task.uuid || task.cod || null,
    cod: task.cod || task.codigo || null,
    titulo: task.titulo || task.nombre || task.detalle || 'Tarea sin título',
    nombre: task.nombre || task.titulo || null,

    status,

    estado: task.estado || status.nombre,
    estado_color: task.estado_color || status.color,
    estado_cod: task.estado_cod || status.cod,
    es_final: getEsFinal(task),
    orden: getOrden(task),
    estado_general: isClosed(task) ? 'CERRADA' : 'ABIERTA',
    no_abierta: isNotOpened(task) ? 1 : 0,

    rol: task.rol || null,
    es_responsable: task.es_responsable ?? null,

    prioridad: task.prioridad || null,
    prioridad_color: task.prioridad_color || null,

    fecha_programada: task.fecha_programada || null,
    fecha_limite: task.fecha_limite || null,

    project_id: task.project_id || null,
    t_k_task_grupo_id: task.t_k_task_grupo_id || null,

    origen_tipo: origenTipo,
    origen_nombre: origenNombre,
  }

  window.dispatchEvent(new CustomEvent('tk:add-sidebar-task', {
    detail: payload,
  }))
}

const initials = (text: string) => {
  return String(text)
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0])
      .join('')
      .toUpperCase()
}

const TaskChips = defineComponent({
  props: {
    task: { type: Object, required: true },
    origenTipo: { type: String, default: null },
    origenNombre: { type: String, default: null },
  },
  setup(chipProps) {
    return () =>
        h('div', { class: 'task-chips' }, [
          h('span', { class: 'tk-chip chip-status' }, [
            h('i', { class: 'chip-dot chip-dot-status' }),
            getStatusName(chipProps.task),
          ]),

          isClosed(chipProps.task)
              ? h('span', { class: 'tk-chip chip-closed' }, [
                h('i', { class: 'chip-dot chip-dot-closed' }),
                'Cerrada',
              ])
              : h('span', { class: 'tk-chip chip-open' }, [
                h('i', { class: 'chip-dot chip-dot-open' }),
                'Abierta',
              ]),

          isNotOpened(chipProps.task)
              ? h('span', { class: 'tk-chip chip-pending' }, [
                h('i', { class: 'chip-dot chip-dot-pending' }),
                'Pendiente de abrir',
              ])
              : null,

          chipProps.task.rol
              ? h('span', { class: 'tk-chip chip-role' }, [
                h('i', { class: 'chip-dot chip-dot-role' }),
                chipProps.task.rol,
              ])
              : null,

          chipProps.task.prioridad
              ? h('span', { class: 'tk-chip chip-priority' }, [
                h('i', { class: 'chip-dot chip-dot-priority' }),
                chipProps.task.prioridad,
              ])
              : null,

          chipProps.origenTipo && chipProps.origenNombre
              ? h('span', { class: 'tk-chip chip-origin' }, [
                h('i', { class: 'chip-dot chip-dot-origin' }),
                `${chipProps.origenTipo}: ${chipProps.origenNombre}`,
              ])
              : h('span', { class: 'tk-chip chip-free' }, [
                h('i', { class: 'chip-dot chip-dot-free' }),
                'Tarea suelta',
              ]),
        ])
  },
})
</script>

<style scoped>
.tk-index {
  background: #f4efe8;
  min-height: 100vh;
}

.hero-card {
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  color: white;
  overflow: hidden;
}

.mobile-menu-btn {
  margin-bottom: 14px;
  color: white !important;
}

.hero-layout {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 28px;
}

.hero-kicker {
  color: rgba(255,255,255,.78) !important;
  letter-spacing: .14em;
}

.hero-title {
  font-size: clamp(1.55rem, 3vw, 2.3rem);
  font-weight: 900;
  line-height: 1.1;
}

.hero-subtitle {
  margin-top: 12px;
  max-width: 720px;
  color: rgba(255,255,255,.88);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.main-card {
  border: 1px solid rgba(15, 23, 42, .06);
}

.top-line {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
}

.top-line h2 {
  font-size: 1.3rem;
  font-weight: 900;
  margin: 0;
  color: #1f2937;
}

.top-line p {
  margin: 4px 0 0;
  color: #64748b;
}

.search {
  max-width: 420px;
}

.chips-row {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 6px;
}

.chip-tab {
  font-weight: 900;
  border-radius: 999px !important;
}

.chip-count {
  margin-left: 8px;
  font-size: 11px;
  opacity: .75;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.work-card {
  border: 1px solid rgba(15, 23, 42, .08);
  background: #ffffff;
  border-radius: 22px;
  padding: 16px;
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr);
  gap: 13px;
  text-align: left;
  cursor: pointer;
  transition: .18s ease;
}

.work-card:hover {
  transform: translateY(-2px);
  border-color: rgba(2, 132, 199, .22);
  box-shadow: 0 16px 34px rgba(15, 23, 42, .09);
}

.work-avatar {
  width: 44px;
  height: 44px;
  border-radius: 999px;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 950;
  font-size: 13px;
  box-shadow: 0 10px 22px rgba(15, 23, 42, .12);
}

.work-avatar.task {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
}

.work-avatar.project {
  background: linear-gradient(135deg, #0ea5e9, #2563eb);
}

.work-avatar.group {
  background: linear-gradient(135deg, #14b8a6, #0f766e);
}

.work-info {
  min-width: 0;
}

.work-title {
  font-size: 14px;
  font-weight: 950;
  color: #172033;
  line-height: 1.25;
}

.work-meta {
  margin-top: 5px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
}

:deep(.task-chips) {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

:deep(.tk-chip) {
  max-width: 220px;
  height: 27px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 950;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  line-height: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border: 1px solid transparent;
  box-shadow: 0 6px 16px rgba(15, 23, 42, .05);
}

:deep(.chip-dot) {
  width: 7px;
  height: 7px;
  min-width: 7px;
  border-radius: 999px;
  display: inline-block;
}

:deep(.chip-status) {
  color: #075985;
  background: linear-gradient(180deg, #f0f9ff, #e0f2fe);
  border-color: #bae6fd;
}

:deep(.chip-dot-status) {
  background: #0284c7;
}

:deep(.chip-open) {
  color: #166534;
  background: linear-gradient(180deg, #f0fdf4, #dcfce7);
  border-color: #bbf7d0;
}

:deep(.chip-dot-open) {
  background: #22c55e;
}

:deep(.chip-closed) {
  color: #991b1b;
  background: linear-gradient(180deg, #fff1f2, #ffe4e6);
  border-color: #fecdd3;
}

:deep(.chip-dot-closed) {
  background: #ef4444;
}

:deep(.chip-pending) {
  color: #92400e;
  background: linear-gradient(180deg, #fffbeb, #fef3c7);
  border-color: #fde68a;
}

:deep(.chip-dot-pending) {
  background: #f59e0b;
}

:deep(.chip-role) {
  color: #5b21b6;
  background: linear-gradient(180deg, #faf5ff, #ede9fe);
  border-color: #ddd6fe;
}

:deep(.chip-dot-role) {
  background: #8b5cf6;
}

:deep(.chip-priority) {
  color: #0f766e;
  background: linear-gradient(180deg, #f0fdfa, #ccfbf1);
  border-color: #99f6e4;
}

:deep(.chip-dot-priority) {
  background: #14b8a6;
}

:deep(.chip-origin) {
  color: #1d4ed8;
  background: linear-gradient(180deg, #eff6ff, #dbeafe);
  border-color: #bfdbfe;
}

:deep(.chip-dot-origin) {
  background: #3b82f6;
}

:deep(.chip-free) {
  color: #475569;
  background: linear-gradient(180deg, #f8fafc, #e2e8f0);
  border-color: #cbd5e1;
}

:deep(.chip-dot-free) {
  background: #64748b;
}

.work-origin {
  margin-top: 12px;
  color: #0284c7;
  font-size: 12px;
  font-weight: 950;
  display: flex;
  align-items: center;
  gap: 5px;
}

.group-card {
  padding: 16px;
  border: 1px solid rgba(15, 23, 42, .08);
  background: #ffffff;
  border-radius: 22px !important;
  transition: .18s ease;
}

.group-card:hover {
  border-color: rgba(2, 132, 199, .20);
  box-shadow: 0 16px 34px rgba(15, 23, 42, .08);
}

.group-head {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 14px;
}

.mini-task-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.mini-task {
  border: 1px solid rgba(15, 23, 42, .06);
  background: #f8fafc;
  border-radius: 15px;
  padding: 11px 12px;
  display: flex;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  color: #334155;
  font-size: 13px;
  text-align: left;
  transition: .16s ease;
}

.mini-task:hover {
  background: #eef6ff;
  border-color: #bfdbfe;
  color: #0284c7;
}

.mini-main {
  min-width: 0;
  width: 100%;
}

.empty {
  grid-column: 1 / -1;
  padding: 42px 12px;
  text-align: center;
  color: #64748b;
  font-weight: 800;
}

@media (max-width: 1200px) {
  .items-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hero-layout {
    align-items: flex-start;
    flex-direction: column;
  }

  .hero-actions {
    justify-content: flex-start;
  }
}

@media (max-width: 760px) {
  .top-line {
    flex-direction: column;
  }

  .search {
    max-width: 100%;
    width: 100%;
  }

  .items-grid {
    grid-template-columns: 1fr;
  }

  .hero-card {
    border-radius: 20px !important;
  }

  .hero-title {
    font-size: 1.55rem;
  }

  .hero-subtitle {
    font-size: 14px;
  }

  .hero-actions {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .hero-actions :deep(.v-btn) {
    width: auto !important;
    min-width: auto !important;
    height: 36px !important;
    border-radius: 999px !important;
    padding: 0 14px !important;
    font-size: 12px !important;
  }

  .hero-actions :deep(.v-btn .v-btn__prepend) {
    margin-inline-end: 5px !important;
  }

  .hero-actions :deep(.v-btn--icon) {
    width: 36px !important;
    height: 36px !important;
    padding: 0 !important;
  }

  .work-card {
    grid-template-columns: 42px minmax(0, 1fr);
    border-radius: 19px;
    padding: 14px;
  }

  .work-avatar {
    width: 40px;
    height: 40px;
  }

  .tk-chip,
  .chip-custom {
    max-width: 100%;
    height: 26px;
    font-size: 10px;
  }
}
</style>


