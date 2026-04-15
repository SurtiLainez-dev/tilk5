<template>
  <div class="comment-node" :class="{ temp: comment.is_temp }">
    <div class="comment-row">
      <div class="comment-avatar">
        {{ initials(userName) }}
      </div>

      <div class="comment-body">
        <div class="comment-head">
          <div class="comment-user">{{ userName }}</div>
          <div class="comment-time">
            {{ formatDateTime(comment.created_at) }}
            <span v-if="comment.editado" class="edited-text">· editado</span>
          </div>
        </div>

        <div class="comment-text">
          {{ comment.comentario }}
        </div>

        <div class="comment-actions">
          <v-btn
              size="x-small"
              variant="text"
              @click="showReply = !showReply"
          >
            Responder
          </v-btn>
        </div>

        <div v-if="showReply" class="reply-box">
          <v-textarea
              v-model="replyDraft"
              label="Responder comentario"
              variant="outlined"
              auto-grow
              rows="2"
              hide-details="auto"
              class="mb-2"
          />

          <div class="reply-actions">
            <v-btn
                size="small"
                variant="text"
                @click="showReply = false"
            >
              Cancelar
            </v-btn>

            <v-btn
                size="small"
                color="primary"
                :disabled="!replyDraft.trim() || !comment.id"
                @click="sendReply"
            >
              Enviar
            </v-btn>
          </div>
        </div>

        <div v-if="comment.children?.length" class="comment-children">
          <ProjectCommentItem
              v-for="child in comment.children"
              :key="child.local_key || child.id"
              :comment="child"
              @reply="$emit('reply', $event)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import {TKTaskCommentType} from "@apptypes/tk/TKType";

type CommentUser = {
  id: number
  name?: string
  usuario?: string
  email?: string
  colaborador?: {
    nombres?: string
    apellidos?: string
  }
}

type ProjectComment = {
  id?: number
  local_key?: string
  comentario: string
  parent_id?: number | null
  created_at?: string | null
  editado?: boolean
  user?: CommentUser
  children?: ProjectComment[]
  is_temp?: boolean
}

const props = defineProps<{
  comment: TKTaskCommentType
}>()

const emit = defineEmits<{
  (e: "reply", payload: {
    comentario: string
    parent_id: number
    temp_key: string
  }): void
}>()

const showReply = ref(false)
const replyDraft = ref("")

const userName = computed(() => {
  const user = props.comment.user
  if (!user) return "Enviando..."

  const col = user.colaborador
  if (col?.nombres || col?.apellidos) {
    return [col?.nombres, col?.apellidos].filter(Boolean).join(" ")
  }

  return user.name || user.usuario || user.email || "Usuario"
})

const initials = (name: string) => {
  const parts = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)

  if (!parts.length) return "U"
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()

  return (parts[0][0] + parts[1][0]).toUpperCase()
}

const formatDateTime = (value?: string | null) => {
  if (!value) return "Ahora"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "Ahora"

  return d.toLocaleString("es-HN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const sendReply = () => {
  const text = replyDraft.value.trim()
  if (!text || !props.comment.id) return

  emit("reply", {
    comentario: text,
    parent_id: props.comment.id,
    temp_key: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  })

  replyDraft.value = ""
  showReply.value = false
}
</script>

<style scoped>
.comment-node {
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.56);
  padding: 14px;
}

.comment-node.temp {
  opacity: 0.55;
}

.comment-row {
  display: flex;
  gap: 12px;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  min-width: 40px;
  border-radius: 999px;
  background: #334155;
  color: #fff;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-head {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.comment-user {
  font-size: 0.95rem;
  font-weight: 800;
  color: #253140;
}

.comment-time {
  font-size: 0.82rem;
  color: #6b7280;
}

.edited-text {
  color: #94a3b8;
}

.comment-text {
  margin-top: 8px;
  color: #475569;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}

.comment-actions {
  margin-top: 8px;
}

.reply-box {
  margin-top: 10px;
}

.reply-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.comment-children {
  margin-top: 12px;
  padding-left: 18px;
  border-left: 2px solid rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
