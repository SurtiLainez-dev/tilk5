
<template>
  <div
      class="tilk-shell"
      :class="{ 'sac-full-width': esAnchoCompleto }"
  >
    <div class="tilk-body">
      <div class="tilk-container tilk-content">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const esAnchoCompleto = computed(() => {
  const path = route.path.replace(/\/+$/, '')

  return (
      path === '/apps/sac/traspasos' ||
      path === '/apps/sac/fichas_garantias' ||
      path.startsWith('/apps/sac/fichas_garantias/')
  )
})
</script>

<style scoped>
.tilk-shell {
  width: 100%;
  min-height: 100%;
}

:deep(.v-btn--icon) {
  color: rgba(255, 255, 255, 0.92);
}

.tilk-body {
  width: 100%;
  padding: 18px 0 28px;
}

.tilk-container {
  width: min(1200px, calc(100% - 48px));
  margin: 0 auto;
}

.tilk-content {
  padding-top: 18px;
}

/*
 * PÁGINAS DE FICHAS DE GARANTÍAS
 * Sin restricción de ancho ni márgenes.
 */
.sac-full-width {
  width: 100%;
  min-height: 100dvh;
}

.sac-full-width .tilk-body {
  width: 100%;
  padding: 0;
}

.sac-full-width .tilk-container {
  width: 100%;
  max-width: none;
  margin: 0;
}

.sac-full-width .tilk-content {
  padding-top: 0;
}
</style>
