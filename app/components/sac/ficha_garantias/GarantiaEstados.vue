<template>
  <section class="modulo">
    <div class="encabezado"><v-icon icon="mdi-state-machine" color="primary" /><div><h3>Estados de la garantía</h3><p>Cambia el estado del proceso o registra un rechazo definitivo.</p></div></div>
    <v-alert v-if="error" type="error" density="compact" variant="tonal" class="mb-3">{{ error }}</v-alert>
    <div class="estado-actual mb-4"><span>Estado actual</span><v-chip :color="ficha.is_rechazado ? 'error' : 'info'" variant="tonal" size="small">{{ ficha.is_rechazado ? 'Rechazada · Cerrado' : ficha.estado }}</v-chip></div>
    <template v-if="editable">
      <div v-if="ficha.estado === 'Recibido'" class="accion mb-4"><div><strong>Pasar a Procesando</strong><p>El equipo comenzará a trabajar en esta garantía.</p></div><v-btn color="primary" prepend-icon="mdi-progress-wrench" :loading="guardando" @click="confirmarProcesando = true">Cambiar a Procesando</v-btn></div>
      <div v-if="ficha.estado === 'Procesando'" class="accion mb-4"><div><strong>Garantía en proceso</strong><p>Actualmente se encuentra en el estado Procesando.</p></div><v-chip color="info" variant="tonal">Procesando</v-chip></div>
      <v-divider class="my-5" />
      <h4 class="text-error mb-2">Rechazar garantía</h4>
      <p class="text-caption mb-4">Esta acción registra el rechazo, crea un comentario y cierra la ficha.</p>
      <v-select v-model="rechazadoPor" :items="responsables" label="Rechazado por" variant="outlined" density="comfortable" />
      <v-textarea v-model="motivo" label="Motivo del rechazo" variant="outlined" density="comfortable" rows="3" auto-grow counter="2000" maxlength="2000" />
      <div class="d-flex justify-end"><v-btn color="error" prepend-icon="mdi-close-circle-outline" :disabled="!rechazadoPor || !motivo.trim()" :loading="guardando" @click="confirmarRechazo = true">Rechazar y cerrar garantía</v-btn></div>
    </template>
    <v-alert v-else-if="ficha.is_rechazado" type="error" variant="tonal"><strong>Garantía rechazada por {{ responsableNombre(ficha.rechazado_por) }}</strong><div class="mt-2">{{ ficha.motivo_rechazo }}</div><div v-if="ficha.rechazado_at" class="text-caption mt-2">{{ new Date(ficha.rechazado_at).toLocaleString('es-HN') }}</div></v-alert>
    <v-alert v-else type="info" variant="tonal" density="compact">La garantía no admite modificaciones en su estado actual.</v-alert>
    <v-dialog v-model="confirmarProcesando" max-width="450"><v-card><v-card-title>Pasar a Procesando</v-card-title><v-card-text>¿Confirmas que la garantía debe pasar de Recibido a Procesando?</v-card-text><v-card-actions><v-spacer/><v-btn variant="text" @click="confirmarProcesando = false">Cancelar</v-btn><v-btn color="primary" :loading="guardando" @click="procesar">Confirmar</v-btn></v-card-actions></v-card></v-dialog>
    <v-dialog v-model="confirmarRechazo" max-width="480"><v-card><v-card-title class="text-error">Confirmar rechazo</v-card-title><v-card-text>Se marcará como rechazada y su estado pasará a Cerrado. ¿Deseas continuar?</v-card-text><v-card-actions><v-spacer/><v-btn variant="text" @click="confirmarRechazo = false">Cancelar</v-btn><v-btn color="error" :loading="guardando" @click="rechazar">Rechazar y cerrar</v-btn></v-card-actions></v-card></v-dialog>
  </section>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'
type EstadoFicha = { estado: string; is_rechazado?: boolean | number; rechazado_por?: string | null; motivo_rechazo?: string | null; rechazado_at?: string | null }
const props = defineProps<{ slug: string; ficha: EstadoFicha; editable: boolean }>()
const emit = defineEmits<{ actualizado: [] }>()
const service = FichaGarantiaService()
const responsables = [{ title: 'Proveedor', value: 'PROVEEDOR' }, { title: 'Surtidora Laínez', value: 'SURTIDORA_LAINEZ' }]
const rechazadoPor = ref<string | null>(null); const motivo = ref(''); const error = ref(''); const guardando = ref(false)
const confirmarProcesando = ref(false); const confirmarRechazo = ref(false)
function responsableNombre(v?: string | null) { return responsables.find(x => x.value === v)?.title || v || 'No especificado' }
async function ejecutar(fn: () => Promise<any>) {
  if (!props.editable || guardando.value) return
  guardando.value = true; error.value = ''
  try { const r = await fn(); if (!r.ok) throw new Error(r.message || 'No se pudo actualizar.'); confirmarProcesando.value = false; confirmarRechazo.value = false; emit('actualizado') }
  catch (e: any) { error.value = e?.response?.data?.message || e?.message || 'Error al guardar.' }
  finally { guardando.value = false }
}
function procesar() { if (props.ficha.estado !== 'Recibido') return; ejecutar(() => service.pasarAProcesando(props.slug)) }
function rechazar() { if (!rechazadoPor.value || !motivo.value.trim()) return; ejecutar(() => service.rechazarDesdeEstados(props.slug, rechazadoPor.value!, motivo.value.trim())) }
</script>
<style scoped>
.modulo{padding:4px 0}.encabezado{display:flex;gap:10px;align-items:center;margin-bottom:20px}.encabezado h3{font-size:15px;margin:0}.encabezado p{font-size:12px;color:#8793a1;margin:3px 0 0}.estado-actual{display:flex;align-items:center;gap:12px}.estado-actual span{font-size:12px;color:#82909d}.accion{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#f6f9fb;border:1px solid #e5edf3;border-radius:10px;padding:16px}.accion strong{font-size:13px}.accion p{font-size:12px;color:#81909f;margin:4px 0 0}@media(max-width:650px){.accion{flex-direction:column;align-items:stretch}}
</style>
