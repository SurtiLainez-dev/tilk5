<template>
  <div class="grupo-tareas-wrap">
    <div v-if="!tasks?.length" class="empty-box">
      <v-icon size="36" color="grey">mdi-clipboard-text-outline</v-icon>
      <h3>No hay tareas en este grupo</h3>
      <p>Cuando agregues tareas al grupo aparecerán aquí.</p>
    </div>

    <div v-else class="tasks-list">
      <v-card
          v-for="task in tasks"
          :key="task.id"
          class="task-card"
          elevation="0"
          @click="$emit('select-task', task)"
      >
        <div class="task-left">
          <div
              class="priority-dot"
              :style="{ background: task.prioridad_color || '#9ca3af' }"
          />

          <div class="task-info">
            <h3>{{ task.titulo }}</h3>

            <p v-if="task.detalle">
              {{ task.detalle }}
            </p>

            <div class="task-chips">
              <v-chip
                  size="small"
                  variant="tonal"
                  color="blue-grey"
              >
                {{ task.estado || 'Sin estado' }}
              </v-chip>

              <v-chip
                  size="small"
                  variant="tonal"
                  :style="{
                  color: task.prioridad_color || '#607d8b',
                  borderColor: task.prioridad_color || '#607d8b'
                }"
              >
                {{ task.prioridad || 'Sin prioridad' }}
              </v-chip>
            </div>
          </div>
        </div>

        <div class="task-right">
          <v-icon color="blue-grey">mdi-chevron-right</v-icon>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  tasks: GrupoTask[]
}>()

defineEmits<{
  (e: 'select-task', task: GrupoTask): void
}>()

export type GrupoTask = {
  id: number
  titulo: string
  detalle: string | null
  estado: string
  prioridad: string | null
  prioridad_color: string | null
}
</script>

<style scoped>
.grupo-tareas-wrap {
  width: 100%;
}

.tasks-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

.task-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;

  padding: 18px 20px;
  border-radius: 18px;

  background: rgba(255, 255, 255, 0.78);
  border: 1px solid #ebe3d9;

  cursor: pointer;
  transition: all 0.18s ease;
}

.task-card:hover {
  transform: translateY(-1px);
  background: #ffffff;
  box-shadow: 0 10px 24px rgba(38, 50, 56, 0.08);
}

.task-left {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  min-width: 0;
}

.priority-dot {
  width: 13px;
  height: 13px;
  min-width: 13px;
  border-radius: 50%;
  margin-top: 7px;
}

.task-info {
  min-width: 0;
}

.task-info h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 900;
  color: #263238;
  line-height: 1.2;
  word-break: break-word;
}

.task-info p {
  margin: 8px 0 0;
  color: #607086;
  font-size: 14px;
  line-height: 1.45;
  white-space: pre-wrap;
}

.task-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.task-right {
  flex-shrink: 0;
}

.empty-box {
  text-align: center;
  padding: 40px 20px;
  border: 1px dashed #d8cfc4;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.55);
  color: #607086;
}

.empty-box h3 {
  margin: 10px 0 4px;
  color: #263238;
}

.empty-box p {
  margin: 0;
  font-size: 14px;
}

@media (max-width: 700px) {
  .task-card {
    padding: 15px;
  }

  .task-info h3 {
    font-size: 15px;
  }

  .task-info p {
    font-size: 13px;
  }
}
</style>
