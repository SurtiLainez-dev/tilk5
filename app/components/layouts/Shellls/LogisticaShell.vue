<template>
  <div className="tilk-shell">
    <div className="tilk-body">
      <div className="tilk-container tilk-content">
        <slot/>
      </div>
    </div>
  </div>
</template>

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

@media (max-width: 960px) {
  .tilk-container {
    width: 100%;
    margin: 0;
  }
}
</style>
