<template>
  <div class="timeline-wrap">
    <div class="timeline-toolbar">
      <div class="toolbar-left">
        <h3 class="timeline-title">Calendario lineal del proyecto</h3>
        <div class="timeline-subtitle">
          Vista de tareas activas en rango de tiempo
        </div>
      </div>

      <div class="toolbar-right">
        <v-btn-toggle
            v-model="viewMode"
            mandatory
            density="comfortable"
            color="primary"
            variant="outlined"
        >
          <v-btn value="quincena">Quincenal</v-btn>
          <v-btn value="semana">Semanal</v-btn>
        </v-btn-toggle>

        <v-btn icon variant="text" @click="goPrev">
          <v-icon>mdi-chevron-left</v-icon>
        </v-btn>

        <v-btn icon variant="text" @click="goNext">
          <v-icon>mdi-chevron-right</v-icon>
        </v-btn>
      </div>
    </div>

    <v-card class="timeline-card" elevation="0">
      <div class="timeline-header">
        <div class="task-column-header">Tarea</div>

        <div
            class="days-header"
            :style="{ gridTemplateColumns: `repeat(${rangeDays.length}, minmax(56px, 1fr))` }"
        >
          <div
              v-for="day in rangeDays"
              :key="day.key"
              class="day-cell"
              :class="{ today: day.isToday }"
          >
            <div class="day-week">{{ day.weekLabel }}</div>
            <div class="day-number">{{ day.dayNumber }}</div>
          </div>
        </div>
      </div>

      <div v-if="eligibleTasks.length" class="timeline-body">
        <div
            v-for="task in eligibleTasks"
            :key="task.id"
            class="timeline-row"
        >
          <div class="task-column">
            <div class="task-name-line">
              <div class="task-name" :title="task.titulo">
                {{ task.titulo }}
              </div>

              <v-icon
                  v-if="isOverdue(task)"
                  size="18"
                  color="error"
                  class="ml-1"
              >
                mdi-alert-circle
              </v-icon>
            </div>

            <div class="task-meta">
              <v-chip
                  size="x-small"
                  variant="flat"
                  class="text-white"
                  :style="{ background: getColor(task.priority?.color, '#64748b') }"
              >
                {{ task.priority?.nombre || "Prioridad" }}
              </v-chip>

              <v-chip
                  size="x-small"
                  variant="tonal"
                  :style="chipStyle(task.status?.color)"
              >
                {{ task.status?.nombre || "Estado" }}
              </v-chip>
            </div>

            <div class="task-small-info">
              <span>
                {{ formatDateOnly(task.fecha_inicio || task.created_at) }}
              </span>
              <span>→</span>
              <span>
                {{ formatDateOnly(task.fecha_limite || task.fecha_cierre) }}
              </span>
            </div>

            <div class="task-progress-text">
              {{ taskTimeProgress(task) }}% del tiempo transcurrido
            </div>
          </div>

          <div
              class="bar-grid"
              :style="{ gridTemplateColumns: `repeat(${rangeDays.length}, minmax(56px, 1fr))` }"
          >
            <div
                v-for="day in rangeDays"
                :key="`${task.id}-${day.key}`"
                class="bar-cell"
                :class="{ today: day.isToday }"
            ></div>

            <div
                class="task-bar"
                :style="getBarStyle(task)"
            >
              <div class="task-bar-inner" :style="{ background: getColor(task.priority?.color, '#2563eb') }">
                <span class="bar-title">
                  {{ task.titulo }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="empty-box">
        No hay tareas activas que coincidan con el rango y que tengan fechas válidas.
      </div>
    </v-card>

    <div class="timeline-summary">
      <v-card class="summary-card" elevation="0">
        <div class="summary-label">Tareas mostradas en calendario</div>
        <div class="summary-value">{{ eligibleTasks.length }}</div>
      </v-card>

      <v-card class="summary-card" elevation="0">
        <div class="summary-label">Tareas fuera de criterio</div>
        <div class="summary-value">{{ excludedTasks.length }}</div>
      </v-card>
    </div>

    <div class="summary-note">
      Solo se muestran tareas no cerradas y con rango de fechas válido para la vista actual.
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import type { TKTaskType } from "@apptypes/tk/TKType"

const props = defineProps<{
  tasks: TKTaskType[]
}>()

const viewMode = ref<"quincena" | "semana">("quincena")
const offset = ref(0)

const MS_DAY = 24 * 60 * 60 * 1000

const startOfDay = (value: Date | string | null | undefined) => {
  const d = value instanceof Date ? new Date(value) : new Date(value || new Date())
  d.setHours(0, 0, 0, 0)
  return d
}

const today = computed(() => startOfDay(new Date()))

const rangeSize = computed(() => (viewMode.value === "quincena" ? 15 : 7))

const rangeStart = computed(() => {
  const base = startOfDay(new Date())
  base.setDate(base.getDate() + offset.value * rangeSize.value)
  return base
})

const rangeEnd = computed(() => {
  const end = new Date(rangeStart.value)
  end.setDate(end.getDate() + (rangeSize.value - 1))
  end.setHours(23, 59, 59, 999)
  return end
})

const rangeDays = computed(() => {
  return Array.from({ length: rangeSize.value }).map((_, i) => {
    const d = new Date(rangeStart.value)
    d.setDate(d.getDate() + i)

    return {
      key: d.toISOString(),
      date: d,
      dayNumber: d.getDate(),
      weekLabel: d.toLocaleDateString("es-HN", { weekday: "short" }),
      isToday: startOfDay(d).getTime() === today.value.getTime(),
    }
  })
})

const taskStartDate = (task: any) => {
  return startOfDay(task.fecha_inicio || task.created_at)
}

const taskEndDate = (task: any) => {
  return startOfDay(task.fecha_limite || task.fecha_cierre)
}

const isTaskClosed = (task: any) => {
  if (task.fecha_cierre) return true

  const estado = String(
      task?.status?.nombre ||
      task?.status?.codigo ||
      task?.status?.cod ||
      ""
  ).toUpperCase()

  return estado.includes("CERR") || estado.includes("FINAL")
}

const hasValidDates = (task: any) => {
  const start = taskStartDate(task)
  const end = taskEndDate(task)
  return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start
}

const intersectsRange = (task: any) => {
  const start = taskStartDate(task)
  const end = taskEndDate(task)
  return start <= rangeEnd.value && end >= rangeStart.value
}

const eligibleTasks = computed(() => {
  return (props.tasks || []).filter((task: any) => {
    return !isTaskClosed(task) && hasValidDates(task) && intersectsRange(task)
  })
})

const excludedTasks = computed(() => {
  return (props.tasks || []).filter((task: any) => {
    return isTaskClosed(task) || !hasValidDates(task) || !intersectsRange(task)
  })
})

const dayDiff = (a: Date, b: Date) => {
  return Math.floor((startOfDay(a).getTime() - startOfDay(b).getTime()) / MS_DAY)
}

const getBarStyle = (task: any) => {
  const taskStart = taskStartDate(task)
  const taskEnd = taskEndDate(task)

  const visibleStart = taskStart < rangeStart.value ? rangeStart.value : taskStart
  const visibleEnd = taskEnd > rangeEnd.value ? rangeEnd.value : taskEnd

  const startIndex = Math.max(0, dayDiff(visibleStart, rangeStart.value))
  const span = Math.max(1, dayDiff(visibleEnd, visibleStart) + 1)

  return {
    gridColumn: `${startIndex + 1} / span ${span}`,
  }
}

const taskTimeProgress = (task: any) => {
  const start = taskStartDate(task)
  const end = taskEndDate(task)
  const now = today.value

  const total = Math.max(1, dayDiff(end, start))
  const passed = Math.min(Math.max(dayDiff(now, start), 0), total)

  return Math.round((passed / total) * 100)
}

const isOverdue = (task: any) => {
  const end = taskEndDate(task)
  return today.value.getTime() > end.getTime() && !isTaskClosed(task)
}

const goPrev = () => {
  offset.value--
}

const goNext = () => {
  offset.value++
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

const formatDateOnly = (value?: string | null) => {
  if (!value) return "Sin fecha"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "Sin fecha"

  return d.toLocaleDateString("es-HN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}
</script>

<style scoped>
.timeline-wrap {
  width: 100%;
}

.timeline-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.toolbar-left {
  min-width: 0;
}

.timeline-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 800;
  color: #2f3743;
}

.timeline-subtitle {
  margin-top: 4px;
  color: #6b7280;
  font-size: 0.9rem;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.timeline-card {
  border-radius: 18px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.55);
  overflow: hidden;
}

.timeline-header {
  display: grid;
  grid-template-columns: 320px 1fr;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.72);
}

.task-column-header {
  padding: 14px 16px;
  font-weight: 800;
  color: #334155;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

.days-header {
  display: grid;
}

.day-cell {
  min-height: 62px;
  border-right: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.day-cell.today {
  background: rgba(37, 99, 235, 0.08);
}

.day-week {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
}

.day-number {
  font-size: 1rem;
  font-weight: 800;
  color: #1f2937;
}

.timeline-body {
  display: flex;
  flex-direction: column;
}

.timeline-row {
  display: grid;
  grid-template-columns: 320px 1fr;
  min-height: 110px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.task-column {
  padding: 12px 14px;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
  background: rgba(255, 255, 255, 0.35);
}

.task-name-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.task-name {
  font-size: clamp(0.94rem, 1vw, 1.1rem);
  font-weight: 800;
  color: #253140;
  line-height: 1.2;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.task-meta {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.task-small-info {
  margin-top: 8px;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  color: #64748b;
  font-size: 0.8rem;
}

.task-progress-text {
  margin-top: 8px;
  font-size: 0.82rem;
  color: #475569;
}

.bar-grid {
  position: relative;
  display: grid;
  min-height: 110px;
  align-items: stretch;
  padding: 10px 0;
}

.bar-cell {
  border-right: 1px solid rgba(0, 0, 0, 0.05);
}

.bar-cell.today {
  background: rgba(37, 99, 235, 0.08);
}

.task-bar {
  align-self: center;
  height: 36px;
  padding: 0 4px;
  z-index: 2;
}

.task-bar-inner {
  width: 100%;
  height: 100%;
  border-radius: 10px;
  display: flex;
  align-items: center;
  padding: 0 10px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
}

.bar-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.timeline-summary {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 220px));
  gap: 12px;
}

.summary-card {
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.55);
  padding: 18px;
}

.summary-label {
  font-size: 0.88rem;
  color: #6b7280;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 2rem;
  font-weight: 800;
  color: #243140;
  line-height: 1;
}

.summary-note {
  margin-top: 10px;
  color: #64748b;
  font-size: 0.85rem;
}

.empty-box {
  padding: 26px;
  text-align: center;
  color: #6b7280;
}

@media (max-width: 1100px) {
  .timeline-header,
  .timeline-row {
    grid-template-columns: 260px 1fr;
  }
}

@media (max-width: 900px) {
  .timeline-toolbar {
    flex-direction: column;
  }

  .timeline-card {
    overflow-x: auto;
  }

  .timeline-header,
  .timeline-row {
    min-width: 900px;
  }

  .timeline-summary {
    grid-template-columns: 1fr;
  }
}
</style>
