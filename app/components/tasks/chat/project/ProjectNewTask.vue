<template>
  <div class="task-create-page">
    <h3>Creando Nueva Tarea</h3>
    <v-divider></v-divider>
    <v-card class="task-create-card" elevation="0">
      <!-- HEADER -->

      <div class="task-create-header">
        <v-text-field
            v-model="form.titulo"
            label="Agregar título"
            variant="underlined"
            :rules="rules.titulo"
        />
      </div>

      <!-- PARTICIPANTES -->
      <div class="task-section">
        <v-row dense>
          <v-col cols="6">
            <v-select
                v-model="form.assigned_to_user_id"
                :items="usuariosOptions"
                label="Responsable"
                item-title="label"
                item-value="value"
                variant="underlined"
                :rules="[v => !!v || 'Requerido']"
            />
          </v-col>

          <v-col cols="6">
            <v-select
                v-model="form.auditor_id"
                :items="usuariosOptions"
                item-title="label"
                item-value="value"
                label="Auditor"
                variant="underlined"
            />
          </v-col>
        </v-row>
      </div>

      <!-- CONFIG -->
      <div class="task-section">
        <v-row dense>
          <v-col cols="4">
            <v-select
                v-model="form.type_id"
                :items="types"
                item-title="nombre"
                item-value="id"
                label="Tipo"
                variant="underlined"
            />
          </v-col>

          <v-col cols="4">
            <v-select
                v-model="form.category_id"
                :items="categories"
                label="Categoría"
                item-title="nombre"
                item-value="id"
                variant="underlined"
            />
          </v-col>

          <v-col cols="4">
            <v-select
                v-model="form.priority_id"
                :items="priorities"
                label="Prioridad"
                item-title="nombre"
                item-value="id"
                variant="underlined"
            />
          </v-col>

        </v-row>
      </div>

      <!-- TAGS -->
      <div class="task-section">
        <v-autocomplete
            v-model="form.tags"
            :items="tags"
            item-title="nombre"
            item-value="id"
            label="Tags"
            variant="underlined"
            multiple
            chips
        />
      </div>

      <!-- DETALLE -->
      <div class="task-section">
        <v-textarea
            v-model="form.detalle"
            label="Detalle"
            rows="6"
            variant="outlined"
        />
      </div>

      <!-- CHECKLIST -->
      <div class="task-section">
        <v-switch
            v-model="form.es_checklist"
            label="Usar checklist"
        />

        <div v-if="form.es_checklist" class="checklist-wrap">
          <div
              v-for="(item, i) in form.checklist"
              :key="i"
              class="check-item"
          >
            <v-text-field
                v-model="item.text"
                variant="underlined"
                density="compact"
                hide-details
                :placeholder="`Item ${i + 1}`"
                class="check-item-input"
            />

            <v-btn
                icon
                variant="text"
                size="x-small"
                class="check-item-remove"
                @click="removeChecklist(i)"
            >
              <v-icon size="16">mdi-close</v-icon>
            </v-btn>
          </div>

          <v-btn size="small" @click="addChecklist">
            + Añadir item
          </v-btn>
        </div>
      </div>

      <!-- FECHA -->
      <div class="task-section">
        <v-text-field
            v-model="form.fecha_limite"
            type="date"
            label="Fecha límite"
            variant="underlined"
            :rules="[v => !!v || 'Requerido']"
        />
      </div>

      <!-- FOOTER (SE MANTIENE COMO PEDISTE) -->
      <div class="task-create-footer">
        <v-btn variant="text">Cancelar</v-btn>

        <v-spacer />

        <v-btn color="primary" class="mr-2" @click="submit">
          Crear tarea
        </v-btn>
      </div>

    </v-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from "vue"
import { useUsuarioStore } from "~/store/usuario.store"
import { storeToRefs } from "pinia"
import {TKTaskProjectType, TKTaskProjectUserType, TKType} from "@apptypes/tk/TKType";
import {TKCategoryType} from "@apptypes/tk/TKType";
import {TKPriorityType} from "@apptypes/tk/TKType";
import {TKTagType} from "@apptypes/tk/TKType";
import { TKTypeService } from "~/services/tk/type.service"
import {TKCategoryService} from "~/services/tk/category.service";
import {TKPriorityService} from "~/services/tk/priority.service";
import {TKTagService} from "~/services/tk/tag.service";
import {TKProjectService} from "~/services/tk/project.service";

const {saveTaskFromProject}      = TKProjectService();
const { getTypeTK }     = TKTypeService();
const { getCategoryTK } = TKCategoryService();
const { getPriorityTK } = TKPriorityService();
const { getTagTK }      = TKTagService();



const props = defineProps<{
  usuarios: TKTaskProjectUserType[] | null,
  id: number
}>()

const form = reactive({
  titulo: "",
  detalle: "",
  assigned_to_user_id: null,
  auditor_id: null,
  type_id: null,
  category_id: null,
  priority_id: null,
  status_id: null,
  tags: [],
  es_checklist: false,
  checklist: [] as { text: string }[],
  fecha_limite: "",
})

const rules = {
  titulo: [
    (v: string) => !!v || "Requerido",
    (v: string) => v.length > 5 || "Mínimo 6 caracteres",
  ],
}

const usuariosOptions = computed(() =>
    (props.usuarios || []).map((u: TKTaskProjectUserType) => ({
      label: `${u?.user?.colaborador?.nombres} ${u?.user?.colaborador?.apellidos}`,
      value: u.user_id,
    }))
)

// mocks
const types      = ref<TKType[]>([]);
const categories = ref<TKCategoryType[]>([]);
const priorities = ref<TKPriorityType[]>([])
const tags       = ref<TKTagType[]>([])

const addChecklist = () => {
  form.checklist.push({ text: "" })
}

const removeChecklist = (i: number) => {
  form.checklist.splice(i, 1)
}

const submit = async () => {


  // const payload = {
  //   project_id: props.id,
  //   assigned_to_user_id: form.assigned_to_user_id,
  //   auditor_id: form.auditor_id,
  //   t_k_task_type_id: form.type_id,
  //   t_k_task_category_id: form.category_id,
  //   t_k_task_priority_id: form.priority_id,
  //   t_k_task_status_id: form.status_id,
  //   tag_ids: form.tags,
  //   titulo: form.titulo,
  //   detalle: form.detalle || null,
  //   es_checklist: form.es_checklist,
  //   checklist: form.checklist,
  //   fecha_limite: form.fecha_limite || null,
  //   es_recordatorio: false,
  // }

  try {
    await saveTaskFromProject(payload)
  } catch (e) {
    console.error(e)
  }
}

onMounted(async ()=>{
  const res = await getTypeTK();
  types.value = res.data;
  const res1 = await getCategoryTK();
  categories.value = res1.data;
  const res2 = await getPriorityTK();
  priorities.value = res2.data;
  const res3 = await getTagTK();
  tags.value = res3.data;
})
</script>

<style scoped>
.task-create-page {
  background: #ffffff;
}

/* 🔥 SIN padding */
.task-create-card {
  background: transparent;
  box-shadow: none;
  padding: 0;
}

/* HEADER */
.task-create-header {
  border-bottom: 1px solid rgba(0,0,0,0.08);
  padding: 12px 0;
}

/* SECCIONES */
.task-section {
  padding: 3px;
  margin-top: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(0,0,0,0.06);
}

/* CHECKLIST */
.checklist-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.check-item {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
}

.check-item-input {
  flex: 1;
  min-width: 0;
}

.check-item-remove {
  color: rgba(220, 38, 38, 0.75);
  flex-shrink: 0;
}

.check-item-remove:hover {
  color: rgba(220, 38, 38, 1);
  background: rgba(220, 38, 38, 0.06);
  border-radius: 999px;
}

/* FOOTER (LO DEJAMOS IGUAL OSCURO) */
.task-create-footer {
  margin-top: 20px;
  padding: 12px 0;
  display: flex;
  align-items: center;
  background: #17181b;
}

/* INPUTS */
:deep(.v-field),
:deep(.v-label),
:deep(.v-field__input) {
  color: inherit !important;
}
</style>
