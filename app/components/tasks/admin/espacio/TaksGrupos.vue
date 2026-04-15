<template>
  <div class="tk-container">
    <div class="tk-content">
      <!-- FORM GRUPO -->
      <v-card v-if="vista === 'form'" class="form-card mb-6" elevation="0">
        <v-card-title>Nuevo grupo de usuarios</v-card-title>

        <v-card-text>
          <v-form>
            <v-text-field
                v-model="form.nombre"
                label="Nombre"
                variant="outlined"
                class="mb-3"
            />

            <v-textarea
                v-model="form.descripcion"
                label="Descripción"
                variant="outlined"
                rows="3"
                class="mb-4"
            />

            <div class="d-flex justify-end">
              <v-btn color="orange" class="text-white mr-2" @click="goInfo">
                Volver
              </v-btn>

              <v-btn color="primary" @click="submitGrupo">
                Guardar
              </v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>

      <!-- LISTADO -->
      <div v-else class="tk-sidebar">
        <div class="tk-sidebar-header d-flex align-center">
          <h2 class="mb-0">Grupos de usuarios</h2>

          <div class="ml-auto">
            <v-tooltip text="Nuevo grupo" location="top">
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

          <div
              v-for="grupo in grupos"
              :key="grupo.id"
              class="grupo-block"
          >
            <!-- LÍNEA PADRE -->
            <div class="grupo-line">
              <div class="grupo-left">
                <v-icon size="18" :color="grupoColor(grupo)" class="mr-2">
                  mdi-flag-outline
                </v-icon>

                <span class="grupo-title">{{ grupo.nombre.toUpperCase() }}</span>
                <span class="grupo-sep">-</span>
                <span class="grupo-subtitle">{{ grupo.descripcion.toUpperCase() }}</span>
              </div>

              <span class="grupo-line-dots"></span>

              <div class="grupo-actions">
                <v-tooltip text="Agregar usuario" location="top">
                  <template #activator="{ props }">
                    <v-btn
                        v-bind="props"
                        icon
                        size="x-small"
                        variant="text"
                        @click="openAgregarUsuario(grupo)"
                    >
                      <v-icon size="18">mdi-plus</v-icon>
                    </v-btn>
                  </template>
                </v-tooltip>
              </div>
            </div>

            <!-- INTEGRANTES -->
            <div
                v-for="integrante in grupo.integrantes"
                :key="integrante.id"
                class="integrante-line"
            >
              <div class="integrante-left">
                <span class="integrante-name" style="font-size: 10px">
                  {{ getNombreUsuario(integrante) }}
                </span>
              </div>

              <span class="integrante-line-dots"></span>

              <div class="integrante-right">
                <v-btn
                    :color="integrante.estado ? 'success' : 'error'"
                    size="x-small"
                    icon
                    variant="tonal"
                    @click="abrirModalEstado(grupo, integrante)"
                >
                  <v-icon size="16">
                    {{ integrante.estado ? "mdi-check" : "mdi-close" }}
                  </v-icon>
                </v-btn>
              </div>
            </div>
          </div>

          <div v-if="!loadingTable && grupos.length === 0" class="empty-state">
            No hay grupos registrados.
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL CAMBIAR ESTADO -->
    <v-dialog v-model="dialogEstado" max-width="460">
      <v-card>
        <v-card-title class="text-h6">
          Cambiar estado
        </v-card-title>

        <v-card-text v-if="selectedIntegrante && selectedGrupo">
          <div class="mb-3">
            <div class="modal-label">Usuario</div>
            <div class="modal-value">
              {{ getNombreUsuario(selectedIntegrante) }}
            </div>
          </div>

          <div class="mb-3">
            <div class="modal-label">Grupo actual</div>
            <div class="modal-value">
              {{ selectedGrupo.nombre }}
            </div>
          </div>

          <div class="mb-3">
            <div class="modal-label">Estado actual</div>
            <div class="modal-value">
              {{ selectedIntegrante.estado ? "Activo" : "Inactivo" }}
            </div>
          </div>

          <v-select
              v-model="nuevoEstado"
              label="Si quieres cambiar el estado del grupo, selecciónalo"
              variant="outlined"
              density="comfortable"
              :items="estadoOptions"
              item-title="label"
              item-value="value"
              hide-details="auto"
          />
        </v-card-text>

        <v-card-actions class="justify-end">
          <v-btn variant="text" @click="dialogEstado = false">
            Cancelar
          </v-btn>

          <v-btn color="primary" @click="cambiarEstado">
            Cambiar estado
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- MODAL AGREGAR USUARIO -->
    <v-dialog v-model="dialogAgregarUsuario" max-width="520">
      <v-card>
        <v-card-title class="text-h6">
          Agregar usuario al grupo
        </v-card-title>

        <v-card-text>
          <div class="mb-3" v-if="selectedGrupoAdd">
            <div class="modal-label">Grupo</div>
            <div class="modal-value">{{ selectedGrupoAdd.nombre }}</div>
          </div>

          <v-text-field
              v-model="nuevoUserId"
              label="ID del usuario"
              variant="outlined"
              type="number"
              hide-details="auto"
          />
        </v-card-text>

        <v-card-actions class="justify-end">
          <v-btn variant="text" @click="dialogAgregarUsuario = false">
            Cancelar
          </v-btn>

          <v-btn color="primary" @click="agregarUsuarioGrupo">
            Agregar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue"
import { useUiStore } from "~/store/ui"
import { GrupoUsuarioService } from "~/services/grupo_usuario.service"
import {GrupoIntegrantesType, GrupoUsuarioType, UserType} from "@apptypes/api/UserType";


const useUi = useUiStore()
const { getGruposUsuarios, saveGrupoUsuario, editUsuarioGrupo } = GrupoUsuarioService()

const vista = ref<"info" | "form">("info")
const grupos = ref<GrupoUsuarioType[]>([])
const loadingTable = ref(false)
const loaded = ref(false)

const form = reactive({
  nombre: "",
  descripcion: "",
})

const dialogEstado = ref(false)
const selectedGrupo = ref<GrupoUsuarioType | null>(null)
const selectedIntegrante = ref<GrupoIntegrantesType | null>(null)
const nuevoEstado = ref<"add" | "delete" | null>(null)

const estadoOptions = [
  { label: "Activo", value: "add" },
  { label: "Inactivo", value: "delete" },
]

const dialogAgregarUsuario = ref(false)
const selectedGrupoAdd = ref<GrupoUsuarioType | null>(null)
const nuevoUserId = ref<number | null>(null)

const resetForm = () => {
  form.nombre = ""
  form.descripcion = ""
}

const goInfo = () => {
  vista.value = "info"
  resetForm()
}

const openNew = () => {
  resetForm()
  vista.value = "form"
}

const loadGrupos = async () => {
  if (loadingTable.value || loaded.value) return

  loadingTable.value = true
  try {
    const res = await getGruposUsuarios()
    grupos.value = res.data
    loaded.value = true
  } catch (e) {
    console.error(e)
  } finally {
    loadingTable.value = false
  }
}

const submitGrupo = async () => {
  if (!form.nombre || !form.descripcion) {
    return useUi.notify("El nombre y la descripción son necesarios", "warning")
  }

  try {
    await saveGrupoUsuario({
      nombre: form.nombre,
      descripcion: form.descripcion,
    })

    goInfo()
    loaded.value = false
    await loadGrupos()
  } catch (e) {
    console.error(e)
  }
}

const getNombreUsuario = (integrante: GrupoIntegrantesType) => {
  const u = integrante.usuario
  if (!u) return `${integrante.user.colaborador?.nombres+' '+integrante.user.colaborador?.apellidos}`
  return u.name || u.nombres || u.username || u.email || `Usuario #${integrante.user_id}`
}

const grupoColor = (grupo: GrupoUsuarioType) => {
  const activos = grupo.integrantes?.filter((x) => x.estado).length || 0
  return activos > 0 ? "success" : "error"
}

const abrirModalEstado = (grupo: GrupoUsuarioType, integrante: GrupoIntegrantesType) => {
  selectedGrupo.value = grupo
  selectedIntegrante.value = integrante
  nuevoEstado.value = integrante.estado ? "delete" : "add"
  dialogEstado.value = true
}

const cambiarEstado = async () => {
  if (!selectedGrupo.value || !selectedIntegrante.value || !nuevoEstado.value) return

  try {
    await editUsuarioGrupo({
      tipo: nuevoEstado.value,
      user_id: selectedIntegrante.value.user_id,
      grupo_usuario_id: selectedGrupo.value.id,
    })

    dialogEstado.value = false
    loaded.value = false
    await loadGrupos()
  } catch (e) {
    console.error(e)
  }
}

const openAgregarUsuario = (grupo: GrupoUsuarioType) => {
  selectedGrupoAdd.value = grupo
  nuevoUserId.value = null
  dialogAgregarUsuario.value = true
}

const agregarUsuarioGrupo = async () => {
  if (!selectedGrupoAdd.value || !nuevoUserId.value) {
    return useUi.notify("Debes indicar el ID del usuario", "warning")
  }

  try {
    await editUsuarioGrupo({
      tipo: "add",
      user_id: Number(nuevoUserId.value),
      grupo_usuario_id: selectedGrupoAdd.value.id,
    })

    dialogAgregarUsuario.value = false
    loaded.value = false
    await loadGrupos()
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  await loadGrupos()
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

.tk-sidebar {
  padding: 10px;
}

.tk-sidebar-header {
  padding: 10px;
  font-size: 0.95rem;
  font-weight: 700;
}

.tk-sidebar-list {
  padding-top: 8px;
}

.form-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.grupo-block {
  margin-bottom: 14px;
}

.grupo-line,
.integrante-line {
  width: 100%;
  display: flex;
  align-items: center;
  min-height: 40px;
}

.grupo-left,
.integrante-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.grupo-title {
  font-size: 1.02rem;
  font-weight: 500;
  color: #424a56;
  line-height: 1;
}

.grupo-sep {
  color: #727b88;
  font-size: 1rem;
  line-height: 1;
}

.grupo-subtitle {
  font-size: 0.95rem;
  color: #707988;
  line-height: 1;
}

.grupo-line-dots,
.integrante-line-dots {
  flex: 1;
  border-bottom: 1px dotted rgba(0, 0, 0, 0.18);
  margin: 0 10px;
}

.grupo-actions,
.integrante-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 44px;
}

.integrante-line {
  padding-left: 28px;
}

.integrante-name {
  font-size: 0.95rem;
  color: #525b67;
}

.empty-state {
  padding: 24px 12px;
  color: #7a8390;
  text-align: center;
}

.modal-label {
  font-size: 0.8rem;
  color: #6b7280;
  margin-bottom: 3px;
}

.modal-value {
  font-size: 0.97rem;
  color: #1f2937;
  font-weight: 500;
}
</style>
