
<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  useDisenoNatural,
  type DatosDisenoNatural
} from '~/composables/inventario/disenos/useDisenoNatural'

import InventarioDisenoPreview from '~/components/tilk/inventario/InventarioDisenoPreview.vue'

const props = defineProps<{
  modelValue: boolean
  datos: DatosDisenoNatural | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

const dialogPreview = ref(false)

const {
  generando,
  error,
  imagenGenerada,
  generar,
  descargar
} = useDisenoNatural()

async function seleccionarNatural() {
  if (!props.datos || generando.value) return

  try {
    await generar(props.datos)

    dialog.value = false

    // Esperar a que termine de cerrarse el catálogo.
    await new Promise<void>(resolve => {
      requestAnimationFrame(() => resolve())
    })

    dialogPreview.value = true
  } catch (e) {
    console.error('Error generando Diseño natural:', e)
  }
}

function descargarNatural() {
  if (!props.datos) return

  descargar(props.datos.articulo.codigo_sistema)
}
</script>

<template>
  <!-- CATÁLOGO -->
  <v-dialog
      v-model="dialog"
      max-width="520"
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-4">
        <div class="d-flex align-center ga-3">
          <v-avatar
              color="deep-orange"
              variant="tonal"
              rounded="lg"
              size="42"
          >
            <v-icon icon="mdi-palette-outline" />
          </v-avatar>

          <div>
            <div class="text-subtitle-1 font-weight-bold">
              Catálogo de diseños
            </div>

            <div class="text-caption text-medium-emphasis">
              Selecciona el diseño para tu artículo
            </div>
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

      <v-card-text class="pa-4">
        <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-3"
        >
          {{ error }}
        </v-alert>

        <v-btn
            block
            size="large"
            color="deep-orange"
            variant="tonal"
            rounded="lg"
            prepend-icon="mdi-image-outline"
            :loading="generando"
            :disabled="!datos"
            class="text-none font-weight-bold"
            @click="seleccionarNatural"
        >
          Diseño natural
        </v-btn>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-3">
        <v-spacer />

        <v-btn
            variant="text"
            @click="dialog = false"
        >
          Cerrar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- VISTA PREVIA -->
  <InventarioDisenoPreview
      v-model="dialogPreview"
      :imagen="imagenGenerada"
      :nombre="datos?.articulo.nombre_articulo"
      :codigo="datos?.articulo.codigo_sistema"
      @descargar="descargarNatural"
  />
</template>
