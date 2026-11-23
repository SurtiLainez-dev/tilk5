
<script setup lang="ts">
defineProps<{
  tieneCliente: boolean
  tieneArticulos: boolean
}>()

const emit = defineEmits<{
  limpiar: []
  continuar: []
}>()
</script>

<template>
  <div class="vc-footer">
    <v-btn
        color="error"
        variant="outlined"
        prepend-icon="mdi-delete-outline"
        size="small"
        @click="emit('limpiar')"
    >
      Limpiar carrito
    </v-btn>

    <div class="vc-footer-derecha">
      <v-btn
          color="primary"
          variant="outlined"
          prepend-icon="mdi-content-save-outline"
          size="small"
          disabled
      >
        Guardar carrito
      </v-btn>

      <v-btn
          color="primary"
          variant="flat"
          append-icon="mdi-arrow-right"
          size="small"
          :disabled="!tieneCliente || !tieneArticulos"
          @click="emit('continuar')"
      >
        Continuar
      </v-btn>
    </div>
  </div>
</template>

<style scoped>
.vc-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
}

.vc-footer-derecha {
  display: flex;
  gap: 8px;
}

@media (max-width: 600px) {
  .vc-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .vc-footer-derecha {
    display: flex;
    flex-direction: column;
  }

  .vc-footer :deep(.v-btn) {
    width: 100%;
  }
}
</style>
