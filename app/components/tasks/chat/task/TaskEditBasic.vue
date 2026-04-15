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
        <v-chip class="ml-3" :color="props.task.status.color">Estado: {{props.task.status.nombre}}</v-chip>
        <v-col cols="12" md="12">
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
                <v-list-item-subtitle style="font-size: 10px">{{ item.raw.detalle }}</v-list-item-subtitle>
              </v-list-item>
            </template>
          </v-select>
        </v-col>

        <v-col cols="12" md="12" v-if="esCierreUsuario">
          <v-textarea
              v-model="form.comentario_cierre"
              label="Comentario de cierre"
              variant="outlined"
              density="comfortable"
              rows="3"
              auto-grow
              clearable
          />
        </v-col>
      </v-row>
    </v-card-text>
    <v-divider></v-divider>

    <v-card-text class="pa-4 pa-md-5">
      <div class="d-flex align-center justify-space-between mb-5">
        <div>
          <div class="text-h6 font-weight-bold">Agregar Etiquetas</div>
          <div class="text-caption text-medium-emphasis">
            Agrega etiquetas la tarea
          </div>
        </div>

        <v-btn
            color="primary"
            variant="flat"
            :loading="saving"
            @click="guardarTags"
        >
          Agregar Etiquetas
        </v-btn>
      </div>

      <v-row>
        <v-col cols="12" md="12">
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
                {{ item.raw.detalle }}
              </v-chip>
            </template>

            <template #item="{ props, item }">
              <v-list-item v-bind="props">
                <template #prepend>
                  <v-avatar
                      size="14"
                      :style="{ backgroundColor: item.raw.color || '#ccc' }"
                  />
                </template>
                <v-list-item-subtitle style="font-size: 11px" v-if="item.raw.detalle">
                  {{ item.raw.detalle }}
                </v-list-item-subtitle>
              </v-list-item>
            </template>
          </v-autocomplete>
        </v-col>

        <v-col cols="12">
          <div class="mt-2">
            <div class="text-caption text-medium-emphasis mb-2">
              Tags seleccionados
            </div>

            <div class="d-flex flex-wrap ga-2">
              <v-tooltip location="top" v-for="tag in task.tag_items" :text="tag.tag.detalle">
                <template v-slot:activator="{ props }">
                  <v-chip
                      v-bind="props"
                      :key="tag.id"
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
                  v-if="task.tag_items.length === 0"
                  class="text-caption text-medium-emphasis"
              >
                No hay tags seleccionados.
              </span>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch, onMounted } from "vue"
import type {
  TKTaskType,
  TKStatusType,
  TKTagType,
} from "@apptypes/tk/TKType"
import { useNuxtApp } from "#app"
import {TKTagService} from "~/services/tk/tag.service";
import {TKStatusService} from "~/services/tk/status.service";

const props = defineProps<{
  task: TKTaskType
}>()

const Tags     = ref<TKTagType[]>([]);
const { $api } = useNuxtApp()
const {getTagTK, addTagsOnTask, removeTagOnTask} = TKTagService();
const {getStatusTK, updateStatusOnTask} = TKStatusService()
const Statuses      = ref<TKStatusType[]>([])

onMounted(async ()=>{
  let statuses = await getStatusTK()
  let tags     = await getTagTK();
  Statuses.value = statuses.data;
  Tags.value     = tags.data;
})
const saving = ref(false)

const form = reactive<{
  t_k_task_status_id: number | null
  tag_ids: number[]
  comentario_cierre: string | null
}>({
  t_k_task_status_id: null,
  tag_ids: [],
  comentario_cierre: null,
})

const hydrateForm = () => {
  form.t_k_task_status_id =  null
  form.tag_ids = Array.isArray(props.task?.tags)
      ? props.task.tags.map((x) => Number(x.id))
      : []
  form.comentario_cierre = props.task?.comentario_cierre || null
}

watch(
    () => props.task,
    () => {
      hydrateForm()
    },
    { immediate: true, deep: true }
)

const StatusesDisponibles = computed(() => {
  const bloqueados = ['RECIBIDO', 'ABIERTO', 'COMPLETADA']

  return (Statuses.value || []).filter((item) => {
    const nombre = String(item?.nombre || '').trim().toUpperCase()
    return !bloqueados.includes(nombre)
  })
})

const esCierreUsuario = computed(() => {
  const status = (Statuses.value || []).find((item) => {
    return Number(item.id) === Number(form.t_k_task_status_id)
  })

  const nombre = String(status?.nombre || '').trim().toUpperCase()

  return nombre === 'CERRADA POR EL USUARIO'
})

const removeTag = async (tagId: number) => {
  await removeTagOnTask(props.task.id, tagId)
}

const guardarCambios = async () => {
  if (!props.task?.id) return

  await updateStatusOnTask(
      props.task.id,
      form.t_k_task_status_id,
      form.comentario_cierre
  );
}
const guardarTags = async ()=>{
  if (form.tag_ids.length === 0) return

  await addTagsOnTask(props.task.id, form.tag_ids)
}
</script>

<style scoped>
.border-sm {
  border: 1px solid rgba(120, 120, 120, 0.12);
}
</style>
