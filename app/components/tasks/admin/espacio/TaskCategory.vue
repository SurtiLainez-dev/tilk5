<template>
  <div class="tk-container">
    <div class="tk-content">
      <v-card v-if="vista === 'form'" class="form-card mb-6" elevation="0">
        <v-card-title>Nueva categoría de tarea</v-card-title>

        <v-card-text>
          <v-form>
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
              <v-btn color="orange" class="text-white mr-2" @click="vista = 'info'">
                Volver
              </v-btn>

              <v-btn color="primary" @click="submit">
                Guardar
              </v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>

      <div v-else-if="vista === 'info'" class="tk-sidebar">
        <div class="tk-sidebar-header d-flex align-center">
          <h2 class="mb-0">Categorías de Tareas</h2>

          <div class="ml-auto">
            <v-tooltip text="Nueva Categoría" location="top">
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

        <v-divider />

        <div class="tk-sidebar-list">
          <v-progress-linear indeterminate v-if="loadingTable" />

          <button
              v-for="item in categorias"
              :key="item.id"
              class="tk-item"
          >
            <div class="tk-left">
              <v-icon size="18" :color="item.color || undefined">mdi-view-grid-outline</v-icon>
              <span class="tk-count">{{ item.cod }}</span>-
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
import { useUiStore } from "~/store/ui"
import { TKCategoryService} from "@/services/tk/category.service"
import type {TKCategoryType} from "@apptypes/tk/TKType";

const { getCategoryTK, saveCategoryTK } = TKCategoryService()
const useUi = useUiStore()

const vista = ref<"info" | "form">("info")
const categorias = ref<TKCategoryType[]>([])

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

const loadCategories = async () => {
  if (loadingTable.value || loaded.value) return

  loadingTable.value = true
  try {
    const res = await getCategoryTK()
    categorias.value = res.data
    loaded.value = true
  } catch (e) {
    console.error(e)
  } finally {
    loadingTable.value = false
  }
}

const submit = async () => {
  if (!form.nombre || !form.detalle || !form.color) {
    return useUi.notify("El nombre, detalle y color son necesarios", "warning")
  }

  try {
    await saveCategoryTK({
      nombre: form.nombre,
      detalle: form.detalle,
      color: form.color,
    })

    vista.value = "info"
    form.nombre = ""
    form.detalle = ""
    form.color = ""

    loaded.value = false
    await loadCategories()
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  await loadCategories()
})
</script>

<style scoped>
.tk-container {
  display: flex;
  height: 100%;
  background: #fff;
}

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

.tk-content {
  flex: 1;
  padding: 24px;
}

.form-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.color-wrap {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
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
</style>
