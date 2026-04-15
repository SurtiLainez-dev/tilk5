<template>
  <transition name="drawer-slide">
    <div v-if="modelValue" class="drawer-panel">
      <div class="drawer-wrap">
        <div class="drawer-header">
          <div>
            <h3 class="drawer-title">{{ project?.nombre || "Proyecto" }}</h3>

            <div class="drawer-actions">
              <v-chip
                  v-if="project"
                  size="small"
                  class="text-white"
                  variant="flat"
                  :color="estadoColor(project.estado)"
              >
                {{ project.estado }}
              </v-chip>

              <v-tooltip text="Añadir usuario" location="top">
                <template #activator="{ props }">
                  <v-btn
                      v-bind="props"
                      icon
                      size="small"
                      variant="text"
                      @click="$emit('add-user')"
                  >
                    <v-icon size="18">mdi-account-plus-outline</v-icon>
                  </v-btn>
                </template>
              </v-tooltip>

              <v-tooltip text="Editar proyecto" location="top">
                <template #activator="{ props }">
                  <v-btn
                      v-bind="props"
                      icon
                      size="small"
                      variant="text"
                      @click="$emit('edit-project')"
                  >
                    <v-icon size="18">mdi-pencil-outline</v-icon>
                  </v-btn>
                </template>
              </v-tooltip>
            </div>
          </div>

          <v-btn
              icon
              variant="text"
              size="small"
              @click="$emit('update:modelValue', false)"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>

        <v-divider />

        <div class="drawer-section">
          <div class="label">Creador</div>
          <div class="value">
            {{
              project?.creator?.colaborador
                  ? project.creator.colaborador.nombres + " " + project.creator.colaborador.apellidos
                  : "Sin creador"
            }}
          </div>
        </div>

        <div class="drawer-section">
          <div class="label">Responsable del Proyecto</div>
          <div class="value">
            {{
              project?.responsable?.colaborador
                  ? project.responsable.colaborador.nombres + " " + project.responsable.colaborador.apellidos
                  : "Sin responsable"
            }}
          </div>
        </div>

        <div class="drawer-section">
          <div class="label">Detalle</div>
          <div class="value">{{ project?.detalle || "Sin detalle" }}</div>
        </div>

        <div class="drawer-section">
          <div class="label">Fecha de cierre</div>
          <div class="value">
            {{ project?.fecha_cierre || "Sin fecha de cierre" }}
          </div>
        </div>

        <v-divider class="my-4" />

        <div class="drawer-users-title">Usuarios</div>

        <div v-if="project?.project_users?.length" class="users-list">
          <div
              v-for="user in project.project_users"
              :key="user.id"
              class="user-card"
              @click="$emit('edit-user', user)"
          >
            <div class="user-card-top">
              <div class="user-main">
                <div class="user-avatar">
                  <v-icon size="18">mdi-account-outline</v-icon>
                </div>

                <div class="user-content">
                  <div class="user-name">
                    {{ user.user.colaborador.nombres + " " + user.user.colaborador.apellidos }}
                  </div>

                  <div class="user-meta">
                    <span class="user-role">
                      {{ user.rol || "Sin rol" }}
                    </span>

                    <v-chip
                        v-if="user.es_responsable"
                        size="x-small"
                        color="primary"
                        variant="flat"
                    >
                      Responsable
                    </v-chip>
                  </div>
                </div>
              </div>

<!--              <div class="user-status">-->
<!--                <v-icon-->
<!--                    :color="user.estado ? 'success' : 'error'"-->
<!--                    size="18"-->
<!--                >-->
<!--                  {{ user.estado ? 'mdi-check-circle' : 'mdi-close-circle' }}-->
<!--                </v-icon>-->
<!--              </div>-->
            </div>

<!--            <div class="user-card-bottom">-->
<!--              <span class="user-status-text" :class="user.estado ? 'is-active' : 'is-inactive'">-->
<!--                {{ user.estado ? "Activo" : "Inactivo" }}-->
<!--              </span>-->
<!--            </div>-->
          </div>
        </div>

        <div v-else class="empty-users">
          No hay usuarios asignados a este proyecto.
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { TKTaskProjectType } from "@apptypes/tk/TKType"
import { UserType } from "@apptypes/api/UserType"

defineProps<{
  modelValue: boolean
  project: TKTaskProjectType | null
}>()

defineEmits<{
  (e: "update:modelValue", value: boolean): void
  (e: "edit-user", user: UserType): void
  (e: "add-user"): void
  (e: "edit-project"): void
}>()

const estadoColor = (estado: string) => {
  if (estado === "ABIERTO") return "success"
  if (estado === "PAUSADO") return "warning"
  if (estado === "CERRADO") return "grey"
  return "primary"
}
</script>

<style scoped>
.drawer-panel {
  width: 420px;
  min-width: 420px;
  max-width: 420px;
  height: 100%;
  border-left: 1px solid #e5e7eb;
  background: #fff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.drawer-wrap {
  padding: 20px;
  height: 1060px;
  overflow-y: auto;
  background: #f6f6f6;
}

.drawer-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.drawer-title {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  color: #374151;
}

.drawer-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
}

.drawer-section {
  margin-top: 18px;
}

.label {
  font-size: 0.82rem;
  color: #6b7280;
  margin-bottom: 5px;
}

.value {
  font-size: 0.95rem;
  color: #1f2937;
  line-height: 1.5;
}

.drawer-users-title {
  font-size: 1rem;
  font-weight: 700;
  color: #374151;
  margin-bottom: 14px;
}

.users-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.user-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.user-card:hover {
  border-color: #cbd5e1;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
}

.user-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.user-main {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #eef2f7;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #475569;
  flex-shrink: 0;
}

.user-content {
  min-width: 0;
}

.user-name {
  font-size: 0.93rem;
  font-weight: 600;
  color: #334155;
  line-height: 1.35;
}

.user-meta {
  margin-top: 5px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.user-role {
  font-size: 0.8rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.user-status {
  flex-shrink: 0;
  padding-top: 2px;
}

.user-card-bottom {
  margin-top: 8px;
  padding-left: 42px;
}

.user-status-text {
  font-size: 0.78rem;
  font-weight: 600;
}

.user-status-text.is-active {
  color: #16a34a;
}

.user-status-text.is-inactive {
  color: #dc2626;
}

.empty-users {
  color: #6b7280;
  padding: 10px 4px;
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: all 0.22s ease;
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

@media (max-width: 960px) {
  .drawer-panel {
    width: 100%;
    min-width: 100%;
    max-width: 100%;
    border-left: 0;
    border-top: 1px solid #e5e7eb;
  }
}
</style>
