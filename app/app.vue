<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <NotificacionFloatingButton
      v-if="route.name !== 'aprobar-recibo' && route.path !== '/inscribir-equipo' && route.name !== 'dispositivo-no-registrado'"
    />
  </div>
</template>

<script setup lang="ts">
import NotificacionFloatingButton from '~/components/notificaciones/NotificacionFloatingButton.vue'

const route = useRoute()
</script>

