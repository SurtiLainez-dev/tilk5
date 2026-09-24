<template>
  <v-app>
    <v-app-bar
        color="primary"
        elevation="0"
        height="56"
    >
      <v-app-bar-title class="text-subtitle-2 font-weight-bold">
        <v-icon
            icon="mdi-truck-delivery-outline"
            class="mr-2"
        />

        Logística
      </v-app-bar-title>

      <v-spacer />

      <v-btn
          icon="mdi-help-circle-outline"
          variant="text"
      />

      <v-btn
          icon="mdi-cog-outline"
          variant="text"
      />
    </v-app-bar>

    <v-main>
      <slot />
    </v-main>

  </v-app>
</template>

<script setup lang="ts">
</script>
<style scoped>
:deep(.v-main) {
  background: #ffffff;
  min-height: 100vh;
}
</style>
