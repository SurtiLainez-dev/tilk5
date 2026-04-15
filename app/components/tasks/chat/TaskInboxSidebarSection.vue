<template>
  <div class="sidebar-section">
    <div class="sidebar-section-title">
      {{ title }}
    </div>

    <div class="sidebar-section-content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<style scoped>
.sidebar-section {
  margin-top: 8px;
}

.sidebar-section-title {
  padding: 10px 16px 8px;
  font-size: 13px;
  font-weight: 800;
  color: #cfd6e4;
  text-transform: none;
}

.sidebar-section-content {
  display: flex;
  flex-direction: column;
}
</style>
