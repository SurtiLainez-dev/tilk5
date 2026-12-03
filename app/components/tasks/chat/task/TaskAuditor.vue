<template>
  <v-card rounded="xl" elevation="0" class="border-sm">
    <v-card-text class="pa-4 pa-md-5">
      <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-5">
        <div>
          <div class="text-h6 font-weight-bold">Auditoría de cierre</div>
          <div class="text-caption text-medium-emphasis">
            Cierre completo y validación final de la tarea
          </div>
        </div>

        <v-chip
            :color="canAudit ? 'primary' : 'grey'"
            variant="tonal"
            size="small"
        >
          {{ canAudit ? 'Auditor autorizado' : 'Sin permisos de auditoría' }}
        </v-chip>
      </div>

      <v-alert
          v-if="!canAudit"
          type="warning"
          variant="tonal"
          class="mb-4"
      >
        Solo el auditor asignado puede cerrar completamente esta tarea.
      </v-alert>

      <v-row>
        <v-col cols="12" md="6">
          <v-select
              v-model="form.motivo_cierre"
              :items="motivosCierre"
              item-title="label"
              item-value="value"
              label="Motivo de cierre"
              variant="outlined"
              density="comfortable"
              clearable
              :disabled="!canAudit || saving"
          />
        </v-col>

        <v-col cols="12" md="6">
          <div class="h-100 d-flex align-center">
            <v-checkbox
                v-model="form.confirmado"
                label="Confirmo que la tarea fue auditada y puede cerrarse"
                density="comfortable"
                hide-details
                :disabled="!canAudit || saving"
            />
          </div>
        </v-col>

        <v-col cols="12">
          <v-textarea
              v-model="form.comentario_auditor"
              label="Comentario del auditor"
              variant="outlined"
              density="comfortable"
              rows="4"
              auto-grow
              clearable
              :disabled="!canAudit || saving"
          />
        </v-col>

        <v-col cols="12">
          <v-textarea
              disabled
              v-model="form.comentario_cierre"
              label="Comentario de cierre"
              variant="outlined"
              density="comfortable"
              rows="4"
              auto-grow
              clearable
              :disabled="!canAudit || saving"
          />
        </v-col>
      </v-row>

      <v-divider class="my-5" />

      <div class="d-flex justify-end">
        <v-btn
            color="error"
            variant="flat"
            :loading="saving"
            :disabled="!canClose"
            @click="cerrarTarea"
        >
          Cerrar tarea completamente
        </v-btn>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { useTKStore } from '~/store/tk/tk.store'
import { computed, reactive, ref, watch } from "vue"
import type { TKTaskType } from "@apptypes/tk/TKType"
import { useNuxtApp } from "#app"

const props = defineProps<{
  task: TKTaskType
  currentUserId: number | string
}>()

const emit = defineEmits<{
  (e: "closed", payload: any): void
}>()

const { $api } = useNuxtApp()
const { refrescarTareaActual } = useTKStore()

const saving = ref(false)

const motivosCierre = ref([
  { label: "Exitoso", value: "exitoso" },
  { label: "Prolongado", value: "prolongado" },
  { label: "Fallido", value: "fallido" },
  { label: "Otro", value: "otro" },
])

const form = reactive<{
  motivo_cierre: string | null
  comentario_auditor: string | null
  comentario_cierre: string | null
  confirmado: boolean
}>({
  motivo_cierre: null,
  comentario_auditor: null,
  comentario_cierre: null,
  confirmado: false,
})

const canAudit = computed(() => {
  return Number(props.task?.auditor_id) === Number(props.currentUserId)
})

const canClose = computed(() => {
  return (
      canAudit.value &&
      !!form.motivo_cierre &&
      !!String(form.comentario_auditor || "").trim() &&
      !!form.confirmado &&
      !saving.value
  )
})

const hydrateForm = () => {
  form.motivo_cierre = props.task?.motivo_cierre || null
  form.comentario_auditor = props.task?.comentario_auditor || null
  form.comentario_cierre = props.task?.comentario_cierre || null
  form.confirmado = false
}

watch(
    () => props.task,
    () => {
      hydrateForm()
    },
    { immediate: true, deep: true }
)

const cerrarTarea = async () => {
  if (!props.task?.id) return
  if (!canClose.value) return

  try {
    saving.value = true
    const tareaId = props.task.id

    const res = await $api.post("/tk/tasks/close", {
      task_id: tareaId,
      motivo_cierre: form.motivo_cierre,
      comentario_auditor: form.comentario_auditor,
      comentario_cierre: form.comentario_cierre,
    })

    await refrescarTareaActual(tareaId)
    emit("closed", res.data?.data || res.data)
  } catch (e) {
    console.error(e)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.border-sm {
  border: 1px solid rgba(120, 120, 120, 0.12);
}
</style>
