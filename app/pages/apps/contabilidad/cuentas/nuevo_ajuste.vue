<template>
  <Aviso v-if="vista === 1" @next_vista="vista = 2" />

  <v-stepper v-else v-model="step" flat>
    <v-stepper-header>
      <template v-for="(window, i) in AjustesVentanas" :key="window.index">
        <v-stepper-item :value="window.value" :title="window.title" />
        <v-divider v-if="i < AjustesVentanas.length - 1" />
      </template>
    </v-stepper-header>

    <v-stepper-window>
      <v-stepper-window-item
          v-for="window in AjustesVentanas"
          :key="window.index"
          :value="window.value"
      >
        <component
            :is="windowComponents[window.index]"
            @next="nextStep"
            @back="backStep"
            @flow="onFlow"
        />
      </v-stepper-window-item>
    </v-stepper-window>
  </v-stepper>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"

import Aviso from "@/components/contabilidad/ajustes_cuentas/Aviso.vue"
import AjusteCuentaVentana2 from "@/components/contabilidad/ajustes_cuentas/AjusteCuentaVentana2.vue"
import VentanaRecibo from "@/components/contabilidad/ajustes_cuentas/VentanaRecibo.vue";
import VentanaVentas from "@/components/contabilidad/ajustes_cuentas/VentanaVentas.vue";
import VentanaRevision from "@/components/contabilidad/ajustes_cuentas/VentanaRevision.vue";

const step = ref(1)
const vista = ref(1)

enum IndexVentaEnum {
  inicio = "inicio",
  recibo = "recibo",
  cuenta = "cuenta",
  planilla = "planilla",
  revision = "revision",
}

type AjusteVentanasType = {
  value: number
  title: string
  index: IndexVentaEnum
}

const windowComponents: Record<IndexVentaEnum, any> = {
  [IndexVentaEnum.inicio]: AjusteCuentaVentana2,
  [IndexVentaEnum.recibo]: VentanaRecibo,
  [IndexVentaEnum.cuenta]: VentanaVentas,
  [IndexVentaEnum.planilla]: AjusteCuentaVentana2,
  [IndexVentaEnum.revision]: VentanaRevision,
}

type FlowPayload = {
  recibo: boolean
  cuenta: boolean
  planilla: boolean
  revision: boolean
}

const flow = ref<FlowPayload>({
  recibo: false,
  cuenta: false,
  planilla: false,
  revision: true,
})

const onFlow = (f: FlowPayload) => {
  flow.value = { ...flow.value, ...f }
}

const AjustesVentanas = computed<AjusteVentanasType[]>(() => {
  const list: { index: IndexVentaEnum; title: string; enabled: boolean }[] = [
    { index: IndexVentaEnum.inicio, title: "Tipo de Ajuste", enabled: true },
    { index: IndexVentaEnum.recibo, title: "Recibo", enabled: !!flow.value.recibo },
    { index: IndexVentaEnum.cuenta, title: "Cuenta", enabled: !!flow.value.cuenta },
    { index: IndexVentaEnum.planilla, title: "Planilla", enabled: !!flow.value.planilla },
    { index: IndexVentaEnum.revision, title: "Revisión", enabled: true },
  ]

  return list
      .filter((x) => x.enabled)
      .map((x, i) => ({ value: i + 1, title: x.title, index: x.index }))
})

watch(
    AjustesVentanas,
    (v) => {
      if (step.value > v.length) step.value = v.length
    },
    { immediate: true }
)

const nextStep = () => {
  if (step.value < AjustesVentanas.value.length) step.value++
}

const backStep = () => {
  if (step.value > 1) step.value--
}
</script>
