<template>
  <section class="declaracion-panel">
    <header class="panel-header">
      <div class="header-icono">
        <v-icon icon="mdi-cash-check" size="24" />
      </div>

      <div>
        <h3>Declaración de efectivo</h3>
        <p>Registra el dinero contado físicamente en caja.</p>
      </div>

      <v-spacer />

      <v-chip v-if="cierre" color="success" variant="tonal" size="small">
        Registrado
      </v-chip>
    </header>

    <div class="declaracion-contenido">
      <div class="importes-grid">
        <div class="importe-card">
          <span>Efectivo esperado</span>
          <strong>{{ monedaCierre(efectivoEsperado) }}</strong>
          <small>Calculado por el sistema</small>
        </div>

        <div class="importe-card">
          <span>Efectivo declarado</span>
          <strong>{{ declaradoValido ? monedaCierre(declarado) : '—' }}</strong>
          <small>Dinero contado físicamente</small>
        </div>

        <div class="importe-card" :class="claseDescuadre">
          <span>Diferencia de efectivo</span>
          <strong>{{ declaradoValido ? monedaCierre(descuadre) : '—' }}</strong>
          <small>{{ textoDescuadre }}</small>
        </div>
      </div>

      <v-alert
          v-if="declaradoValido && descuadre !== 0"
          type="warning"
          variant="tonal"
          density="compact"
          class="mb-4"
      >
        {{ descuadre < 0 ? 'Existe un faltante de efectivo de' : 'Existe un sobrante de efectivo de' }}
        <strong>{{ monedaCierre(Math.abs(descuadre)) }}</strong>.
      </v-alert>

      <v-alert
          v-else-if="declaradoValido"
          type="success"
          variant="tonal"
          density="compact"
          class="mb-4"
      >
        El efectivo declarado coincide con el efectivo esperado.
      </v-alert>

      <v-form @submit.prevent="solicitarConfirmacion">
        <div class="formulario-grid">
          <div>
            <label class="campo-label">Total de efectivo a declarar</label>

            <v-text-field
                v-model="efectivo"
                prefix="L"
                type="number"
                min="0"
                max="9999999.99"
                step="0.01"
                placeholder="0.00"
                variant="outlined"
                density="comfortable"
                :disabled="guardando || !!cierre || bloqueado"
                :error-messages="errorEfectivo"
                hide-details="auto"
            />
          </div>

          <div>
            <label class="campo-label">Fecha del cierre</label>

            <v-text-field
                :model-value="fecha"
                prepend-inner-icon="mdi-calendar-outline"
                variant="outlined"
                density="comfortable"
                readonly
                hide-details
            />
          </div>
        </div>

        <label class="campo-label mt-4">Observación</label>

        <v-textarea
            v-model="observacion"
            placeholder="Escribe una observación sobre el cierre..."
            variant="outlined"
            density="comfortable"
            rows="3"
            auto-grow
            counter="200"
            maxlength="200"
            :disabled="guardando || !!cierre || bloqueado"
        />

        <div v-if="!cierre" class="formulario-acciones">
          <v-btn
              color="primary"
              prepend-icon="mdi-content-save-check-outline"
              type="submit"
              :loading="guardando"
              :disabled="!declaradoValido || guardando || bloqueado"
          >
            Registrar cierre de caja
          </v-btn>
        </div>
      </v-form>
    </div>

    <v-dialog v-model="confirmacion" max-width="460" :persistent="guardando">
      <v-card rounded="xl">
        <v-card-title class="pa-5">
          Confirmar cierre de caja
        </v-card-title>

        <v-card-text>
          <p class="mb-4">Verifica los importes antes de registrar el cierre.</p>

          <div class="confirmacion-linea">
            <span>Efectivo esperado</span>
            <strong>{{ monedaCierre(efectivoEsperado) }}</strong>
          </div>

          <div class="confirmacion-linea">
            <span>Efectivo declarado</span>
            <strong>{{ monedaCierre(declarado) }}</strong>
          </div>

          <div class="confirmacion-linea">
            <span>Descuadre</span>
            <strong>{{ monedaCierre(descuadre) }}</strong>
          </div>

          <v-alert
              :type="descuadre === 0 ? 'success' : 'warning'"
              variant="tonal"
              density="compact"
              class="mt-4"
          >
            Después de registrar el cierre deberás adjuntar el documento firmado.
          </v-alert>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />

          <v-btn variant="outlined" :disabled="guardando" @click="confirmacion = false">
            Cancelar
          </v-btn>

          <v-btn color="primary" variant="flat" :disabled="guardando || bloqueado" @click="confirmar">
            Confirmar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import {
  monedaCierre,
  type ImporteCierre,
  type CierreRegistrado,
  type RegistrarCierrePayload,
} from '@app/services/caja/caja-cierres.service'

const props = withDefaults(defineProps<{
  fecha: string
  efectivoEsperado: ImporteCierre
  cierre?: CierreRegistrado | null
  guardando?: boolean
  bloqueado?: boolean
}>(), {
  cierre: null,
  guardando: false,
  bloqueado: false,
})

const emit = defineEmits<{
  registrar: [datos: RegistrarCierrePayload]
}>()

const efectivo = ref('')
const observacion = ref('')
const confirmacion = ref(false)

const declarado = computed(() => Number(efectivo.value))

const declaradoValido = computed(() => {
  const valor = String(efectivo.value ?? '').trim()

  return /^\d+(\.\d{1,2})?$/.test(valor) && Number.isFinite(Number(valor)) && Number(valor) >= 0 && Number(valor) <= 9999999.99
})

const errorEfectivo = computed(() => {
  if (efectivo.value === '' || declaradoValido.value) return ''

  return 'Introduce un importe válido con un máximo de dos decimales.'
})

const descuadre = computed(() => {
  if (props.cierre) return Number(props.cierre.descuadre)

  if (!declaradoValido.value) return 0

  return (Math.round(declarado.value * 100) - Math.round(Number(props.efectivoEsperado) * 100)) / 100
})

const textoDescuadre = computed(() => {
  if (!declaradoValido.value) return 'Pendiente de declaración'

  if (descuadre.value < 0) return 'Faltante de efectivo'

  if (descuadre.value > 0) return 'Sobrante de efectivo'

  return 'Efectivo cuadrado'
})

const claseDescuadre = computed(() => {
  if (!declaradoValido.value) return ''

  if (descuadre.value < 0) return 'faltante'

  if (descuadre.value > 0) return 'sobrante'

  return 'cuadrado'
})

const solicitarConfirmacion = () => {
  if (!declaradoValido.value || props.guardando || props.cierre || props.bloqueado) return

  confirmacion.value = true
}

const confirmar = () => {
  if (!declaradoValido.value || props.guardando || props.cierre || props.bloqueado) return

  confirmacion.value = false

  emit('registrar', {
    fecha: props.fecha,
    efectivo_declarado: declarado.value,
    observacion: observacion.value.trim() || null,
  })
}

watch(() => props.cierre, registro => {
  if (!registro) return

  efectivo.value = Number(registro.efectivo_declarado).toFixed(2)
  observacion.value = registro.observacion || ''
  confirmacion.value = false
}, { immediate: true })
</script>

<style scoped>
.declaracion-panel { background: #fff; border: 1px solid #e3eaf3; border-radius: 12px; overflow: hidden; }
.panel-header { display: flex; align-items: center; gap: 11px; padding: 15px; border-bottom: 1px solid #edf0f5; }
.header-icono { width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border-radius: 10px; background: #edf4ff; color: #2563eb; }
.panel-header h3 { margin: 0; color: #1e344f; font-size: 15px; }
.panel-header p { margin: 4px 0 0; color: #8793a4; font-size: 11px; }
.declaracion-contenido { padding: 18px; }
.importes-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
.importe-card { padding: 15px; border: 1px solid #e3eaf3; border-radius: 10px; background: #f8fafc; }
.importe-card span { display: block; font-size: 11px; color: #64748b; }
.importe-card strong { display: block; font-size: clamp(18px, 2vw, 25px); font-weight: 850; margin: 8px 0; color: #1e344f; overflow-wrap: anywhere; }
.importe-card small { display: block; font-size: 10px; color: #8793a4; }
.importe-card.cuadrado { background: #f0fdf4; border-color: #bbf7d0; }
.importe-card.cuadrado strong { color: #16834b; }
.importe-card.faltante { background: #fef2f2; border-color: #fecaca; }
.importe-card.faltante strong { color: #dc2626; }
.importe-card.sobrante { background: #fffbeb; border-color: #fde68a; }
.importe-card.sobrante strong { color: #b45309; }
.formulario-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 15px; }
.campo-label { display: block; margin-bottom: 7px; font-size: 12px; font-weight: 700; color: #334155; }
.formulario-acciones { display: flex; justify-content: flex-end; margin-top: 10px; }
.confirmacion-linea { display: flex; justify-content: space-between; gap: 10px; padding: 11px 0; border-bottom: 1px solid #e3eaf3; font-size: 13px; }

@media (max-width: 650px) {
  .importes-grid { grid-template-columns: 1fr; gap: 8px; }
  .formulario-grid { grid-template-columns: 1fr; }
  .declaracion-contenido { padding: 12px; }
  .formulario-acciones :deep(.v-btn) { width: 100%; }
}
</style>