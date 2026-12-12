<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useNotaCreditoFormato } from '@app/composables/contabilidad/useNotaCreditoFormato'
import type { NotaCreditoDetalle } from '@apptypes/response/contabilidad/nota-credito-consulta'

const props = defineProps<{
  modelValue: boolean
  nota: NotaCreditoDetalle | null
  cargando: boolean
  error: string
  rechazo?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  confirmar: [motivo: string]
}>()

const { formatoMoneda } = useNotaCreditoFormato()
const motivo = ref('')
const confirmado = ref(false)

const puedeConfirmar = computed(() => {
  const longitud = motivo.value.trim().length
  const permitida = props.rechazo ? props.nota?.permite_rechazar : props.nota?.permite_anular
  return confirmado.value && longitud >= 5 && longitud <= 400 && !props.cargando && Boolean(permitida)
})

watch(() => props.modelValue, valor => {
  if (valor) {
    motivo.value = ''
    confirmado.value = false
  }
})

function cerrar() {
  if (!props.cargando) emit('update:modelValue', false)
}

function confirmar() {
  if (puedeConfirmar.value) emit('confirmar', motivo.value.trim())
}
</script>

<template>
  <v-dialog
      :model-value="modelValue"
      max-width="480"
      :persistent="cargando"
      @update:model-value="valor => !valor && cerrar()"
  >
    <v-card rounded="lg">
      <div class="d-flex align-center ga-3 pa-4">
        <v-avatar color="error" variant="tonal" size="44">
          <v-icon icon="mdi-cancel" size="25" />
        </v-avatar>
        <div class="flex-grow-1">
          <div class="text-h6 font-weight-bold">{{ rechazo ? 'Rechazar nota de crédito' : 'Anular nota de crédito' }}</div>
          <div class="text-caption text-medium-emphasis">{{ nota?.codigo || 'Nota de crédito' }}</div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" :disabled="cargando" @click="cerrar" />
      </div>

      <v-divider />

      <v-card-text class="pa-4">
        <v-alert type="warning" variant="tonal" density="compact" class="mb-4">
          <template v-if="rechazo">La nota quedará liquidada por rechazo y el saldo disponible será cero. El motivo quedará en el detalle.</template>
          <template v-else>La nota dejará de estar disponible para su utilización. Esta operación no podrá revertirse desde este módulo.</template>
        </v-alert>

        <div class="nc-monto-card mb-4">
          <div class="text-caption text-medium-emphasis">Cliente</div>
          <div class="font-weight-bold">{{ nota?.cliente?.nombre_completo || '—' }}</div>

          <v-divider class="my-3" />

          <div class="d-flex justify-space-between align-center">
            <span class="text-body-2">{{ rechazo ? 'Saldo que dejará de estar disponible' : 'Saldo que será anulado' }}</span>
            <span class="text-h6 font-weight-bold text-error">{{ formatoMoneda(nota?.saldo_disponible) }}</span>
          </div>
        </div>

        <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-4">{{ error }}</v-alert>

        <v-textarea
            v-model="motivo"
            :label="rechazo ? 'Motivo de rechazo' : 'Motivo de anulación'"
            variant="outlined"
            density="compact"
            rows="3"
            auto-grow
            counter="400"
            maxlength="400"
            :disabled="cargando"
            :rules="[valor => !valor || valor.trim().length >= 5 || 'Ingresa al menos 5 caracteres.']"
        />

        <v-checkbox
            v-model="confirmado"
            color="error"
            density="compact"
            hide-details
            :disabled="cargando"
        >
          <template #label>
            <span class="text-body-2">Confirmo que deseo {{ rechazo ? 'rechazar' : 'anular' }} esta nota de crédito.</span>
          </template>
        </v-checkbox>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" :disabled="cargando" @click="cerrar">Cancelar</v-btn>
        <v-btn
            color="error"
            variant="flat"
            prepend-icon="mdi-cancel"
            :disabled="!puedeConfirmar"
            :loading="cargando"
            @click="confirmar"
        >
          {{ rechazo ? 'Confirmar rechazo' : 'Confirmar anulación' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
