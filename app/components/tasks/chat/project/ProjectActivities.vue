<template>
  <div class="activity-feed">
    <template
        v-for="group in groupedActivities"
        :key="group.key"
    >
      <div class="date-chip-wrap">
        <div class="date-chip">
          {{ group.label }}
        </div>
      </div>

      <div
          v-for="item in group.items"
          :key="item.id"
          class="activity-item"
          @mouseenter="hoveredId = item.id"
          @mouseleave="hoveredId = null"
      >
        <div class="activity-avatar">
          <template v-if="item.avatar">
            <v-img :src="item.avatar" cover />
          </template>
          <template v-else>
            <span>{{ item.initial }}</span>
          </template>
        </div>

        <div class="activity-body">
          <div
              class="activity-actions"
              :class="{ visible: hoveredId === item.id }"
          >
            <v-tooltip text="Ver detalle" location="top">
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    icon
                    size="x-small"
                    variant="text"
                    @click.stop="$emit('view', item.raw)"
                >
                  <v-icon size="18">mdi-eye-outline</v-icon>
                </v-btn>
              </template>
            </v-tooltip>

            <v-tooltip text="Copiar texto" location="top">
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    icon
                    size="x-small"
                    variant="text"
                    @click.stop="copyText(item)"
                >
                  <v-icon size="18">mdi-content-copy</v-icon>
                </v-btn>
              </template>
            </v-tooltip>

            <v-tooltip text="Más opciones" location="top">
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    icon
                    size="x-small"
                    variant="text"
                    @click.stop="$emit('more', item.raw)"
                >
                  <v-icon size="18">mdi-dots-vertical</v-icon>
                </v-btn>
              </template>
            </v-tooltip>
          </div>

          <div class="activity-meta">
            <span class="activity-user">{{ item.userName }}</span>
            <span class="activity-time">{{ item.timeLabel }}</span>
          </div>

          <div class="activity-title">
            {{ item.title }}
          </div>

          <div
              v-if="item.detail"
              class="activity-detail"
          >
            {{ item.detail }}
          </div>

          <div
              v-if="item.badges.length"
              class="activity-badges"
          >
            <v-chip
                v-for="badge in item.badges"
                :key="badge.text + String(badge.color)"
                size="x-small"
                variant="tonal"
                :color="badge.color"
            >
              {{ badge.text }}
            </v-chip>
          </div>
        </div>
      </div>
    </template>

    <div
        v-if="!groupedActivities.length"
        class="activity-empty"
    >
      No hay actividades registradas.
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { TKTaskActivity } from "@apptypes/tk/TKType"

type BadgeItem = {
  text: string
  color?: string
}

type NormalizedActivity = {
  id: number | string
  userName: string
  initial: string
  avatar: string | null
  timeLabel: string
  dateKey: string
  dateLabel: string
  title: string
  detail: string
  badges: BadgeItem[]
  raw: TKTaskActivity
}

type GroupedActivity = {
  key: string
  label: string
  items: NormalizedActivity[]
}

const props = defineProps<{
  activities: TKTaskActivity
}>()

defineEmits<{
  (e: "view", activity: TKTaskActivity): void
  (e: "more", activity: TKTaskActivity): void
}>()

const hoveredId = ref<number | string | null>(null)

const safeJson = (value: unknown) => {
  try {
    if (typeof value !== "string") return value
    return JSON.parse(value)
  } catch {
    return value
  }
}

const fullNameFromUser = (user: any) => {
  if (!user) return "Sistema"

  const col = user.colaborador
  if (col?.nombres || col?.apellidos) {
    return [col?.nombres, col?.apellidos].filter(Boolean).join(" ")
  }

  return user.name || user.nombres || user.usuario || user.username || user.email || "Sistema"
}

const avatarFromUser = (user: any) => {
  const col = user?.colaborador
  return col?.foto_perfil || user?.avatar || null
}

const initialFromName = (name: string) => {
  return (name || "S").trim().charAt(0).toUpperCase()
}

const formatTime = (dateStr?: string | null) => {
  if (!dateStr) return ""
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ""

  return d.toLocaleTimeString("es-HN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

const getDateKey = (dateStr?: string | null) => {
  if (!dateStr) return "sin-fecha"
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return "sin-fecha"

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

const formatDateLabel = (dateStr?: string | null) => {
  if (!dateStr) return "Sin fecha"

  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return "Sin fecha"

  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  const isSameDay = (a: Date, b: Date) =>
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()

  if (isSameDay(d, today)) return "Hoy"
  if (isSameDay(d, yesterday)) return "Ayer"

  return d.toLocaleDateString("es-HN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

const humanizeAction = (item: TKTaskActivity) => {
  const accion = String(item.accion || "").toUpperCase()
  const campo = item.campo || ""
  const detalle = item.detalle || ""
  const prev = safeJson(item.valor_anterior)
  const next = safeJson(item.valor_nuevo)

  switch (accion) {
    case "CREACION_PROYECTO":
      return {
        title: "Creó el proyecto",
        detail: detalle || String(item.valor_nuevo || ""),
        badges: [{ text: "Proyecto", color: "primary" }],
      }

    case "PROJECT_USER_ADDED":
      return {
        title: "Agregó un usuario al proyecto",
        detail: detalle,
        badges: [{ text: "Usuario", color: "success" }],
      }

    case "PROJECT_USER_UPDATED":
      return {
        title: "Actualizó un usuario del proyecto",
        detail: detalle,
        badges: [{ text: "Edición", color: "warning" }],
      }

    case "CREACION_TAREA":
      return {
        title: "Creó una tarea",
        detail: detalle || String(item.valor_nuevo || ""),
        badges: [{ text: "Tarea", color: "info" }],
      }

    case "TASK_USER_UPDATED":
      return {
        title: "Actualizó un usuario de la tarea",
        detail: detalle,
        badges: [{ text: "Usuario tarea", color: "info" }],
      }

    case "UPDATE_STATUS":
    case "CHANGE_STATUS":
      return {
        title: "Cambió el estado",
        detail: detalle || `De ${String(prev || "—")} a ${String(next || "—")}`,
        badges: [{ text: "Estado", color: "success" }],
      }

    default:
      return {
        title: accion || "Actividad",
        detail: detalle || String(item.valor_nuevo || ""),
        badges: accion ? [{ text: accion, color: "primary" }] : [],
      }
  }
}

const normalizedActivities = computed<NormalizedActivity[]>(() => {
  return (props.activities || []).map((item) => {
    const userName = fullNameFromUser(item.user)
    const avatar = avatarFromUser(item.user)
    const info = humanizeAction(item)

    return {
      id: item.id,
      userName,
      initial: initialFromName(userName),
      avatar,
      timeLabel: formatTime(item.created_at),
      dateKey: getDateKey(item.created_at),
      dateLabel: formatDateLabel(item.created_at),
      title: info.title,
      detail: info.detail,
      badges: info.badges,
      raw: item,
    }
  })
})

const groupedActivities = computed<GroupedActivity[]>(() => {
  const groups: Record<string, GroupedActivity> = {}

  for (const item of normalizedActivities.value) {
    if (!groups[item.dateKey]) {
      groups[item.dateKey] = {
        key: item.dateKey,
        label: item.dateLabel,
        items: [],
      }
    }

    groups[item.dateKey].items.push(item)
  }

  return Object.values(groups)
})

const copyText = async (item: NormalizedActivity) => {
  const text = [item.userName, item.title, item.detail, item.timeLabel]
      .filter(Boolean)
      .join(" • ")

  try {
    await navigator.clipboard.writeText(text)
  } catch {}
}
</script>

<style scoped>
.activity-feed {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.date-chip-wrap {
  display: flex;
  justify-content: center;
  margin: 4px 0 6px;
}

.date-chip {
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.83rem;
  font-weight: 700;
  color: #5b6470;
  background: rgba(255, 255, 255, 0.65);
  border: 1px solid rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(4px);
}

.activity-item {
  position: relative;
  display: flex;
  gap: 14px;
  padding: 14px 120px 14px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.35);
  transition: background-color 0.18s ease;
}

.activity-item:hover {
  background: rgba(255, 255, 255, 0.52);
}

.activity-avatar {
  width: 46px;
  height: 46px;
  min-width: 46px;
  border-radius: 10px;
  overflow: hidden;
  background: #1e5aa8;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.35rem;
  font-weight: 700;
}

.activity-body {
  flex: 1;
  min-width: 0;
}

.activity-actions {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 6px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
  opacity: 0;
  pointer-events: none;
  transform: translateY(-4px);
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.activity-actions.visible {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.activity-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.activity-user {
  font-size: 1rem;
  font-weight: 800;
  color: #2f3743;
}

.activity-time {
  font-size: 0.92rem;
  color: #6b7280;
}

.activity-title {
  margin-top: 10px;
  font-size: 1rem;
  color: #374151;
  line-height: 1.45;
}

.activity-detail {
  margin-top: 6px;
  font-size: 0.96rem;
  color: #4b5563;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.activity-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.activity-empty {
  padding: 18px 8px;
  color: #6b7280;
  text-align: center;
}
</style>
