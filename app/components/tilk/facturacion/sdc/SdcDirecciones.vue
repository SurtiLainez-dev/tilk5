<template>
  <section class="section-card">
    <h3><v-icon icon="mdi-map-marker-outline" /> Direcciones</h3>

    <div v-if="direcciones?.length" class="cards-list">
      <article v-for="direccion in direcciones" :key="direccion.id">
        <strong>{{ direccion.detalle ?? direccion.direccion_completa ?? 'Dirección' }}</strong>
        <span>{{ direccion.referencia ?? direccion.observacion ?? '' }}</span>
      </article>
    </div>

    <div v-else>No hay direcciones disponibles.</div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ direcciones: any[] }>()
</script>

<style scoped>
.section-card {
  padding: 20px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 22px;
  background: rgb(var(--v-theme-surface));
}

h3 {
  display: flex;
  gap: 9px;
  margin: 0 0 18px;
}

.cards-list {
  display: grid;
  gap: 10px;
}

article {
  padding: 14px;
  border-radius: 15px;
  background: rgba(var(--v-theme-primary), 0.06);
}
</style>
