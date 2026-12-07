<template>
  <v-app>
  <main class="login-page">
    <v-card class="login-card text-center pa-6" rounded="xl" elevation="10">
      <v-icon icon="mdi-shield-lock-outline" color="primary" size="48" class="mb-4" />
      <h1 class="text-h5 mb-3">Tu dispositivo no está registrado</h1>
      <p>Comunícate con el departamento de IT de Surtidora Laínez para registrar tu equipo.</p>
    </v-card>
  </main>
  </v-app>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })
</script>
