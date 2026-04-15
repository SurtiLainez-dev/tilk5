<template>
  <div class="project-layout">
    <div class="project-main">
      <TaskProjectList
          :projects="projects"
          :loading="loading"
          @select="openProject"
          @new="crearNuevo"
      />
    </div>

    <TaskProjectDrawer
        v-model="drawer"
        :project="selectedProject"
        @edit-user="openUserDialog"
        @add-user="openAddUserDialog"
        @edit-project="editProject"
    />

    <TaskProjectUserPermissionDialog
        v-model="dialogUser"
        :user="selectedUser"
        @save="saveUserPermissions"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue"
import { storeToRefs } from "pinia"

import TaskProjectList from "~/components/tasks/admin/espacio/project/TaskProjectList.vue"
import TaskProjectDrawer from "~/components/tasks/admin/espacio/project/TaskProjectDrawer.vue"
import TaskProjectUserPermissionDialog from "~/components/tasks/admin/espacio/project/TaskProjectUserPermissionDialog.vue"

import { useUsuarioStore } from "~/store/usuario.store"
import { useTKStore } from "~/store/tk/tk.store"
import { TKProjectService } from "~/services/tk/project.service"

import { TKTaskProjectType, TKTaskProjectUserType } from "@apptypes/tk/TKType"
import { UserType } from "@apptypes/api/UserType"

const usuarioStore = useUsuarioStore()
const { Usuarios, loadUsuarios } = storeToRefs(usuarioStore)

const useTK = useTKStore()

const {
  getProjectTK,
  addUserToProject,
  updateUserProject,
} = TKProjectService()

const loading = ref(false)
const drawer = ref(false)
const dialogUser = ref(false)

const selectedProject = ref<TKTaskProjectUserType | null>(null)
const selectedUser = ref<UserType | null>(null)
const projects = ref<TKTaskProjectType[]>([])

const loadProjects = async () => {
  loading.value = true
  try {
    const res = await getProjectTK()
    projects.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadProjects()
  await usuarioStore.fetchUsuarios()
})

const openProject = (project: TKTaskProjectType) => {
  selectedProject.value = project as TKTaskProjectUserType
  drawer.value = true
}

const openUserDialog = (user: UserType) => {
  selectedUser.value = user
  dialogUser.value = true
}

const openAddUserDialog = () => {
  selectedUser.value = null
  dialogUser.value = true
}

const saveUserPermissions = async (payload: {
  user_id: number
  rol: string
  es_responsable: boolean
  estado: boolean
  mode: "create" | "edit"
}) => {
  if (!selectedProject.value) return

  try {
    if (payload.mode === "create") {
      drawer.value = false;
      await addUserToProject({
        project_id: selectedProject.value.id,
        user_id: payload.user_id,
        rol: payload.rol,
        es_responsable: payload.es_responsable,
      })
    } else {
      await updateUserProject({
        project_id: selectedProject.value.id,
        user_id: payload.user_id,
        rol: payload.rol,
        es_responsable: payload.es_responsable,
        estado: payload.estado,
      })
    }

    await loadProjects()

    if (selectedProject.value?.id) {
      const updated = projects.value.find(
          (p: TKTaskProjectType) => p.id === selectedProject.value?.id
      )
      if (updated) {
        selectedProject.value = updated as TKTaskProjectUserType
      }
    }
  } catch (e) {
    console.error(e)
  }
}

const crearNuevo = () => {
  useTK.setVistaEspacio("newproject")
}

const editProject = () => {
  if (!selectedProject.value) return
  console.log("editar proyecto", selectedProject.value)
  // aquí después puedes hacer:
  // useTK.setProjectSeleccionado(selectedProject.value)
  // useTK.setVistaEspacio('editproject')
}
</script>

<style scoped>
.project-layout {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.project-main {
  flex: 1;
  min-width: 0;
  overflow: auto;
}
</style>
