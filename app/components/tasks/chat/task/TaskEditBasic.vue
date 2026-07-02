<template>
  <v-card rounded="xl" elevation="0" class="border-sm">
    <v-card-text class="pa-4 pa-md-5">
      <div class="d-flex align-center justify-space-between mb-5">
        <div>
          <div class="text-h6 font-weight-bold">Editar estado</div>
          <div class="text-caption text-medium-emphasis">
            Actualiza status de la tarea
          </div>
        </div>

        <v-btn
            v-if="puedeEditarEstado"
            color="primary"
            variant="flat"
            :loading="saving"
            @click="guardarCambios"
        >
          Guardar Estado
        </v-btn>
      </div>

      <v-row>
        <v-col cols="12">
          <v-chip :color="props.task.status?.color || 'primary'">
            Estado: {{ props.task.status?.nombre }}
          </v-chip>
        </v-col>

        <template v-if="taskCerradaPorUsuario">
          <v-col cols="12">
            <v-alert type="info" variant="tonal" rounded="lg">
              El usuario responsable cerró esta tarea. Ahora debes revisar si se cierra completamente o se devuelve al responsable.
            </v-alert>
          </v-col>

          <v-col cols="12">
            <v-radio-group
                v-model="form.tarea_cerrada"
                label="Decisión del auditor"
                hide-details
            >
              <v-radio
                  label="Tarea cerrada completamente"
                  :value="true"
              />

              <v-radio
                  label="Volver a mandar tarea al usuario responsable"
                  :value="false"
              />
            </v-radio-group>
          </v-col>

          <v-col cols="12">
            <v-textarea
                v-model="form.comentario_auditor"
                label="Comentario del auditor"
                variant="outlined"
                density="comfortable"
                rows="3"
                auto-grow
                clearable
            />
          </v-col>
        </template>

        <template v-else-if="esResponsableDeLaTarea && !taskYaCerradaPorUsuario">
          <v-col cols="12">
            <v-select
                v-model="form.t_k_task_status_id"
                :items="StatusesDisponibles"
                item-title="nombre"
                item-value="id"
                label="Estado"
                variant="outlined"
                density="comfortable"
                clearable
                hide-details
            >
              <template #item="{ props, item }">
                <v-list-item v-bind="props">
                  <template #prepend>
                    <v-avatar
                        size="14"
                        :style="{ backgroundColor: item.raw.color || '#ccc' }"
                    />
                  </template>

                  <v-list-item-subtitle style="font-size: 10px">
                    {{ item.raw.detalle }}
                  </v-list-item-subtitle>
                </v-list-item>
              </template>
            </v-select>
          </v-col>
          <v-col cols="12">
            <v-textarea
                v-model="form.comentario_usuario"
                label="Comentario de cierre"
                placeholder="Describe qué realizaste y por qué consideras que la tarea está lista."
                variant="outlined"
                density="comfortable"
                rows="4"
                auto-grow
                clearable
                :required="requiereComentarioUsuario"
                :rules="[
        v => {
          if (!requiereComentarioUsuario) return true
          return !!v || 'Debes escribir un comentario para cerrar la tarea.'
        }
      ]"
            />

          </v-col>
        </template>

        <template v-else>
          <v-col cols="12">
            <v-alert type="warning" variant="tonal" rounded="lg">
              No puedes editar el estado de esta tarea porque no eres el usuario responsable ni el auditor asignado.
            </v-alert>
          </v-col>
        </template>
      </v-row>
    </v-card-text>

    <v-divider />

    <v-card-text class="pa-4 pa-md-5">
      <div class="d-flex align-center justify-space-between mb-5">
        <div>
          <div class="text-h6 font-weight-bold">Agregar Etiquetas</div>
          <div class="text-caption text-medium-emphasis">
            Agrega etiquetas a la tarea
          </div>
        </div>

        <v-btn
            color="primary"
            variant="flat"
            :loading="savingTags"
            @click="guardarTags"
        >
          Agregar Etiquetas
        </v-btn>
      </div>

      <v-row>
        <v-col cols="12">
          <v-autocomplete
              v-model="form.tag_ids"
              :items="Tags"
              item-title="nombre"
              item-value="id"
              label="Tags"
              variant="outlined"
              density="comfortable"
              chips
              closable-chips
              multiple
              clearable
              hide-details
          >
            <template #chip="{ props, item }">
              <v-chip
                  v-bind="props"
                  size="small"
                  :style="{
                  backgroundColor: item.raw.color || undefined,
                  color: item.raw.color ? '#fff' : undefined
                }"
              >
                {{ item.raw.nombre }}
              </v-chip>
            </template>
          </v-autocomplete>
        </v-col>

        <v-col cols="12">
          <div class="text-caption text-medium-emphasis mb-2">
            Tags seleccionados
          </div>

          <div class="d-flex flex-wrap ga-2">
            <v-tooltip
                v-for="tag in props.task.tag_items || []"
                :key="tag.id"
                location="top"
                :text="tag.tag.detalle"
            >
              <template #activator="{ props: tooltipProps }">
                <v-chip
                    v-bind="tooltipProps"
                    size="small"
                    closable
                    @click:close="removeTag(tag.id)"
                    :style="{
                    backgroundColor: tag.tag.color || undefined,
                    color: tag.tag.color ? '#fff' : undefined
                  }"
                >
                  {{ tag.tag.nombre }}
                </v-chip>
              </template>
            </v-tooltip>

            <span
                v-if="!props.task.tag_items || props.task.tag_items.length === 0"
                class="text-caption text-medium-emphasis"
            >
              No hay tags seleccionados.
            </span>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch, onMounted } from "vue"
import { useTKStore, VistaTaskInboxEnum } from "~/store/tk/tk.store"
import type { TKTaskType, TKStatusType, TKTagType } from "@apptypes/tk/TKType"
import { TKTagService } from "~/services/tk/tag.service"
import { TKStatusService } from "~/services/tk/status.service"

const props = defineProps<{
  task: TKTaskType
}>()

const tkStore = useTKStore()
const { setVistaInbox } = tkStore

const Tags = ref<TKTagType[]>([])
const Statuses = ref<TKStatusType[]>([])

const saving = ref(false)
const savingTags = ref(false)

const { getTagTK, addTagsOnTask, removeTagOnTask } = TKTagService()
const taskYaCerradaPorUsuario = computed(() => {
  const cod = String(props.task?.status?.cod || '').trim().toUpperCase()
  return cod === 'CERRADA_POR_EL_USUARIO'
})
const {
  getStatusTK,
  updateStatusOnTask,
  revisarCierreAuditor,
} = TKStatusService()

const form = reactive({
  t_k_task_status_id: null as number | null,
  tag_ids: [] as number[],
  comentario_usuario: null as string | null,
  comentario_auditor: null as string | null,
  tarea_cerrada: null as boolean | null,
})

const userId = computed(() => {
  if (!process.client) return 0
  return Number(localStorage.getItem("idUser") || 0)
})

const esAuditorDeLaTarea = computed(() => {
  return Number(props.task?.auditor_id || 0) === Number(userId.value)
})

const esResponsableDeLaTarea = computed(() => {
  return Number(userId.value) === Number(props.task.assigned_to_user_id)
})

const taskCerradaPorUsuario = computed(() => {
  const cod = String(props.task?.status?.cod || "").trim().toUpperCase()

  return (
      cod === "CERRADA_POR_EL_USUARIO" &&
      esAuditorDeLaTarea.value
  )
})

const puedeEditarEstado = computed(() => {
  return taskCerradaPorUsuario.value || esResponsableDeLaTarea.value
})

onMounted(async () => {
  const statuses = await getStatusTK()
  const tags = await getTagTK()

  Statuses.value = statuses.data
  Tags.value = tags.data
})

const hydrateForm = () => {
  form.t_k_task_status_id = null
  form.comentario_usuario = null
  form.comentario_auditor = null
  form.tarea_cerrada = null

  form.tag_ids = Array.isArray((props.task as any)?.tags)
      ? (props.task as any).tags.map((x: any) => Number(x.id))
      : []
}
const requiereComentarioUsuario = computed(() => {
  const status = Statuses.value.find(
      x => Number(x.id) === Number(form.t_k_task_status_id)
  )

  if (!status) return false

  return String(status.cod).toUpperCase() === 'CERRADA_POR_EL_USUARIO'
})
watch(
    () => props.task,
    () => hydrateForm(),
    { immediate: true, deep: true }
)

const StatusesDisponibles = computed(() => {
  const bloqueados = [
    "RECIBIDO",
    "ABIERTO",
    "COMPLETADA",
  ]

  return (Statuses.value || []).filter((item: any) => {
    const nombre = String(item?.nombre || "").trim().toUpperCase()
    const cod = String(item?.cod || "").trim().toUpperCase()

    return (
        !bloqueados.includes(nombre) &&
        cod !== "COMPLETADA"
    )
  })
})

const removeTag = async (tagId: number) => {
  await removeTagOnTask(props.task.id, tagId)
}

const guardarCambios = async () => {
  if (!props.task?.id) return
  if (!puedeEditarEstado.value) return


  saving.value = true

  try {
    if (taskCerradaPorUsuario.value) {
      if (form.tarea_cerrada === null) return


      await revisarCierreAuditor(
          props.task.id,
          form.tarea_cerrada,
          form.comentario_auditor
      )

      setVistaInbox(VistaTaskInboxEnum.index)
      return
    }

    if (!esResponsableDeLaTarea.value) return
    if (!form.t_k_task_status_id) return
    if (requiereComentarioUsuario.value && !form.comentario_usuario?.trim()) {
      return
    }


    await updateStatusOnTask(
        props.task.id,
        form.t_k_task_status_id,
        form.comentario_usuario
    )
  } finally {
    saving.value = false
  }
}

const guardarTags = async () => {
  if (form.tag_ids.length === 0) return

  savingTags.value = true

  try {
    await addTagsOnTask(props.task.id, form.tag_ids)
  } finally {
    savingTags.value = false
  }
}
</script>

<style scoped>
.border-sm {
  border: 1px solid rgba(120, 120, 120, 0.12);
}
</style>
