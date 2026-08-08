<template>
  <section class="section-card">
    <h3><v-icon icon="mdi-account-outline" /> Datos del cliente</h3>

    <div class="data-grid">
      <div><span>Nombre</span><strong>{{ cliente?.nombre_completo ?? '—' }}</strong></div>
      <div><span>Identidad</span><strong>{{ cliente?.identidad ?? '—' }}</strong></div>
      <div><span>Teléfono</span><strong>{{ cliente?.telefono ?? '—' }}</strong></div>
      <div><span>Correo</span><strong>{{ cliente?.email ?? '—' }}</strong></div>
      <div><span>Estado civil</span><strong>{{ cliente?.estado_civil ?? '—' }}</strong></div>
      <div><span>Tipo de vivienda</span><strong>{{ cliente?.tipo_vivienda ?? '—' }}</strong></div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ cliente: any }>()
</script>

<style scoped>
.section-card {
  padding: 20px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
}

h3 {
  margin: 0 0 18px;
  display: flex;
  gap: 9px;
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

span,
strong {
  display: block;
}

span {
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

@media (max-width: 500px) {
  .data-grid {
    grid-template-columns: 1fr;
  }
}
</style>
