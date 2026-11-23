<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ArticuloRegaliaInventario } from '@app/services/ventas/regalias/inventario-regalias.service'
const props = defineProps<{ modelValue: boolean; articulos: ArticuloRegaliaInventario[]; cargando: boolean; error: string | null }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; agregar: [articulo: ArticuloRegaliaInventario]; recargar: [] }>()
const busqueda = ref('')
const filtrados = computed(() => { const q = busqueda.value.trim().toLocaleLowerCase(); return props.articulos.filter(a => !q || [a.nombre_articulo,a.modelo,a.codigo_sistema,a.codigo_barras].some(x => String(x || '').toLocaleLowerCase().includes(q))) })
watch(() => props.modelValue, v => { if (v) busqueda.value = '' })
</script>
<template>
  <v-navigation-drawer :model-value="modelValue" location="right" temporary width="650" class="regalias-inventario-drawer" @update:model-value="emit('update:modelValue', $event)">
    <div class="pa-4 d-flex align-center justify-space-between"><div><div class="text-h6 font-weight-bold">Buscar regalía</div><div class="text-caption">Artículos con stock en la sucursal del carrito</div></div><v-btn icon="mdi-close" variant="text" @click="emit('update:modelValue', false)" /></div>
    <v-divider />
    <div class="pa-4"><v-text-field v-model="busqueda" prepend-inner-icon="mdi-magnify" label="Nombre, modelo o código" variant="outlined" density="comfortable" clearable hide-details /><div class="d-flex align-center justify-space-between mt-3"><span class="text-caption">{{ filtrados.length }} resultados</span><v-btn variant="text" color="primary" prepend-icon="mdi-refresh" :loading="cargando" @click="emit('recargar')">Actualizar</v-btn></div></div>
    <v-alert v-if="error" class="mx-4 mb-3" type="warning" variant="tonal">{{ error }}</v-alert>
    <div v-if="cargando" class="d-flex justify-center pa-8"><v-progress-circular indeterminate color="primary" /></div>
    <v-alert v-else-if="!filtrados.length" class="mx-4" type="info" variant="tonal">No se encontraron artículos disponibles.</v-alert>
    <div v-else class="pa-4 pt-0 regalias-inventario-lista"><v-card v-for="a in filtrados" :key="a.slug" variant="outlined" class="mb-2"><v-card-text class="d-flex align-center ga-3 flex-wrap"><div class="flex-grow-1" style="min-width:180px"><div class="font-weight-bold">{{ a.nombre_articulo }}</div><div class="text-caption">{{ a.modelo }} · {{ a.codigo_sistema }}</div><div class="text-caption">Disponible: {{ a.stock_actual }}</div></div><v-btn color="primary" :disabled="a.stock_actual <= 0" @click="emit('agregar', a)">Agregar</v-btn></v-card-text></v-card></div>
  </v-navigation-drawer>
</template>
<style scoped>
.regalias-inventario-lista { max-height:calc(100dvh - 230px); overflow:auto; }
@media(max-width:600px) { :deep(.regalias-inventario-drawer) { width:100vw !important; max-width:100vw !important; } }
</style>
