<template>
  <v-app>
    <v-main class="garantias-layout">
      <slot />
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
</script>

<style scoped>
.garantias-layout {
  height: 100dvh;
  overflow: hidden;
  background: #f5f7fb;
}

:deep(.v-theme--dark) .garantias-layout {
  background: #121821;
}
</style>
