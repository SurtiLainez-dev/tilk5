<template>
  <section class="modulo">
    <div class="encabezado"><v-icon icon="mdi-receipt-text-check-outline" color="primary" /><div><h3>Nota de crédito</h3><p>Registro y aplicación de la nota correspondiente a esta garantía.</p></div></div>
    <v-alert v-if="error" type="error" density="compact" variant="tonal" class="mb-3">{{ error }}</v-alert>
    <v-row dense>
      <v-col cols="12" md="6"><v-text-field v-model="numero" label="Número de nota de crédito" variant="outlined" density="comfortable" :readonly="!editable || aplicada" maxlength="100" /></v-col>
      <v-col cols="12" md="6"><v-text-field :model-value="ficha.factura_proveedor_id ? `#${ficha.factura_proveedor_id}` : 'No vinculada'" label="Factura de proveedor vinculada" variant="outlined" density="comfortable" readonly /></v-col>
    </v-row>
    <div class="d-flex align-center flex-wrap ga-3 mb-4">
      <v-chip :color="aplicada ? 'success' : 'warning'" variant="tonal" size="small">{{ aplicada ? 'Nota aplicada' : 'Pendiente de aplicar' }}</v-chip>
      <span v-if="ficha.nota_aplicada_at" class="text-caption">Aplicada: {{ fecha(ficha.nota_aplicada_at) }}</span>
      <span v-if="ficha.factura_aplica_nota_id" class="text-caption">Factura de aplicación: #{{ ficha.factura_aplica_nota_id }}</span>
    </div>
    <div v-if="editable && !aplicada" class="d-flex ga-2 flex-wrap">
      <v-btn color="primary" variant="tonal" prepend-icon="mdi-content-save-outline" :loading="guardando" :disabled="!numero.trim()" @click="guardarNumero">Guardar número</v-btn>
      <v-btn color="success" prepend-icon="mdi-check-circle-outline" :loading="guardando" :disabled="!ficha.num_nota_credito" @click="confirmar = true">Marcar como aplicada</v-btn>
    </div>
    <v-alert v-if="!ficha.num_nota_credito" type="info" density="compact" variant="tonal" class="mt-4">Primero registra el número de nota de crédito.</v-alert>
    <v-dialog v-model="confirmar" max-width="450"><v-card><v-card-title>Confirmar aplicación</v-card-title><v-card-text>¿Confirmas que la nota <strong>{{ ficha.num_nota_credito }}</strong> ya fue aplicada? Se guardarán la fecha y el usuario responsable.</v-card-text><v-card-actions><v-spacer/><v-btn variant="text" @click="confirmar = false">Cancelar</v-btn><v-btn color="success" :loading="guardando" @click="aplicar">Confirmar</v-btn></v-card-actions></v-card></v-dialog>
  </section>
</template>
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'
type FichaNota = { num_nota_credito?: string | null; is_nota_aplicada?: boolean | number; nota_aplicada_at?: string | null; factura_proveedor_id?: number | null; factura_aplica_nota_id?: number | null }
const props = defineProps<{ slug: string; ficha: FichaNota; editable: boolean }>()
const emit = defineEmits<{ actualizado: [] }>()
const service = FichaGarantiaService()
const numero = ref(''); const error = ref(''); const guardando = ref(false); const confirmar = ref(false)
const aplicada = computed(() => !!props.ficha.is_nota_aplicada)
watch(() => props.ficha.num_nota_credito, v => { numero.value = v || '' }, { immediate: true })
function fecha(v: string) { const d = new Date(v); return Number.isNaN(d.getTime()) ? v : d.toLocaleString('es-HN') }
async function ejecutar(fn: () => Promise<any>) {
  if (guardando.value || !props.editable) return
  guardando.value = true; error.value = ''
  try { const r = await fn(); if (!r.ok) throw new Error(r.message || 'No se pudo guardar.'); confirmar.value = false; emit('actualizado') }
  catch (e: any) { error.value = e?.response?.data?.message || e?.message || 'Error al guardar.' }
  finally { guardando.value = false }
}
function guardarNumero() { if (!numero.value.trim()) return; ejecutar(() => service.guardarNotaCredito(props.slug, numero.value.trim())) }
function aplicar() { ejecutar(() => service.aplicarNotaCredito(props.slug)) }
</script>
<style scoped>
.modulo{padding:4px 0}.encabezado{display:flex;gap:10px;align-items:center;margin-bottom:20px}.encabezado h3{font-size:15px;margin:0}.encabezado p{font-size:12px;color:#8793a1;margin:3px 0 0}
</style>
