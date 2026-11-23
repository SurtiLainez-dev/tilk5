<template>
  <CajaEgresoFormulario
      :key="fechaHoy"
      :slug="slug"
      tipo-egreso="HOY"
      :fecha="fechaHoy"
      :endpoint="endpoint"
      @registrado="emit('registrado', $event)"
      @ir-inicio="emit('irInicio')"
  />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import CajaEgresoFormulario from './CajaEgresoFormulario.vue'

interface Props {
  slug?: string
  endpoint?: string
}

withDefaults(defineProps<Props>(), {
  slug: '',
  endpoint: '',
})

const emit = defineEmits<{
  registrado: [respuesta: unknown]
  irInicio: []
}>()

const obtenerFechaHonduras = (): string => {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const valor = (tipo: string) =>
      partes.find(p => p.type === tipo)?.value ?? ''

  return `${valor('year')}-${valor('month')}-${valor('day')}`
}

const fechaHoy = ref(obtenerFechaHonduras())

let intervalo: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  fechaHoy.value = obtenerFechaHonduras()

  intervalo = setInterval(() => {
    fechaHoy.value = obtenerFechaHonduras()
  }, 60_000)
})

onBeforeUnmount(() => {
  if (intervalo) clearInterval(intervalo)
})
</script>
