<template>
  <GeneralDashboard />
</template>

<script setup lang="ts">
import GeneralDashboard from '~/components/contabilidad/general/GeneralDashboard.vue'

definePageMeta({
  layout: 'contabilidad-general',
})

useHead({
  title: 'Contabilidad General | Tilk ERP',
})
</script>