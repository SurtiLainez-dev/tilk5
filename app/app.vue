<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <NotificacionFloatingButton />
  </div>
</template>

<script setup lang="ts">
import NotificacionFloatingButton from '~/components/notificaciones/NotificacionFloatingButton.vue'
</script>
