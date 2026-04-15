<template>
  <div class="users-list-wrap">
    <!-- TITULO -->
    <div class="users-title">
      Usuarios colaborando en el proyecto
    </div>

    <!-- EMPTY -->
    <div v-if="!usersSummary.length" class="empty-box">
      No hay usuarios en este proyecto.
    </div>

    <!-- LISTA -->
    <div v-else class="users-list">
      <div
          v-for="item in usersSummary"
          :key="item.user.id"
          class="user-row"
      >
        <!-- IZQUIERDA -->
        <div class="user-left">
          <div class="user-avatar">
            {{ getInitials(fullName(item.user)) }}
          </div>

          <div class="user-info">
            <div class="user-name">
              {{ fullName(item.user) }}
            </div>

            <div class="user-meta">
              <v-chip
                  v-if="item.projectUser?.rol"
                  size="x-small"
                  variant="tonal"
                  color="primary"
              >
                {{ item.projectUser.rol }}
              </v-chip>

              <v-chip
                  v-if="item.projectUser?.es_responsable"
                  size="x-small"
                  variant="flat"
                  color="success"
              >
                Responsable proyecto
              </v-chip>
            </div>
          </div>
        </div>

        <!-- DERECHA (STATS) -->
        <div class="user-stats">
          <div class="stat">
            <span class="label">Solicitó</span>
            <span class="value">{{ item.stats.solicitadas }}</span>
          </div>

          <div class="stat">
            <span class="label">Resp.</span>
            <span class="value">{{ item.stats.responsable }}</span>
          </div>

          <div class="stat">
            <span class="label">Aud.</span>
            <span class="value">{{ item.stats.auditor }}</span>
          </div>

          <div class="stat">
            <span class="label">Asign.</span>
            <span class="value">{{ item.stats.asignadas }}</span>
          </div>

          <div class="stat success">
            <span class="label">Cerradas</span>
            <span class="value">{{ item.stats.cerradas }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import type { TKTaskProjectType } from "@apptypes/tk/TKType"

const props = defineProps<{
  project: TKTaskProjectType | null
}>()

const fullName = (user: any) => {
  if (!user) return "Usuario"

  const col = user?.colaborador
  if (col?.nombres || col?.apellidos) {
    return [col?.nombres, col?.apellidos].filter(Boolean).join(" ")
  }

  return user?.name || user?.nombres || user?.usuario || user?.email || "Usuario"
}

const getInitials = (name: string) => {
  const parts = String(name || "").trim().split(" ").filter(Boolean)
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

const isClosedTask = (task: any, userId: number) => {
  if (task?.closed_by_user_id === userId) return true
  if (task?.assigned_to_user_id === userId && task?.fecha_cierre) return true

  const estado = String(
      task?.status?.nombre ||
      task?.status?.codigo ||
      ""
  ).toUpperCase()

  return (
      task?.assigned_to_user_id === userId &&
      (estado.includes("CERR") || estado.includes("FINAL"))
  )
}

const usersSummary = computed(() => {
  const projectUsers = props.project?.project_users || []
  const tasks = props.project?.tasks || []

  return projectUsers.map((projectUser: any) => {
    const user = projectUser.user
    const userId = user?.id

    return {
      user,
      projectUser,
      stats: {
        solicitadas: tasks.filter(t => t.requested_by_user_id === userId).length,
        responsable: tasks.filter(t => t.created_by_user_id === userId).length,
        auditor: tasks.filter(t => t.auditor_id === userId).length,
        asignadas: tasks.filter(t => t.assigned_to_user_id === userId).length,
        cerradas: tasks.filter(t => isClosedTask(t, userId)).length,
      },
    }
  })
})
</script>

<style scoped>
.users-list-wrap {
  width: 100%;
}

.users-title {
  font-size: 1.1rem;
  font-weight: 800;
  color: #2f3743;
  margin-bottom: 14px;
}

.users-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.user-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255,255,255,0.55);
  border: 1px solid rgba(0,0,0,0.06);
  transition: all 0.15s ease;
}

.user-row:hover {
  background: rgba(255,255,255,0.7);
}

.user-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #334155;
  color: #fff;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-info {
  min-width: 0;
}

.user-name {
  font-size: 0.95rem;
  font-weight: 700;
  color: #253140;
}

.user-meta {
  margin-top: 4px;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.user-stats {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 60px;
}

.stat .label {
  font-size: 0.7rem;
  color: #6b7280;
}

.stat .value {
  font-size: 1rem;
  font-weight: 800;
  color: #1f2937;
}

.stat.success .value {
  color: #15803d;
}

.empty-box {
  border: 1px dashed rgba(0, 0, 0, 0.14);
  border-radius: 14px;
  padding: 20px;
  text-align: center;
  color: #6b7280;
  background: rgba(255,255,255,0.45);
}

@media (max-width: 900px) {
  .user-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .user-stats {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
