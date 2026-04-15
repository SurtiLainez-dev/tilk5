<template>
  <div>
    <NuxtPage />

    <v-snackbar
        v-model="ui.notifyOpen"
        :timeout="ui.notifyTimeout"
        :color="ui.notifyColor"
        location="top"
    >
      {{ ui.notifyText }}

      <template #actions>
        <v-btn variant="text" @click="ui.closeNotify()">Cerrar</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import {useUiStore} from "../store/ui";

const ui = useUiStore();
</script>
