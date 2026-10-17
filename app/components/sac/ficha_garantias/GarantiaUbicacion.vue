<template>
  <section class="modulo">
    <div class="encabezado"><v-icon icon="mdi-map-marker-outline" color="primary" /><div><h3>Ubicación del artículo</h3><p>Registra dónde se encuentra físicamente el producto.</p></div></div>
    <v-alert v-if="error" type="error" density="compact" variant="tonal" class="mb-3">{{ error }}</v-alert>
    <v-row dense>
      <v-col cols="12" md="7"><v-select v-model="ubicacion" :items="opciones" item-title="title" item-value="value" label="Ubicación" variant="outlined" density="comfortable" :readonly="!editable" :disabled="!editable" hide-details="auto" /></v-col>
      <v-col cols="12" md="5" class="d-flex align-center"><v-btn v-if="editable" color="primary" prepend-icon="mdi-content-save-outline" :loading="guardando" :disabled="!ubicacion || ubicacion === ubicacionActual" @click="guardar">Guardar ubicación</v-btn></v-col>
    </v-row>
    <v-alert v-if="!ubicacionActual" type="info" variant="tonal" density="compact" class="mt-4">Esta ficha todavía no tiene una ubicación registrada.</v-alert>
  </section>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'
const props = defineProps<{ slug: string; ubicacionActual?: string | null; editable: boolean }>()
const emit = defineEmits<{ actualizado: [] }>()
const service = FichaGarantiaService()
const opciones = [
  { title: 'En poder del cliente', value: 'CASA_CLIENTE' },
  { title: 'Piso de venta', value: 'PISO_VENTA' },
  { title: 'Taller técnico', value: 'TALLER_TECNICO' },
  { title: 'Con el proveedor', value: 'PROVEEDOR' },
  { title: 'Bodega', value: 'BODEGA' },
  { title: 'Basura', value: 'BASURA' }
]
const ubicacion = ref<string | null>(null)
const guardando = ref(false)
const error = ref('')
watch(() => props.ubicacionActual, valor => { ubicacion.value = valor || null }, { immediate: true })
async function guardar() {
  if (!props.editable || !ubicacion.value || guardando.value) return
  guardando.value = true; error.value = ''
  try {
    const r = await service.actualizarUbicacion(props.slug, ubicacion.value)
    if (!r.ok) throw new Error(r.message || 'No se guardó la ubicación.')
    emit('actualizado')
  } catch (e: any) { error.value = e?.response?.data?.message || e?.message || 'Error al guardar.' }
  finally { guardando.value = false }
}
</script>
<style scoped>
.modulo{padding:4px 0}.encabezado{display:flex;gap:10px;align-items:center;margin-bottom:20px}.encabezado h3{font-size:15px;margin:0}.encabezado p{font-size:12px;color:#8793a1;margin:3px 0 0}
</style>
