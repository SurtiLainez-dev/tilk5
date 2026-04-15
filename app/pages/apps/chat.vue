<template>
  <div class="chat-wrap">
    <iframe class="chat-iframe" :src="src" partition="persist:tilkchat"  />
  </div>
</template>

<script lang="ts" setup>
const src = "https://chat.tilk.cloud";
</script>

<style scoped>
.chat-wrap{ width: 100%; height: 100%; min-height: 100%; }
.chat-iframe{ width: 100%; height: 100%; border: 0; }
</style>
