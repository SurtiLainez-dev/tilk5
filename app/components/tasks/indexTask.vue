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
            <h1 class="hero-title">Mi trabajo</h1>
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

            <template v-if="props.esAdmin">
              <v-btn variant="tonal" prepend-icon="mdi-book-plus-outline" @click="crearContenido('manuales')">
                Nuevo manual
              </v-btn>
              <v-btn variant="tonal" prepend-icon="mdi-forum-plus-outline" @click="crearContenido('foro')">
                Nuevo comunicado
              </v-btn>
            </template>
            <v-btn icon="mdi-refresh" variant="tonal" @click="getInbox()" />

            <v-btn
                v-if="props.esAdmin"
                icon="mdi-cog-outline"
                variant="tonal"
                @click="setVistaPrincipal(VistaPrincipalesTaskEnum.admin)"
            />
          </div>
        </div>
      </v-card-text>
    </v-card>

    <section class="tk-resumen mt-4" aria-label="Resumen de tareas">
      <button v-for="item in resumen" :key="item.tab" type="button" class="tk-indicador"
          :class="{ 'tk-indicador-activo': activeTab === item.tab }" @click="setActiveTab(item.tab)">
        <v-icon :icon="item.icon" size="20" />
        <strong>{{ item.total }}</strong>
        <span>{{ item.label }}</span>
      </button>
    </section>
    <v-card rounded="xl" elevation="0" class="main-card mt-4">
      <v-card-text class="pa-4 pa-md-5">
        <div class="top-line">
          <div>
            <h2>Bandeja de trabajo</h2>

          </div>

          <div class="top-actions">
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
        </div>

        <div class="chips-row mt-5">
          <v-chip :variant="activeTab === 'resumen' ? 'flat' : 'tonal'" @click="setActiveTab('resumen')">Inicio</v-chip>
          <v-chip prepend-icon="mdi-ticket-confirmation-outline"
              :variant="activeTab === 'tickets' ? 'flat' : 'tonal'" @click="setActiveTab('tickets')">Tickets</v-chip>
          <v-chip v-if="props.esEquipo || props.esAdmin" prepend-icon="mdi-forum-outline" @click="setActiveTab('foro')">Foro</v-chip>
          <v-chip v-if="props.esEquipo || props.esAdmin" prepend-icon="mdi-book-open-page-variant-outline" @click="setActiveTab('manuales')">Manuales</v-chip>
          <v-chip
              v-for="tab in tabsVisibles"
              :key="tab.value"
              :color="activeTab === tab.value ? tab.color : undefined"
              :variant="activeTab === tab.value ? 'flat' : 'tonal'"
              :class="['chip-tab', { 'chip-shake': tab.shake && tab.count > 0 }]"
              @click="setActiveTab(tab.value)"
          >
            <v-icon start size="18">{{ tab.icon }}</v-icon>
            {{ tab.label }}
            <span class="chip-count">{{ tab.count }}</span>
          </v-chip>
        </div>

        <v-divider class="my-5" />

        <TkContenido v-if="activeTab === 'foro' || activeTab === 'manuales'" :key="activeTab"
            :tipo="activeTab === 'foro' ? 'FORO' : 'MANUAL'" :es-admin="props.esAdmin" :solicitud-creacion="solicitudCreacion" @creacion-abierta="solicitudCreacion = 0" />
        <TkTicketsBandeja v-else-if="activeTab === 'tickets'" />
        <div v-else-if="activeTab === 'resumen'" class="empty">Selecciona un indicador o una bandeja para ver sus tareas.</div>
        <template v-else-if="showTaskList">
          <div v-if="!currentTasks.length" class="empty">No hay tareas en esta bandeja.</div>
          <div v-else class="tk-correo">
            <div class="tk-correo-encabezado" aria-hidden="true">
              <span>Asunto</span><span>Creada por</span><span>Colaborador responsable</span><span>Fecha</span>
            </div>
            <button v-for="task in currentTasks" :key="task.id" type="button" class="tk-correo-fila"
                @click="abrirFila(task)">
              <span class="tk-correo-asunto">
                <strong>{{ task.titulo || task.nombre || 'Tarea sin título' }}</strong>
                <small>{{ getStatusName(task) || 'Sin estado' }}</small>
              </span>
              <span class="tk-correo-persona"><small>Creada por</small>{{ nombrePersona(task, 'creador') }}</span>
              <span class="tk-correo-persona"><small>Responsable</small>{{ nombrePersona(task, 'responsable') }}</span>
              <time>{{ formatFecha(getCreatedAt(task)) }}</time>
            </button>
          </div>
        </template>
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

                  <div class="mini-date">
                    <v-icon size="13">mdi-calendar-plus</v-icon>
                    {{ formatFecha(getCreatedAt(task)) }}
                    <span class="dot-sep">•</span>
                    {{ tiempoAbierto(task) }}
                  </div>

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
            <div class="group-head group-head-actions">
              <div class="group-title-box">
                <div class="work-avatar group">
                  {{ initials(grupo.nombre || 'GR') }}
                </div>

                <div>
                  <div class="work-title">{{ grupo.nombre }}</div>
                  <div class="work-meta">{{ grupo.tasks?.length || 0 }} tareas relacionadas</div>
                </div>
              </div>

              <v-btn
                  icon="mdi-arrow-expand"
                  size="small"
                  variant="tonal"
                  color="primary"
                  @click="openGroupModal(grupo)"
              />
            </div>

            <v-text-field
                v-model="groupSearch[grupo.id]"
                placeholder="Buscar dentro del grupo..."
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                class="group-search mb-3"
            />

            <div class="mini-task-list">
              <button
                  v-for="task in limitedGroupTasks(grupo)"
                  :key="'grupo-task-' + task.id"
                  type="button"
                  class="mini-task"
                  @click="agregarTareaAlNav(task, 'Grupo', grupo.nombre)"
              >
                <div class="mini-main">
                  <strong>{{ task.titulo || task.nombre }}</strong>

                  <div class="mini-date">
                    <v-icon size="13">mdi-calendar-plus</v-icon>
                    {{ formatFecha(getCreatedAt(task)) }}
                    <span class="dot-sep">•</span>
                    {{ tiempoAbierto(task) }}
                  </div>

                  <TaskChips :task="task" origen-tipo="Grupo" :origen-nombre="grupo.nombre" />
                </div>

                <v-icon size="16">mdi-pin-outline</v-icon>
              </button>

              <div v-if="limitedGroupTasks(grupo).length === 0" class="empty-mini">
                No hay tareas en este grupo.
              </div>
            </div>
          </v-card>
        </div>
      </v-card-text>
    </v-card>

    <v-dialog v-model="groupModal" max-width="980" scrollable>
      <v-card rounded="xl">
        <v-card-title class="modal-title">
          <div>
            <strong>{{ selectedGroup?.nombre }}</strong>
            <p>{{ selectedGroupTasks.length }} tareas relacionadas</p>
          </div>

          <v-btn icon="mdi-close" variant="text" @click="groupModal = false" />
        </v-card-title>

        <v-divider />

        <v-card-text>
          <v-text-field
              v-model="modalGroupSearch"
              placeholder="Buscar tarea en este grupo..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
              class="mb-4"
          />

          <div class="modal-task-list">
            <button
                v-for="task in selectedGroupTasks"
                :key="'modal-group-task-' + task.id"
                type="button"
                class="mini-task modal-task"
                @click="agregarTareaAlNav(task, 'Grupo', selectedGroup?.nombre || '')"
            >
              <div class="mini-main">
                <strong>{{ task.titulo || task.nombre }}</strong>

                <div class="mini-date">
                  <v-icon size="13">mdi-calendar-plus</v-icon>
                  {{ formatFecha(getCreatedAt(task)) }}
                  <span class="dot-sep">•</span>
                  {{ tiempoAbierto(task) }}
                </div>

                <TaskChips :task="task" origen-tipo="Grupo" :origen-nombre="selectedGroup?.nombre || ''" />
              </div>

              <v-icon size="16">mdi-pin-outline</v-icon>
            </button>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, ref, watch } from 'vue'
import TkContenido from './TkContenido.vue'
import TkTicketsBandeja from './TkTicketsBandeja.vue'
import { storeToRefs } from 'pinia'
import { useUsuarioStore } from '~/store/usuario.store'
import { useTKStore, VistaTaskInboxEnum, VistaPrincipalesTaskEnum } from '~/store/tk/tk.store'

const usuarioStore = useUsuarioStore()
const tkStore = useTKStore()

const props = defineProps<{
  isMobile?: boolean
  esAdmin?: boolean
  esEquipo?: boolean
}>()

const emit = defineEmits<{
  (e: 'open-sidebar'): void
  (e: 'open-task', id: number): void
}>()

const { Projects, Tasks, Grupos } = storeToRefs(tkStore)

const {
  setVistaInbox,
  setVistaPrincipal,
  getInbox,
} = tkStore


type ActiveTabType =
    | 'foro'
    | 'manuales'
    | 'tickets'
    | 'resumen'
    | 'sin_abrir'
    | 'abiertas'
    | 'index'
    | 'pending'
    | 'auditor'
    | 'ready_to_audit'
    | 'projects'
    | 'groups'
    | 'tasks'
    | 'closed_by_me'
    | 'completed'

const search = ref('')
const rutaTk = useRoute()
const solicitudCreacion = ref(0)
function crearContenido(tab: 'foro' | 'manuales') {
  setActiveTab(tab)
  solicitudCreacion.value++
}
const activeTab = ref<ActiveTabType>('resumen')
watch(() => rutaTk.query.contenido, tipo => {
  if (tipo === 'FORO' || tipo === 'MANUAL') activeTab.value = tipo === 'FORO' ? 'foro' : 'manuales'
}, { immediate: true })


const groupSearch = ref<Record<number, string>>({})
const groupModal = ref(false)
const selectedGroup = ref<any | null>(null)
const modalGroupSearch = ref('')

const SERVER_OFFSET_HOURS = -2

const nombreUsuario = computed(() => {
  const usuario = usuarioStore.Usuario
  if (!usuario) return 'Usuario'
  return `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim() || 'Usuario'
})

const userId = computed(() => {
  return Number(
      usuarioStore.Usuario?.id ||
      usuarioStore.Usuario?.user_id ||
      (process.client ? localStorage.getItem('idUser') : 0) ||
      0
  )
})

const getStatus = (task: any) => {
  return task.status || task.t_k_task_status || {}
}

const getStatusId = (task: any) => {
  return Number(
      getStatus(task)?.id ??
      task.t_k_task_status_id ??
      task.status_id ??
      task.estado_id ??
      0
  )
}

const getStatusName = (task: any) => {
  return getStatus(task)?.nombre || task.estado || 'SIN ESTADO'
}

const getStatusCod = (task: any) => {
  return String(
      getStatus(task)?.cod ||
      task.estado_cod ||
      ''
  ).toUpperCase()
}

const getStatusColor = (task: any) => {
  return getStatus(task)?.color || task.estado_color || '#0ea5e9'
}

const getEsFinal = (task: any) => {
  return Number(getStatus(task)?.es_final ?? task.es_final ?? 0)
}

const getOrden = (task: any) => {
  return Number(getStatus(task)?.orden ?? task.orden ?? 0)
}

const isStatus = (task: any, cod: string, id?: number) => {
  const statusCod = getStatusCod(task)
  const statusId = getStatusId(task)

  if (statusCod === cod.toUpperCase()) return true
  if (id && statusId === id) return true

  return false
}

const isPendingStatus = (task: any) => {
  return isStatus(task, 'PENDIENTE', 7)
}

const isClosedByUserStatus = (task: any) => {
  return isStatus(task, 'CERRADA_POR_EL_USUARIO', 4)
}

const isCompletedStatus = (task: any) => {
  return isStatus(task, 'COMPLETADA', 5) || getEsFinal(task) === 1
}

const isAssignedToMe = (task: any) => {
  return Number(
      task.assigned_to_user_id ??
      task.assigned_to ??
      task.assignedTo ??
      0
  ) === Number(userId.value)
}

const isAuditorMe = (task: any) => {
  return Number(task.auditor_id ?? 0) === Number(userId.value)
}

const isClosed = (task: any) => {
  return isCompletedStatus(task)
}

const isNotOpened = (task: any) => {
  return isPendingStatus(task) || getOrden(task) === 1 || Number(task.no_abierta || 0) === 1
}

const allTasks = computed(() => {
  const map = new Map<number, any>()

  ;(Tasks.value || []).forEach((task: any) => {
    map.set(Number(task.id), {
      ...task,
      _origen_tipo: null,
      _origen_nombre: null,
    })
  })

  ;(Projects.value || []).forEach((project: any) => {
    ;(project.tasks || []).forEach((task: any) => {
      map.set(Number(task.id), {
        ...map.get(Number(task.id)),
        ...task,
        _origen_tipo: 'Proyecto',
        _origen_nombre: project.nombre,
      })
    })
  })

  ;(Grupos.value || []).forEach((grupo: any) => {
    ;(grupo.tasks || []).forEach((task: any) => {
      map.set(Number(task.id), {
        ...map.get(Number(task.id)),
        ...task,
        _origen_tipo: 'Grupo',
        _origen_nombre: grupo.nombre,
      })
    })
  })

  return Array.from(map.values()).sort((a: any, b: any) => {
    return getTaskTimeMs(b) - getTaskTimeMs(a)
  })
})

const projectTaskIds = computed(() => {
  const ids = new Set<number>()

  ;(Projects.value || []).forEach((project: any) => {
    ;(project.tasks || []).forEach((task: any) => {
      ids.add(Number(task.id))
    })
  })

  return ids
})

const groupTaskIds = computed(() => {
  const ids = new Set<number>()

  ;(Grupos.value || []).forEach((grupo: any) => {
    ;(grupo.tasks || []).forEach((task: any) => {
      ids.add(Number(task.id))
    })
  })

  return ids
})

const indexTasks = computed(() => {
  return allTasks.value.filter((task: any) => {
    const id = Number(task.id)

    return (
        !isClosedByUserStatus(task) &&
        !isCompletedStatus(task) &&
        !projectTaskIds.value.has(id) &&
        !groupTaskIds.value.has(id) &&
        !task.project_id &&
        !task.t_k_task_grupo_id
    )
  })
})

const pendingTasks = computed(() => {
  return allTasks.value.filter((task: any) => isPendingStatus(task))
})

const auditorTasks = computed(() => {
  return allTasks.value.filter((task: any) => {
    return isAuditorMe(task)
  })
})

const closedByMeTasks = computed(() => {
  return allTasks.value.filter((task: any) => {
    return isClosedByUserStatus(task) && isAssignedToMe(task)
  })
})

const readyToAuditTasks = computed(() => {
  return allTasks.value.filter((task: any) => {
    return isClosedByUserStatus(task) && isAuditorMe(task)
  })
})

const completedTasks = computed(() => {
  return allTasks.value.filter((task: any) => isCompletedStatus(task))
})

const tabsVisibles = computed(() => [
  {
    label: 'En atención',
    value: 'index',
    icon: 'mdi-view-dashboard-outline',
    count: indexTasks.value.length,
    color: 'primary',
  },
  {
    label: 'Pendientes',
    value: 'pending',
    icon: 'mdi-clock-alert-outline',
    count: pendingTasks.value.length,
    color: 'orange',
  },
  {
    label: 'Auditor',
    value: 'auditor',
    icon: 'mdi-account-check-outline',
    count: auditorTasks.value.length,
    color: 'purple',
  },
  {
    label: 'Listas para auditar',
    value: 'ready_to_audit',
    icon: 'mdi-bell-alert-outline',
    count: readyToAuditTasks.value.length,
    color: 'red',
    shake: true,
  },
  {
    label: 'Proyectos',
    value: 'projects',
    icon: 'mdi-folder-outline',
    count: Projects.value.length,
    color: 'blue',
  },
  {
    label: 'Grupos',
    value: 'groups',
    icon: 'mdi-account-group-outline',
    count: Grupos.value.length,
    color: 'teal',
  },
  {
    label: 'Tareas',
    value: 'tasks',
    icon: 'mdi-clipboard-text-outline',
    count: allTasks.value.length,
    color: 'primary',
  },
  {
    label: 'Cerradas por mí',
    value: 'closed_by_me',
    icon: 'mdi-account-check',
    count: closedByMeTasks.value.length,
    color: 'green',
  },
  {
    label: 'Completadas',
    value: 'completed',
    icon: 'mdi-check-circle-outline',
    count: completedTasks.value.length,
    color: 'red',
  },
])

const showTaskList = computed(() => {
  return [
    'sin_abrir',
    'abiertas',
    'index',
    'pending',
    'auditor',
    'ready_to_audit',
    'tasks',
    'closed_by_me',
    'completed',
  ].includes(activeTab.value)
})

const setActiveTab = (tab: ActiveTabType | string) => {
  activeTab.value = tab as ActiveTabType
}

const makeStatusObject = (task: any) => {
  return {
    id: getStatusId(task),
    nombre: getStatusName(task),
    cod: getStatusCod(task),
    color: getStatusColor(task),
    es_final: getEsFinal(task),
    orden: getOrden(task),
  }
}

const getTaskOrigin = (task: any) => {
  if (task._origen_tipo && task._origen_nombre) {
    return {
      tipo: task._origen_tipo,
      nombre: task._origen_nombre,
    }
  }

  const id = Number(task.id)

  const project = (Projects.value || []).find((project: any) => {
    return (project.tasks || []).some((t: any) => Number(t.id) === id)
  })

  if (project) {
    return {
      tipo: 'Proyecto',
      nombre: project.nombre,
    }
  }

  const grupo = (Grupos.value || []).find((grupo: any) => {
    return (grupo.tasks || []).some((t: any) => Number(t.id) === id)
  })

  if (grupo) {
    return {
      tipo: 'Grupo',
      nombre: grupo.nombre,
    }
  }

  return {
    tipo: null,
    nombre: null,
  }
}

const normalizeForSearch = (task: any) => {
  const origin = getTaskOrigin(task)

  return [
    task.titulo,
    task.nombre,
    task.cod,
    task.uuid,
    getStatusName(task),
    getStatusCod(task),
    task.estado,
    task.estado_general,
    task.rol,
    task.prioridad,
    origin.tipo,
    origin.nombre,
  ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
}

const applySearch = (items: any[]) => {
  const q = search.value.trim().toLowerCase()
  let data = [...items]

  if (q) {
    data = data.filter((task) => normalizeForSearch(task).includes(q))
  }

  return data.sort((a: any, b: any) => getTaskTimeMs(b) - getTaskTimeMs(a))
}

const sinAbrir = computed(() => allTasks.value.filter(t => isStatus(t, 'RECIBIDO', 1)))
const abiertas = computed(() => allTasks.value.filter(t => !isClosed(t) && !isClosedByUserStatus(t) && !isPendingStatus(t)))
const resumen = computed(() => [
  { tab: 'sin_abrir', icon: 'mdi-email-outline', label: 'Sin abrir', total: sinAbrir.value.length },
  { tab: 'abiertas', icon: 'mdi-clipboard-text-outline', label: 'Abiertas', total: abiertas.value.length },
  { tab: 'ready_to_audit', icon: 'mdi-clipboard-check-outline', label: 'Por auditar', total: readyToAuditTasks.value.length },
  { tab: 'completed', icon: 'mdi-check-circle-outline', label: 'Completadas', total: completedTasks.value.length },
])

function nombrePersona(task: any, rol: 'creador' | 'responsable') {
  const persona = rol === 'creador' ? task.creator : task.assigned_to ?? task.assignedTo
  return task[rol + '_nombre'] || persona?.colaborador?.nombre_completo || persona?.usuario || (rol === 'creador' ? 'Sin identificar' : 'Sin asignar')
}

watch(search, value => {
  if (value?.trim() && activeTab.value === 'resumen') activeTab.value = 'tasks'
})

const currentTasks = computed(() => {
  if (activeTab.value === 'sin_abrir') return applySearch(sinAbrir.value)
  if (activeTab.value === 'abiertas') return applySearch(abiertas.value)
  if (activeTab.value === 'index') return applySearch(indexTasks.value)
  if (activeTab.value === 'pending') return applySearch(pendingTasks.value)
  if (activeTab.value === 'auditor') return applySearch(auditorTasks.value)
  if (activeTab.value === 'ready_to_audit') return applySearch(readyToAuditTasks.value)
  if (activeTab.value === 'closed_by_me') return applySearch(closedByMeTasks.value)
  if (activeTab.value === 'completed') return applySearch(completedTasks.value)

  return applySearch(allTasks.value)
})

const filteredProjects = computed(() => {
  const q = search.value.trim().toLowerCase()

  return (Projects.value || []).filter((project: any) => {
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

const filterGroupTasks = (grupo: any, q?: string) => {
  let tasks = [...(grupo.tasks || [])]
  const searchText = String(q || '').trim().toLowerCase()

  if (searchText) {
    tasks = tasks.filter((task: any) => normalizeForSearch(task).includes(searchText))
  }

  return tasks.sort((a: any, b: any) => getTaskTimeMs(b) - getTaskTimeMs(a))
}

const limitedGroupTasks = (grupo: any) => {
  return filterGroupTasks(grupo, groupSearch.value[grupo.id]).slice(0, 5)
}

const openGroupModal = (grupo: any) => {
  selectedGroup.value = grupo
  modalGroupSearch.value = ''
  groupModal.value = true
}

const selectedGroupTasks = computed(() => {
  if (!selectedGroup.value) return []
  return filterGroupTasks(selectedGroup.value, modalGroupSearch.value)
})

const getCreatedAt = (task: any) => {
  return task.created_at || task.fecha_creacion || task.createdAt || null
}

const parseServerDate = (fecha?: string | null) => {
  if (!fecha) return null

  const raw = String(fecha).trim()
  const normalized = raw.includes('T') ? raw : raw.replace(' ', 'T')
  const date = new Date(normalized)

  if (Number.isNaN(date.getTime())) return null

  date.setHours(date.getHours() + SERVER_OFFSET_HOURS)

  return date
}

const getTaskTimeMs = (task: any) => {
  const date = parseServerDate(getCreatedAt(task))
  return date ? date.getTime() : 0
}

const formatFecha = (fecha?: string | null) => {
  const date = parseServerDate(fecha)

  if (!date) return 'Sin fecha'

  return date.toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const tiempoAbierto = (task: any) => {
  const created = parseServerDate(getCreatedAt(task))

  if (!created) return 'Sin tiempo'

  const now = new Date()
  let diffMs = now.getTime() - created.getTime()

  if (diffMs < 0) diffMs = 0

  const totalMinutes = Math.floor(diffMs / 60000)
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)
  const minutes = totalMinutes % 60

  if (days > 0) {
    return `creada hace ${days} día${days === 1 ? '' : 's'} ${hours} hora${hours === 1 ? '' : 's'}`
  }

  if (hours > 0) {
    return `${hours} hora${hours === 1 ? '' : 's'} ${minutes} min abierta`
  }

  return `${minutes} min abierta`
}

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
    estado_general: isCompletedStatus(task) ? 'CERRADA' : 'ABIERTA',
    no_abierta: isNotOpened(task) ? 1 : 0,

    soy_auditor: isAuditorMe(task) ? 1 : Number(task.soy_auditor || 0),
    auditor_id: task.auditor_id || null,

    assigned_to_user_id: task.assigned_to_user_id || null,
    rol: task.rol || null,
    es_responsable: task.es_responsable ?? null,

    prioridad: task.prioridad || null,
    prioridad_color: task.prioridad_color || null,

    fecha_programada: task.fecha_programada || null,
    fecha_limite: task.fecha_limite || null,
    created_at: task.created_at || null,
    updated_at: task.updated_at || null,

    project_id: task.project_id || null,
    t_k_task_grupo_id: task.t_k_task_grupo_id || null,

    origen_tipo: origenTipo,
    origen_nombre: origenNombre,
  }

  window.dispatchEvent(new CustomEvent('tk:add-sidebar-task', {
    detail: payload,
  }))
}

function abrirFila(task: any) {
  const id = Number(task.id)
  if (!Number.isSafeInteger(id) || id < 1) return
  const origen = getTaskOrigin(task)
  agregarTareaAlNav(task, origen.tipo, origen.nombre)
  emit('open-task', id)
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
    onlyStatus: { type: Boolean, default: false },
  },
  setup(chipProps) {
    return () => {
      const chips = [
        h('span', { class: 'tk-chip chip-status' }, [
          h('i', { class: 'chip-dot chip-dot-status' }),
          getStatusName(chipProps.task),
        ]),

        isCompletedStatus(chipProps.task) || isClosedByUserStatus(chipProps.task)
            ? h('span', { class: 'tk-chip chip-closed' }, [
              h('i', { class: 'chip-dot chip-dot-closed' }),
              isClosedByUserStatus(chipProps.task) ? 'Cerrada por usuario' : 'Completada',
            ])
            : h('span', { class: 'tk-chip chip-open' }, [
              h('i', { class: 'chip-dot chip-dot-open' }),
              'Abierta',
            ]),
      ]

      if (chipProps.onlyStatus) {
        return h('div', { class: 'task-chips table-chip-row' }, chips)
      }

      return h('div', { class: 'task-chips' }, [
        ...chips,

        isPendingStatus(chipProps.task)
            ? h('span', { class: 'tk-chip chip-pending' }, [
              h('i', { class: 'chip-dot chip-dot-pending' }),
              'Pendiente',
            ])
            : null,

        chipProps.task.rol
            ? h('span', { class: 'tk-chip chip-role' }, [
              h('i', { class: 'chip-dot chip-dot-role' }),
              chipProps.task.rol,
            ])
            : null,

        isAuditorMe(chipProps.task)
            ? h('span', { class: 'tk-chip chip-auditor' }, [
              h('i', { class: 'chip-dot chip-dot-auditor' }),
              'Auditor',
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
    }
  },
})
</script>

<style scoped>
.tk-index {
  background: #f4efe8;
  min-height: 100vh;
  overflow-x: hidden;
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
  overflow: hidden;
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

.top-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  width: 100%;
  max-width: 720px;
}

.search {
  max-width: 420px;
  width: 100%;
}

.view-toggle {
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, .08);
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
  flex: 0 0 auto;
}

.chip-count {
  margin-left: 8px;
  font-size: 11px;
  opacity: .75;
}

.chip-shake {
  animation: tkShake 1.2s infinite;
}

@keyframes tkShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-2px); }
  40% { transform: translateX(2px); }
  60% { transform: translateX(-2px); }
  80% { transform: translateX(2px); }
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  width: 100%;
}

.work-card,
.group-card {
  min-width: 0;
  overflow: hidden;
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

.work-card:hover,
.group-card:hover {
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
  flex: 0 0 auto;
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

.work-info,
.group-title-box,
.mini-main {
  min-width: 0;
}

.work-title {
  font-size: 14px;
  font-weight: 950;
  color: #172033;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.work-date,
.mini-date {
  margin-top: 6px;
  color: #64748b;
  font-size: 11px;
  font-weight: 800;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.dot-sep {
  color: #94a3b8;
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
  min-width: 0;
}

:deep(.tk-chip) {
  max-width: 100%;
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

:deep(.chip-auditor) {
  color: #7e22ce;
  background: linear-gradient(180deg, #faf5ff, #f3e8ff);
  border-color: #e9d5ff;
}

:deep(.chip-dot-auditor) {
  background: #a855f7;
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

:deep(.table-chip-row) {
  margin-top: 0;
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

.group-head {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 14px;
}

.group-head-actions {
  justify-content: space-between;
}

.group-title-box {
  display: flex;
  gap: 12px;
  align-items: center;
}

.group-search :deep(.v-field) {
  border-radius: 14px;
  background: #fff;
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
  min-width: 0;
}

.mini-task strong {
  overflow-wrap: anywhere;
}

.mini-task:hover {
  background: #eef6ff;
  border-color: #bfdbfe;
  color: #0284c7;
}

.empty {
  grid-column: 1 / -1;
  padding: 42px 12px;
  text-align: center;
  color: #64748b;
  font-weight: 800;
}

.empty-mini {
  padding: 16px;
  text-align: center;
  color: #64748b;
  font-size: 12px;
  font-weight: 800;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid rgba(15, 23, 42, .08);
  border-radius: 18px;
  background: white;
}

.task-table {
  min-width: 1040px;
}

.task-table :deep(th) {
  font-size: 12px;
  font-weight: 900;
  color: #64748b;
  text-transform: uppercase;
  background: #f8fafc;
}

.task-table :deep(td) {
  padding: 14px 16px !important;
  vertical-align: middle;
}

.table-title {
  font-size: 13px;
  font-weight: 900;
  color: #172033;
}

.table-title.small {
  font-size: 12px;
}

.table-sub {
  margin-top: 3px;
  font-size: 11px;
  color: #64748b;
  font-weight: 700;
}

.table-pill {
  border-radius: 999px;
  padding: 5px 10px;
  font-size: 11px;
  font-weight: 900;
}

.table-pill.role {
  background: #ede9fe;
  color: #5b21b6;
}

.table-pill.priority {
  background: #ccfbf1;
  color: #0f766e;
}

.modal-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px;
}

.modal-title p {
  margin: 2px 0 0;
  color: #64748b;
  font-size: 13px;
}

.modal-task-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-task {
  width: 100%;
}

/* Laptop normal / pantallas medianas */
@media (max-width: 1600px) {
  .hero-card :deep(.v-card-text) {
    padding: 24px !important;
  }

  .hero-title {
    font-size: 2rem;
  }

  .hero-subtitle {
    font-size: 14px;
    margin-top: 8px;
  }

  .hero-actions {
    gap: 8px;
  }

  .hero-actions :deep(.v-btn) {
    height: 38px !important;
    font-size: 12px !important;
    padding: 0 14px !important;
  }

  .work-card {
    padding: 14px;
  }

  .group-card {
    padding: 14px;
  }

  .work-title {
    font-size: 13.5px;
  }

  .items-grid {
    gap: 14px;
  }
}

/* Laptop pequeña 1366x768 */
@media (max-width: 1400px) {
  .tk-index {
    padding: 12px !important;
  }

  .hero-card {
    border-radius: 22px !important;
  }

  .hero-card :deep(.v-card-text) {
    padding: 18px !important;
  }

  .hero-layout {
    gap: 14px;
    align-items: flex-start;
  }

  .hero-title {
    font-size: 1.65rem;
    line-height: 1.05;
  }

  .hero-subtitle {
    font-size: 12.5px;
    margin-top: 7px;
    max-width: 520px;
  }

  .hero-kicker {
    font-size: 10px;
  }

  .hero-actions {
    gap: 7px;
    max-width: 360px;
  }

  .hero-actions :deep(.v-btn) {
    height: 32px !important;
    min-height: 32px !important;
    font-size: 10.5px !important;
    padding: 0 10px !important;
    border-radius: 10px !important;
  }

  .hero-actions :deep(.v-btn--icon) {
    width: 32px !important;
    height: 32px !important;
    padding: 0 !important;
  }

  .main-card {
    margin-top: 12px !important;
  }

  .main-card :deep(.v-card-text) {
    padding: 14px !important;
  }

  .top-line {
    flex-direction: column;
    gap: 12px;
  }

  .top-line h2 {
    font-size: 1.05rem;
  }

  .top-line p {
    font-size: 12px;
  }

  .top-actions {
    width: 100%;
    max-width: none;
    justify-content: space-between;
    gap: 10px;
  }

  .view-toggle :deep(.v-btn) {
    height: 32px !important;
    font-size: 10px !important;
  }

  .search {
    max-width: 430px;
  }

  .search :deep(.v-field) {
    min-height: 36px !important;
    height: 36px !important;
  }

  .search :deep(input) {
    font-size: 12px !important;
  }

  .chips-row {
    gap: 7px;
    margin-top: 12px !important;
  }

  .chip-tab {
    font-size: 11px !important;
    height: 30px !important;
    padding: 0 10px !important;
  }

  .chip-count {
    font-size: 10px;
    margin-left: 5px;
  }

  .items-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .work-card {
    padding: 12px;
    border-radius: 18px;
    grid-template-columns: 38px minmax(0, 1fr);
    gap: 10px;
  }

  .group-card {
    padding: 12px;
    border-radius: 18px !important;
  }

  .work-avatar {
    width: 36px;
    height: 36px;
    font-size: 11px;
  }

  .work-title {
    font-size: 12px;
    line-height: 1.2;
  }

  .work-date,
  .mini-date {
    font-size: 9.5px;
    margin-top: 5px;
  }

  :deep(.task-chips) {
    margin-top: 8px;
    gap: 5px;
  }

  :deep(.tk-chip) {
    height: 22px;
    font-size: 8.8px;
    padding: 0 7px;
    gap: 4px;
  }

  :deep(.chip-dot) {
    width: 6px;
    height: 6px;
    min-width: 6px;
  }

  .group-head {
    margin-bottom: 10px;
  }

  .group-search {
    margin-bottom: 10px !important;
  }

  .group-search :deep(.v-field) {
    min-height: 34px !important;
    height: 34px !important;
  }

  .mini-task {
    padding: 9px 10px;
    border-radius: 13px;
    font-size: 11.5px;
  }

  .mini-task-list {
    gap: 7px;
  }

  .table-wrap {
    border-radius: 14px;
  }

  .task-table {
    min-width: 940px;
  }

  .task-table :deep(td) {
    padding: 10px 12px !important;
  }
}

/* Tablet / laptop muy angosta */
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
    max-width: 100%;
  }

  .top-line {
    flex-direction: column;
  }

  .top-actions {
    max-width: 100%;
    justify-content: flex-start;
  }
}

@media (max-width: 900px) {
  .items-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .tk-index {
    padding: 12px !important;
  }

  .top-line {
    flex-direction: column;
  }

  .top-actions {
    flex-direction: column;
    align-items: stretch;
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

  :deep(.tk-chip) {
    max-width: 100%;
    height: 26px;
    font-size: 10px;
  }
}
.hero-card { background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-on-surface)); border: 1px solid rgba(var(--v-theme-on-surface), .1); }
.hero-title { color: inherit; font-size: clamp(1.5rem, 3vw, 2rem); }
.tk-resumen { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: .75rem; }
.tk-indicador { text-align: left; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: .4rem .65rem; padding: 1rem; border: 1px solid rgba(var(--v-theme-on-surface), .13); border-radius: 12px; background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-on-surface)); }
.tk-indicador strong { font-size: 1.35rem; }
.tk-indicador span { grid-column: 1 / -1; }
.tk-indicador:hover, .tk-indicador-activo { border-color: rgb(var(--v-theme-primary)); }
.tk-correo-fila, .tk-correo-encabezado { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(6rem, .75fr); gap: 1rem; align-items: center; padding: .85rem 1rem; width: 100%; text-align: left; border-bottom: 1px solid rgba(var(--v-theme-on-surface), .12); }
.tk-correo-encabezado { font-size: .8rem; font-weight: 700; }
.tk-correo-fila:hover, .tk-correo-fila:focus-visible { background: rgba(var(--v-theme-primary), .07); }
.tk-correo-fila > span { min-width: 0; overflow-wrap: anywhere; }
.tk-correo-asunto, .tk-correo-persona { display: grid; gap: .15rem; }
.tk-correo-asunto small, .tk-correo-persona small, .tk-correo-fila time { font-size: .8rem; opacity: .75; }
.tk-correo-persona small { display: none; }
@media (max-width: 800px) {
  .tk-correo-encabezado { display: none; }
  .tk-correo-fila { grid-template-columns: repeat(2, minmax(0,1fr)); gap: .5rem 1rem; }
  .tk-correo-asunto { grid-column: 1 / -1; }
  .tk-correo-persona small { display: block; }
}
.hero-layout, .top-line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; }
.hero-actions, .top-actions { min-width: 0; max-width: 100%; display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
.top-actions { flex: 1 1 17rem; max-width: 30rem; }
.top-actions .search { min-width: 0; width: 100%; }
.chips-row { display: flex; flex-wrap: wrap; overflow: visible; gap: .4rem; }
</style>
