<template>
  <div className="task-chat-header">
    <div className="header-left">
      <div className="min-w-0">
        <div className="header-title text-truncate">
          {{titulo}}
        </div>

        <div className="header-meta">
          <span style="font-size: 11px">-</span>
          <!--          <v-chip size="small" color="info" variant="flat">Pre-task</v-chip>-->
          <!--          <v-chip size="small" variant="outlined">Solicitud</v-chip>-->
          <!--          <v-chip size="small" variant="outlined">{{ conversation?.area || 'Área' }}</v-chip>-->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed} from 'vue'
import {useTKStore} from "~/store/tk/tk.store";
import {storeToRefs} from "pinia";
import {VistaProjectEnum} from "~/store/tk/tk.store";

const tkStore = useTKStore()
const {vista, Task} = storeToRefs(tkStore)
const {setVistaProject} = tkStore
const props = defineProps<{
  titulo: string
}>()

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
