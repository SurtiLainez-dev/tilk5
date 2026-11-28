<template>
  <header class="ctg-header">

    <div class="ctg-header-left">

      <v-btn
          :icon="collapsed ? 'mdi-menu-open' : 'mdi-menu'"
          variant="text"
          size="small"
          aria-label="Alternar menú lateral"
          @click="emit('toggle-sidebar')"
      />

      <div class="ctg-header-divider" />

      <div class="ctg-header-title">
        <strong>Contabilidad General</strong>
        <span>{{ pageTitle }}</span>
      </div>

    </div>

    <div class="ctg-header-right">

      <div class="ctg-header-date">
        <v-icon icon="mdi-calendar-outline" size="18" />
        <span>{{ fechaActual }}</span>
      </div>

      <div class="ctg-header-divider ctg-date-divider" />

      <v-btn
          icon="mdi-home-outline"
          variant="text"
          size="small"
          title="Inicio"
          to="/apps/contabilidad/general"
      />

    </div>

  </header>
</template>

<script setup lang="ts">
import { generalMenuItems } from '~/data/menus/contabilidad-general.data'

defineProps<{
  collapsed: boolean
}>()

const emit = defineEmits<{
  'toggle-sidebar': []
}>()

const route = useRoute()
const fecha = ref(new Date())

let timer: ReturnType<typeof setInterval> | undefined

const pageTitle = computed(() => {
  const path = route.path.replace(/\/+$/, '')
  const item = generalMenuItems.find(item => path === item.path || path.startsWith(`${item.path}/`))

  return item?.title ?? 'Inicio'
})

const fechaActual = computed(() => new Intl.DateTimeFormat('es-HN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Tegucigalpa',
}).format(fecha.value))

onMounted(() => {
  timer = setInterval(() => fecha.value = new Date(), 60000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>