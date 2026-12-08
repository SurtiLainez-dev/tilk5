<script setup lang="ts">
import { computed, ref } from 'vue'
import EnviarReciboWhatsapp from '../EnviarReciboWhatsapp.vue'
import { useDocumentosPdf } from '@app/composables/documentos/useDocumentosPdf'
import type { AccionReciboAnticipo, RegistrarAnticipoRespuesta } from '@apptypes/api/caja/caja-anticipos.types'
const props = defineProps<{ modelValue: boolean; resultado: RegistrarAnticipoRespuesta | null; correo?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; cerrar: []; otro: []; accion: [accion: AccionReciboAnticipo, resultado: RegistrarAnticipoRespuesta] }>()
const { generandoPdf, errorPdf, abrirDocumento } = useDocumentosPdf()
const errorLocal = ref('')
const data = computed(() => props.resultado?.data)
const dinero = (valor: unknown) => `L ${Number(valor || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const finalizar = (otro = false) => {
  if (generandoPdf.value) return
  emit('update:modelValue', false)
  if (otro) emit('otro'); else emit('cerrar')
}
const imprimir = async () => {
  const codigo = data.value?.recibo.codigo
  if (!codigo || generandoPdf.value) return
  errorLocal.value = ''
  try { await abrirDocumento('recibo', codigo); finalizar() }
  catch (e) { errorLocal.value = e instanceof Error ? e.message : 'No se pudo abrir el recibo.' }
}
const compartir = (accion: AccionReciboAnticipo) => {
  if (!props.resultado || generandoPdf.value) return
  emit('accion', accion, props.resultado)
  errorLocal.value = 'El envío depende de la integración de correo o WhatsApp del módulo de caja.'
}
</script>
<template>
  <v-dialog :model-value="modelValue" persistent scrollable max-width="590">
    <v-card rounded="lg" class="anticipo-exito-nuevo">
      <v-card-text>
        <div class="anticipo-exito-cabecera">
          <v-avatar color="success" variant="tonal" size="76"><v-icon icon="mdi-check" size="46" /></v-avatar>
          <h2>Anticipo registrado</h2>
          <p>La operación fue registrada correctamente.</p>
          <strong class="anticipo-exito-monto">{{ dinero(data?.recibo.total) }}</strong>
          <v-chip color="success" variant="tonal" prepend-icon="mdi-check-circle-outline">Operación completada</v-chip>
        </div>
        <v-divider class="my-4" />
        <div class="anticipo-exito-detalles">
          <div><span>Cliente</span><strong>{{ data?.cliente.nombre }}</strong></div>
          <div><span>Recibo</span><strong>{{ data?.recibo.codigo }}</strong></div>
          <div><span>Nota de crédito</span><strong>{{ data?.nota_credito.codigo }}</strong></div>
          <div><span>Saldo disponible</span><strong class="text-success">{{ dinero(data?.nota_credito.saldo_disponible) }}</strong></div>
          <div><span>Propósito</span><strong>{{ data?.anticipo.uso === 'PAGO_DXC' ? 'Pago de documentos por cobrar' : 'Uso general' }}</strong></div>
        </div>
        <v-divider class="my-4" />
        <strong>¿Qué deseas hacer con el recibo?</strong>
        <div class="anticipo-exito-acciones">
          <v-btn variant="outlined" :loading="generandoPdf" :disabled="!data?.recibo.codigo || generandoPdf" @click="imprimir"><v-icon icon="mdi-printer" color="primary" size="28" /><strong>Imprimir recibo</strong><small>Comprobante físico</small></v-btn>
          <v-btn variant="outlined" :disabled="generandoPdf" @click="compartir('CORREO')"><v-icon icon="mdi-email-fast-outline" color="blue" size="28" /><strong>Enviar por correo</strong><small>Correo electrónico</small></v-btn>
          <EnviarReciboWhatsapp :codigo="data?.recibo.codigo" :disabled="generandoPdf" />
          <v-btn variant="outlined" :disabled="generandoPdf" @click="finalizar()"><v-icon icon="mdi-close" color="primary" size="28" /><strong>Cerrar</strong><small>Regresar a Inicio</small></v-btn>
        </div>
        <v-alert v-if="errorPdf || errorLocal" type="warning" variant="tonal" density="compact" class="mt-3">{{ errorPdf || errorLocal }}</v-alert>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-4"><v-btn block color="primary" variant="flat" :disabled="generandoPdf" @click="finalizar(true)">Finalizar y registrar otro anticipo</v-btn></v-card-actions>
    </v-card>
  </v-dialog>
</template>
<style scoped>
.anticipo-documento-acciones { display:flex; flex-wrap:wrap; gap:4px; margin-left:auto; }
.anticipo-archivo-listo { flex-wrap:wrap; min-width:0; }
.anticipo-archivo-listo strong { overflow-wrap:anywhere; }
.anticipo-documento-preview { height:100dvh; display:flex; flex-direction:column; }
.anticipo-documento-preview iframe { flex:1; min-height:0; width:100%; border:0; }
.anticipo-exito-nuevo .v-card-text { padding:24px; }
.anticipo-exito-cabecera { display:flex; flex-direction:column; align-items:center; text-align:center; gap:10px; }
.anticipo-exito-cabecera p { color:rgba(var(--v-theme-on-surface),.65); }
.anticipo-exito-monto { color:rgb(var(--v-theme-success)); font-size:36px; font-weight:900; }
.anticipo-exito-detalles { display:grid; gap:12px; }
.anticipo-exito-detalles > div { display:flex; justify-content:space-between; gap:12px; align-items:flex-start; }
.anticipo-exito-detalles span { color:rgba(var(--v-theme-on-surface),.65); flex-shrink:0; }
.anticipo-exito-detalles strong { text-align:right; overflow-wrap:anywhere; min-width:0; }
.anticipo-exito-acciones { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:12px; }
.anticipo-exito-acciones .v-btn { height:auto; min-height:108px; padding:12px 6px; border-color:rgba(var(--v-theme-on-surface),.16); text-transform:none; letter-spacing:normal; }
.anticipo-exito-acciones .v-btn__content { flex-direction:column; gap:7px; white-space:normal; text-align:center; }
.anticipo-exito-acciones small { opacity:.65; }
.anticipo-exito-nuevo .v-card-actions .v-btn { white-space:normal; height:auto; min-height:44px; letter-spacing:normal; }
@media(max-width:480px) { .anticipo-exito-nuevo .v-card-text { padding:16px; } .anticipo-exito-monto { font-size:30px; } .anticipo-exito-detalles { font-size:12px; } .anticipo-exito-acciones .v-btn { min-height:96px; font-size:12px; } .anticipo-documento-acciones { width:100%; justify-content:flex-end; } }

</style>
