<template>
  <div class="tk-container">
    <div class="tk-content">
      <v-card v-if="vista === 'form'" class="form-card mb-6" elevation="0">
        <v-card-title>Nueva prioridad de tarea</v-card-title>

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

            <v-text-field
                v-model.number="form.orden"
                label="Orden"
                variant="outlined"
                type="number"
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
          <h2 class="mb-0">Prioridades de Tareas</h2>

          <div class="ml-auto">
            <v-tooltip text="Nueva Prioridad" location="top">
              <template #activator="{ props }">
                <v-btn
                    v-bind="props"
                    color="success"
                    icon
                    class="text-white"
                    size="x-small"
                    variant="flat"
                    @click="openNew"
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
              v-for="item in prioridades"
              :key="item.id"
              class="tk-item"
              @click="editItem(item)"
          >
            <div class="tk-left">
              <v-icon size="18" :color="item.color || undefined">mdi-flag-outline</v-icon>
              <span class="tk-count">{{ item.cod }}</span>
              -
              <span>{{ item.nombre }}</span>
              <br>
              <span style="font-size: 9px; color: #6b7280">{{item.detalle}}</span>
            </div>

            <div class="d-flex align-center ga-2">
              <small class="text-medium-emphasis">#{{ item.orden }}</small>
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
import { TKPriorityService } from "~/services/tk/priority.service"
import type { TKPriorityType} from "@apptypes/tk/TKType";

const { getPriorityTK, savePriorityTK, updatePriorityTK } = TKPriorityService()
const useUi = useUiStore()

const vista = ref<"info" | "form">("info")
const prioridades = ref<TKPriorityType[]>([])
const editingId = ref<number | null>(null)

const form = reactive({
  nombre: "",
  detalle: "",
  color: "",
  orden: null as number | null,
  activo: true,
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

const resetForm = () => {
  form.nombre = ""
  form.detalle = ""
  form.color = ""
  form.orden = null
  form.activo = true
  editingId.value = null
}

const openNew = () => {
  resetForm()
  vista.value = "form"
}

const loadPriority = async () => {
  if (loadingTable.value || loaded.value) return

  loadingTable.value = true
  try {
    const res = await getPriorityTK()
    prioridades.value = res.data
    loaded.value = true
  } catch (e) {
    console.error(e)
  } finally {
    loadingTable.value = false
  }
}

const editItem = (item: TKPriority) => {
  editingId.value = item.id
  form.nombre = item.nombre
  form.detalle = item.detalle || ""
  form.color = item.color || ""
  form.orden = item.orden
  form.activo = item.activo
  vista.value = "form"
}

const submit = async () => {
  if (
      !form.nombre ||
      !form.detalle ||
      !form.color ||
      form.orden === null ||
      form.orden === undefined
  ) {
    return useUi.notify("Nombre, detalle, color y orden son necesarios", "warning")
  }

  try {
    if (editingId.value) {
      await updatePriorityTK(editingId.value, {
        nombre: form.nombre,
        detalle: form.detalle,
        color: form.color,
        orden: form.orden,
        activo: form.activo,
      })
    } else {
      await savePriorityTK({
        nombre: form.nombre,
        detalle: form.detalle,
        color: form.color,
        orden: form.orden,
      })
    }

    vista.value = "info"
    resetForm()

    loaded.value = false
    await loadPriority()
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  await loadPriority()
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
  justify-content: space-between;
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
