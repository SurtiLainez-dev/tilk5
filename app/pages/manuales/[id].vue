<script setup lang="ts">
import TkContenido from '~/components/tasks/TkContenido.vue'
import { useUiStore } from '~/store/ui'

definePageMeta({
  name: 'tk-manual-lectura',
  path: '/apps/tk/manuales/:id',
  layout: false,
  validate: route => typeof route.params.id === 'string' && /^[1-9]\d{0,19}$/.test(route.params.id),
})

const ruta = useRoute()
const ui = useUiStore()
const manualId = computed(() => String(ruta.params.id))
useHead({ title: 'Manual de trabajo · Tilk' })
</script>

<template>
  <v-app class="manual-app">
    <header class="manual-marca">
      <div class="manual-ancho manual-marca-interior">
        <NuxtLink to="/inicio" class="manual-inicio" aria-label="Ir al inicio de Tilk">
          <img src="/tilk-logo.png" alt="Tilk" width="36" height="36">
        </NuxtLink>
        <span>Manuales de Tilk</span>
      </div>
    </header>
    <v-main>
      <div class="manual-ancho manual-lectura">
        <TkContenido :key="manualId" tipo="MANUAL" :manual-id="manualId" />
      </div>
    </v-main>
    <v-snackbar v-model="ui.notifyOpen" :timeout="ui.notifyTimeout" :color="ui.notifyColor">
      {{ ui.notifyText }}
    </v-snackbar>
  </v-app>
</template>

<style scoped>
.manual-app { background: rgb(var(--v-theme-background)); }
.manual-marca { border-bottom: 1px solid rgba(var(--v-theme-on-surface), .12); background: rgb(var(--v-theme-surface)); }
.manual-ancho { width: min(1120px, calc(100% - 2rem)); margin-inline: auto; }
.manual-marca-interior { display: flex; align-items: center; gap: 14px; min-height: 68px; font-weight: 700; }
.manual-inicio { display: inline-flex; align-items: center; }
.manual-inicio img { object-fit: contain; }
.manual-lectura { padding-block: clamp(1rem, 3.5vw, 2.75rem); }
</style>
