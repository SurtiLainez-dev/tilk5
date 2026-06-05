<template>
  <div
      class="project-accordion"
      :class="{ active, dark: mode === 'dark', 'is-task': type === 'task' }"
  >
    <div class="project-shell">
      <!-- ZONA IZQUIERDA: ABRE PROYECTO -->
      <button
          type="button"
          class="project-main"
          @click="$emit('select-project', item, type)"
      >
        <div class="project-left">
          <v-avatar size="40" class="project-avatar" :color="item.color || '#5865f2'">
            <span class="avatar-text">{{ initials }}</span>
          </v-avatar>

          <div
              v-if="showStatusDot"
              class="status-dot"
              :style="{ backgroundColor: item.color || '#7f8796' }"
          />
        </div>

        <div class="project-center">
          <div class="project-title-row">
            <div class="project-title text-truncate">
              {{ item.nombre }}
            </div>

            <div class="project-state text-truncate" v-if="type !== 'grupo'">
              {{ item.estado || "Sin estado" }}
            </div>
            <div class="project-state text-truncate" v-if="type === 'grupo'">
              {{ item.tasks?.length }} Tareas
            </div>
          </div>

          <div class="project-subtitle-row" v-if="type === 'project'">
            <span class="project-subtitle text-truncate">
              {{ item.tasks?.length || 0 }} tareas relacionadas
            </span>
          </div>
        </div>
      </button>

      <!-- ZONA DERECHA: SOLO DESPLIEGA -->
      <button
          v-if="type === 'project' || type === 'grupo'"
          type="button"
          class="project-toggle"
          @click.stop="toggleTasks"
      >
        <v-icon class="expand-icon" :class="{ open: isOpen }">
          mdi-chevron-down
        </v-icon>
      </button>
    </div>

    <!-- TAREAS -->
    <transition name="expand">
      <div v-if="isOpen && item.tasks?.length" class="tasks-container">
        <button
            v-for="task in item.tasks"
            :key="task.id"
            type="button"
            class="task-row"
            @click="$emit('select-task', { id: task.id, task })"
        >
          <div class="task-left">
            <div
                class="task-priority-dot"
                :style="{ backgroundColor: task.prioridad_color || '#f59e0b' }"
            ></div>
          </div>

          <div class="task-center">
            <div class="task-title-row">
              <div class="task-title text-truncate" v-if="type !== 'grupo'">
                {{ task.titulo }}
              </div>
              <div class="task-title text-truncate" v-if="type === 'grupo'">
                {{ task.nombre }}
              </div>

              <div class="task-state text-truncate">
                {{ task.estado || "Sin estado" }}
              </div>
            </div>

            <div class="task-subtitle">
              {{ task.prioridad || "Sin prioridad" }}
            </div>
          </div>
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import type { TKProjetsInboxResType } from "@apptypes/tk/TKType"
import { VistaTaskInboxEnum } from "~/store/tk/tk.store"

const props = defineProps<{
  item: TKProjetsInboxResType
  active?: boolean
  mode?: "light" | "dark"
  type: VistaTaskInboxEnum
}>()


const isOpen = ref(false)

const toggleTasks = () => {
  isOpen.value = !isOpen.value
}

const initials = computed(() => {
  const title = String(props.item.nombre || "")
      .replace("#", "")
      .replace(".", " ")
      .trim()

  return title
      .split(/\s+/)
      .map((p: string) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
})

const showStatusDot = computed(() => props.item.group !== "channels")
</script>

<style scoped>
.project-accordion.is-task .project-shell {
  grid-template-columns: minmax(0, 1fr);
}

.project-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 54px;
  min-height: 72px;
}

.project-main,
.project-toggle,
.task-row {
  border: 0;
  font-family: inherit;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.project-main {
  width: 100%;
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  transition: background 0.16s ease;
}

.project-main:hover {
  background: rgba(255, 255, 255, 0.04);
}

.project-toggle {
  width: 100%;
  height: 100%;
  min-height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-left: 1px solid rgba(255, 255, 255, 0.04);
  transition: background 0.16s ease;
}

.project-toggle:hover {
  background: rgba(255, 255, 255, 0.06);
}

.project-left {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.project-avatar {
  flex-shrink: 0;
}

.avatar-text {
  color: #fff;
  font-weight: 800;
  font-size: 15px;
}

.status-dot {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 2px solid #2a3040;
}

.project-center {
  min-width: 0;
}

.project-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.project-title {
  font-size: 15px;
  font-weight: 800;
  color: #eef3fb;
}

.project-state {
  font-size: 12px;
  font-weight: 700;
  color: #d2d9e5;
  white-space: nowrap;
}

.project-subtitle-row {
  margin-top: 4px;
}

.project-subtitle {
  font-size: 12px;
  color: #9eabc0;
}

.expand-icon {
  color: #b7c0cf;
  transition: transform 0.18s ease;
}

.expand-icon.open {
  transform: rotate(180deg);
}

.tasks-container {
  padding: 0 12px 10px 22px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.task-row {
  width: 100%;
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  transition: background 0.16s ease, transform 0.16s ease;
}

.task-row:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(2px);
}

.task-left {
  display: flex;
  align-items: center;
  justify-content: center;
}

.task-priority-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  box-shadow: 0 0 0 3px #30384a;
}

.task-center {
  min-width: 0;
}

.task-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.task-title {
  font-size: 14px;
  font-weight: 700;
  color: #eef3fb;
}

.task-state {
  font-size: 12px;
  color: #d3dae6;
  white-space: nowrap;
}

.task-subtitle {
  margin-top: 4px;
  font-size: 12px;
  color: #aeb8c8;
}

.project-accordion.dark.active .project-main {
  background: #4b5364;
}

.project-accordion.dark.active .project-title,
.project-accordion.dark.active .project-state,
.project-accordion.dark.active .project-subtitle {
  color: #fff;
}

.expand-enter-active,
.expand-leave-active {
  transition: all 0.2s ease;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 600px;
}
</style>
