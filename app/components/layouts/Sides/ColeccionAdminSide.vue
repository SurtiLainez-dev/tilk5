<template>
  <div class="tilk-topbar">
    <div class="tilk-container">
      <div class="tilk-topbar-inner">

        <div class="brand">
          <button
              type="button"
              class="hero-left hero-left--button"
              @click="toggleLeftDrawer"
              aria-label="Abrir menú lateral"
          >
            <v-icon size="18" class="mr-2">mdi-view-dashboard</v-icon>
          </button>
          <span class="brand-title">Colección Admin</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/store/ui'

defineProps<{ tabId: string }>()

const ui = useUiStore()
const toggleLeftDrawer = () => ui.setSide()
</script>

<style scoped>
.tilk-topbar {
  position: sticky;
  top: calc(var(--tabs-height) + var(--top-header-height));
  z-index: 20;
  background: #0b4c8c;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08);
}

.tilk-topbar-inner {
  height: 56px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.brand {
  display: flex;
  align-items: center;
  color: rgba(255, 255, 255, 0.92);
  font-weight: 700;
  letter-spacing: 0.2px;
  min-width: 140px;
}

.brand-title {
  font-size: 14px;
}

.tilk-container {
  width: min(1200px, calc(100% - 48px));
  margin: 0 auto;
}

</style>
