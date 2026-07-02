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

        <!-- FORMULARIO ESPECIAL CUANDO LA TAREA YA VIENE CERRADA POR EL USUARIO -->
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

        <!-- FORMULARIO NORMAL -->
        <template v-else>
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
import { useTKStore, VistaTaskInboxEnum } from '~/store/tk/tk.store'
import type { TKTaskType, TKStatusType, TKTagType } from "@apptypes/tk/TKType"
import { TKTagService } from "~/services/tk/tag.service"
import { TKStatusService } from "~/services/tk/status.service"

const props = defineProps<{
  task: TKTaskType
}>()

const Tags = ref<TKTagType[]>([])
const Statuses = ref<TKStatusType[]>([])
const tkStore = useTKStore();

const {setVistaInbox} = tkStore

const saving = ref(false)
const savingTags = ref(false)

const { getTagTK, addTagsOnTask, removeTagOnTask } = TKTagService()
const {
  getStatusTK,
  updateStatusOnTask,
  revisarCierreAuditor,
} = TKStatusService()

const form = reactive({
  t_k_task_status_id: null as number | null,
  tag_ids: [] as number[],
  comentario_auditor: null as string | null,
  tarea_cerrada: null as boolean | null,
})

onMounted(async () => {
  const statuses = await getStatusTK()
  const tags = await getTagTK()

  Statuses.value = statuses.data
  Tags.value = tags.data
})

const hydrateForm = () => {
  form.t_k_task_status_id = null
  form.comentario_auditor = null
  form.tarea_cerrada = null

  form.tag_ids = Array.isArray(props.task?.tags)
      ? props.task.tags.map((x: any) => Number(x.id))
      : []
}

watch(
    () => props.task,
    () => hydrateForm(),
    { immediate: true, deep: true }
)

const taskCerradaPorUsuario = computed(() => {
  const cod = String(props.task?.status?.cod || '').trim().toUpperCase()
  return cod === 'CERRADA_POR_EL_USUARIO'
})

const StatusesDisponibles = computed(() => {
  const bloqueados = [
    'RECIBIDO',
    'ABIERTO',
    'COMPLETADA',
    'CERRADA POR EL USUARIO',
  ]

  return (Statuses.value || []).filter((item: any) => {
    const nombre = String(item?.nombre || '').trim().toUpperCase()
    return !bloqueados.includes(nombre)
  })
})

const removeTag = async (tagId: number) => {
  await removeTagOnTask(props.task.id, tagId)
}

const guardarCambios = async () => {
  if (!props.task?.id) return

  saving.value = true

  try {
    if (taskCerradaPorUsuario.value) {
      await revisarCierreAuditor(
          props.task.id,
          form.tarea_cerrada,
          form.comentario_auditor
      )

      setVistaInbox(VistaTaskInboxEnum.index)
      return
    }

    if (!form.t_k_task_status_id) return

    await updateStatusOnTask(
        props.task.id,
        form.t_k_task_status_id,
        null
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
