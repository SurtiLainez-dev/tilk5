<template>
  <v-card rounded="xl" elevation="0" class="border-sm">
    <v-card-text class="pa-4 pa-md-5">
      <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-5">
        <div>
          <div class="text-h6 font-weight-bold">Integrantes de la tarea</div>
          <div class="text-caption text-medium-emphasis">
            Gestión de usuarios, roles y responsable de la tarea
          </div>
        </div>

        <v-chip
            size="small"
            color="primary"
            variant="tonal"
        >
          {{ integrantesRows.length }} integrante(s)
        </v-chip>
        <v-tooltip  location="top">
          <template v-slot:activator="{ props }">
            <v-btn v-if="vista === 'index'" icon @click="vista = 'form'" color="success"  v-bind="props"><v-icon color="white">mdi-plus</v-icon></v-btn>
          </template>
          <span>Agregar Usuario</span>
        </v-tooltip>
        <v-btn icon @click="vista = 'index'" v-if="vista === 'form'" color="orange"  v-bind="props"><v-icon color="white">mdi-arrow-left</v-icon></v-btn>
      </div>

      <v-card v-if="vista === 'form'"
          rounded="xl"
          elevation="0"
          class="mb-6 pa-4"
          style="border: 1px solid rgba(120,120,120,.12);"
      >
        <div class="text-subtitle-1 font-weight-bold mb-4">
          Agregar integrante
        </div>

        <div class="form-center">
          <v-row>
            <v-col cols="12">
              <v-autocomplete
                  v-model="form.user_id"
                  :items="UsuariosLista"
                  item-title="text"
                  item-value="value"
                  label="Seleccionar usuario"
                  variant="outlined"
                  density="comfortable"
                  clearable
                  :loading="loadingUsuarios"
                  no-data-text="No hay usuarios disponibles para agregar"
                  :disabled="!canManageUsers"
              />
            </v-col>

            <v-col cols="12">
              <v-select
                  v-model="form.rol"
                  :items="rolesItems"
                  item-title="label"
                  item-value="value"
                  label="Seleccionar rol"
                  variant="outlined"
                  density="comfortable"
                  clearable
                  :disabled="!canManageUsers"
                  @update:model-value="onFormRolChange"
              />
            </v-col>

            <v-col cols="12">
              <v-checkbox
                  v-model="form.es_responsable"
                  label="Responsable"
                  density="comfortable"
                  hide-details
                  :disabled="!canManageUsers"
                  @update:model-value="onFormResponsableChange"
              />
            </v-col>

            <v-col cols="12">
              <v-btn
                  block
                  color="primary"
                  variant="flat"
                  :disabled="!canManageUsers || !form.user_id"
                  @click="agregarIntegrante"
              >
                Guardar
              </v-btn>
            </v-col>
          </v-row>
        </div>
      </v-card>

      <v-table v-if="vista === 'index'" class="rounded-xl">
        <thead>
        <tr>
          <th class="text-left">Usuario</th>
          <th class="text-left">Rol</th>
          <th class="text-center">Responsable</th>
          <th class="text-center">Actividades</th>
          <th class="text-center">Comentarios</th>
          <th class="text-center">Checklists cerradas</th>
          <th class="text-right">Acciones</th>
        </tr>
        </thead>

        <tbody>
        <tr v-if="integrantesRows.length === 0">
          <td colspan="8" class="text-center py-6 text-medium-emphasis">
            No hay integrantes agregados en la tarea.
          </td>
        </tr>

        <tr v-for="item in integrantesRows" :key="item.local_key">
          <td>
            <div class="d-flex align-center ga-3 py-2">
              <v-avatar size="38" color="grey-lighten-3">
                <span class="text-body-2 font-weight-bold">
                  {{ getInitials(getUserName(item.user)) }}
                </span>
              </v-avatar>

              <div>
                <div class="text-body-2 font-weight-medium">
                  {{ getUserName(item.user) }}
                </div>

                <div class="text-caption text-medium-emphasis">
                  {{ getUserPuesto(item.user) }}
                </div>
              </div>
            </div>
          </td>

          <td style="min-width: 190px;">
            <v-select
                v-model="item.rol"
                :items="rolesItems"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                clearable
                hide-details
                :disabled="!canManageUsers || !item.activo"
                @update:model-value="onRowRolChange(item)"
            />
          </td>

          <td class="text-center">
            <v-checkbox
                :model-value="!!item.es_responsable"
                hide-details
                density="compact"
                :disabled="!canManageUsers || !item.activo"
            />
          </td>

          <td class="text-center">
            <v-chip size="small" variant="tonal">
              {{ getActividadesCount(item.user_id) }}
            </v-chip>
          </td>

          <td class="text-center">
            <v-chip size="small" variant="tonal">
              {{ getComentariosCount(item.user_id) }}
            </v-chip>
          </td>

          <td class="text-center">
            <v-chip size="small" variant="tonal">
              {{ getChecklistCerradasCount(item.user_id) }}
            </v-chip>
          </td>

          <td class="text-right">
            <div class="d-flex align-center justify-end ga-2">
              <v-btn
                  size="small"
                  variant="text"
                  color="primary"
                  :disabled="!canManageUsers"
                  @click="guardarFila(item)"
              >
                Guardar
              </v-btn>
            </div>
          </td>
        </tr>
        </tbody>
      </v-table>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue"
import { storeToRefs } from "pinia"
import { useUsuarioStore } from "~/store/usuario.store"
import type {
  TKTaskActivity, TKTaskCheckListType,
  TKTaskCommentType,
  TKTaskProjectType,
  TKTaskType,
  TKTaskUserType
} from "@apptypes/tk/TKType"
import type { UserType } from "@apptypes/api/UserType"
import {useUiStore} from "~/store/ui";
import {TKProjectService} from "~/services/tk/project.service";
import {TKTaskService} from "~/services/tk/task.service";

const vista = ref<'index'|'form'>('index');

type TaskUserLocalType = {
  id?: number | null
  task_id?: number | null
  user_id: number
  rol: string | null
  es_responsable: boolean
  puede_comentar?: boolean
  puede_editar?: boolean
  puede_cerrar?: boolean
  notificar_email?: boolean
  notificar_push?: boolean
  activo?: boolean
  user?: UserType | any
  local_key: string
}

const props = defineProps<{
  task: TKTaskType & {
    task_users?: TKTaskUserType[]
    project?: TKTaskProjectType
    activities?: TKTaskActivity[]
    comments?: TKTaskCommentType[]
    checklists?: TKTaskCheckListType[]
  }
  currentUserId: number | string,
}>()

const usuarioStore = useUsuarioStore()
const useUi = useUiStore();
const usuariosProject = ref<UserType[]>([])
const { Usuarios, loadUsuarios } = storeToRefs(usuarioStore)
const { fetchUsuarios } = usuarioStore
const {fetchUsersProject} = TKProjectService();
const {addUser} = TKTaskService();
const UsuariosLista = ref([])

const loadingUsuarios = ref(false)

const rolesItems = ref([
  { label: "Responsable", value: "RESPONSABLE" },
  { label: "Participante", value: "PARTICIPANTE" },
  { label: "Observador", value: "OBSERVADOR" },
  { label: "Auditor", value: "AUDITOR" },
])

const form = reactive<{
  user_id: number | null
  rol: string | null
  es_responsable: boolean
}>({
  user_id: null,
  rol: null,
  es_responsable: false,
})

const integrantes = ref<TaskUserLocalType[]>([])

const canManageUsers = computed(() => {
  const me = Number(props.currentUserId)

  return (
      Number(props.task?.auditor_id) === me ||
      Number(props.task?.created_by_user_id) === me
  )
})

const integrantesRows = computed(() => {
  return integrantes.value
})

const projectUserIds = computed(() => {
  return (props.task?.project?.project_users || []).map((item: any) => Number(item.user_id))
})

const taskUserIds = computed(() => {
  return integrantes.value.map((item) => Number(item.user_id))
})

const usuariosBaseDisponibles = computed(() => {
  if (props.task?.project_id) {
    const directos = (props.task?.project?.project_users || [])
        .map((item: any) => item.user)
        .filter(Boolean)

    if (directos.length) return directos

    const ids = new Set(projectUserIds.value)
    return (Usuarios.value || []).filter((u: any) => ids.has(Number(u.id)))
  }

  return Usuarios.value || []
})

onMounted(async () => {
  try {
    loadingUsuarios.value = true

    if (props.task.project_id && props.task.project) {
      const usuarios = await fetchUsersProject(props.task.project_id)

      UsuariosLista.value = (usuarios?.users || []).map((item: TKTaskUserType) => {
        const user: any = item.user

        return {
          value: item.user_id,
          text:
              `${user?.colaborador?.nombres || ''} ${user?.colaborador?.apellidos || ''}`.trim() ||
              user?.name ||
              user?.nombre ||
              user?.email ||
              `Usuario ${item.user_id}`,
          ...item,
        }
      })

      return
    }

    await fetchUsuarios()
    UsuariosLista.value = (Usuarios.value || []).map((item: any) => {
      return {
        value: item.user,
        text:
            `${item?.nombres || ''} ${item?.apellidos || ''}`.trim() +
            `Usuario ${item?.usuario} - ${item?.puesto}`,
        ...item,
      }
    })
  } catch (e) {
    useUi.notify('Hubo un error al cargar los usuarios', 'error')
  } finally {
    loadingUsuarios.value = false
  }
})

const findUserById = (userId: number | string) => {
  return (Usuarios.value || []).find((u: any) => Number(u.id) === Number(userId))
}

const hydrateIntegrantes = () => {
  const rows = (props.task?.task_users || []).map((item: any, index: number) => {
    return {
      id: item.id ?? null,
      task_id: item.task_id ?? props.task?.id ?? null,
      user_id: Number(item.user_id),
      rol: item.rol ?? null,
      es_responsable: !!item.es_responsable,
      puede_comentar: item.puede_comentar ?? true,
      puede_editar: item.puede_editar ?? false,
      puede_cerrar: item.puede_cerrar ?? false,
      notificar_email: item.notificar_email ?? false,
      notificar_push: item.notificar_push ?? false,
      activo: item.activo ?? true,
      user: item.user || findUserById(item.user_id),
      local_key: `${item.id || "tmp"}-${item.user_id}-${index}`,
    } as TaskUserLocalType
  })

  integrantes.value = rows
}

watch(
    () => props.task,
    () => {
      hydrateIntegrantes()
    },
    { immediate: true, deep: true }
)

const getUserName = (user: any): string => {
  if (!user) return "Usuario"

  const full = [user.nombres, user.apellidos].filter(Boolean).join(" ").trim()

  if (full) return full
  if (user.name) return user.name
  if (user.nombre) return user.nombre
  if (user.email) return user.email

  return `Usuario ${user.id || ""}`.trim()
}

const getUserPuesto = (user: any): string => {
  return user?.colaborador?.puesto_colaborador?.nombre || "Sin puesto"
}

const getInitials = (name: string): string => {
  return String(name || "")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x.charAt(0).toUpperCase())
      .join("")
}

const onFormRolChange = (value: string | null) => {
  form.rol = value

  if (value === "RESPONSABLE") {
    form.es_responsable = true
  } else if (form.es_responsable && value !== "RESPONSABLE") {
    form.es_responsable = false
  }
}

const onFormResponsableChange = (value: boolean) => {
  form.es_responsable = !!value

  if (form.es_responsable) {
    form.rol = "RESPONSABLE"
  } else if (form.rol === "RESPONSABLE") {
    form.rol = null
  }
}

const onRowRolChange = (row: TaskUserLocalType) => {
  if (row.rol === "RESPONSABLE") {
    integrantes.value.forEach((item) => {
      item.es_responsable = Number(item.user_id) === Number(row.user_id)
      if (Number(item.user_id) !== Number(row.user_id) && item.rol === "RESPONSABLE") {
        item.rol = null
      }
    })
  } else if (row.es_responsable && row.rol !== "RESPONSABLE") {
    row.es_responsable = false
  }

  emit("change", {
    type: "row-role-changed",
    row,
    task_id: props.task?.id,
  })
}


const toggleActivo = (row: TaskUserLocalType, value: boolean) => {
  row.activo = !!value

  emit("change", {
    type: "row-active-changed",
    row,
    task_id: props.task?.id,
  })
}

const existsInTaskUsers = (userId: number | string) => {
  return integrantes.value.some((item) => Number(item.user_id) === Number(userId))
}

const agregarIntegrante = async () => {
  if (!canManageUsers.value) return
  if (!form.user_id) return

  if (existsInTaskUsers(form.user_id)) {
    useUi.notify("El usuario ya existe en la tarea.",'warning')
    return
  }


  if (form.es_responsable) {
    integrantes.value.forEach((item) => {
      item.es_responsable = false
      if (item.rol === "RESPONSABLE") {
        item.rol = null
      }
    })
  }

  const req = {
    user_id: form.user_id,
    rol: form.rol,
    task_id: props.task.id,
    project_id: props.task.project_id,
    es_responsable: form.es_responsable
  }
  await addUser(req)
}

const guardarFila = async (row: TaskUserLocalType) => {
  if (!canManageUsers.value) return

  const req = {
    user_id: row.user_id,
    rol: row.rol,
    task_id: Number(props.task.id),
    project_id: props.task.project_id,
    es_responsable: row.es_responsable
  }
  await addUser(req)
}

const getActividadesCount = (userId: number | string) => {
  return (props.task?.activities || []).filter((item: any) => {
    return Number(item.user_id) === Number(userId)
  }).length
}

const countRepliesByUser = (replies: any[], userId: number | string) => {
  return (replies || []).filter((reply: any) => {
    return Number(reply.user_id) === Number(userId)
  }).length
}

const getComentariosCount = (userId: number | string) => {
  return (props.task?.comments || []).reduce((acc: number, item: any) => {
    const own = Number(item.user_id) === Number(userId) ? 1 : 0
    const replies = countRepliesByUser(item.replies || [], userId)
    return acc + own + replies
  }, 0)
}

const getChecklistCerradasCount = (userId: number | string) => {
  return (props.task?.checklists || []).reduce((acc: number, item: any) => {
    const byChecklist = Number(item.completado_por_user_id) === Number(userId) ? 1 : 0

    const byItems = (item.items || []).filter((sub: any) => {
      return Number(sub.completado_por_user_id) === Number(userId)
    }).length

    return acc + byChecklist + byItems
  }, 0)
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
