<template>
  <v-app>
    <v-main class="sl-public-main">
      <div class="sl-public-shell">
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
  </v-app>
</template>

<script lang="ts" setup>
import {useUiStore} from "~/store/ui";
const ui = useUiStore();


</script>
<style scoped>
.sl-public-main {
  min-height: 100vh;
  background:
      radial-gradient(circle at top left, rgba(255, 145, 0, 0.14), transparent 30%),
      radial-gradient(circle at bottom right, rgba(10, 74, 140, 0.14), transparent 35%),
      linear-gradient(135deg, #f6f8fc 0%, #eef3f9 100%);
}

.sl-public-shell {
  min-height: 100vh;
  width: 100%;
}
</style>
