<template>
  <section class="section-card">
    <h3><v-icon icon="mdi-account-group-outline" /> Referencias</h3>

    <div v-if="referencias?.length" class="cards-list">
      <article v-for="(item, index) in referencias" :key="item.id ?? index">
        <strong>#{{ index + 1 }} {{ item.detalle ?? item.nombre ?? 'Referencia' }}</strong>
        <span>{{ item.tel ?? item.telefono ?? 'Sin teléfono' }}</span>
        <small>{{ item.direccion ?? 'Sin dirección registrada' }}</small>
      </article>
    </div>

    <div v-else class="empty">No hay referencias guardadas.</div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ referencias: any[] }>()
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

article strong,
article span,
article small {
  display: block;
}

article span {
  margin-top: 5px;
  color: rgb(var(--v-theme-primary));
}

article small {
  margin-top: 5px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}
</style>
