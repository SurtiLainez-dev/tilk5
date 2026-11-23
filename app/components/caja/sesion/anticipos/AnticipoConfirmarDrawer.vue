<script setup lang="ts">
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import type { ResumenAnticipo } from '@apptypes/api/caja/caja-anticipos.types'

const props = defineProps<{
  modelValue: boolean
  resumen: ResumenAnticipo
  guardando: boolean
  error: string | null
  operacionPendiente: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  confirmar: []
}>()

const { smAndDown } = useDisplay()

const abierto = computed({
  get: () => props.modelValue,
  set: valor => {
    if (!props.guardando) emit('update:modelValue', valor)
  },
})

const cerrar = () => {
  if (!props.guardando) abierto.value = false
}
</script>

<template>
  <v-dialog
      v-model="abierto"
      :fullscreen="smAndDown"
      :width="smAndDown ? '100%' : 470"
      :persistent="guardando"
      transition="slide-x-reverse-transition"
      content-class="tilk-anticipo-drawer-overlay"
      scrollable
  >
    <v-card rounded="0" class="tilk-anticipo-drawer">

      <header class="tilk-anticipo-drawer-header">
        <v-avatar color="primary" variant="tonal" size="44">
          <v-icon icon="mdi-cash-check" size="24" />
        </v-avatar>

        <div class="flex-grow-1">
          <h3>Confirmar anticipo</h3>
          <small>Revisa los datos antes de registrar.</small>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            :disabled="guardando"
            aria-label="Cerrar"
            @click="cerrar"
        />
      </header>

      <v-divider />

      <div class="tilk-anticipo-drawer-body">

        <div class="anticipo-total-confirmacion">
          <span>TOTAL A RECIBIR</span>
          <strong>{{ resumen.monto }}</strong>
        </div>

        <div class="anticipo-resumen-detalle">

          <div class="anticipo-detalle-fila">
            <span>Cliente</span>
            <strong>{{ resumen.cliente }}</strong>
          </div>

          <div class="anticipo-detalle-fila">
            <span>Identidad</span>
            <strong>{{ resumen.identidad }}</strong>
          </div>

          <div class="anticipo-detalle-fila">
            <span>Propósito</span>
            <strong>{{ resumen.uso }}</strong>
          </div>

          <div class="anticipo-detalle-fila">
            <span>Forma de pago</span>
            <strong>{{ resumen.formaPago }}</strong>
          </div>

          <div class="anticipo-detalle-fila">
            <span>Detalle del pago</span>
            <strong>{{ resumen.observacion }}</strong>
          </div>

          <div class="anticipo-detalle-fila">
            <span>Comprobante</span>
            <strong>{{ resumen.archivo || 'Sin documento adjunto' }}</strong>
          </div>

        </div>

        <v-alert
            type="info"
            variant="tonal"
            density="compact"
            class="mt-4"
        >
          Se registrará un ingreso de caja y se generará una nota de crédito a favor del cliente.
        </v-alert>

        <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3"
        >
          {{ error }}
        </v-alert>

        <v-alert
            v-if="operacionPendiente && !guardando"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-3"
        >
          Existe una operación enviada. Al reintentar se utilizará el mismo identificador para evitar duplicados.
        </v-alert>

        <div v-if="guardando" class="anticipo-procesando">
          <v-progress-circular indeterminate color="primary" size="32" />

          <div>
            <strong>Registrando anticipo...</strong>
            <small>No cierres ni recargues esta pantalla.</small>
          </div>
        </div>

      </div>

      <v-divider />

      <footer class="tilk-anticipo-drawer-footer">

        <v-btn
            block
            size="large"
            color="success"
            variant="flat"
            prepend-icon="mdi-check-circle-outline"
            :loading="guardando"
            :disabled="guardando"
            @click="emit('confirmar')"
        >
          {{ operacionPendiente ? 'Reintentar registro' : 'Confirmar y registrar' }}
        </v-btn>

        <v-btn
            block
            variant="outlined"
            color="secondary"
            :disabled="guardando"
            @click="cerrar"
        >
          Volver
        </v-btn>

      </footer>

    </v-card>
  </v-dialog>
</template>

<style src="@app/assets/css/caja/caja-anticipos.css"></style>
