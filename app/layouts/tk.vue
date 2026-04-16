<template>
  <v-app class="tk-app">
    <v-main class="tk-main">
      <div class="tk-container">
        <slot />
      </div>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
</script>

<style scoped>
.tk-app {
  height: 100vh;
  overflow: hidden;
}

.tk-main {
  height: 100vh;
  overflow: hidden;
  background-color: #1ec31e;
}

.tk-container {
  height: 100%;
  width: 100%;
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
