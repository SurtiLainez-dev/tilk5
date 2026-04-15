<template>
  <div class="project-comments-wrap">
    <div class="comments-title">Sección de comentarios</div>

    <!-- NUEVO COMENTARIO -->
    <v-card class="comment-editor-card" elevation="0">
      <v-card-text>
        <v-textarea
            v-model="draft"
            label="Escribe un comentario"
            variant="outlined"
            auto-grow
            rows="3"
            hide-details="auto"
            class="mb-3"
        />

        <div class="comment-editor-actions">
          <v-spacer />

          <v-btn
              color="primary"
              :loading="sending"
              :disabled="!draft.trim()"
              @click="sendRootComment"
          >
            Comentar
          </v-btn>
        </div>
      </v-card-text>
    </v-card>

    <!-- LISTA -->
    <div class="comments-list">
      <ProjectCommentItem
          v-for="item in mergedComments"
          :key="item.local_key || item.id"
          :comment="item"
          @reply="emitReply"
      />
    </div>

    <div v-if="!mergedComments.length" class="empty-box">
      No hay comentarios en este proyecto.
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import ProjectCommentItem from "~/components/tasks/chat/project/ProjectCommentItem.vue";
import {TKTaskCommentType} from "@apptypes/tk/TKType";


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

const backendComments = computed(() => normalizeTree(props.comments || []))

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
}

.comments-title {
  font-size: 1.1rem;
  font-weight: 800;
  color: #2f3743;
  margin-bottom: 14px;
}

.comment-editor-card {
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.58);
  margin-bottom: 16px;
}

.comment-editor-actions {
  display: flex;
  align-items: center;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty-box {
  border: 1px dashed rgba(0, 0, 0, 0.14);
  border-radius: 14px;
  padding: 20px;
  text-align: center;
  color: #6b7280;
  background: rgba(255, 255, 255, 0.45);
}
</style>
