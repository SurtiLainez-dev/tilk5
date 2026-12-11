<template>
  <AuditoriaShell>
    <AuditoriaCajaChica :tab-id="tabId" :params="params" />
  </AuditoriaShell>
</template>

<script setup lang="ts">
import AuditoriaShell from './AuditoriaShell.vue'
import AuditoriaCajaChica from '~/pages/apps/auditoria/cajas/chicas.vue'

defineProps<{
  tabId: string
  params?: InstanceType<typeof AuditoriaCajaChica>['$props']['params']
}>()
</script>
