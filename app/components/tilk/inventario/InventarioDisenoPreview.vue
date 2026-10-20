
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: boolean
  imagen: string | null
  nombre?: string
  codigo?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'descargar'): void
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})
</script>

<template>
  <v-dialog
      v-model="dialog"
      width="96%"
      max-width="1550"
      scrollable
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center ga-3 pa-3 px-4">
        <v-avatar color="deep-orange" variant="tonal" rounded="lg">
          <v-icon icon="mdi-image-outline" />
        </v-avatar>

        <div class="flex-grow-1 overflow-hidden">
          <div class="text-subtitle-1 font-weight-bold">
            Diseño natural
          </div>
          <div class="text-caption text-medium-emphasis text-truncate">
            {{ nombre }} · {{ codigo }}
          </div>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            @click="dialog = false"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="preview-contenido pa-3 pa-md-5">
        <div v-if="imagen" class="preview-marco">
          <img
              :src="imagen"
              alt="Promoción generada automáticamente"
              class="preview-imagen"
          />
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-3 px-4">
        <span class="text-caption text-medium-emphasis">
          PNG · 1536 × 1024 px
        </span>

        <v-spacer />

        <v-btn
            variant="text"
            @click="dialog = false"
        >
          Cerrar
        </v-btn>

        <v-btn
            color="deep-orange"
            variant="flat"
            prepend-icon="mdi-download"
            :disabled="!imagen"
            @click="emit('descargar')"
        >
          Descargar PNG
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.preview-contenido {
  background: #e9edf2;
  max-height: 78vh;
  overflow: auto;
}

.preview-marco {
  display: flex;
  justify-content: center;
  align-items: center;
}

.preview-imagen {
  display: block;
  width: 100%;
  height: auto;
  max-height: 72vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 5px 24px rgba(0, 0, 0, 0.14);
}
</style>
