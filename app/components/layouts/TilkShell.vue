<template>
  <div class="tilk-shell">
    <div class="tilk-body">
      <div  class="tilk-container tilk-content">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tilk-shell {
  width: 100%;
  min-height: 100%;
}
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

.menus {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
}
.actions {
  display: flex;
  align-items: center;
  gap: 4px;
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
  padding-top: 10px;
}
@media (max-width: 960px) {
  .tilk-container {
    width: 100%;
    margin: 0;
  }
}
</style>
