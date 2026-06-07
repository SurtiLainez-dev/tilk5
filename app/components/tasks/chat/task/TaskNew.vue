<template>
  <v-card rounded="sm" elevation="0" class="task-form-card">
    <v-form ref="formRef">
      <v-card-text class="pa-0">
        <div class="task-form-shell">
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
                  :rules="[rules.required]"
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

          <section class="task-section">
            <div class="task-section-icon">
              <v-icon size="22">mdi-account-group-outline</v-icon>
            </div>

            <div class="task-section-content">
              <v-row>
                <v-col cols="12" md="4">
                  <v-autocomplete
                      v-model="form.requested_by_user_id"
                      :items="usuariosDisponibles"
                      item-title="label"
                      item-value="value"
                      label="Solicitado por"
                      variant="underlined"
                      density="comfortable"
                      clearable
                      :loading="loadingUsuarios"
                      no-data-text="No hay usuarios disponibles"
                      hide-details
                  />
                </v-col>

                <v-col cols="12" md="4">
                  <v-autocomplete
                      v-model="form.assigned_to_user_id"
                      :items="usuariosDisponibles"
                      item-title="label"
                      item-value="value"
                      label="Asignado a"
                      variant="underlined"
                      density="comfortable"
                      clearable
                      :loading="loadingUsuarios"
                      no-data-text="No hay usuarios disponibles"
                      :rules="[rules.required]"
                  />
                </v-col>

                <v-col cols="12" md="4">
                  <v-autocomplete
                      v-model="form.auditor_id"
                      :items="usuariosDisponibles"
                      item-title="label"
                      item-value="value"
                      label="Auditor"
                      variant="underlined"
                      density="comfortable"
                      clearable
                      :loading="loadingUsuarios"
                      no-data-text="No hay usuarios disponibles"
                      hide-details
                  />
                </v-col>
              </v-row>
            </div>
          </section>

          <section class="task-section">
            <div class="task-section-icon">
              <v-icon size="22">mdi-clock-outline</v-icon>
            </div>

            <div class="task-section-content">
              <v-row>
                <v-col cols="12" sm="4" md="4">
                  <v-text-field
                      v-model="form.fecha_inicio"
                      label="Fecha inicio"
                      type="date"
                      variant="underlined"
                      density="comfortable"
                      hide-details
                  />
                </v-col>

                <v-col cols="12" sm="4" md="4">
                  <v-text-field
                      v-model="form.fecha_limite"
                      label="Fecha límite"
                      type="date"
                      variant="underlined"
                      density="comfortable"
                      hide-details
                  />
                </v-col>

                <v-col cols="12" sm="4" md="4">
                  <v-text-field
                      v-model="form.fecha_programada"
                      label="Fecha programada"
                      type="date"
                      variant="underlined"
                      density="comfortable"
                      :rules="[rules.required]"
                  />
                </v-col>
              </v-row>
            </div>
          </section>

          <section class="task-section">
            <div class="task-section-icon">
              <v-icon size="22">mdi-shape-outline</v-icon>
            </div>

            <div class="task-section-content">
              <v-row>
                <v-col cols="12" sm="6" md="6">
                  <v-autocomplete
                      v-model="form.t_k_task_type_id"
                      :items="Types"
                      item-title="nombre"
                      item-value="id"
                      label="Tipo"
                      variant="underlined"
                      density="comfortable"
                      clearable
                      :loading="loadingTypes"
                      :rules="[rules.required]"
                  />
                </v-col>

                <v-col cols="12" sm="6" md="6">
                  <v-autocomplete
                      v-model="form.t_k_task_category_id"
                      :items="Categories"
                      item-title="nombre"
                      item-value="id"
                      label="Categoría"
                      variant="underlined"
                      density="comfortable"
                      clearable
                      :loading="loadingCategories"
                      :rules="[rules.required]"
                  />
                </v-col>

                <v-col cols="12" sm="6" md="6">
                  <v-autocomplete
                      v-model="form.t_k_task_priority_id"
                      :items="Priorities"
                      item-title="nombre"
                      item-value="id"
                      label="Prioridad"
                      variant="underlined"
                      density="comfortable"
                      clearable
                      :loading="loadingPriorities"
                      :rules="[rules.required]"
                  />
                </v-col>

                <v-col cols="12" sm="6" md="6">
                  <v-autocomplete
                      v-model="form.tags"
                      :items="Tags"
                      item-title="nombre"
                      item-value="id"
                      label="Etiquetas"
                      variant="underlined"
                      density="comfortable"
                      clearable
                      multiple
                      chips
                      closable-chips
                      :loading="loadingTags"
                      no-data-text="No hay etiquetas disponibles"
                      hide-details
                  />
                </v-col>
              </v-row>
            </div>
          </section>

          <section class="task-section">
            <div class="task-section-icon">
              <v-icon size="22">mdi-tune-variant</v-icon>
            </div>

            <div class="task-section-content">
              <div class="option-grid">
                <v-switch
                    v-model="form.es_checklist"
                    color="primary"
                    label="Usa checklist"
                    hide-details
                    inset
                    @update:model-value="onChecklistSwitch"
                />

                <v-switch
                    :model-value="form.es_plantilla"
                    color="primary"
                    label="Es plantilla"
                    hide-details
                    inset
                    @update:model-value="onPlantillaSwitch"
                />
              </div>
            </div>
          </section>

          <v-expand-transition>
            <section
                v-if="form.es_checklist"
                class="task-section checklist-section"
            >
              <div class="task-section-icon">
                <v-icon size="22">mdi-checkbox-marked-outline</v-icon>
              </div>

              <div class="task-section-content">
                <div class="checklist-header">
                  <div>
                    <div class="text-subtitle-1 font-weight-medium">
                      Checklist
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      Agregá los pasos que debe completar esta tarea.
                    </div>
                  </div>

                  <v-btn
                      color="primary"
                      variant="tonal"
                      size="small"
                      prepend-icon="mdi-plus"
                      @click="addChecklistItem"
                  >
                    Agregar
                  </v-btn>
                </div>

                <div
                    v-if="!form.checklist_items.length"
                    class="empty-checklist"
                >
                  No hay items agregados.
                </div>

                <div
                    v-for="(item, index) in form.checklist_items"
                    :key="index"
                    class="checklist-item"
                >
                  <v-checkbox
                      v-model="item.completado"
                      hide-details
                      density="compact"
                  />

                  <v-text-field
                      v-model="item.titulo"
                      label="Descripción del item"
                      variant="underlined"
                      density="comfortable"
                      :rules="form.es_checklist ? [rules.required] : []"
                  />

                  <v-btn
                      icon="mdi-delete-outline"
                      variant="text"
                      color="error"
                      @click="removeChecklistItem(index)"
                  />
                </div>
              </div>
            </section>
          </v-expand-transition>

          <section class="task-footer">
            <div class="footer-actions">
              <v-btn variant="text" @click="resetForm">
                Limpiar
              </v-btn>

              <v-btn
                  color="primary"
                  variant="flat"
                  :loading="saving"
                  @click="guardarTarea"
              >
                Guardar tarea
              </v-btn>
            </div>
          </section>
        </div>
      </v-card-text>
    </v-form>

    <v-dialog
        v-model="dialogPlantilla"
        max-width="480"
        @update:model-value="onDialogPlantillaChange"
    >
      <v-card rounded="lg">
        <v-card-title class="text-h6">
          Confirmar plantilla
        </v-card-title>

        <v-card-text>
          Esta tarea podrá usarse después como plantilla para crear recordatorios.
          ¿Está de acuerdo?
        </v-card-text>

        <v-card-actions class="justify-end">
          <v-btn variant="text" @click="cancelPlantilla">
            No
          </v-btn>

          <v-btn color="primary" variant="flat" @click="confirmPlantilla">
            Sí, estoy de acuerdo
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue"
import { storeToRefs } from "pinia"
import { useUsuarioStore } from "~/store/usuario.store"
import { TKTypeService } from "~/services/tk/type.service"
import { TKCategoryService } from "~/services/tk/category.service"
import { TKPriorityService } from "~/services/tk/priority.service"
import { TKTagService } from "~/services/tk/tag.service"
import { TKTaskService } from "~/services/tk/task.service"
import { useTKStore, VistaProjectEnum } from "~/store/tk/tk.store"
import type { TKTagType } from "@apptypes/tk/TKType"

const usuarioStore = useUsuarioStore()
const { Usuarios, loadUsuarios } = storeToRefs(usuarioStore)

const tkStore = useTKStore()
const { setVistaProject } = tkStore

const { getTypeTK } = TKTypeService()
const { getCategoryTK } = TKCategoryService()
const { getPriorityTK } = TKPriorityService()
const { getTagTK } = TKTagService()
const { saveTaskTK } = TKTaskService()

const formRef = ref()
const saving = ref(false)

const loadingUsuarios = ref(false)
const loadingTypes = ref(false)
const loadingCategories = ref(false)
const loadingPriorities = ref(false)
const loadingTags = ref(false)

const dialogPlantilla = ref(false)
const pendingPlantilla = ref(false)

const Types = ref<any[]>([])
const Categories = ref<any[]>([])
const Priorities = ref<any[]>([])
const Tags = ref<TKTagType[]>([])

const rules = {
  required: (v: any) => !!v || "Campo obligatorio",
}

const form = reactive({
  auditor_id: null as number | null,
  assigned_to_user_id: null as number | null,
  requested_by_user_id: null as number | null,

  t_k_task_type_id: null as number | null,
  t_k_task_category_id: null as number | null,
  t_k_task_priority_id: null as number | null,

  tags: [] as number[],

  titulo: null as string | null,
  detalle: null as string | null,

  fecha_inicio: null as string | null,
  fecha_limite: null as string | null,
  fecha_programada: null as string | null,

  es_checklist: false,
  es_plantilla: false,

  checklist_items: [] as {
    titulo: string
    completado: boolean
  }[],
})

const usuariosDisponibles = computed(() => {
  return Usuarios.value.map((item: any) => {
    return {
      value: item.user,
      label: `${item.nombres || ""} ${item.apellidos || ""}`.trim(),
    }
  })
})

onMounted(async () => {
  await Promise.all([
    loadTypes(),
    LoadUsuarios(),
    loadCategories(),
    loadPriority(),
    loadTags(),
  ])
})

const onChecklistSwitch = (value: boolean) => {
  form.es_checklist = value

  if (value && !form.checklist_items.length) {
    addChecklistItem()
  }

  if (!value) {
    form.checklist_items = []
  }
}

const addChecklistItem = () => {
  form.checklist_items.push({
    titulo: "",
    completado: false,
  })
}

const removeChecklistItem = (index: number) => {
  form.checklist_items.splice(index, 1)
}

const onPlantillaSwitch = (value: boolean) => {
  if (value) {
    form.es_plantilla = true
    pendingPlantilla.value = true
    dialogPlantilla.value = true
    return
  }

  form.es_plantilla = false
}

const confirmPlantilla = () => {
  form.es_plantilla = true
  pendingPlantilla.value = false
  dialogPlantilla.value = false
}

const cancelPlantilla = () => {
  form.es_plantilla = false
  pendingPlantilla.value = false
  dialogPlantilla.value = false
}

const onDialogPlantillaChange = (value: boolean) => {
  if (!value && pendingPlantilla.value) {
    cancelPlantilla()
  }
}

const resetForm = () => {
  form.auditor_id = null
  form.assigned_to_user_id = null
  form.requested_by_user_id = null

  form.t_k_task_type_id = null
  form.t_k_task_category_id = null
  form.t_k_task_priority_id = null

  form.tags = []

  form.titulo = null
  form.detalle = null

  form.fecha_inicio = null
  form.fecha_limite = null
  form.fecha_programada = null

  form.es_checklist = false
  form.es_plantilla = false

  form.checklist_items = []
}

const buildPayload = () => {
  return {
    auditor_id: form.auditor_id,
    assigned_to_user_id: form.assigned_to_user_id,
    requested_by_user_id: form.requested_by_user_id,

    t_k_task_type_id: form.t_k_task_type_id,
    t_k_task_category_id: form.t_k_task_category_id,
    t_k_task_priority_id: form.t_k_task_priority_id,

    titulo: form.titulo,
    detalle: form.detalle,

    fecha_inicio: form.fecha_inicio,
    fecha_limite: form.fecha_limite,
    fecha_programada: form.fecha_programada,

    es_checklist: form.es_checklist,
    es_plantilla: form.es_plantilla,

    tags: form.tags,

    checklist_items: form.es_checklist
        ? form.checklist_items.filter((item) => item.titulo?.trim())
        : [],
  }
}

const guardarTarea = async () => {
  const result = await formRef.value?.validate()

  if (!result?.valid) return

  if (form.es_checklist) {
    const validItems = form.checklist_items.filter((item) => item.titulo?.trim())

    if (!validItems.length) {
      addChecklistItem()
      return
    }
  }

  try {
    saving.value = true

    await saveTaskTK(buildPayload(), setVistaProject)

    resetForm()
  } catch (e) {
    console.error(e)
  } finally {
    saving.value = false
  }
}

const LoadUsuarios = async () => {
  if (!Usuarios.value?.length) {
    try {
      loadingUsuarios.value = true
      await loadUsuarios.value()
    } catch (e) {
      console.error(e)
    } finally {
      loadingUsuarios.value = false
    }
  }
}

const loadTypes = async () => {
  try {
    loadingTypes.value = true
    const res = await getTypeTK()
    Types.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loadingTypes.value = false
  }
}

const loadCategories = async () => {
  loadingCategories.value = true

  try {
    const res = await getCategoryTK()
    Categories.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loadingCategories.value = false
  }
}

const loadPriority = async () => {
  loadingPriorities.value = true

  try {
    const res = await getPriorityTK()
    Priorities.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loadingPriorities.value = false
  }
}

const loadTags = async () => {
  loadingTags.value = true

  try {
    const res = await getTagTK()
    Tags.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loadingTags.value = false
  }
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

.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  width: 100%;
  flex-wrap: wrap;
}

.title-input :deep(input) {
  font-size: 32px;
  font-weight: 500;
  line-height: 1.2;
}

.option-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(180px, 1fr));
  gap: 12px 24px;
  padding-top: 4px;
}

.checklist-section {
  background: rgba(248, 250, 252, 0.7);
}

.checklist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.empty-checklist {
  padding: 14px 0;
  color: rgba(40, 40, 40, 0.55);
  font-size: 14px;
}

.checklist-item {
  display: grid;
  grid-template-columns: 42px 1fr 42px;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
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

  .footer-actions {
    justify-content: stretch;
  }

  .footer-actions :deep(.v-btn) {
    flex: 1;
  }
}

@media (max-width: 600px) {
  .checklist-header {
    align-items: stretch;
    flex-direction: column;
  }

  .checklist-header :deep(.v-btn) {
    width: 100%;
  }

  .checklist-item {
    grid-template-columns: 36px 1fr 36px;
  }
}
</style>
