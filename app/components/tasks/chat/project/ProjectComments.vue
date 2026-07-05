<template>
  <div class="project-comments-wrap">
    <div class="comments-header">
      <div>
        <div class="comments-kicker">Actividad</div>
        <h3>Comentarios</h3>
        <p>{{ mergedComments.length }} comentario{{ mergedComments.length === 1 ? '' : 's' }}</p>
      </div>
    </div>

    <v-card class="comment-editor-card" elevation="0">
      <v-card-text class="editor-body">
        <v-textarea
            v-model="draft"
            placeholder="Escribe un comentario o actualización de la tarea..."
            variant="plain"
            auto-grow
            rows="3"
            hide-details="auto"
            class="comment-textarea"
        />

        <div class="comment-editor-actions">
          <div class="editor-hint">
            <v-icon size="15">mdi-message-text-outline</v-icon>
            Comenta avances, instrucciones o cambios importantes.
          </div>

          <v-btn
              color="primary"
              :loading="sending"
              :disabled="!draft.trim()"
              rounded="xl"
              @click="sendRootComment"
          >
            Comentar
          </v-btn>
        </div>
      </v-card-text>
    </v-card>

    <div v-if="mergedComments.length" class="comments-list">
      <ProjectCommentItem
          v-for="item in mergedComments"
          :key="item.local_key || item.id"
          :comment="item"
          @reply="emitReply"
      />
    </div>

    <div v-else class="empty-box">
      <v-icon size="34">mdi-comment-outline</v-icon>
      <strong>No hay comentarios todavía</strong>
      <span>Cuando alguien escriba una actualización aparecerá aquí.</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import ProjectCommentItem from "~/components/tasks/chat/project/ProjectCommentItem.vue"
import { TKTaskCommentType } from "@apptypes/tk/TKType"

const props = defineProps<{
  comments: TKTaskCommentType[]
}>()

const emit = defineEmits<{
  (e: "save-comment", payload: {
    comentario: string
    parent_id: number | null
    temp_key: string
  }): void
}>()

const draft = ref("")
const sending = ref(false)
const tempComments = ref<TKTaskCommentType[]>([])

const normalizeTree = (items: TKTaskCommentType[]) => {
  const map = new Map<number, TKTaskCommentType>()
  const roots: TKTaskCommentType[] = []

  const clones = (items || []).map((item) => ({
    ...item,
    children: [],
  }))

  clones.forEach((item) => {
    if (item.id) map.set(item.id, item)
  })

  clones.forEach((item) => {
    if (item.parent_id && map.has(item.parent_id)) {
      map.get(item.parent_id)!.children!.push(item)
    } else {
      roots.push(item)
    }
  })

  return roots
}

const mergedComments = computed(() => {
  const realTexts = new Set(
      (props.comments || []).map((x) => `${x.parent_id || 0}::${(x.comentario || "").trim()}`)
  )

  const filteredTemps = tempComments.value.filter((x) => {
    const key = `${x.parent_id || 0}::${(x.comentario || "").trim()}`
    return !realTexts.has(key)
  })

  return normalizeTree([...(props.comments || []), ...filteredTemps])
})

const sendRootComment = async () => {
  const text = draft.value.trim()
  if (!text) return

  const tempKey = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  tempComments.value.unshift({
    local_key: tempKey,
    comentario: text,
    parent_id: null,
    tipo: "COMENTARIO",
    interno: false,
    editado: false,
    created_at: new Date().toISOString(),
    is_temp: true,
    user: undefined,
    children: [],
  })

  emit("save-comment", {
    comentario: text,
    parent_id: null,
    temp_key: tempKey,
  })

  draft.value = ""
}

const emitReply = (payload: { comentario: string; parent_id: number; temp_key: string }) => {
  tempComments.value.push({
    local_key: payload.temp_key,
    comentario: payload.comentario,
    parent_id: payload.parent_id,
    tipo: "RESPUESTA",
    interno: false,
    editado: false,
    created_at: new Date().toISOString(),
    is_temp: true,
    user: undefined,
    children: [],
  })

  emit("save-comment", payload)
}
</script>

<style scoped>
.project-comments-wrap {
  width: 100%;
  padding: 4px 0 22px;
}

.comments-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.comments-kicker {
  color: #0ea5e9;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .12em;
  text-transform: uppercase;
  margin-bottom: 4px;
}

.comments-header h3 {
  margin: 0;
  color: #172033;
  font-size: 1.35rem;
  font-weight: 950;
  line-height: 1.1;
}

.comments-header p {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 13px;
  font-weight: 700;
}

.comment-editor-card {
  border-radius: 24px;
  border: 1px solid rgba(15, 23, 42, .08);
  background: linear-gradient(180deg, #ffffff, #fbfdff);
  box-shadow: 0 16px 42px rgba(15, 23, 42, .06);
  margin-bottom: 18px;
  overflow: hidden;
}

.editor-body {
  padding: 16px !important;
}

.comment-textarea {
  border: 1px solid rgba(15, 23, 42, .10);
  border-radius: 18px;
  background: #f8fafc;
  padding: 4px 14px;
}

.comment-textarea :deep(textarea) {
  color: #1e293b;
  font-size: 14px;
  line-height: 1.6;
  font-weight: 600;
}

.comment-editor-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 12px;
}

.editor-hint {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.empty-box {
  border: 1px dashed rgba(15, 23, 42, .18);
  border-radius: 22px;
  padding: 34px 18px;
  text-align: center;
  color: #64748b;
  background: rgba(255, 255, 255, .60);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-weight: 700;
}

.empty-box strong {
  color: #172033;
  font-size: 15px;
}

.empty-box span {
  font-size: 13px;
}

/* 1920 / PC grande */
@media (min-width: 1700px) {
  .project-comments-wrap {
    padding-inline: 4px;
  }

  .comment-editor-card {
    border-radius: 26px;
  }

  .comments-list {
    gap: 16px;
  }
}

/* 1600 / laptop normal */
@media (max-width: 1600px) {
  .comments-header h3 {
    font-size: 1.22rem;
  }

  .comment-editor-card {
    border-radius: 22px;
    margin-bottom: 16px;
  }

  .editor-body {
    padding: 14px !important;
  }

  .comment-textarea :deep(textarea) {
    font-size: 13px;
  }

  .comments-list {
    gap: 12px;
  }
}

/* 1366x768 / laptop pequeña */
@media (max-width: 1400px) {
  .project-comments-wrap {
    padding-bottom: 14px;
  }

  .comments-header {
    margin-bottom: 10px;
  }

  .comments-kicker {
    font-size: 10px;
    margin-bottom: 2px;
  }

  .comments-header h3 {
    font-size: 1.05rem;
  }

  .comments-header p {
    font-size: 11.5px;
    margin-top: 3px;
  }

  .comment-editor-card {
    border-radius: 18px;
    margin-bottom: 12px;
  }

  .editor-body {
    padding: 12px !important;
  }

  .comment-textarea {
    border-radius: 15px;
    padding: 2px 12px;
  }

  .comment-textarea :deep(textarea) {
    font-size: 12px;
    line-height: 1.45;
    min-height: 68px;
  }

  .comment-editor-actions {
    margin-top: 9px;
  }

  .editor-hint {
    font-size: 10.5px;
  }

  .comment-editor-actions :deep(.v-btn) {
    height: 32px !important;
    font-size: 10.5px !important;
    padding: 0 14px !important;
  }

  .comments-list {
    gap: 10px;
  }
}

/* tablet */
@media (max-width: 900px) {
  .comments-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .comment-editor-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .comment-editor-actions :deep(.v-btn) {
    width: 100%;
  }

  .editor-hint {
    justify-content: center;
    text-align: center;
  }
}

/* móvil */
@media (max-width: 600px) {
  .project-comments-wrap {
    padding-bottom: 10px;
  }

  .comments-header h3 {
    font-size: 1rem;
  }

  .comments-header p {
    font-size: 11px;
  }

  .comment-editor-card {
    border-radius: 16px;
  }

  .editor-body {
    padding: 10px !important;
  }

  .comment-textarea {
    border-radius: 14px;
  }

  .comment-textarea :deep(textarea) {
    font-size: 12px;
  }

  .editor-hint {
    display: none;
  }

  .empty-box {
    border-radius: 16px;
    padding: 24px 12px;
  }
}
</style>
