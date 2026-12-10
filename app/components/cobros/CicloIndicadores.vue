<template>
  <div class="indicadores-ciclo">
    <article v-for="dato in datos" :key="dato.titulo" class="indicador-ciclo" :data-tono="dato.tono || 'azul'">
      <span class="indicador-icono" aria-hidden="true"><v-icon :icon="dato.icono" size="21" /></span>
      <p>{{ dato.titulo }}</p>
      <strong>{{ dato.valor }}</strong>
      <small v-if="explicar">{{ dato.ayuda }}</small>
    </article>
  </div>
</template>

<script setup lang="ts">
defineProps<{ explicar: boolean; datos: { titulo: string; valor: string; ayuda: string; icono: string; tono?: string }[] }>()
</script>

<style scoped>
.indicadores-ciclo { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: .85rem; }
.indicador-ciclo { --acento: #236d9c; min-width: 0; padding: 1.05rem 1.1rem; border: 1px solid rgba(var(--v-theme-on-surface), .12); border-radius: 15px; background: rgb(var(--v-theme-surface)); box-shadow: 0 4px 14px #1229400b; }
.indicador-ciclo[data-tono="verde"] { --acento: #168470; }
.indicador-ciclo[data-tono="ambar"] { --acento: #a96010; }
.indicador-ciclo[data-tono="violeta"] { --acento: #7753ae; }
.indicador-icono { display: inline-grid; place-items: center; width: 2.3rem; height: 2.3rem; margin-bottom: .65rem; border-radius: 10px; color: var(--acento); background: color-mix(in srgb, var(--acento) 13%, transparent); }
p { margin: 0 0 .25rem; color: rgba(var(--v-theme-on-surface), .78); font-size: .83rem; font-weight: 650; }
strong { display: block; font-size: clamp(1.2rem, 2vw, 1.7rem); line-height: 1.22; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
small { display: block; margin-top: .5rem; color: rgba(var(--v-theme-on-surface), .72); line-height: 1.5; }
</style>
