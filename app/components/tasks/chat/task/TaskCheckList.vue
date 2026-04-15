<template>
  <div class="task-checklist-wrap">
    <div class="checklist-header">
      <div>
        <h3 class="checklist-title">Checklist de la tarea</h3>
        <div class="checklist-subtitle">
          {{ completedCount }} de {{ visibleItems.length }} completados · {{ progressPercent }}%
        </div>
      </div>
      <div class="checklist-header-right">
        <v-progress-circular
            :model-value="progressPercent"
            :size="52"
            :width="5"
            color="primary"
        >
          <span class="progress-text">{{ progressPercent }}%</span>
        </v-progress-circular>
      </div>
    </div>

    <v-card :disabled="props.task.status?.nombre  === 'CERRADA POR EL USUARIO' || props.task.status?.nombre === 'COMPLETADA'" class="checklist-card" elevation="0">
      <!-- AGREGAR ITEM -->
      <div v-if="currentUserId === TaskAuditor || currentUserId === TaskCreated" class="checklist-editor">
        <v-text-field
            v-model="newItemTitle"
            label="Nuevo item del checklist"
            variant="outlined"
            density="comfortable"
            hide-details
            class="new-item-input"
            @keydown.enter.prevent="addItem"
        />

        <v-btn
            height="48px"
            color="primary"
            :disabled="!newItemTitle.trim()"
            @click="addItem"
        >
          Agregar
        </v-btn>
      </div>

      <!-- LISTA -->
      <div v-if="visibleItems.length" class="checklist-list">
        <div
            v-for="item in visibleItems"
            :key="item.local_key || item.id"
            class="checklist-row"
            :class="{
            completed: !!item.completado,
            pending: !!item._pending,
            deleting: !!item._deleting,
            inactive: item.activo === false
          }"
        >
          <div class="row-left">
            <v-checkbox
                :model-value="!!item.completado"
                hide-details
                density="compact"
                color="success"
                class="row-checkbox"
                :disabled="!canToggleChecklist || item._deleting || item.activo === false"
                @update:model-value="queueToggle(item, $event)"
            />

            <div class="row-content">
              <div class="row-title-line">
                <span class="row-title">
                  {{ item.titulo }}
                </span>

                <v-chip
                    v-if="item._pending"
                    size="x-small"
                    variant="flat"
                    color="warning"
                    class="pending-chip"
                >
                  Enviando
                </v-chip>

                <v-chip
                    v-if="item.activo === false"
                    size="x-small"
                    variant="outlined"
                    color="error"
                >
                  Desactivado
                </v-chip>
              </div>

              <div class="row-meta">
                <span v-if="item.completado && item.completado_at">
                  Completado: {{ formatDateTime(item.completado_at) }}
                </span>

                <span v-if="item.completado_por_user_id">
                  · por usuario #{{ item.completado_por_user_id }}
                </span>
              </div>
            </div>
          </div>

          <div class="row-right">
            <v-tooltip
                v-if="item.completado === 0 || item.completado === false"
                text="Desactivar item"
                location="top"
            >
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    icon
                    variant="text"
                    size="small"
                    v-if="(currentUserId === TaskAuditor || currentUserId === TaskCreated) && (item.activo === true || item.activo === 1)"
                    color="error"
                    @click="deactivateItem(item)"
                >
                  <v-icon size="18">mdi-close</v-icon>
                </v-btn>
              </template>
            </v-tooltip>
          </div>
        </div>
      </div>

      <div v-else class="empty-box">
        No hay items en el checklist.
      </div>

      <!-- FOOTER -->
      <div class="checklist-footer" v-if="currentUserId === TaskAssined">
        <v-spacer />

        <v-btn
            color="primary"
            :disabled="!hasQueuedChanges"
            @click="submitQueuedChanges"
        >
          Registrar cambios
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { storeToRefs } from "pinia"
import {useTKStore} from "~/store/tk/tk.store";
import {TKCheckListService} from "~/services/tk/checklist.service";
import {TKTaskType} from "@apptypes/tk/TKType";

const useTK = useTKStore();
const {saveChecklistState, addChecklistItem, deactivateChecklistItem} = TKCheckListService()
const {TaskAuditor, TaskRequested, TaskAssined, TaskCreated} = storeToRefs(useTK)

type ChecklistItem = {
  id?: number
  local_key?: string
  titulo: string
  detalle?: string | null
  orden?: number
  activo?: boolean
  completado?: boolean
  completado_por_user_id?: number | null
  completado_at?: string | null
  peso_porcentaje?: number
  _pending?: boolean
  _deleting?: boolean
  _queued_completed?: boolean | null
}


const props = defineProps<{
  task: TKTaskType| null
}>()

const currentUserId = computed(() => {
  const raw = localStorage.getItem("idUser")
  const id = Number(raw)
  return Number.isNaN(id) ? null : id
})

const canManageChecklist = computed(() => {
  if (!props.task || !currentUserId.value) return false

  return (
      Number(props.task.auditor_id) === Number(currentUserId.value) ||
      Number(props.task.created_by_user_id) === Number(currentUserId.value)
  )
})

const canToggleChecklist = computed(() => {
  if (!props.task || !currentUserId.value) return false

  return (
      Number(props.task.assigned_to_user_id) === Number(currentUserId.value) ||
      Number(props.task.auditor_id) === Number(currentUserId.value) ||
      Number(props.task.created_by_user_id) === Number(currentUserId.value)
  )
})

const sourceItems = computed<ChecklistItem[]>(() => {
  return props.task?.checklists || props.task?.checklist_items || []
})

const items = ref<ChecklistItem[]>([])
const newItemTitle = ref("")

watch(
    sourceItems,
    (list) => {
      items.value = (list || []).map((item) => ({
        ...item,
        activo: item.activo,
        _pending: false,
        _deleting: false,
        _queued_completed: null,
      }))
    },
    { immediate: true, deep: true }
)

const visibleItems = computed(() => {
  return items.value
})

const completedCount = computed(() => {
  return visibleItems.value.filter((x) => !!x.completado).length
})

const progressPercent = computed(() => {
  if (!visibleItems.value.length) return 0
  return Math.round((completedCount.value / visibleItems.value.length) * 100)
})

const hasQueuedChanges = computed(() => {
  return items.value.some((x) => x._queued_completed !== null)
})

const formatDateTime = (value?: string | null) => {
  if (!value) return "Ahora"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "Ahora"

  return d.toLocaleString("es-HN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const addItem = () => {
  const titulo = newItemTitle.value.trim()
  if (!titulo || !canManageChecklist.value) return

  addChecklistItem({task_id: props.task.id, titulo})

  newItemTitle.value = ""
}

const queueToggle = (item: ChecklistItem, value: boolean) => {
  if (!canToggleChecklist.value) return

  const index = items.value.findIndex(
      (x) => (x.id && x.id === item.id) || (x.local_key && x.local_key === item.local_key)
  )

  if (index < 0) return

  items.value[index] = {
    ...items.value[index],
    completado: !!value,
    completado_at: value ? new Date().toISOString() : null,
    completado_por_user_id: value ? currentUserId.value : null,
    _pending: true,
    _queued_completed: !!value,
  }
}

const submitQueuedChanges = () => {
  const changes = items.value
      .filter((x) => x._queued_completed !== null)
      .map((x) => ({
        checklist_id: x.id,
        temp_key: x.local_key,
        completado: !!x._queued_completed,
      }))

  if (!changes.length) return

  saveChecklistState({task_id: props.task.id, changes})
}

const deactivateItem = (item: ChecklistItem) => {
  deactivateChecklistItem({task_id: props.task.id, checklist_id:Number(item.id) })
}
</script>

<style scoped>
.task-checklist-wrap {
  width: 100%;
}

.checklist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.checklist-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 800;
  color: #2f3743;
}

.checklist-subtitle {
  margin-top: 4px;
  font-size: 0.88rem;
  color: #6b7280;
}

.progress-text {
  font-size: 0.76rem;
  font-weight: 800;
  color: #334155;
}

.checklist-card {
  border-radius: 18px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.58);
  padding: 16px;
}

.checklist-editor {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  margin-bottom: 14px;
}

.new-item-input {
  min-width: 0;
}

.checklist-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checklist-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  align-items: center;
  border-radius: 14px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(0, 0, 0, 0.06);
  transition: all 0.18s ease;
}

.checklist-row.pending {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(245, 158, 11, 0.35);
}

.checklist-row.deleting {
  opacity: 0.45;
}

.checklist-row.inactive {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.2);
}

.checklist-row.completed .row-title {
  text-decoration: line-through;
  color: #64748b;
}

.row-left {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}

.row-checkbox {
  margin-top: -2px;
  flex-shrink: 0;
}

.row-content {
  min-width: 0;
  flex: 1;
}

.row-title-line {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.row-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #243140;
  line-height: 1.35;
  word-break: break-word;
}

.pending-chip {
  color: #fff;
  font-weight: 700;
}

.row-meta {
  margin-top: 4px;
  font-size: 0.78rem;
  color: #6b7280;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.row-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.checklist-footer {
  margin-top: 14px;
  display: flex;
  align-items: center;
}

.empty-box {
  border: 1px dashed rgba(0, 0, 0, 0.14);
  border-radius: 14px;
  padding: 18px;
  text-align: center;
  color: #6b7280;
  background: rgba(255, 255, 255, 0.42);
}

@media (max-width: 700px) {
  .checklist-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .checklist-editor {
    grid-template-columns: 1fr;
  }

  .checklist-row {
    grid-template-columns: 1fr;
  }

  .row-right {
    justify-content: flex-start;
  }
}
</style>
