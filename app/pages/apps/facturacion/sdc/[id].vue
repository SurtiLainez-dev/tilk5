<template>
  <SdcDetalleRevision
      :codigo="codigo"
      contexto="FACTURACION"
      @volver="volver"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SdcDetalleRevision from "~/components/tilk/facturacion/sdc/SdcDetalleRevision.vue";

const route = useRoute()
const router = useRouter()

const codigo = computed(() => {
  return decodeURIComponent(
      String(route.params.id || '')
  )
})

function volver() {
  router.push(
      '/apps/facturacion/sdc/pendientes'
  )
}
</script>
