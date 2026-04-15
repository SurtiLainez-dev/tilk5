<template>
  <v-card rounded="sm" elevation="0" class="task-form-card">
    <v-card-text class="pa-0">
      <div class="task-form-shell">
        <!-- HEADER PRINCIPAL -->
        <section class="task-section task-section-main">
          <div class="task-section-icon">
            <v-icon size="22">mdi-clipboard-text-outline</v-icon>
          </div>

          <div class="task-section-content">
            <v-text-field
                v-model="form.titulo"
                label="Agregar título"
                variant="underlined"
                density="comfortable"
                hide-details
                class="title-input"
            />

            <v-textarea
                v-model="form.detalle"
                label="Detalle de la tarea"
                variant="underlined"
                rows="3"
                auto-grow
                clearable
                hide-details
                class="mt-2"
            />
          </div>
        </section>

        <!-- PARTICIPANTES -->
        <section class="task-section">
          <div class="task-section-icon">
            <v-icon size="22">mdi-account-group-outline</v-icon>
          </div>

          <div class="task-section-content">
            <v-row>
              <v-col cols="12" md="6">
                <v-autocomplete
                    v-model="form.requested_by_user_id"
                    :items="Usuarios"
                    item-title="nombre_completo"
                    item-value="id"
                    label="Solicitado por"
                    variant="underlined"
                    density="comfortable"
                    clearable
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-autocomplete
                    v-model="form.assigned_to_user_id"
                    :items="Usuarios"
                    item-title="nombre_completo"
                    item-value="id"
                    label="Asignado a"
                    variant="underlined"
                    density="comfortable"
                    clearable
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-autocomplete
                    v-model="form.auditor_id"
                    :items="Usuarios"
                    item-title="nombre_completo"
                    item-value="id"
                    label="Auditor"
                    variant="underlined"
                    density="comfortable"
                    clearable
                    hide-details
                />
              </v-col>
            </v-row>
          </div>
        </section>

        <!-- FECHAS -->
        <section class="task-section">
          <div class="task-section-icon">
            <v-icon size="22">mdi-clock-outline</v-icon>
          </div>

          <div class="task-section-content">
            <v-row>
              <v-col cols="12" md="3">
                <v-text-field
                    v-model="form.fecha_inicio"
                    label="Fecha inicio"
                    type="date"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="3">
                <v-text-field
                    v-model="form.fecha_limite"
                    label="Fecha límite"
                    type="date"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>
            </v-row>
          </div>
        </section>

        <!-- CLASIFICACIÓN -->
        <section class="task-section">
          <div class="task-section-icon">
            <v-icon size="22">mdi-shape-outline</v-icon>
          </div>

          <div class="task-section-content">
            <v-row>
              <v-col cols="12" md="3">
                <v-autocomplete
                    v-model="form.t_k_task_type_id"
                    :items="Types"
                    item-title="nombre"
                    item-value="id"
                    label="Tipo"
                    variant="underlined"
                    density="comfortable"
                    clearable
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="3">
                <v-autocomplete
                    v-model="form.t_k_task_category_id"
                    :items="Categories"
                    item-title="nombre"
                    item-value="id"
                    label="Categoría"
                    variant="underlined"
                    density="comfortable"
                    clearable
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="3">
                <v-autocomplete
                    v-model="form.t_k_task_priority_id"
                    :items="Priorities"
                    item-title="nombre"
                    item-value="id"
                    label="Prioridad"
                    variant="underlined"
                    density="comfortable"
                    clearable
                    hide-details
                />
              </v-col>
            </v-row>
          </div>
        </section>

        <!-- OPCIONES -->
        <section class="task-section">
          <div class="task-section-icon">
            <v-icon size="22">mdi-tune-variant</v-icon>
          </div>

          <div class="task-section-content">
            <div class="option-grid">
              <v-switch v-model="form.es_recordatorio" color="primary" label="Es recordatorio" hide-details inset />
              <v-switch v-model="form.es_recurrente" color="primary" label="Es recurrente" hide-details inset />
              <v-switch v-model="form.es_checklist" color="primary" label="Usa checklist" hide-details inset />
              <v-switch v-model="form.es_privada" color="primary" label="Es privada" hide-details inset />
              <v-switch v-model="form.es_plantilla" color="primary" label="Es plantilla" hide-details inset />
              <v-switch v-model="form.es_instancia_recurrente" color="primary" label="Instancia recurrente" hide-details inset />
            </div>
          </div>
        </section>

        <!-- PLANTILLA / PROGRAMACIÓN -->
        <section class="task-section">
          <div class="task-section-icon">
            <v-icon size="22">mdi-calendar-sync-outline</v-icon>
          </div>

          <div class="task-section-content">
            <v-row>
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="form.fecha_programada"
                    label="Fecha programada"
                    type="date"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>
            </v-row>
          </div>
        </section>

        <!-- FOOTER -->
        <section class="task-footer">
          <div class="d-flex flex-wrap justify-end ga-3 w-100">
<!--            <div class="text-caption text-medium-emphasis">-->
<!--              Código: {{ form.cod || "Se generará automáticamente" }}-->
<!--            </div>-->

            <div class=" ga-2">
              <v-btn
                  variant="text"
                  @click="resetForm"
              >
                Limpiar
              </v-btn>

              <v-btn
                  color="primary"
                  variant="flat"
                  :loading="saving"
                  @click="emitSave"
              >
                Guardar tarea
              </v-btn>
            </div>
          </div>
        </section>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue"

type BasicItem = {
  id: number | string
  nombre?: string
  titulo?: string
  color?: string | null
}

type UserItem = {
  id: number | string
  nombres?: string
  apellidos?: string
  nombre?: string
  name?: string
  email?: string
  nombre_completo?: string
}

type TaskFormType = {
  id?: number | null
  uuid?: string | null
  cod?: string | null

  project_id?: number | null
  auditor_id?: number | null
  created_by_user_id?: number | null
  assigned_to_user_id?: number | null
  requested_by_user_id?: number | null
  closed_by_user_id?: number | null

  t_k_task_type_id?: number | null
  t_k_task_category_id?: number | null
  t_k_task_status_id?: number | null
  t_k_task_priority_id?: number | null

  titulo?: string | null
  detalle?: string | null

  fecha_inicio?: string | null
  fecha_limite?: string | null
  fecha_resolucion?: string | null
  fecha_cierre?: string | null

  porcentaje_avance?: number | string | null
  hora_estimada_min?: number | string | null
  hora_real_min?: number | string | null

  es_ticket?: boolean | number
  es_recordatorio?: boolean | number
  es_recurrente?: boolean | number
  es_checklist?: boolean | number
  es_privada?: boolean | number

  es_plantilla?: boolean | number
  template_task_id?: number | null
  fecha_programada?: string | null
  es_instancia_recurrente?: boolean | number

  relacion_tabla?: string | null
  relacion_id?: number | string | null

  comentario_cierre?: string | null
  comentario_auditor?: string | null
  motivo_cierre?: string | null
}

const props = defineProps<{
  task?: TaskFormType | null
  users?: UserItem[]
  projects?: BasicItem[]
  types?: BasicItem[]
  categories?: BasicItem[]
  statuses?: BasicItem[]
  priorities?: BasicItem[]
  templateTasks?: BasicItem[]
  saving?: boolean
}>()

const emit = defineEmits<{
  (e: "save", payload: TaskFormType): void
  (e: "change", payload: TaskFormType): void
}>()

const MotivosCierre = ref([
  { label: "Exitoso", value: "exitoso" },
  { label: "Prolongado", value: "prolongado" },
  { label: "Fallido", value: "fallido" },
  { label: "Otro", value: "otro" },
])

const Usuarios = computed(() => {
  return (props.users || []).map((item) => ({
    ...item,
    nombre_completo:
        item.nombre_completo ||
        [item.nombres, item.apellidos].filter(Boolean).join(" ").trim() ||
        item.nombre ||
        item.name ||
        item.email ||
        `Usuario ${item.id}`,
  }))
})

const Projects = computed(() => props.projects || [])
const Types = computed(() => props.types || [])
const Categories = computed(() => props.categories || [])
const Statuses = computed(() => props.statuses || [])
const Priorities = computed(() => props.priorities || [])
const TemplateTasks = computed(() => props.templateTasks || [])

const form = reactive<TaskFormType>({
  id: null,
  uuid: null,
  cod: null,

  project_id: null,
  auditor_id: null,
  created_by_user_id: null,
  assigned_to_user_id: null,
  requested_by_user_id: null,
  closed_by_user_id: null,

  t_k_task_type_id: null,
  t_k_task_category_id: null,
  t_k_task_status_id: null,
  t_k_task_priority_id: null,

  titulo: null,
  detalle: null,

  fecha_inicio: null,
  fecha_limite: null,
  fecha_resolucion: null,
  fecha_cierre: null,

  porcentaje_avance: 0,
  hora_estimada_min: 0,
  hora_real_min: 0,

  es_ticket: false,
  es_recordatorio: false,
  es_recurrente: false,
  es_checklist: false,
  es_privada: false,

  es_plantilla: false,
  template_task_id: null,
  fecha_programada: null,
  es_instancia_recurrente: false,

  relacion_tabla: null,
  relacion_id: null,

  comentario_cierre: null,
  comentario_auditor: null,
  motivo_cierre: null,
})

const hydrateForm = () => {
  const task = props.task || {}

  form.id = task.id ?? null
  form.uuid = task.uuid ?? null
  form.cod = task.cod ?? null

  form.project_id = task.project_id ?? null
  form.auditor_id = task.auditor_id ?? null
  form.created_by_user_id = task.created_by_user_id ?? null
  form.assigned_to_user_id = task.assigned_to_user_id ?? null
  form.requested_by_user_id = task.requested_by_user_id ?? null
  form.closed_by_user_id = task.closed_by_user_id ?? null

  form.t_k_task_type_id = task.t_k_task_type_id ?? null
  form.t_k_task_category_id = task.t_k_task_category_id ?? null
  form.t_k_task_status_id = task.t_k_task_status_id ?? null
  form.t_k_task_priority_id = task.t_k_task_priority_id ?? null

  form.titulo = task.titulo ?? null
  form.detalle = task.detalle ?? null

  form.fecha_inicio = task.fecha_inicio ?? null
  form.fecha_limite = task.fecha_limite ?? null
  form.fecha_resolucion = task.fecha_resolucion ?? null
  form.fecha_cierre = task.fecha_cierre ?? null

  form.porcentaje_avance = task.porcentaje_avance ?? 0
  form.hora_estimada_min = task.hora_estimada_min ?? 0
  form.hora_real_min = task.hora_real_min ?? 0

  form.es_ticket = !!task.es_ticket
  form.es_recordatorio = !!task.es_recordatorio
  form.es_recurrente = !!task.es_recurrente
  form.es_checklist = !!task.es_checklist
  form.es_privada = !!task.es_privada

  form.es_plantilla = !!task.es_plantilla
  form.template_task_id = task.template_task_id ?? null
  form.fecha_programada = task.fecha_programada ?? null
  form.es_instancia_recurrente = !!task.es_instancia_recurrente

  form.relacion_tabla = task.relacion_tabla ?? null
  form.relacion_id = task.relacion_id ?? null

  form.comentario_cierre = task.comentario_cierre ?? null
  form.comentario_auditor = task.comentario_auditor ?? null
  form.motivo_cierre = task.motivo_cierre ?? null
}

watch(
    () => props.task,
    () => {
      hydrateForm()
    },
    { immediate: true, deep: true }
)

watch(
    form,
    () => {
      emit("change", { ...form })
    },
    { deep: true }
)

const resetForm = () => {
  form.project_id = null
  form.auditor_id = null
  form.created_by_user_id = null
  form.assigned_to_user_id = null
  form.requested_by_user_id = null
  form.closed_by_user_id = null

  form.t_k_task_type_id = null
  form.t_k_task_category_id = null
  form.t_k_task_status_id = null
  form.t_k_task_priority_id = null

  form.titulo = null
  form.detalle = null

  form.fecha_inicio = null
  form.fecha_limite = null
  form.fecha_resolucion = null
  form.fecha_cierre = null

  form.porcentaje_avance = 0
  form.hora_estimada_min = 0
  form.hora_real_min = 0

  form.es_ticket = false
  form.es_recordatorio = false
  form.es_recurrente = false
  form.es_checklist = false
  form.es_privada = false

  form.es_plantilla = false
  form.template_task_id = null
  form.fecha_programada = null
  form.es_instancia_recurrente = false

  form.relacion_tabla = null
  form.relacion_id = null

  form.comentario_cierre = null
  form.comentario_auditor = null
  form.motivo_cierre = null
}

const emitSave = () => {
  emit("save", { ...form })
}
</script>

<style scoped>
.task-form-card {
  border: 1px solid rgba(20, 20, 20, 0.08);
  background: #ffffff;
}

.task-form-shell {
  display: flex;
  flex-direction: column;
}

.task-section {
  display: grid;
  grid-template-columns: 52px 1fr;
  gap: 16px;
  padding: 22px 24px;
  border-bottom: 1px solid rgba(20, 20, 20, 0.08);
}

.task-section-main {
  padding-top: 26px;
}

.task-section-icon {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 6px;
  color: rgba(40, 40, 40, 0.72);
}

.task-section-content {
  min-width: 0;
}

.task-footer {
  padding: 18px 24px;
  background: linear-gradient(to bottom, rgba(245, 247, 250, 0.7), #fff);
}

.title-input :deep(input) {
  font-size: 32px;
  font-weight: 500;
  line-height: 1.2;
}

.option-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(180px, 1fr));
  gap: 12px 24px;
  padding-top: 4px;
}

:deep(.v-field--variant-underlined .v-field__input) {
  min-height: 44px;
}

:deep(.v-label.v-field-label) {
  color: rgba(40, 40, 40, 0.7);
}

@media (max-width: 960px) {
  .task-section {
    grid-template-columns: 1fr;
    gap: 10px;
    padding: 18px 16px;
  }

  .task-section-icon {
    justify-content: flex-start;
    padding-top: 0;
  }

  .title-input :deep(input) {
    font-size: 24px;
  }

  .option-grid {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .task-footer {
    padding: 16px;
  }
}
</style>
