<template>
  <div class="project-dashboard">
    <div class="dashboard-grid">
      <v-card class="dashboard-card" elevation="0">
        <div class="card-label">Total de tareas</div>
        <div class="card-value">{{ totalTasks }}</div>
        <div class="card-subtitle">
          Tareas registradas en este proyecto
        </div>
      </v-card>

      <v-card class="dashboard-card" elevation="0">
        <div class="card-label">Tareas cerradas</div>
        <div class="card-value">{{ closedTasks }}</div>
        <div class="card-subtitle">
          Tareas finalizadas o con fecha de cierre
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import type { TKTaskProjectType } from "@apptypes/tk/TKType"

const props = defineProps<{
  project: TKTaskProjectType | null
}>()

const totalTasks = computed(() => {
  return props.project?.tasks?.length || 0
})

const closedTasks = computed(() => {
  const tasks = props.project?.tasks || []

  return tasks.filter((task: any) => {
    if (task.fecha_cierre) return true

    const estado = String(
        task?.status?.nombre ||
        task?.status?.cod ||
        task?.status?.codigo ||
        ""
    ).toUpperCase()

    return estado.includes("CERR") || estado.includes("FINAL")
  }).length
})
</script>

<style scoped>
.project-dashboard {
  width: 100%;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.dashboard-card {
  border-radius: 18px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.55);
  padding: 22px;
}

.card-label {
  font-size: 0.92rem;
  color: #6b7280;
  margin-bottom: 10px;
}

.card-value {
  font-size: 2.4rem;
  font-weight: 800;
  line-height: 1;
  color: #243140;
}

.card-subtitle {
  margin-top: 12px;
  font-size: 0.9rem;
  color: #64748b;
}

@media (max-width: 700px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>
