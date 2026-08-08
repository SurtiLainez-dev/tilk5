<template>
  <v-dialog
      :model-value="modelValue"
      max-width="720"
      persistent
      @update:model-value="
        emit('update:modelValue', $event)
      "
  >
    <v-card rounded="xl">
      <v-card-title class="decision-title">
        <div>
          <strong>Decisión de la SDC</strong>

          <span>
            {{ codigo }}
          </span>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            :disabled="loading"
            @click="cerrarModal"
        />
      </v-card-title>

      <v-divider />

      <v-card-text>
        <v-radio-group
            v-model="decision"
            :disabled="loading"
        >
          <v-radio
              label="Aprobar solicitud"
              value="APROBAR"
              color="success"
          />

          <v-radio
              label="Devolver para corrección"
              value="DEVOLVER"
              color="warning"
          />

          <v-radio
              label="Rechazar solicitud"
              value="RECHAZAR"
              color="error"
          />
        </v-radio-group>

        <v-textarea
            v-model="comentario"
            :label="
              decision === 'APROBAR'
                ? 'Comentario opcional'
                : 'Motivo de la decisión'
            "
            variant="outlined"
            rows="4"
            counter="1000"
            :disabled="loading"
        />

        <v-alert
            v-if="decision === 'DEVOLVER'"
            type="warning"
            variant="tonal"
        >
          El vendedor podrá corregir la misma SDC y reenviarla a revisión.
        </v-alert>

        <v-alert
            v-if="decision === 'RECHAZAR'"
            type="error"
            variant="tonal"
        >
          El rechazo finalizará esta solicitud de crédito.
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />

        <v-btn
            variant="tonal"
            :disabled="loading"
            @click="cerrarModal"
        >
          Cancelar
        </v-btn>

        <v-btn
            :color="colorDecision"
            :loading="loading"
            :disabled="!puedeGuardar || loading"
            @click="guardar"
        >
          Confirmar decisión
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import {
  computed,
  ref,
  watch
} from 'vue'

import { SdcV2Service } from '~/services/ventas/sdc.service'
import { useUiStore } from '~/store/ui'

type DecisionType =
    | 'APROBAR'
    | 'DEVOLVER'
    | 'RECHAZAR'

const props = defineProps<{
  modelValue: boolean
  codigo: string
  sdc: any

  /*
   * Función que vuelve a consultar la SDC.
   * Es opcional porque después se redirige
   * al listado de pendientes.
   */
  recargar?: () => Promise<void>
}>()

const emit = defineEmits<{
  (
      e: 'update:modelValue',
      value: boolean
  ): void

  (
      e: 'guardado',
      data: any
  ): void
}>()

const useUI = useUiStore()

const {
  guardarDecisionSdc
} = SdcV2Service()

const decision =
    ref<DecisionType>('APROBAR')

const comentario = ref('')
const loading = ref(false)

const requiereMotivo = computed(() => {
  return (
      decision.value === 'DEVOLVER' ||
      decision.value === 'RECHAZAR'
  )
})

const puedeGuardar = computed(() => {
  if (!decision.value) {
    return false
  }

  if (
      requiereMotivo.value &&
      !comentario.value.trim()
  ) {
    return false
  }

  return true
})

const colorDecision = computed(() => {
  if (decision.value === 'APROBAR') {
    return 'success'
  }

  if (decision.value === 'DEVOLVER') {
    return 'warning'
  }

  return 'error'
})

watch(
    () => props.modelValue,
    (value) => {
      if (value) {
        limpiarFormulario()
      }
    }
)

function limpiarFormulario(): void {
  decision.value = 'APROBAR'
  comentario.value = ''
}

function cerrarModal(): void {
  if (loading.value) {
    return
  }

  emit(
      'update:modelValue',
      false
  )
}

async function guardar(): Promise<void> {
  if (
      !puedeGuardar.value ||
      loading.value
  ) {
    return
  }

  loading.value = true

  /*
   * El modal se oculta antes de comenzar
   * la actualización general de la pantalla.
   */
  emit(
      'update:modelValue',
      false
  )

  useUI.setLoadGlobal(true)

  try {
    const response =
        await guardarDecisionSdc(
            props.codigo,
            {
              decision: decision.value,
              comentario:
                  comentario.value.trim() || null,
            }
        )

    const dataGuardada =
        response?.data ?? response

    /*
     * Permite que el componente padre actualice
     * sus datos locales.
     */
    emit(
        'guardado',
        dataGuardada
    )

    /*
     * Volvemos a ejecutar la función que carga
     * la información, cuando fue proporcionada
     * por el componente padre.
     */
    if (props.recargar) {
      await props.recargar()
    }

    useUI.notify(
        'Guardado exitosamente.',
        'success'
    )

    await navigateTo(
        '/apps/facturacion/sdc/pendientes/'
    )
  } catch (error: any) {
    console.error(
        'Error guardando decisión de SDC:',
        error
    )

    const mensaje =
        error?.response?.data?.message ??
        error?.data?.message ??
        error?.message ??
        'No se pudo guardar la decisión.'

    useUI.notify(
        mensaje,
        'error'
    )

    /*
     * Si falla, volvemos a mostrar el modal
     * para que el usuario pueda corregir
     * o intentar nuevamente.
     */
    emit(
        'update:modelValue',
        true
    )
  } finally {
    loading.value = false
    useUI.setLoadGlobal(false)
  }
}
</script>

<style scoped>
.decision-title {
  padding: 18px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.decision-title strong,
.decision-title span {
  display: block;
}

.decision-title span {
  font-size: 13px;
  color: rgba(
      var(--v-theme-on-surface),
      0.55
  );
}
</style>
