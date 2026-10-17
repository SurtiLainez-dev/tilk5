
<template>
  <v-card class="modulo-card" elevation="0" rounded="lg">
    <div class="d-flex align-center ga-2 mb-3">
      <v-icon icon="mdi-close-circle-outline" color="error" />
      <strong>Rechazar garantía</strong>
    </div>

    <v-alert
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-3"
    >
      Al rechazar la garantía, la ficha se cerrará y se
      generará automáticamente un comentario de rechazo.
    </v-alert>

    <v-select
        v-model="rechazadoPor"
        label="Rechazado por"
        :items="[
        { title: 'Proveedor', value: 'PROVEEDOR' },
        { title: 'Surtidora Laínez', value: 'SURTIDORA_LAINEZ' }
      ]"
        variant="outlined"
        density="compact"
        hide-details
        class="mb-3"
    />

    <v-textarea
        v-model="motivo"
        label="Motivo del rechazo"
        placeholder="Explica detalladamente por qué se rechaza esta garantía..."
        variant="outlined"
        density="compact"
        rows="3"
        auto-grow
        counter="5000"
        maxlength="5000"
    />

    <v-alert
        v-if="error"
        type="error"
        density="compact"
        variant="tonal"
        class="mb-3"
    >
      {{ error }}
    </v-alert>

    <div class="d-flex justify-end">
      <v-btn
          color="error"
          variant="tonal"
          size="small"
          prepend-icon="mdi-close-circle-outline"
          :disabled="motivo.trim().length < 10 || !rechazadoPor"
          @click="confirmar = true"
      >
        Rechazar garantía
      </v-btn>
    </div>

    <v-dialog v-model="confirmar" max-width="440">
      <v-card>
        <v-card-title>Confirmar rechazo</v-card-title>
        <v-card-text>
          Esta acción cerrará la garantía y registrará el motivo
          y la fecha del rechazo. ¿Deseas continuar?
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="confirmar = false">
            Cancelar
          </v-btn>
          <v-btn
              color="error"
              :loading="loading"
              @click="guardar"
          >
            Confirmar rechazo
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useFichaGarantiaAcciones } from '@/composables/sac/useFichaGarantiaAcciones'

const props = defineProps<{
  slug: string
}>()

const emit = defineEmits<{
  (e: 'actualizado'): void
}>()

const { rechazar, loading, error } =
    useFichaGarantiaAcciones(props.slug)

const rechazadoPor = ref<'PROVEEDOR' | 'SURTIDORA_LAINEZ'>('PROVEEDOR')
const motivo = ref('')
const confirmar = ref(false)

async function guardar() {
  if (motivo.value.trim().length < 10) return

  try {
    await rechazar(rechazadoPor.value, motivo.value.trim())
    confirmar.value = false
    emit('actualizado')
  } catch {
    confirmar.value = false
  }
}
</script>

<style scoped>
.modulo-card {
  border: 1px solid rgba(var(--v-border-color), .12);
  padding: 15px;
  font-size: 13px;
}
</style>
