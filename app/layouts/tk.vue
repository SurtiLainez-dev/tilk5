<template>
  <v-app class="tk-app">
    <v-main class="tk-main">
      <div class="tk-container">
        <slot />
      </div>
    </v-main>

    <v-snackbar
        v-model="ui.notifyOpen"
        :timeout="ui.notifyTimeout"
        :color="ui.notifyColor"
        class="text-white"
        location="top"
    >
      {{ ui.notifyText }}
      <template #actions>
        <v-btn variant="text" @click="ui.closeNotify()">Cerrar</v-btn>
      </template>
    </v-snackbar>

    <v-overlay
        :model-value="ui.loadGlobal"
        class="align-center justify-center"
    >
      <v-progress-circular
          color="primary"
          size="64"
          indeterminate
      ></v-progress-circular>
    </v-overlay>
  </v-app>
</template>

<script setup lang="ts">
import { useUiStore } from "~/store/ui";
const ui = useUiStore();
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
