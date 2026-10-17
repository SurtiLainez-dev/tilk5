
<template>
  <v-card
      elevation="0"
      rounded="lg"
      class="recepcion-card"
  >
    <div class="d-flex align-center ga-2 mb-3">
      <v-icon
          icon="mdi-clipboard-check-outline"
          color="warning"
          size="24"
      />

      <div>
        <div class="text-subtitle-1 font-weight-bold">
          Recepción de garantía
        </div>
        <div class="text-caption text-medium-emphasis">
          Esta ficha se encuentra pendiente.
        </div>
      </div>
    </div>

    <v-alert
        type="info"
        variant="tonal"
        density="compact"
        class="mb-3"
    >
      Para recibir la garantía, registra primero
      el comentario inicial del cliente.
    </v-alert>

    <div class="text-body-2 font-weight-bold mb-1">
      Comentario reportado por el cliente
    </div>

    <div class="comentario-cliente mb-4">
      {{ comentarioCliente || 'No se registró un comentario.' }}
    </div>

    <v-textarea
        v-model="comentario"
        label="Comentario inicial del cliente"
        placeholder="Describe el problema reportado, las condiciones del artículo y la información proporcionada por el cliente..."
        variant="outlined"
        density="compact"
        rows="4"
        auto-grow
        counter="5000"
        maxlength="5000"
        :disabled="loading"
        :rules="[
        (v: string) =>
          v.trim().length >= 5 ||
          'Escribe al menos 5 caracteres.'
      ]"
    />

    <div class="d-flex justify-end mt-3">
      <v-btn
          color="success"
          prepend-icon="mdi-check-circle-outline"
          :loading="loading"
          :disabled="comentario.trim().length < 5"
          @click="confirmar = true"
      >
        Marcar como recibido
      </v-btn>
    </div>

    <v-dialog
        v-model="confirmar"
        max-width="440"
    >
      <v-card rounded="lg">
        <v-card-title>
          Confirmar recepción
        </v-card-title>

        <v-card-text>
          La ficha cambiará de
          <strong>Pendiente</strong> a
          <strong>Recibido</strong>.
          Se guardará el comentario inicial.
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn
              variant="text"
              @click="confirmar = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="success"
              :loading="loading"
              @click="guardar"
          >
            Confirmar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  comentarioCliente?: string | null
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'recibir', comentario: string): void
}>()

const comentario = ref('')
const confirmar = ref(false)

function guardar() {
  if (props.loading) return

  const texto = comentario.value.trim()

  if (texto.length < 5) return

  confirmar.value = false
  emit('recibir', texto)
}
</script>

<style scoped>
.recepcion-card {
  border: 1px solid rgba(var(--v-border-color), .12);
  padding: 18px;
}

.comentario-cliente {
  padding: 13px;
  border-radius: 8px;
  background: rgba(var(--v-theme-primary), .045);
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

@media (max-width: 600px) {
  .recepcion-card {
    padding: 12px;
  }
}
</style>
