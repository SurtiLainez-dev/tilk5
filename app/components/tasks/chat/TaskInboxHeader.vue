<template>
  <div class="task-chat-header">
    <div class="header-left">
      <v-avatar size="42" color="#eceff3">
        <span class="avatar-text">{{ initials }}</span>
      </v-avatar>

      <div class="min-w-0">
        <div class="header-title text-truncate">
          {{ Project.nombre || 'Sin selección' }}
        </div>

        <div class="header-meta">
          <span style="font-size: 11px">{{Project.detalle}}</span>
<!--          <v-chip size="small" color="info" variant="flat">Pre-task</v-chip>-->
<!--          <v-chip size="small" variant="outlined">Solicitud</v-chip>-->
<!--          <v-chip size="small" variant="outlined">{{ conversation?.area || 'Área' }}</v-chip>-->
        </div>
      </div>
    </div>
    <div class="header-right">
      <v-tooltip location="top" text="Cambiar reponsable">
        <template  v-slot:activator="{ props }">
          <v-btn v-if="idUser == ProjectCreator" @click="setVistaProject(VistaProjectEnum.switch_responsable)" v-bind="props" icon="mdi-account-switch" variant="text" />
        </template>
      </v-tooltip>
      <v-tooltip location="top" text="Lista de Participantes">
        <template  v-slot:activator="{ props }">
          <v-btn @click="setVistaProject(VistaProjectEnum.users_list)" v-bind="props" icon="mdi-account-multiple-outline" variant="text" />
        </template>
      </v-tooltip>
      <v-tooltip location="top" text="Agregar Participante">
        <template  v-slot:activator="{ props }">
          <v-btn v-if="(idUser == ProjectCreator) || (idUser == ProjectResponsable)"  @click="setVistaProject(VistaProjectEnum.add_user)"
                 v-bind="props" icon="mdi-account-plus" variant="text" />
        </template>
      </v-tooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {useTKStore} from "~/store/tk/tk.store";
import {storeToRefs} from "pinia";
import {VistaProjectEnum} from "~/store/tk/tk.store";

const idUser = ref<number>(localStorage.getItem("idUser"));
const tkStore = useTKStore()
const { vista, Project, ProjectCreator, ProjectResponsable } = storeToRefs(tkStore)
const { setVistaProject } = tkStore

const initials = computed(() => {
  const title = Project.value.nombre || 'NA'
  return String(title)
      .replace('#', '')
      .split(/[.\s]/)
      .filter(Boolean)
      .map((x: string) => x[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
})
</script>

<style scoped>
.task-chat-header {
  height: 78px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  background: #f6f1ea;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #2c3138;
}

.header-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 2px;
}

.avatar-text {
  font-weight: 800;
  color: #525a66;
}
</style>
