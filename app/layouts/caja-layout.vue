<template>
  <v-app>
    <v-main class="caja-main">
      <slot />
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
</script>

<style scoped>
.caja-main {
  width: 100%;
  min-width: 0;
  min-height: 100dvh;
  padding: 0 !important;
  background: #f5f7fb;
}
</style>
