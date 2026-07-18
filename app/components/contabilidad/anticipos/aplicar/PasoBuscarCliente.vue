<template>
  <v-card
      class="step-card"
      rounded="xl"
      elevation="0"
      border
  >
    <div class="step-icon">
      <v-icon size="30">
        mdi-account-search-outline
      </v-icon>
    </div>

    <h2 class="step-title">
      Buscar cliente
    </h2>

    <p class="step-description">
      Ingrese la identidad para consultar los anticipos pendientes.
    </p>

    <v-form @submit.prevent="emitirBusqueda">
      <v-text-field
          :model-value="identidad"
          label="Identidad del cliente"
          placeholder="0801-1990-12345"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-card-account-details-outline"
          clearable
          autofocus
          :disabled="cargando"
          @update:model-value="
          emit('update:identidad', String($event || ''))
        "
      />

      <v-btn
          block
          size="large"
          color="primary"
          rounded="lg"
          prepend-icon="mdi-magnify"
          :loading="cargando"
          @click="emitirBusqueda"
      >
        Buscar anticipos
      </v-btn>
    </v-form>
  </v-card>
</template>

<script setup lang="ts">
defineProps<{
  identidad: string
  cargando: boolean
}>()

const emit = defineEmits<{
  (
      event: 'update:identidad',
      value: string
  ): void

  (
      event: 'buscar'
  ): void
}>()

const emitirBusqueda = () => {
  emit('buscar')
}
</script>

<style scoped>
.step-card {
  padding: 24px;
}

.step-icon {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  margin: 0 auto 16px;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.step-title {
  margin: 0;
  text-align: center;
  font-size: 1.35rem;
  font-weight: 800;
}

.step-description {
  max-width: 440px;
  margin: 8px auto 24px;
  color: rgba(var(--v-theme-on-surface), 0.65);
  text-align: center;
}
</style>
