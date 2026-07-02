<template>
  <div>
    <component
        v-if="componenteRelacionado"
        :is="componenteRelacionado"
        :task="task"
        :relacion-id="task.relacion_id"
    />

    <v-alert
        v-else
        type="info"
        variant="tonal"
        rounded="lg"
    >
      Esta tarea tiene relación con {{ task.relacion_tabla }}, pero todavía no tiene componente configurado.
    </v-alert>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import TaskPrecalificacionCredito from "@app/components/tasks/TaskPrecalificacionCredito.vue";
import {TKTaskType} from "@apptypes/tk/TKType";

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
})

const componentesRelacionados: Record<string, any> = {
  precalificacions: TaskPrecalificacionCredito,

}

const componenteRelacionado = computed(() => {
  return componentesRelacionados[props.task?.relacion_tabla] || null
})
</script>
