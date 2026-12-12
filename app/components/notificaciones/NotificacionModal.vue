<template>
  <v-dialog
      v-model="dialog"
      max-width="560"
      persistent
  >
    <v-card rounded="lg">
      <v-card-title class="modal-header">
        <div>
          <h3>{{ notificacion?.nombre }}</h3>
          <span>{{ fecha }}</span>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            @click="cerrar"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="modal-body">
        <p class="breve">
          {{ notificacion?.detalle_breve || 'Sin detalle breve' }}
        </p>

        <p class="largo">
          {{ notificacion?.detalle_largo || 'Sin detalle largo' }}
        </p>

        <v-alert
            v-if="notificacion?.ruta"
            type="info"
            variant="tonal"
            density="comfortable"
            class="mt-4"
        >
          Esta notificación tiene una ruta relacionada.
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />

        <v-btn
            variant="text"
            @click="cerrar"
        >
          Cerrar
        </v-btn>

        <v-btn
            v-if="rutaTarea"
            color="cyan-darken-1"
            class="text-white"
            @click="irRuta"
        >
          Abrir
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import type { NotificacionType } from '~/store/notificacion.store'

const props = defineProps<{
  modelValue: boolean
  notificacion: NotificacionType | null
}>()

const emit = defineEmits(['update:modelValue'])

const router = useRouter()

const dialog = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

const cerrar = () => {
  dialog.value = false
}

const fecha = computed(() => {
  if (!props.notificacion?.created_at) return ''

  return new Date(props.notificacion.created_at).toLocaleString('es-HN', {
    timeZone: 'America/Tegucigalpa',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
})

const rutaTarea = computed(() => /^\/apps\/tk\?tarea=[1-9]\d*$/.test(props.notificacion?.ruta || ''))

const irRuta = () => {
  if (!rutaTarea.value || !props.notificacion?.ruta) return

  const ruta = props.notificacion.parametro
      ? `${props.notificacion.ruta}/${props.notificacion.parametro}`
      : props.notificacion.ruta

  dialog.value = false
  router.push(ruta)
}
</script>

<style scoped>
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px 22px;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  color: #263238;
}

.modal-header span {
  font-size: 12px;
  color: #8a97a5;
}

.modal-body {
  padding: 22px;
}

.breve {
  font-size: 16px;
  color: #37474f;
  margin-bottom: 14px;
}

.largo {
  color: #607d8b;
  line-height: 1.6;
  white-space: pre-line;
}
</style>
