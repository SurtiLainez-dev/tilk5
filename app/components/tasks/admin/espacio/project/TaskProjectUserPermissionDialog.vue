<template>
  <v-dialog
      :model-value="modelValue"
      max-width="540"
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title>
        {{ isEdit ? 'Editar usuario del proyecto' : 'Añadir usuario al proyecto' }}
      </v-card-title>

      <v-card-text>
        <v-autocomplete
            v-if="!isEdit"
            v-model="localUserId"
            :items="usuariosOptions"
            item-title="label"
            item-value="value"
            label="Usuario"
            variant="outlined"
            class="mb-4"
        />

        <div v-else class="mb-4">
          <div class="dialog-label">Usuario</div>
          <div class="dialog-value">
            {{  `Usuario ${user.user.usuario} - ${user.user.colaborador.nombres} ${user.user.colaborador.apellidos}` }}
          </div>
        </div>

        <v-select
            v-model="localRol"
            :items="rolesDisponibles"
            label="Rol"
            variant="outlined"
            class="mb-4"
            clearable
        />

        <v-switch
            v-model="localResponsable"
            label="Marcar como responsable"
            hide-details
            class="mb-4"
            :disabled="switchDisabled"
        />
      </v-card-text>

      <v-card-actions class="justify-end">
        <v-btn variant="text" @click="$emit('update:modelValue', false)">
          Cancelar
        </v-btn>

        <v-btn color="primary" @click="guardar">
          Enviar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { useUsuarioStore } from "~/store/usuario.store"
import { storeToRefs } from "pinia"
import {TKTaskProjectUserRolEnum, TKTaskProjectUserType} from "@apptypes/tk/TKType"

const props = defineProps<{
  modelValue: boolean
  user: TKTaskProjectUserType | null
}>()

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void
  (e: "save", payload: {
    user_id: number
    rol: string | null
    es_responsable: boolean
    estado: boolean
    mode: "create" | "edit"
  }): void
}>()

const usuarioStore = useUsuarioStore()
const { Usuarios } = storeToRefs(usuarioStore)

const rolesDisponibles = [
  TKTaskProjectUserRolEnum.RESPONSABLE,
  TKTaskProjectUserRolEnum.PARTICIPANTE,
  TKTaskProjectUserRolEnum.OBSERVADOR,
  TKTaskProjectUserRolEnum.AUDITOR,
]

const localUserId = ref<number | null>(null)
const localRol = ref<string | null>(null)
const localResponsable = ref(false)
const localEstado = ref(true)

const isEdit = computed(() => !!props.user)

const usuariosOptions = computed(() => {
  return (Usuarios.value || []).map((u: any) => ({
    label: `${u.nombres ?? ""} ${u.apellidos ?? ""}`.trim() || u.email || `Usuario #${u.id}`,
    value: u.user ?? u.id,
  }))
})

const switchDisabled = computed(() => {
  if (!localRol.value) return false
  return localRol.value !== TKTaskProjectUserRolEnum.RESPONSABLE
})

watch(
    () => props.user,
    (val) => {
      localUserId.value = val?.id ?? null
      localRol.value = val?.rol || null
      localResponsable.value = !!val?.es_responsable
      localEstado.value = val?.estado ?? true
    },
    { immediate: true }
)

watch(localRol, (newRol) => {
  if (newRol === TKTaskProjectUserRolEnum.RESPONSABLE) {
    localResponsable.value = true
    return
  }

  if (newRol) {
    localResponsable.value = false
    return
  }
})

watch(localResponsable, (isActive) => {
  if (isActive) {
    localRol.value = TKTaskProjectUserRolEnum.RESPONSABLE
  } else {
    if (localRol.value === TKTaskProjectUserRolEnum.RESPONSABLE) {
      localRol.value = null
    }
  }
})

const guardar = () => {
  if (!localUserId.value) return
  if (!localRol.value) return

  if (isEdit && props.user)
    localUserId.value = props.user.user_id

  emit("save", {
    user_id: localUserId.value,
    rol: localRol.value,
    es_responsable: localResponsable.value,
    estado: localEstado.value,
    mode: isEdit.value ? "edit" : "create",
  })

  emit("update:modelValue", false)
}
</script>

<style scoped>
.dialog-label {
  font-size: 0.82rem;
  color: #6b7280;
  margin-bottom: 4px;
}

.dialog-value {
  font-size: 0.95rem;
  color: #374151;
  font-weight: 500;
}
</style>
