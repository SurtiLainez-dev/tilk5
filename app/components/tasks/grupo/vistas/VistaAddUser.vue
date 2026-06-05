<template>
  <v-card rounded="xl" elevation="0" class="border-sm">
    <v-card-text class="pa-4 pa-md-5">
      <div class="text-h6 font-weight-bold mb-4">
        Agregar usuario al proyecto
      </div>

      <div class="form-center">
        <v-row>
          <v-col cols="12">
            <v-autocomplete
                v-model="userSelected"
                :items="usuariosDisponibles"
                item-title="label"
                item-value="value"
                label="Seleccionar usuario"
                variant="outlined"
                density="comfortable"
                clearable
                :loading="loadingUsuarios"
                no-data-text="No hay usuarios disponibles para agregar"
            />
          </v-col>

          <v-col cols="12">
            <v-select
                disabled
                v-model="rolSelected"
                :items="roles"
                item-title="label"
                item-value="value"
                label="Seleccionar rol"
                variant="outlined"
                density="comfortable"
            />
          </v-col>

          <v-col cols="12">
            <v-btn
                block
                color="primary"
                variant="flat"
                :loading="saving"
                :disabled="!userSelected || !rolSelected"
                @click="guardarUsuario"
            >
              Guardar
            </v-btn>
          </v-col>
        </v-row>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from "vue"
import {storeToRefs} from "pinia"
import {useNuxtApp} from "#app"
import {useUsuarioStore} from "~/store/usuario.store"
import type {TKTaskGrupoType, TKTaskProjectType} from "@apptypes/tk/TKType"
import {TKProjectService} from "~/services/tk/project.service";
import {VistaProjectEnum} from "~/store/tk/tk.store";
import {useTKStore} from "~/store/tk/tk.store";
import {useUiStore} from "~/store/ui";
import {TKTaskGrupoService} from "~/services/tk/group.service"

const GroupService = TKTaskGrupoService()

const props = defineProps<{
  grupo: TKTaskGrupoType
}>()

const { $api } = useNuxtApp()

const usuarioStore = useUsuarioStore()
const { Usuarios, loadUsuarios } = storeToRefs(usuarioStore)
const {fetchGrupo} = useTKStore();
const saving = ref(false)
const loadingUsuarios = ref(false)
const userSelected = ref<number>(0)
const rolSelected = ref<string | null>("PARTICIPANTE")

const roles = ref([
  { label: "Participante", value: "PARTICIPANTE" },
])

onMounted(async () => {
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
})

const usuariosDisponibles = computed(() => {
  const usuarios = Usuarios.value.map((item) => {
    return {
      value: item.user,
      label: item.nombres + ' ' + item.apellidos
    }
  })

  return usuarios
})

const guardarUsuario = async () => {
  if (!userSelected.value) return
  if (!rolSelected.value) return
  if (!props.grupo?.id) return

  const existe = (props.project?.project_users || []).some((item) => {
    return Number(item.user_id) === Number(userSelected.value)
  })

  if (existe) {
    useUiStore().notify('El usuario ya existe en el proyecto','warning')
    return
  }

  const payload = {
    t_k_task_grupo_id: props.grupo.id,
    user_id: userSelected.value,
    rol: rolSelected.value,
    es_responsable: false
  }
  await GroupService.agregarUsuarioAGrupo(payload);
  await fetchGrupo(props.grupo.id)
  useTKStore().setVistaProject(VistaProjectEnum.index)

}
</script>

<style scoped>
.border-sm {
  border: 1px solid rgba(120, 120, 120, 0.12);
}

.form-center {
  width: 50%;
  margin: 0 auto;
}

@media (max-width: 960px) {
  .form-center {
    width: 100%;
  }
}
</style>
