<template>
  <v-card rounded="xl" elevation="0" class="border-sm">
    <v-card-text class="pa-4 pa-md-5">
      <div class="text-h6 font-weight-bold mb-4">
        Responsable del proyecto
      </div>

      <!-- Responsable actual -->
      <div class="mb-6">
        <div class="text-caption text-medium-emphasis mb-2">
          Responsable actual
        </div>

        <div
            class="d-flex align-center justify-space-between flex-wrap ga-3 px-4 py-3 rounded-lg"
            style="border: 1px solid rgba(120,120,120,.15);"
        >
          <div class="d-flex align-center ga-3">
            <v-avatar size="42" color="grey-lighten-3">
              <span class="text-body-2 font-weight-bold">
                {{ getInitials(responsableActualNombre) }}
              </span>
            </v-avatar>

            <div>
              <div class="text-body-2 font-weight-medium">
                {{ responsableActualNombre }}
              </div>
              <div class="text-caption text-medium-emphasis">
                {{ project.responsable.colaborador.nombres }} {{project.responsable.colaborador.apellidos}}
              </div>
            </div>
          </div>

          <v-chip size="small" color="primary" variant="tonal">
            Responsable
          </v-chip>
        </div>
      </div>

      <v-row>
        <v-col class="d-flex align-center" cols="12" md="9">
          <v-autocomplete
              v-model="responsableSeleccionado"
              :items="usuariosProyectoItems"
              item-title="label"
              item-value="value"
              label="Seleccionar nuevo responsable"
              variant="outlined"
              density="comfortable"
              clearable
              :loading="loadingUsuarios"
              no-data-text="No hay usuarios en este proyecto"
          />
        </v-col>

        <v-col cols="12" md="3" >
          <v-btn
              height="48px"
              block
              color="primary"
              variant="flat"
              :loading="saving"
              :disabled="!responsableSeleccionado || responsableSeleccionado === project.responsable_user_id"
              @click="cambiarResponsable"
          >
            Cambiar
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from "vue"
import { storeToRefs } from "pinia"
import { useUsuarioStore } from "~/store/usuario.store"
import { useNuxtApp } from "#app"
import type { TKTaskProjectType } from "@apptypes/tk/TKType"
import type { UserType } from "@apptypes/api/UserType"
import {TKProjectService} from "~/services/tk/project.service";

const props = defineProps<{
  project: TKTaskProjectType
}>()

const emit = defineEmits<{
  (e: "updated", payload: { responsable_user_id: number }): void
}>()

const { $api } = useNuxtApp()

const usuarioStore = useUsuarioStore()
const { Usuarios } = storeToRefs(usuarioStore)
const {swtichResponsable} = TKProjectService();
const saving = ref(false)
const loadingUsuarios = ref(false)
const responsableSeleccionado = ref<number | null>(null)

onMounted(async () => {
  if (!Usuarios.value?.length) {
    try {
      await loadUsuarios.value()
    } catch (e) {
      console.error(e)
    }
  }
})

watch(
    () => props.project?.responsable_user_id,
    (val) => {
      responsableSeleccionado.value = val ?? null
    },
    { immediate: true }
)

const usuariosProyecto = computed<UserType[]>(() => {
  const directos = (props.project?.project_users || [])
      .map((x) => x.user)
      .filter(Boolean) as UserType[]

  if (directos.length) return directos

  const ids = new Set(
      (props.project?.project_users || []).map((x) => Number(x.user_id))
  )

  return (Usuarios.value || []).filter((u: UserType) =>
      ids.has(Number(u.id))
  )
})

const usuariosProyectoItems = computed(() => {
  return usuariosProyecto.value.map((u) => ({
    label: getUserName(u),
    value: Number(u.id),
  }))
})

const responsableActual = computed<UserType | undefined>(() => {
  return usuariosProyecto.value.find(
      (u) => Number(u.id) === Number(props.project?.responsable_user_id)
  )
})

const responsableActualNombre = computed(() => {
  if (responsableActual.value) return getUserName(responsableActual.value)

  if (props.project?.responsable) {
    return getUserName(props.project.responsable)
  }

  return "Sin responsable asignado"
})

const getUserName = (user: any): string => {
  if (!user) return "Usuario"

  const full = [user.colaborador.nombres, user.colaborador.apellidos].filter(Boolean).join(" ")

  if (full) return full
  if (user.name) return user.name
  if (user.email) return user.email

  return `Usuario ${user.id || ""}`
}

const getInitials = (name: string): string => {
  return String(name)
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0].toUpperCase())
      .join("")
}

const cambiarResponsable = async () => {
  if (!responsableSeleccionado.value) return
  if (!props.project?.id) return

  await swtichResponsable(props.project.id, responsableSeleccionado.value);
}
</script>

<style scoped>
.border-sm {
  border: 1px solid rgba(120, 120, 120, 0.12);
}
</style>
