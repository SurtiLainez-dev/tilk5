<template>
  <v-card class="rounded-lg" elevation="1">
    <v-card-title class="py-4">
      <div class="text-subtitle-1 font-weight-bold">Configurando Tipo de Ajuste</div>
      <div class="text-caption text-medium-emphasis">
        Responde estas preguntas para ajustar el flujo automáticamente
      </div>
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-6">
      <v-row class="align-stretch d-flex justify-center" no-gutters>
        <v-col class="pa-2" cols="6">
          <div class="d-flex flex-column ga-6">
            <div>
              <v-switch
                  v-model="hasReciboAplicado"
                  color="primary"
                  inset
                  hide-details
                  label="¿Vinculado a un recibo ya aplicado?"
              />
              <div class="text-caption text-medium-emphasis mt-1">
                Marca <b>Sí</b> si existe un recibo del cliente que ya impactó saldo.
              </div>
            </div>

            <div class="d-flex flex-column ga-4">
              <v-select
                  v-model="tipo"
                  :items="tiposAjuste"
                  item-title="label"
                  item-value="value"
                  label="Tipo"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  clearable
              />

              <v-select
                  v-model="motivo"
                  :items="motivosFiltrados"
                  item-title="label"
                  item-value="value"
                  label="Motivo"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  clearable
                  :disabled="!tipo"
              />
            </div>
            <div>
              <v-switch
                  v-model="isTransferencia"
                  :disabled="!hasReciboAplicado"
                  color="secondary"
                  inset
                  hide-details
                  label="¿Transferir saldo entre cuentas?"
              />
              <div class="text-caption text-medium-emphasis mt-1">
                Solo disponible si está vinculado a un recibo y el tipo es <b>Nota de Débito</b>.
              </div>
            </div>
          </div>
        </v-col>
      </v-row>

      <v-divider class="my-4" />

      <div class="d-flex justify-end mt-2">
        <v-btn color="primary" @click="$emit('next')">
          Verificación de Datos
        </v-btn>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref, watch, unref } from "vue"
import { useAjustesCuentasComposables } from "@/composables/contabilidad/ajustes_cuentas/useAjustesCuentasComposables"
import type { FormAjusteCuentaType } from "@/composables/contabilidad/ajustes_cuentas/useAjustesCuentasComposables"

const emit = defineEmits<{
  (e: "next"): void
  (e: "back"): void
  (e: "flow", payload: { recibo: boolean; cuenta: boolean; planilla: boolean; revision: boolean }): void
}>()

const { formNewAjuste } = useAjustesCuentasComposables()
const form = computed<FormAjusteCuentaType>(() => unref(formNewAjuste) as any)

const hasReciboAplicado = ref(false)

const isTransferencia = computed<boolean>({
  get: () => !!form.value.is_transferencia_saldos,
  set: (v) => (form.value.is_transferencia_saldos = !!v),
})

const tipo = computed<string | null>({
  get: () => (form.value.tipo ?? null) as any,
  set: (v) => (form.value.tipo = (v ?? null) as any),
})

const motivo = computed<string | null>({
  get: () => (form.value.motivo ?? null) as any,
  set: (v) => (form.value.motivo = (v ?? null) as any),
})

const tiposAjuste = [
  { label: "Nota de Débito", value: "NOTA_DEBITO" },
  { label: "Nota de Crédito", value: "NOTA_CREDITO" },
  { label: "Deducción Manual", value: "DEDUCCION_MANUAL" },
]

const motivosPorTipo: Record<string, { label: string; value: string }[]> = {
  NOTA_DEBITO: [
    { label: "POS no procesado", value: "POS_NO_PROCESADO" },
    { label: "Error de cajero", value: "ERROR_CAJERO" },
    { label: "Depósito no procesado", value: "DEPOSITO_NO_PROCESADO" },
    { label: "Otro", value: "OTRO" },
  ],
  NOTA_CREDITO: [
    { label: "Otro", value: "OTRO" },
    { label: "Pago planilla", value: "PAGO_PLANILLA" },
    { label: "Error de cajero", value: "ERROR_CAJERO" },
  ],
  DEDUCCION_MANUAL: [{ label: "Ajuste manual", value: "AJUSTE_MANUAL" }],
}

const motivosFiltrados = computed(() => {
  if (!tipo.value) return []
  return motivosPorTipo[tipo.value] ?? []
})

watch(
    hasReciboAplicado,
    (v) => {
      if (!v) {
        isTransferencia.value = false
        form.value.recibo_id = null
      }
    },
    { immediate: true }
)

watch(tipo, () => {
  const allowed = new Set(motivosFiltrados.value.map((x) => x.value))
  if (motivo.value && !allowed.has(motivo.value)) {
    motivo.value = null
  }

  if (tipo.value !== "NOTA_DEBITO") {
    isTransferencia.value = false
  }
})

watch(isTransferencia, (v) => {
  if (v) {
    hasReciboAplicado.value = true
    if (tipo.value !== "NOTA_DEBITO") {
      isTransferencia.value = false
    }
  }
})

const flowFlags = computed(() => {
  const recibo = !!hasReciboAplicado.value

  const planilla = tipo.value === "NOTA_CREDITO" && motivo.value === "PAGO_PLANILLA"

  const cuenta =
      (recibo && !!isTransferencia.value && tipo.value === "NOTA_DEBITO") ||
      (tipo.value === "DEDUCCION_MANUAL" && motivo.value === "AJUSTE_MANUAL")

  return {
    recibo,
    cuenta,
    planilla,
    revision: true,
  }
})

watch(
    flowFlags,
    (v) => emit("flow", v),
    { immediate: true, deep: true }
)
</script>
