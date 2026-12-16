<template>
  <header class="module-header">
    <div class="module-header-inner">
      <div class="module-brand">
        <v-btn icon="mdi-view-dashboard-outline" size="small" variant="text"
          :aria-expanded="menuOpen" aria-controls="tilk-open-tabs" :aria-label="menuOpen ? 'Cerrar menú lateral' : 'Abrir menú lateral'"
          @click="$emit('toggle-menu')" />
        <span class="module-title" :title="title">{{ title }}</span>
      </div>
      <div class="module-actions" role="group" aria-label="Acciones de Tilk">
        <slot name="actions" />
      </div>
      <nav v-if="$slots.default" class="module-nav" :aria-label="'Menú de ' + title">
        <slot />
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{ title: string; menuOpen: boolean }>()
defineEmits<{ 'toggle-menu': [] }>()
</script>

<style scoped>
.module-header {
  position: sticky;
  top: calc(var(--tabs-height, 0px) + var(--top-header-height, 0px));
  z-index: 20;
  color: white;
  background: linear-gradient(105deg, #0b3761, #0d4e83);
  box-shadow: 0 3px 14px #0a294029;
}

.module-header-inner {
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-areas: 'brand nav actions';
  align-items: center;
  gap: 12px;
  min-height: 56px;
  max-width: 1280px;
  margin-inline: auto;
  padding: 6px clamp(12px, 3vw, 32px);
}

.module-brand, .module-nav, .module-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.module-brand { grid-area: brand; }
.module-nav { grid-area: nav; flex-wrap: wrap; }
.module-actions { grid-area: actions; justify-content: flex-end; }
.module-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; }

@media (max-width: 800px) {
  .module-header-inner {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas: 'brand actions';
    gap: 6px;
  }

  .module-header-inner:has(.module-nav) {
    grid-template-areas: 'brand actions' 'nav nav';
  }
}
</style>
