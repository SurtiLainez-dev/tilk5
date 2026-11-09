<template>
  <v-app>
    <v-main class="garantias-main">
      <slot />
    </v-main>
  </v-app>
</template>

<script setup lang="ts">

</script>

<style scoped>
.garantias-main {
  width: 100%;
  height: 100dvh;
  min-width: 0;
  padding: 0 !important;
  overflow: hidden;
}
</style>
