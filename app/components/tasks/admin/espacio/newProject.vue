<template>
  <div class="tk-container">
    <div class="tk-content">
      <v-card class="form-card" elevation="0">
        <v-card-title>Nuevo proyecto</v-card-title>

        <v-card-text>
          <v-form ref="formRef" @submit.prevent="submit">
            <v-text-field
                v-model="form.nombre"
                label="Nombre"
                variant="outlined"
                class="mb-3"
                :rules="nombreRules"
            />

            <v-textarea
                v-model="form.detalle"
                label="Detalle"
                variant="outlined"
                rows="3"
                class="mb-4"
                :rules="detalleRules"
            />

            <v-select
                v-model="form.responsable_user_id"
                :items="usuariosOptions"
                item-title="label"
                item-value="value"
                label="Usuario responsable"
                variant="outlined"
                class="mb-4"
                clearable
                :loading="loadUsuarios"
                :rules="responsableRules"
            />

            <v-text-field
                v-model="form.fecha_fin"
                label="Fecha fin"
                type="date"
                variant="outlined"
                class="mb-4"
                :rules="fechaFinRules"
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
              <div v-if="colorError" class="text-error text-caption mt-2">
                Debes seleccionar un color
              </div>
            </div>

            <div class="d-flex justify-end">
              <v-btn color="primary" type="submit">
                Guardar proyecto
              </v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue"
import { storeToRefs } from "pinia"
import { useUiStore } from "~/store/ui"
import { useUsuarioStore } from "~/store/usuario.store"
import {TKProjectService} from "~/services/tk/project.service";

const useUi = useUiStore()
const usuarioStore = useUsuarioStore()
const { Usuarios, loadUsuarios } = storeToRefs(usuarioStore)
const {saveProjectTK} = TKProjectService();

const formRef = ref()

const form = reactive({
  nombre: "",
  detalle: "",
  responsable_user_id: null as number | null,
  color: "",
  fecha_fin: "",
})

const colorError = ref(false)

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

const usuariosOptions = computed(() => {
  return (Usuarios.value || []).map((u: any) => ({
    label: u.nombres+' '+u.apellidos,
    value: u.user,
  }))
})

const nombreRules = [
  (v: string) => !!v || "El nombre del proyecto es obligatorio",
  (v: string) =>
      (v?.trim()?.length || 0) > 8 || "El nombre debe tener más de 8 caracteres",
]

const detalleRules = [
  (v: string) => !!v || "El detalle es obligatorio",
  (v: string) =>
      (v?.trim()?.length || 0) > 20 || "El detalle debe tener más de 20 caracteres",
]

const responsableRules = [
  (v: number | null) => !!v || "Debes seleccionar un usuario responsable",
]

const fechaFinRules = [
  (v: string) => !!v || "La fecha fin es obligatoria",
]

const submit = async () => {
  const result = await formRef.value?.validate()

  colorError.value = !form.color

  if (!result?.valid || !form.color) {
    return useUi.notify("Completa correctamente el formulario", "warning")
  }

  const payload = {
    nombre: form.nombre.trim(),
    detalle: form.detalle.trim(),
    responsable_user_id: form.responsable_user_id,
    color: form.color,
    fecha_fin: form.fecha_fin,
  }

  saveProjectTK(payload)
}

onMounted(async () => {
  await usuarioStore.fetchUsuarios()
})
</script>

<style scoped>
.tk-container {
  display: flex;
  height: 100%;
  background: #fff;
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
