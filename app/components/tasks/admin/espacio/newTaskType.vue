<template>
  <div class="tk-container">
    <div class="tk-content">
      <v-card v-if="vista === 'form'" class="form-card mb-6" elevation="0">
        <v-card-title>Nuevo tipo de tarea</v-card-title>
        <v-card-text>
          <v-form >
            <v-text-field
                v-model="form.nombre"
                label="Nombre"
                variant="outlined"
                class="mb-3"
            />

            <v-textarea
                v-model="form.detalle"
                label="Detalle"
                variant="outlined"
                rows="3"
                class="mb-4"
            />

            <!-- Colores -->
            <div class="mb-4">
              <div class="mb-2">Color</div>
              <div class="color-wrap">
                <div
                    v-for="c in colors"
                    :key="c"
                    class="color-box"
                    :class="{ active: form.color === c }"
                    :style="{ background: c }"
                    @click="form.color = c"
                />
              </div>
            </div>

            <div class="d-flex justify-end">
              <v-btn  color="orange" class="text-white mr-2" @click="vista = 'info'">Volver</v-btn>
              <v-btn @click="submit" color="primary">Guardar</v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>

      <div v-else-if="vista === 'info'" class="tk-sidebar">
        <div class="tk-sidebar-header d-flex align-center">
          <h2 class="mb-0">Tipo de Tareas</h2>

          <div class="ml-auto">
            <v-tooltip text="Nuevo Tipo" location="top">
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    color="success"
                    icon
                    class="text-white"
                    size="x-small"
                    variant="flat"
                    @click="vista = 'form'"
                >
                  <v-icon color="white" size="20">mdi-plus</v-icon>
                </v-btn>
              </template>
            </v-tooltip>
          </div>
        </div>
        <v-divider></v-divider>
        <div class="tk-sidebar-list">
          <v-progress-linear indeterminate v-if="loadingTable"/>
          <button v-for="item in tipos"
                  class="tk-item"
                  :key="item.id">
            <div class="tk-left">
              <v-icon size="18" :color="item.color">mdi-tag-outline</v-icon>
              <span class="tk-count">{{ item.cod }}</span>
              -
              <span>{{ item.nombre }}</span>
              <br>
              <span style="font-size: 9px; color: #6b7280">{{item.detalle}}</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from "vue"
import { TKTypeService } from "@/services/tk/type.service"
import type { TKType } from "@apptypes/tk/TKType"
import {useUiStore} from "~/store/ui";

const { getTypeTK, saveTypeTK } = TKTypeService()
const useUi = useUiStore();

const selected = ref("task_type")
const vista = ref<'info'|'form'>('info')
const tipos = ref<TKType[]>([])

const menu = [
  { key: "projects", title: "Proyectos", icon: "mdi-briefcase-outline", total: 6 },
  { key: "groups", title: "Grupos", icon: "mdi-account-group-outline", total: 4 },
  { key: "all_tasks", title: "Todas las tareas", icon: "mdi-format-list-checks", total: 31 },
  { key: "tags", title: "Tags", icon: "mdi-tag-outline", total: 18 },
  { key: "task_type", title: "Tipos de tarea", icon: "mdi-shape-outline", total: 7 },
  { key: "task_category", title: "Categorías", icon: "mdi-view-grid-outline", total: 9 },
  { key: "task_statuses", title: "Estados", icon: "mdi-progress-clock", total: 5 },
  { key: "task_priority", title: "Prioridades", icon: "mdi-flag-outline", total: 4 },
  { key: "reports", title: "Informes", icon: "mdi-chart-box-outline", total: 12 },
]

const form = reactive({
  nombre: "",
  detalle: "",
  color: "",
})

const colors = [
  "#6366F1",
  "#22C55E",
  "#F59E0B",
  "#EF4444",
  "#06B6D4",
  "#A855F7",
  "#10B981",
  "#F43F5E",
  "#3B82F6",
]

const loadingTable = ref(false)
const loaded = ref(false)

const loadTypes = async () => {
  if (loadingTable.value || loaded.value) return

  try {
    const res = await getTypeTK()
    tipos.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loadingTable.value = false
  }
}

const submit = async () => {
  if (!form.nombre || !form.detalle || !form.color) {
    return useUi.notify('El nombre, detalle y color son necesarios', 'warning')
  }

  try {
    await saveTypeTK({
      nombre: form.nombre,
      detalle: form.detalle,
      color: form.color,
    })
    vista.value = 'info';
    form.nombre = ""
    form.detalle = ""
    form.color = ""

    await loadTypes()
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  await loadTypes()
})
</script>

<style scoped>
.tk-container {
  display: flex;
  height: 100%;
  background: #fff;
}

/* SIDEBAR */
.tk-sidebar {
  padding: 10px;
}

.tk-sidebar-header {
  padding: 10px;
  font-size: 0.95rem;
  font-weight: 700;
}

.tk-item {
  width: 100%;
  display: flex;
  align-items: center;
  background: transparent;
  border: none;
  padding: 6px 8px;
  cursor: pointer;
}

.tk-left {
  display: flex;
  gap: 8px;
  align-items: center;
}

.tk-line {
  flex: 1;
  border-bottom: 1px dotted rgba(255,255,255,0.2);
  margin: 0 6px;
}

.tk-count {
  font-size: 0.85rem;
}

/* CONTENT */
.tk-content {
  flex: 1;
  padding: 24px;
}

.page-title {
  font-size: 1.8rem;
  font-weight: 800;
}

.page-subtitle {
  color: #6b7280;
}

/* FORM */
.form-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.color-wrap {
  display: flex;
  gap: 8px;
}

.color-box {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  cursor: pointer;
  border: 2px solid transparent;
}

.color-box.active {
  border-color: black;
}

.color-preview {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}
</style>
