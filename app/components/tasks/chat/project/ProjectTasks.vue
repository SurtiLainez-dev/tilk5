<template>
  <div class="tasks-wrap">
    <div v-if="!tasks?.length" class="empty-box">
      No hay tareas registradas en este proyecto.
    </div>

    <div v-else class="tasks-grid">
      <v-card
          v-for="task in tasks"
          :key="task.id"
          class="task-card"
          elevation="0"
      >
        <!-- HEADER -->
        <div class="task-card-header">
          <div class="task-card-header-left">
            <div
                class="task-state-dot"
                :style="{ background: getColor(task.status?.color, '#9ca3af') }"
            ></div>

            <div class="task-title-wrap">
              <h3 class="task-title">
                {{ task.titulo }}
              </h3>

              <div class="task-subtitle">
                <span>#{{ task.cod }}</span>
                <span>•</span>
                <span>{{ formatDate(task.created_at) }}</span>
              </div>
            </div>
          </div>

          <div class="task-card-header-right">
            <v-chip
                size="small"
                variant="flat"
                class="text-white"
                :style="{ background: getColor(task.status?.color, '#6b7280') }"
            >
              {{ task.status?.nombre || "Sin estado" }}
            </v-chip>
          </div>
        </div>

        <!-- DETALLE -->
        <div class="task-detail" v-if="task.detalle">
          {{ task.detalle }}
        </div>

        <!-- CHIPS -->
        <div class="task-meta-chips">
          <v-chip
              size="small"
              variant="tonal"
              :style="chipStyle(task.priority?.color)"
          >
            Prioridad: {{ task.priority?.nombre || "—" }}
          </v-chip>

          <v-chip
              size="small"
              variant="tonal"
              :style="chipStyle(task.category?.color)"
          >
            Categoría: {{ task.category?.nombre || "—" }}
          </v-chip>

          <v-chip
              v-if="task.es_checklist"
              size="small"
              variant="outlined"
              color="primary"
          >
            Con checklist
          </v-chip>

          <v-chip
              v-if="task.fecha_cierre"
              size="small"
              variant="flat"
              color="success"
          >
            Cerrada
          </v-chip>
        </div>

        <!-- TAGS -->
        <div class="task-tags" v-if="task.tags?.length">
          <v-chip
              v-for="tag in task.tags"
              :key="tag.id"
              size="x-small"
              variant="tonal"
              :style="chipStyle(tag.color)"
          >
            {{ tag.nombre }}
          </v-chip>
        </div>

        <v-divider class="my-3"></v-divider>

        <!-- INFO GRID -->
        <div class="task-info-grid">
          <div class="info-block">
            <div class="info-label">Responsable</div>
            <div class="info-value">
              {{ fullName(task.assigned_to || task.assignedTo) }}
            </div>
          </div>

          <div class="info-block">
            <div class="info-label">Auditor</div>
            <div class="info-value">
              {{ fullName(task.auditor) }}
            </div>
          </div>

          <div class="info-block">
            <div class="info-label">Usuarios</div>
            <div class="info-value">
              {{ getUsersCount(task) }}
            </div>
          </div>

          <div class="info-block">
            <div class="info-label">Fecha límite</div>
            <div class="info-value">
              {{ task.fecha_limite ? formatDateOnly(task.fecha_limite) : "Sin fecha" }}
            </div>
          </div>

          <div class="info-block">
            <div class="info-label">Creada</div>
            <div class="info-value">
              {{ formatDateTime(task.created_at) }}
            </div>
          </div>

          <div class="info-block">
            <div class="info-label">Última actualización</div>
            <div class="info-value">
              {{ formatDateTime(task.updated_at) }}
            </div>
          </div>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TKTaskType } from "@apptypes/tk/TKType"

const props = defineProps<{
  tasks: TKTaskType[]
}>()

const getColor = (color?: string | null, fallback = "#9ca3af") => {
  return color || fallback
}

const chipStyle = (color?: string | null) => {
  const finalColor = color || "#94a3b8"
  return {
    borderColor: finalColor,
    color: finalColor,
  }
}

const fullName = (user: any) => {
  if (!user) return "Sin asignar"

  const col = user?.colaborador
  if (col?.nombres || col?.apellidos) {
    return [col?.nombres, col?.apellidos].filter(Boolean).join(" ")
  }

  return user?.name || user?.nombres || user?.usuario || user?.email || "Sin asignar"
}

const getUsersCount = (task: any) => {
  if (Array.isArray(task?.users)) return task.users.length
  if (Array.isArray(task?.task_users)) return task.task_users.length

  let count = 0
  if (task?.assigned_to || task?.assignedTo) count++
  if (task?.auditor) count++
  return count
}

const formatDate = (value?: string | null) => {
  if (!value) return "Sin fecha"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "Sin fecha"

  return d.toLocaleDateString("es-HN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

const formatDateOnly = (value?: string | null) => {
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
</script>

<style scoped>
.tasks-wrap {
  width: 100%;
}

.tasks-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

.task-card {
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.55);
  padding: 16px;
}

.task-card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.task-card-header-left {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.task-state-dot {
  width: 12px;
  height: 12px;
  min-width: 12px;
  border-radius: 999px;
  margin-top: 8px;
}

.task-title-wrap {
  min-width: 0;
  flex: 1;
}

.task-title {
  margin: 0;
  color: #27303c;
  font-weight: 800;
  line-height: 1.15;
  font-size: clamp(1rem, 1.2vw, 1.45rem);
  word-break: break-word;
  overflow-wrap: anywhere;
}

.task-subtitle {
  margin-top: 6px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.82rem;
  color: #6b7280;
}

.task-card-header-right {
  flex-shrink: 0;
}

.task-detail {
  margin-top: 14px;
  color: #475569;
  line-height: 1.55;
  font-size: 0.95rem;
  white-space: pre-wrap;
  word-break: break-word;
}

.task-meta-chips {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.task-tags {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.task-info-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px 16px;
}

.info-block {
  min-width: 0;
}

.info-label {
  font-size: 0.77rem;
  color: #6b7280;
  margin-bottom: 4px;
}

.info-value {
  font-size: 0.93rem;
  color: #334155;
  font-weight: 500;
  line-height: 1.4;
  word-break: break-word;
}

.empty-box {
  border: 1px dashed rgba(0, 0, 0, 0.14);
  border-radius: 14px;
  padding: 22px;
  text-align: center;
  color: #6b7280;
  background: rgba(255, 255, 255, 0.45);
}

@media (max-width: 960px) {
  .task-info-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .task-card {
    padding: 14px;
  }

  .task-card-header {
    flex-direction: column;
  }

  .task-info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
