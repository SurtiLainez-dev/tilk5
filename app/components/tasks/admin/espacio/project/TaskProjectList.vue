<template>
  <div class="project-list-wrap">
    <div class="project-list-header">
      <h2 class="project-list-title">Proyectos</h2>

      <v-tooltip text="Nuevo proyecto" location="top">
        <template #activator="{ props }">
          <v-btn
              v-bind="props"
              color="success"
              icon
              class="text-white"
              size="small"
              variant="flat"
              @click="$emit('new')"
          >
            <v-icon color="white">mdi-plus</v-icon>
          </v-btn>
        </template>
      </v-tooltip>
    </div>

    <v-divider class="mb-3" />

    <v-progress-linear v-if="loading" indeterminate class="mb-3" />

    <div
        v-for="project in projects"
        :key="project.id"
        class="project-line"
        @click="$emit('select', project)"
    >
      <div class="project-line-left">
        <span
            class="project-color"
            :style="{ backgroundColor: project.color || '#cbd5e1' }"
        />
        <span class="project-name">{{ project.nombre }}</span>
        <span class="project-detail">
        </span>
      </div>

      <span class="project-line-dots"></span>

      <div class="project-line-right">
        <v-chip
            size="small"
            variant="flat"
            :color="estadoColor(project.estado)"
        >
          {{ project.estado }}
        </v-chip>
      </div>
    </div>

    <div v-if="!loading && !projects.length" class="empty-state">
      No hay proyectos registrados.
    </div>
  </div>
</template>

<script setup lang="ts">
import {TKTaskProjectUserType} from "@apptypes/tk/TKType";

defineProps<{
  projects: TKTaskProjectUserType[]
  loading?: boolean
}>()

defineEmits<{
  (e: "select", project: TKTaskProjectUserType): void
  (e: "new"): void
}>()

const estadoColor = (estado: string) => {
  if (estado === "ABIERTO") return "success"
  if (estado === "PAUSADO") return "warning"
  if (estado === "CERRADO") return "grey"
  return "primary"
}
</script>

<style scoped>
.project-list-wrap {
  background: #fff;
  padding: 24px;
  height: 100%;
}

.project-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.project-list-title {
  margin: 0;
  font-size: 1.95rem;
  font-weight: 800;
  color: #3b4652;
}

.project-line {
  display: flex;
  align-items: center;
  min-height: 54px;
  cursor: pointer;
}

.project-line-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  min-width: 0;
}

.project-color {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  display: inline-block;
}

.project-name {
  font-size: 1rem;
  font-weight: 500;
  color: #424b57;
  white-space: nowrap;
}

.project-detail {
  font-size: 0.9rem;
  color: #6b7280;
  white-space: nowrap;
}

.project-line-dots {
  flex: 1;
  border-bottom: 1px dotted rgba(0, 0, 0, 0.16);
  margin: 0 12px;
}

.project-line-right {
  min-width: 108px;
  display: flex;
  justify-content: flex-end;
}

.empty-state {
  padding: 24px 8px;
  text-align: center;
  color: #6b7280;
}
</style>
