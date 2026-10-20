
<script setup lang="ts">
import { computed, ref } from 'vue'

type TamanoEtiqueta = 'media' | '4x6' | 'carta'

const props = defineProps<{
  modelValue: boolean
  slug: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

const tamano = ref<TamanoEtiqueta>('media')

const opciones = [
  {
    value: 'media' as const,
    titulo: 'Media carta horizontal',
    medidas: '8.5 × 5.5 pulgadas',
    descripcion: 'Ideal para exhibición. Sin fotografía.',
    icono: 'mdi-card-text-outline',
    recomendado: true
  },
  {
    value: '4x6' as const,
    titulo: 'Etiqueta 4 × 6',
    medidas: '4 × 6 pulgadas · Vertical',
    descripcion: 'Compacta, con fotografía principal.',
    icono: 'mdi-image-outline',
    recomendado: false
  },
  {
    value: 'carta' as const,
    titulo: 'Carta completa',
    medidas: '8.5 × 11 pulgadas',
    descripcion: 'Para promociones y carteles grandes.',
    icono: 'mdi-file-document-outline',
    recomendado: false
  }
]

function generarEtiqueta() {
  if (!props.slug) return

  const url = `/apps/tilk/inventario/etiqueta/${encodeURIComponent(
      props.slug
  )}?tamano=${tamano.value}`

  // Se ejecuta directamente desde el clic para evitar
  // que el navegador bloquee la nueva pestaña.
  const nuevaVentana = window.open(url, '_blank')

  if (nuevaVentana) {
    nuevaVentana.opener = null
    dialog.value = false
  } else {
    // Alternativa cuando el navegador bloquea popups.
    window.location.assign(url)
  }
}
</script>

<template>
  <v-dialog v-model="dialog" max-width="560">
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center ga-3 pa-4">
        <v-avatar color="primary" variant="tonal" rounded="lg">
          <v-icon icon="mdi-printer-outline" />
        </v-avatar>

        <div class="flex-grow-1">
          <div class="text-subtitle-1 font-weight-bold">
            Generar etiqueta
          </div>
          <div class="text-caption text-medium-emphasis">
            Selecciona el formato de impresión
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
        <div class="d-flex flex-column ga-3">
          <v-card
              v-for="opcion in opciones"
              :key="opcion.value"
              variant="outlined"
              rounded="lg"
              class="opcion-etiqueta"
              :class="{ seleccionada: tamano === opcion.value }"
              @click="tamano = opcion.value"
          >
            <v-card-text class="pa-3">
              <div class="d-flex align-center ga-3">
                <v-avatar
                    size="46"
                    rounded="lg"
                    :color="tamano === opcion.value ? 'primary' : 'grey'"
                    variant="tonal"
                >
                  <v-icon :icon="opcion.icono" />
                </v-avatar>

                <div class="flex-grow-1">
                  <div class="d-flex align-center flex-wrap ga-2">
                    <span class="text-body-2 font-weight-bold">
                      {{ opcion.titulo }}
                    </span>

                    <v-chip
                        v-if="opcion.recomendado"
                        color="success"
                        size="x-small"
                        variant="tonal"
                    >
                      Recomendado
                    </v-chip>
                  </div>

                  <div class="text-caption text-medium-emphasis">
                    {{ opcion.medidas }}
                  </div>

                  <div class="text-caption mt-1">
                    {{ opcion.descripcion }}
                  </div>
                </div>

                <v-icon
                    :icon="
                    tamano === opcion.value
                      ? 'mdi-radiobox-marked'
                      : 'mdi-radiobox-blank'
                  "
                    :color="tamano === opcion.value ? 'primary' : 'grey'"
                />
              </div>
            </v-card-text>
          </v-card>
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-btn variant="text" @click="dialog = false">
          Cancelar
        </v-btn>

        <v-spacer />

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-open-in-new"
            :disabled="!slug"
            @click="generarEtiqueta"
        >
          Generar etiqueta
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.opcion-etiqueta {
  cursor: pointer;
  transition: border-color .15s, background-color .15s;
}

.opcion-etiqueta:hover {
  background: rgba(var(--v-theme-primary), .035);
}

.opcion-etiqueta.seleccionada {
  border: 2px solid rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .045);
}
</style>
