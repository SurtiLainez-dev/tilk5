<script setup lang="ts">
definePageMeta({
  layout: 'microservicios',
  middleware: 'surtilainez-portal'
})

const { getSession, clearSession } = usePortalSession()

const session = computed(() => getSession())

async function salir() {
  clearSession()
  await navigateTo('/surtilainez')
}
</script>

<template>
  <v-container class="py-8">
    <v-card rounded="xl" class="pa-6">
      <div class="text-h5 font-weight-bold mb-2">
        Portal de microservicios
      </div>

      <div class="text-body-1 mb-4">
        Bienvenido.
      </div>

      <div class="text-body-2 mb-6">
        Identidad activa:
        <strong>{{ session?.identidad }}</strong>
      </div>

      <v-btn color="primary" @click="salir">
        Cerrar sesión
      </v-btn>
    </v-card>
  </v-container>
</template>
