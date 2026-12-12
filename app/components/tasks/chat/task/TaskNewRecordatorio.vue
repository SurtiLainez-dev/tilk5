<template>
  <v-card rounded="sm" elevation="0" class="task-form-card">
    <v-card-text class="pa-0">
      <div class="task-form-shell">
        <!-- HEADER -->
        <section class="task-section task-section-main">
          <div class="task-section-icon">
            <v-icon size="22">mdi-bell-outline</v-icon>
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
                label="Detalle del recordatorio"
                variant="underlined"
                rows="3"
                auto-grow
                clearable
                hide-details
                class="mt-2"
            />
          </div>
        </section>

        <!-- FECHAS -->
        <section class="task-section">
          <div class="task-section-icon">
            <v-icon size="22">mdi-calendar-range-outline</v-icon>
          </div>

          <div class="task-section-content">
            <v-row>
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="form.fecha_inicio"
                    label="Fecha inicio"
                    @update:modelValue="takeSameDate"
                    type="date"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="form.fecha_fin"
                    label="Fecha fin"
                    type="date"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="form.hora_generacion"
                    label="Hora de Honduras"
                    type="time"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>
            </v-row>
          </div>
        </section>

        <!-- SWITCH RECURRENCIA -->
        <section class="task-section">
          <div class="task-section-icon">
            <v-icon size="22">mdi-calendar-sync-outline</v-icon>
          </div>

          <div class="task-section-content">
            <v-switch
                v-model="form.es_recurrente"
                color="primary"
                label="Es recurrente"
                hide-details
                inset
            />
          </div>
        </section>

        <!-- CONFIGURACION RECURRENCIA -->
        <section v-if="form.es_recurrente" class="task-section">
          <div class="task-section-icon">
            <v-icon size="22">mdi-cog-outline</v-icon>
          </div>

          <div class="task-section-content">
            <v-row>
              <v-col cols="12" md="4">
                <v-select
                    v-model="form.frecuencia"
                    :items="Frecuencias"
                    item-title="label"
                    item-value="value"
                    label="Frecuencia"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model.number="form.intervalo"
                    label="Intervalo"
                    type="number"
                    min="1"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="form.hora_vencimiento"
                    label="Hora vencimiento"
                    type="time"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>
            </v-row>

            <!-- SEMANAL / PERSONALIZADO -->
            <template v-if="showDiasSemana">
              <div class="text-subtitle-2 mt-3 mb-3 text-medium-emphasis">
                Días de la semana
              </div>

              <div class="days-grid">
                <v-checkbox
                    v-for="dia in DiasSemana"
                    :key="dia.value"
                    v-model="form.dias_semana"
                    :label="dia.label"
                    :value="dia.value"
                    color="primary"
                    hide-details
                    density="comfortable"
                />
              </div>
            </template>

            <!-- MENSUAL -->
            <v-row v-if="form.frecuencia === 'MENSUAL'" class="mt-2">
              <v-col cols="12" md="4">
                <v-text-field
                    v-model.number="form.dia_mes"
                    label="Día del mes"
                    type="number"
                    min="1"
                    max="31"
                    variant="underlined"
                    density="comfortable"
                    hide-details
                />
              </v-col>
            </v-row>

            <!-- OPCIONES -->
            <div class="option-grid mt-4">


              <v-switch
                  v-model="form.generar_nueva_instancia"
                  color="primary"
                  label="Generar nueva instancia"
                  hide-details
                  inset
              />

              <v-switch
                  v-model="form.activo"
                  color="primary"
                  label="Activo"
                  hide-details
                  inset
              />
            </div>

            <v-textarea
                v-model="form.observacion"
                label="Observación"
                variant="underlined"
                rows="2"
                auto-grow
                clearable
                hide-details
                class="mt-3"
            />
          </div>
        </section>

        <!-- FOOTER -->
        <section class="task-footer">
          <div class="d-flex flex-wrap justify-end ga-3 w-100">
            <div class="ga-2 d-flex">
              <v-btn variant="text" @click="resetForm">
                Limpiar
              </v-btn>

              <v-btn
                  color="primary"
                  variant="flat"
                  :loading="saving"
                  @click="emitSave"
              >
                Guardar recordatorio
              </v-btn>
            </div>
          </div>
        </section>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from "vue"
import {useTaskReminderService} from "~/services/tk/task_reminder.service";
import {useUiStore} from "~/store/ui";

const {saveReminder} = useTaskReminderService();
const {notify} = useUiStore()
type ReminderFormType = {
  id?: number | null

  titulo?: string | null
  detalle?: string | null

  fecha_inicio?: string | null
  fecha_fin?: string | null

  es_recordatorio?: boolean
  es_recurrente?: boolean

  frecuencia?: "DIARIO" | "SEMANAL" | "MENSUAL" | "PERSONALIZADO" | null
  intervalo?: number
  dias_semana?: number[]
  dia_mes?: number | null

  hora_generacion?: string | null
  hora_vencimiento?: string | null
  zona_horaria?: string | null

  cerrar_automatica?: boolean
  generar_nueva_instancia?: boolean
  activo?: boolean
  observacion?: string | null
}

const props = defineProps<{
  reminder?: ReminderFormType | null
  saving?: boolean
}>()

const emit = defineEmits<{
  (e: "change", payload: ReminderFormType): void
}>()

const Frecuencias = [
  { label: "Diario", value: "DIARIO" },
  { label: "Semanal", value: "SEMANAL" },
  { label: "Mensual", value: "MENSUAL" },
  { label: "Personalizado", value: "PERSONALIZADO" },
]

const DiasSemana = [
  { label: "Lunes", value: 1 },
  { label: "Martes", value: 2 },
  { label: "Miércoles", value: 3 },
  { label: "Jueves", value: 4 },
  { label: "Viernes", value: 5 },
  { label: "Sábado", value: 6 },
  { label: "Domingo", value: 7 },
]

const form = reactive<ReminderFormType>({
  id: null,

  titulo: null,
  detalle: null,

  fecha_inicio: null,
  fecha_fin: null,

  es_recordatorio: true,
  es_recurrente: false,

  frecuencia: "DIARIO",
  intervalo: 1,
  dias_semana: [],
  dia_mes: null,

  hora_generacion: null,
  hora_vencimiento: null,
  zona_horaria: "America/Tegucigalpa",

  cerrar_automatica: false,
  generar_nueva_instancia: true,
  activo: true,
  observacion: null,
})

const takeSameDate = () =>{
  form.fecha_fin = form.fecha_inicio
}
const showDiasSemana = computed(() => {
  return form.frecuencia === "SEMANAL" || form.frecuencia === "PERSONALIZADO"
})

const hydrateForm = () => {
  const reminder = props.reminder || {}

  form.id = reminder.id ?? null
  form.titulo = reminder.titulo ?? null
  form.detalle = reminder.detalle ?? null

  form.fecha_inicio = reminder.fecha_inicio ?? null
  form.fecha_fin = reminder.fecha_fin ?? null

  form.es_recordatorio = true
  form.es_recurrente = !!reminder.es_recurrente

  form.frecuencia = reminder.frecuencia ?? "DIARIO"
  form.intervalo = reminder.intervalo ?? 1
  form.dias_semana = Array.isArray(reminder.dias_semana) ? [...reminder.dias_semana] : []
  form.dia_mes = reminder.dia_mes ?? null

  form.hora_generacion = reminder.hora_generacion ?? null
  form.hora_vencimiento = reminder.hora_vencimiento ?? null
  form.zona_horaria = reminder.zona_horaria ?? "America/Tegucigalpa"

  form.cerrar_automatica = !!reminder.cerrar_automatica
  form.generar_nueva_instancia = reminder.generar_nueva_instancia ?? true
  form.activo = reminder.activo ?? true
  form.observacion = reminder.observacion ?? null
}

watch(
    () => props.reminder,
    () => {
      hydrateForm()
    },
    { immediate: true, deep: true }
)

watch(
    () => form.es_recurrente,
    (value) => {
      if (!value) {
        form.frecuencia = "DIARIO"
        form.intervalo = 1
        form.dias_semana = []
        form.dia_mes = null
        form.hora_vencimiento = null
        form.zona_horaria = "America/Tegucigalpa"
        form.cerrar_automatica = false
        form.generar_nueva_instancia = true
        form.activo = true
        form.observacion = null
      }
    }
)

watch(
    () => form.frecuencia,
    (value) => {
      if (value === "DIARIO") {
        form.dias_semana = []
        form.dia_mes = null
      }

      if (value === "SEMANAL") {
        form.dia_mes = null
      }

      if (value === "MENSUAL") {
        form.dias_semana = []
      }
    }
)

watch(
    form,
    () => {
      emit("change", {
        ...form,
        dias_semana: [...(form.dias_semana || [])],
      })
    },
    { deep: true }
)

const resetForm = () => {
  form.id = null

  form.titulo = null
  form.detalle = null

  form.fecha_inicio = null
  form.fecha_fin = null

  form.es_recordatorio = true
  form.es_recurrente = false

  form.frecuencia = "DIARIO"
  form.intervalo = 1
  form.dias_semana = []
  form.dia_mes = null

  form.hora_generacion = null
  form.hora_vencimiento = null
  form.zona_horaria = "America/Tegucigalpa"

  form.cerrar_automatica = false
  form.generar_nueva_instancia = true
  form.activo = true
  form.observacion = null
}

const emitSave = async () => {
  if (!form.titulo || !form.titulo.trim()) {
    notify('El título es obligatorio', 'warning')
    return
  }

  if (!form.fecha_inicio) {
    notify('La fecha de inicio es obligatoria', 'warning')
    return
  }

  if (!form.hora_generacion) {
    notify('La hora es obligatoria','warning')
    return
  }

  if (!form.es_recurrente) {
    form.fecha_fin = form.fecha_inicio
  }

  const payload = {
    titulo: form.titulo.trim(),
    detalle: form.detalle || null,

    fecha_inicio: form.fecha_inicio,
    fecha_fin: form.fecha_fin,

    hora_generacion: form.hora_generacion,
    hora_vencimiento: form.hora_vencimiento,
    activo: form.activo,

    es_recurrente: form.es_recurrente,
    frecuencia: form.frecuencia,
    intervalo: form.intervalo,
    dias_semana: form.dias_semana,
    dia_mes: form.dia_mes,
    generar_nueva_instancia: form.generar_nueva_instancia,
  }

  await saveReminder(payload)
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

.days-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(160px, 1fr));
  gap: 8px 16px;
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

  .days-grid {
    grid-template-columns: 1fr 1fr;
  }

  .task-footer {
    padding: 16px;
  }
}

@media (max-width: 600px) {
  .days-grid {
    grid-template-columns: 1fr;
  }
}
</style>
