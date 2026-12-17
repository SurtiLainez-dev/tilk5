<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <ClientOnly>
      <ChatInternoDrawer v-if="layoutPropio && mostrarChat" />
    </ClientOnly>
    <NotificacionFloatingButton
      v-if="layoutPropio && route.name !== 'aprobar-recibo' && route.path !== '/inscribir-equipo' && route.name !== 'dispositivo-no-registrado'"
    />
  </div>
</template>

<script setup lang="ts">
import NotificacionFloatingButton from '~/components/notificaciones/NotificacionFloatingButton.vue'

import ChatInternoDrawer from '~/components/chat-interno/ChatInternoDrawer.vue'

const route = useRoute()
const layoutPropio = computed(() => route.name !== 'tk-manual-lectura'
  && route.meta.layout !== undefined && route.meta.layout !== 'default')
const { disponible } = useChatInterno()
const mostrarChat = computed(() => disponible.value
  && (/^\/inicio\/?$/.test(route.path) || route.path.startsWith('/apps/')))
</script>

