<template>
  <div class="task-chat-header">
    <div class="header-main">
      <v-avatar size="42" color="#eceff3" class="task-avatar">
        <span class="avatar-text">{{ initials }}</span>
      </v-avatar>

      <div class="header-info">
        <div class="header-title text-truncate">
          {{ Task?.titulo || 'Sin selección' }}
        </div>

        <div class="header-meta">
          <span>{{ Task?.detalle }}</span>
        </div>
      </div>
    </div>


    <div class="header-right">
      <v-tooltip location="top" text="Lista de Participantes">
        <template  v-slot:activator="{ props }">
          <v-btn @click="setVistaProject(VistaProjectEnum.users_list)" v-bind="props" icon="mdi-account-multiple-outline" variant="text" />
        </template>
      </v-tooltip>
      <v-btn
          color="cyan-darken-1"
          variant="flat"
          size="small"
          prepend-icon="mdi-plus"
          class="text-white add-group-btn"
          @click="abrirAgregarGrupo"
      >
        <span class="btn-text">Agregar a un Grupo</span>
      </v-btn>
    </div>

    <v-dialog v-model="dialogGrupo" max-width="520">
      <v-card>
        <v-card-title class="dialog-title">
          Agregar tarea a un grupo
        </v-card-title>

        <v-card-text>
          <v-alert
              type="info"
              variant="tonal"
              density="comfortable"
              class="mb-4"
          >
            Selecciona el grupo donde quieres agregar esta tarea.
          </v-alert>

          <v-autocomplete
              v-model="grupoSeleccionado"
              :items="Grupos"
              item-title="nombre"
              item-value="id"
              label="Grupo"
              variant="outlined"
              density="comfortable"
              :loading="load"
              clearable
          />
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />

          <v-btn
              variant="text"
              @click="dialogGrupo = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="cyan-darken-1"
              class="text-white"
              :loading="guardando"
              :disabled="!grupoSeleccionado || !Task?.id"
              @click="guardarEnGrupo"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useTKStore } from '~/store/tk/tk.store'
import { storeToRefs } from 'pinia'
import { TKTaskGrupoService } from '~/services/tk/group.service'
import {VistaProjectEnum} from "~/store/tk/tk.store";

const tkStore = useTKStore()

const idUser = ref<number>(localStorage.getItem("idUser"));
const {
  getMisGrupos,
  agregarTareaAGrupo,
} = TKTaskGrupoService()

const { setVistaPrincipal, getInbox , setVistaInbox, setVistaProject} = tkStore
const { vista, Task} = storeToRefs(tkStore)


const Grupos = ref<GruposRes[]>([])
const load = ref(false)
const guardando = ref(false)
const dialogGrupo = ref(false)
const grupoSeleccionado = ref<number | null>(null)

const initials = computed(() => {
  const title = Task.value?.titulo || 'NA'

  return String(title)
      .replace('#', '')
      .split(/[.\s]/)
      .filter(Boolean)
      .map((x: string) => x[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
})

const abrirAgregarGrupo = async () => {
  dialogGrupo.value = true
  grupoSeleccionado.value = null

  if (Grupos.value.length === 0) {
    await getGrupos()
  }
}

const getGrupos = async () => {
  load.value = true

  try {
    const res = await getMisGrupos()
    Grupos.value = res?.grupos || []
  } finally {
    load.value = false
  }
}

const guardarEnGrupo = async () => {
  if (!Task.value?.id || !grupoSeleccionado.value) return

  guardando.value = true

  try {
    await agregarTareaAGrupo({
      t_k_task_id: Task.value.id,
      t_k_task_grupo_id: grupoSeleccionado.value,
    })

    dialogGrupo.value = false
    grupoSeleccionado.value = null
    await getInbox()
  } finally {
    guardando.value = false
  }
}

onMounted(async () => {
  await getGrupos()
})

type GruposRes = {
  id: number
  nombre: string
}
</script>

<style scoped>
.task-chat-header {
  min-height: 78px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 18px;
  background: #f6f1ea;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.header-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.header-info {
  min-width: 0;
  flex: 1;
}

.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #2c3138;
  max-width: 100%;
}

.header-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
  color: #5f6c7b;
  font-size: 11px;
}

.header-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.avatar-text {
  font-weight: 800;
  color: #525a66;
}

.add-group-btn {
  letter-spacing: 0.5px;
}

.dialog-title {
  font-weight: 800;
  color: #263238;
}

@media (max-width: 960px) {
  .header-title {
    font-size: 18px;
  }

  .task-chat-header {
    padding: 10px 14px;
  }
}

@media (max-width: 600px) {
  .task-chat-header {
    align-items: flex-start;
  }

  .task-avatar {
    width: 36px !important;
    height: 36px !important;
    min-width: 36px !important;
  }

  .header-title {
    font-size: 15px;
    line-height: 1.2;
  }

  .header-meta {
    font-size: 10px;
    max-height: 32px;
    overflow: hidden;
  }

  .add-group-btn {
    min-width: 42px;
    width: 42px;
    padding: 0 !important;
  }

  .btn-text {
    display: none;
  }
}
</style>
