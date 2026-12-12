<template>
  <div class="task-index-wrap">
    <v-dialog v-if="puedeProgramar" v-model="dialogoRecurrencia" max-width="520">
      <template #activator="{ props: activador }">
        <v-btn v-bind="activador" class="mb-4" variant="tonal" prepend-icon="mdi-calendar-refresh">
          Programar recurrencia
        </v-btn>
      </template>
      <v-card title="Tarea recurrente">
        <v-form @submit.prevent="programarRecurrencia">
          <v-card-text>
            <v-alert v-if="errorRecurrencia" type="error" variant="tonal" class="mb-4">{{ errorRecurrencia }}</v-alert>
            <v-text-field v-model.number="recurrencia.intervalo" type="number" min="1" max="365" step="1"
                label="Repetir cada cuántos días" required />
            <v-text-field v-model="recurrencia.fecha_inicio" type="date" label="Fecha de inicio" required />
            <v-text-field v-model="recurrencia.fecha_fin" type="date" label="Fecha de fin (opcional)" />
            <v-text-field v-model="recurrencia.hora_generacion" type="time" label="Hora de Honduras" required />
            <p>Cada copia comienza lista para trabajar, con su propio avance y auditoría.</p>
          </v-card-text>
          <v-card-actions>
            <v-btn @click="dialogoRecurrencia = false">Cancelar</v-btn>
            <v-spacer />
            <v-btn type="submit" color="primary" :loading="guardandoRecurrencia">Guardar programación</v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>
    <v-alert v-if="recurrenciaGuardada" type="success" variant="tonal" class="mb-4">Programación guardada.</v-alert>
    <div class="stats-grid">
      <v-card class="stat-card" elevation="0">
        <div class="stat-label">Avance</div>
        <div class="stat-value">{{ progressValue }}%</div>
        <v-progress-linear
            :model-value="progressValue"
            height="8"
            rounded
            class="mt-3"
        />
      </v-card>

      <v-card class="stat-card" elevation="0">
        <div class="stat-label">Comentarios</div>
        <div class="stat-value">{{ commentsCount }}</div>
        <div class="stat-note">Registros visibles en la tarea</div>
      </v-card>

      <v-card class="stat-card" elevation="0">
        <div class="stat-label">Actividad</div>
        <div class="stat-value">{{ activitiesCount }}</div>
        <div class="stat-note">Movimientos registrados</div>
      </v-card>

      <v-card class="stat-card" elevation="0">
        <div class="stat-label">Documentos</div>
        <div class="stat-value">{{ documentsCount }}</div>
        <div class="stat-note">Pendiente de integración</div>
      </v-card>
    </div>

    <div class="content-grid">
      <v-card class="info-card" elevation="0">
        <div class="card-title">Resumen general</div>

        <div class="info-list">
          <div class="info-row">
            <span class="info-key">Código</span>
            <span class="info-value">{{ task?.uuid || "Sin código" }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Proyecto</span>
            <span class="info-value">{{ task?.project?.nombre || "Sin proyecto" }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Creada</span>
            <span class="info-value">{{ formatDateTime(task?.created_at) }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Inicio</span>
            <span class="info-value">{{ formatDate(task?.fecha_inicio) }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Fecha límite</span>
            <span class="info-value">{{ formatDate(task?.fecha_limite) }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Cierre</span>
            <span class="info-value">{{ formatDate(task?.fecha_cierre) }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Duración estimada</span>
            <span class="info-value">{{ estimatedTimeText }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Tiempo real</span>
            <span class="info-value">{{ realTimeText }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Motivo de cierre</span>
            <span class="info-value">{{ task?.motivo_cierre || "No definido" }}</span>
          </div>
        </div>
      </v-card>

      <v-card class="info-card" elevation="0">
        <div class="card-title">Clasificación</div>

        <div class="info-list">
          <div class="info-row">
            <span class="info-key">Estado</span>
            <span class="info-value">
              <v-chip
                  size="x-small"
                  variant="flat"
                  class="text-white"
                  :style="{ background: getColor(taskStatusColor, '#64748b') }"
              >
                {{ taskStatusName }}
              </v-chip>
            </span>
          </div>

          <div class="info-row">
            <span class="info-key">Prioridad</span>
            <span class="info-value">
              <v-chip
                  size="x-small"
                  variant="tonal"
                  :style="chipStyle(taskPriorityColor)"
              >
                {{ taskPriorityName }}
              </v-chip>
            </span>
          </div>

          <div class="info-row">
            <span class="info-key">Tipo</span>
            <span class="info-value">{{ taskTypeName }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Categoría</span>
            <span class="info-value">{{ taskCategoryName }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Es ticket</span>
            <span class="info-value">{{ boolLabel(task?.es_ticket) }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Es recordatorio</span>
            <span class="info-value">{{ boolLabel(task?.es_recordatorio) }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Es recurrente</span>
            <span class="info-value">{{ boolLabel(task?.es_recurrente) }}</span>
          </div>

          <div class="info-row">
            <span class="info-key">Es privada</span>
            <span class="info-value">{{ boolLabel(task?.es_privada) }}</span>
          </div>
        </div>
      </v-card>

      <v-card class="info-card" elevation="0">
        <div class="card-title">Participantes</div>

        <div class="participants-grid">
          <div class="participant-box">
            <div class="participant-label">Creó</div>
            <div class="participant-value">{{ fullName(task?.creator) }}</div>
          </div>

          <div class="participant-box">
            <div class="participant-label">Solicitó</div>
            <div class="participant-value">{{ fullName(task?.requestedBy) }}</div>
          </div>

          <div class="participant-box">
            <div class="participant-label">Responsable</div>
            <div class="participant-value">{{ fullName(task?.assigned_to) }}</div>
          </div>

          <div class="participant-box">
            <div class="participant-label">Auditor</div>
            <div class="participant-value">{{ fullName(task?.auditorUser || task?.auditor) }}</div>
          </div>

          <div class="participant-box">
            <div class="participant-label">Cerró</div>
            <div class="participant-value">{{ fullName(task?.closedBy) }}</div>
          </div>
        </div>
      </v-card>

      <v-card class="info-card" elevation="0">
        <div class="card-title">Checklist y plantilla</div>

        <div class="highlight-grid">
          <div class="highlight-box">
            <div class="highlight-label">Tiene checklist</div>
            <div class="highlight-value">
              {{ boolLabel(task?.es_checklist) }}
            </div>
          </div>

          <div class="highlight-box">
            <div class="highlight-label">Items de checklist</div>
            <div class="highlight-value">
              {{ checklistTotal }}
            </div>
          </div>

          <div class="highlight-box">
            <div class="highlight-label">Items completados</div>
            <div class="highlight-value success-text">
              {{ checklistCompleted }}
            </div>
          </div>

          <div class="highlight-box">
            <div class="highlight-label">Desde plantilla</div>
            <div class="highlight-value">
              {{ boolLabel(task?.es_plantilla) }}
            </div>
          </div>

          <div class="highlight-box highlight-box-full">
            <div class="highlight-label">Nombre de plantilla</div>
            <div class="highlight-value">
              {{ templateName }}
            </div>
          </div>
        </div>
      </v-card>
    </div>

    <v-card class="detail-card" elevation="0">
      <div class="card-title">Detalle de la tarea</div>
      <div class="detail-text">
        {{ task?.detalle || "Sin detalle registrado." }}
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import type { TKTaskType } from "@apptypes/tk/TKType"

const props = defineProps<{
  task: TKTaskType | null
}>()

const { $api2 } = useNuxtApp()
const dialogoRecurrencia = ref(false)
const guardandoRecurrencia = ref(false)
const recurrenciaGuardada = ref(false)
const errorRecurrencia = ref('')
const recurrencia = reactive({ intervalo: 1, fecha_inicio: '', fecha_fin: '', hora_generacion: '' })
const puedeProgramar = computed(() => {
  const tarea = props.task
  if (!import.meta.client || !tarea?.uuid || Number(tarea.created_by_user_id) !== Number(localStorage.getItem('idUser'))) return false
  return Boolean(tarea.assigned_to_user_id) && !Number(tarea.es_recordatorio) && !Number(tarea.es_ticket)
    && !Number(tarea.es_instancia_recurrente) && tarea.relacion_id == null
})

async function programarRecurrencia() {
  if (guardandoRecurrencia.value || !props.task?.uuid) return
  guardandoRecurrencia.value = true
  errorRecurrencia.value = ''
  try {
    await $api2.put('tk/task/' + encodeURIComponent(props.task.uuid) + '/recurrence', recurrencia)
    dialogoRecurrencia.value = false
    recurrenciaGuardada.value = true
  } catch (error: any) {
    errorRecurrencia.value = error?.response?.data?.message || 'No se pudo guardar la programación.'
  } finally {
    guardandoRecurrencia.value = false
  }
}

const taskStatusName = computed(() => {
  return (
      // @ts-ignore
      props.task?.status?.nombre ||
      // @ts-ignore
      props.task?.estado?.nombre ||
      "Sin estado"
  )
})

const taskStatusColor = computed(() => {
  return (
      // @ts-ignore
      props.task?.status?.color ||
      // @ts-ignore
      props.task?.estado?.color ||
      "#64748b"
  )
})

const taskPriorityName = computed(() => {
  return (
      // @ts-ignore
      props.task?.priority?.nombre ||
      // @ts-ignore
      props.task?.prioridad?.nombre ||
      "Sin prioridad"
  )
})

const taskPriorityColor = computed(() => {
  return (
      // @ts-ignore
      props.task?.priority?.color ||
      // @ts-ignore
      props.task?.prioridad?.color ||
      "#64748b"
  )
})

const taskTypeName = computed(() => {
  return (
      // @ts-ignore
      props.task?.type?.nombre ||
      // @ts-ignore
      props.task?.task_type?.nombre ||
      "Sin tipo"
  )
})

const taskCategoryName = computed(() => {
  return (
      // @ts-ignore
      props.task?.category?.nombre ||
      // @ts-ignore
      props.task?.task_category?.nombre ||
      "Sin categoría"
  )
})

const commentsCount = computed(() => props.task?.comments?.length || 0)

const activitiesCount = computed(() => {
  // @ts-ignore
  return props.task?.activities?.length || 0
})

const documentsCount = computed(() => {
  // pendiente por ahora
  // @ts-ignore
  return props.task?.documents?.length || 0
})

const progressValue = computed(() => {
  const value = Number(props.task?.porcentaje_avance || 0)
  if (Number.isNaN(value)) return 0
  return Math.max(0, Math.min(100, value))
})

const checklistItems = computed(() => {
  // @ts-ignore
  return props.task?.checklists || props.task?.checklist_items || []
})

const checklistTotal = computed(() => checklistItems.value.length)

const checklistCompleted = computed(() => {
  return checklistItems.value.filter((x: any) => {
    return x?.completado === true || x?.completed === true
  }).length
})

const templateName = computed(() => {
  // @ts-ignore
  return props.task?.plantilla?.titulo || "No aplica"
})

const fullName = (user: any) => {
  if (!user) return "Sin asignar"

  const col = user?.colaborador
  if (col?.nombres || col?.apellidos) {
    return [col?.nombres, col?.apellidos].filter(Boolean).join(" ")
  }

  return user?.name || user?.nombres || user?.usuario || user?.email || "Sin asignar"
}

const boolLabel = (value: any) => {
  return Number(value) === 1 || value === true ? "Sí" : "No"
}

const getColor = (color?: string | null, fallback = "#64748b") => {
  return color || fallback
}

const chipStyle = (color?: string | null) => {
  const finalColor = color || "#94a3b8"
  return {
    borderColor: finalColor,
    color: finalColor,
  }
}

const formatDate = (value?: string | null) => {
  if (!value) return "Sin fecha"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "Sin fecha"

  return d.toLocaleDateString("es-HN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
}

const formatDateTime = (value?: string | null) => {
  if (!value) return "Sin fecha"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "Sin fecha"

  return d.toLocaleString("es-HN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const minutesToText = (minutes?: number | null) => {
  const total = Number(minutes || 0)
  if (!total) return "No definido"

  const hours = Math.floor(total / 60)
  const mins = total % 60

  if (hours && mins) return `${hours}h ${mins}m`
  if (hours) return `${hours}h`
  return `${mins}m`
}

const estimatedTimeText = computed(() => minutesToText(props.task?.hora_estimada_min))
const realTimeText = computed(() => minutesToText(props.task?.hora_real_min))
</script>

<style scoped>
.task-index-wrap {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.task-index-header {
  border-radius: 20px;
  padding: 18px 20px;
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.header-main {
  min-width: 0;
}

.header-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  flex-wrap: wrap;
}

.task-title {
  margin: 0;
  font-size: clamp(1.2rem, 2vw, 2rem);
  line-height: 1.1;
  font-weight: 900;
  color: #263241;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.header-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.task-subtitle {
  margin-top: 10px;
  color: #526172;
  font-size: 1rem;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.stat-card,
.info-card,
.detail-card {
  border-radius: 18px;
  padding: 18px;
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.stat-label,
.card-title {
  font-size: 0.92rem;
  color: #64748b;
}

.card-title {
  font-weight: 800;
  margin-bottom: 14px;
}

.stat-value {
  margin-top: 8px;
  font-size: 2rem;
  font-weight: 900;
  color: #243140;
  line-height: 1;
}

.stat-note {
  margin-top: 8px;
  color: #64748b;
  font-size: 0.82rem;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-row {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.info-key {
  color: #64748b;
  font-size: 0.84rem;
}

.info-value {
  color: #243140;
  font-size: 0.93rem;
  font-weight: 600;
  line-height: 1.45;
  word-break: break-word;
}

.participants-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.participant-box,
.highlight-box {
  border-radius: 14px;
  padding: 14px;
  background: rgba(255, 255, 255, 0.46);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.participant-label,
.highlight-label {
  font-size: 0.8rem;
  color: #64748b;
  margin-bottom: 6px;
}

.participant-value,
.highlight-value {
  font-size: 1rem;
  font-weight: 800;
  color: #243140;
  line-height: 1.35;
  word-break: break-word;
}

.highlight-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.highlight-box-full {
  grid-column: 1 / -1;
}

.success-text {
  color: #15803d;
}

.detail-text {
  color: #475569;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 0.96rem;
}

@media (max-width: 1100px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .stats-grid,
  .participants-grid,
  .highlight-grid {
    grid-template-columns: 1fr;
  }

  .info-row {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>
