<template>
  <v-autocomplete v-model="seleccion" v-model:search="busqueda" :items="opciones" :label="label"
      item-title="nombre" item-value="id" return-object multiple chips closable-chips
      :loading="cargando" :no-data-text="aviso" no-filter hide-selected />
</template>

<script setup lang="ts">
interface Persona { id: string; nombre: string }
const seleccion = defineModel<Persona[]>({ required: true })
const props = defineProps<{ label: string; grupos?: boolean; tipo?: 'MANUAL' | 'FORO'; id?: string }>()
const { $api2 } = useNuxtApp()
const busqueda = ref('')
const opciones = ref<Persona[]>([])
const cargando = ref(false)
const aviso = ref('Escribe al menos dos caracteres')
let timer: ReturnType<typeof setTimeout> | undefined
let version = 0
watch(busqueda, q => {
  const actual = ++version
  clearTimeout(timer)
  cargando.value = false
  opciones.value = [...seleccion.value]
  aviso.value = 'Escribe al menos dos caracteres'
  if (q.trim().length < 2) return
  cargando.value = true
  timer = setTimeout(async () => {
    try {
      const { data } = await $api2.get<Persona[]>('tk/directorio', { params: {
        q, grupos: props.grupos ? '1' : undefined, tipo: props.tipo, id: props.id,
      } })
      if (actual !== version) return
      opciones.value = [...new Map([...seleccion.value, ...data].map(item => [item.id, item])).values()]
      aviso.value = 'Sin resultados'
    } catch {
      if (actual === version) aviso.value = 'No se pudo consultar el directorio'
    } finally {
      if (actual === version) cargando.value = false
    }
  }, 250)
})
onBeforeUnmount(() => { version++; clearTimeout(timer) })
</script>
