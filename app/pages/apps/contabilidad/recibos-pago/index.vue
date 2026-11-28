<script setup lang="ts">
import ReciboPagoRevision from '~/components/contabilidad/ReciboPagoRevision.vue'

useHead({ title: 'Recibos de pagos | Tilk ERP' })
const { $api2 } = useNuxtApp()
const recibos = ref<Record<string, any>[]>([])
const actual = ref<Record<string, any> | null>(null)
const estado = ref('PENDIENTE')
const pagina = ref(1)
const siguiente = ref(false)
const cargando = ref(false)
const error = ref('')
let consulta = 0
async function cargar() {
  const version = ++consulta
  cargando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get('/contabilidad/recibos-pago', { params: { estado: estado.value, pagina: pagina.value } })
    if (version !== consulta) return
    recibos.value = data.recibos
    siguiente.value = data.siguiente
  } catch (e: any) {
    if (version === consulta) error.value = e.response?.data?.message ?? e.message
  } finally { if (version === consulta) cargando.value = false }
}
watch(estado, () => { pagina.value = 1; void cargar() })
function navegar(delta: number) { pagina.value += delta; void cargar() }
function actualizado(recibo: Record<string, any>) { actual.value = recibo; void cargar() }
onMounted(cargar)
</script>

<template>
  <v-container class="bandeja">
    <h1 class="mb-4">Recibos de pagos</h1>
    <v-card variant="outlined" class="pa-4" rounded="lg">
      <div class="controles">
        <v-select v-model="estado" :items="[{ title: 'Pendientes', value: 'PENDIENTE' },
          { title: 'Aprobados', value: 'APROBADO' }, { title: 'Rechazados', value: 'RECHAZADO' }, { title: 'Todos', value: '' }]"
          label="Estado" variant="outlined" density="compact" hide-details />
        <v-btn variant="text" prepend-icon="mdi-refresh" :loading="cargando" @click="cargar">Actualizar</v-btn>
      </div>
      <v-alert v-if="error" class="mt-4" type="error" variant="tonal">{{ error }}</v-alert>
      <v-list v-else>
        <v-list-item v-for="r in recibos" :key="r.id" class="py-3" @click="actual = r">
          <div class="fila">
            <div><strong>{{ r.correlativo }} · {{ r.beneficiario }}</strong><div>{{ r.sucursal }} · {{ r.caja }} · {{ r.fecha }}</div></div>
            <div>L {{ r.importe }} · {{ r.estado }}</div>
          </div>
        </v-list-item>
      </v-list>
      <p v-if="!recibos.length && !cargando && !error" class="mt-3">No hay solicitudes en esta página.</p>
      <div class="fila mt-3">
        <v-btn variant="text" :disabled="pagina === 1 || cargando" @click="navegar(-1)">Anterior</v-btn>
        <v-btn variant="text" :disabled="!siguiente || cargando" @click="navegar(1)">Siguiente</v-btn>
      </div>
    </v-card>
    <v-dialog :model-value="!!actual" max-width="760" scrollable @update:model-value="!$event && (actual = null)">
      <v-card v-if="actual">
        <v-card-text><ReciboPagoRevision :recibo="actual" @actualizado="actualizado" /></v-card-text>
        <v-card-actions><v-spacer /><v-btn @click="actual = null">Cerrar</v-btn></v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<style scoped>
.bandeja { max-width: 1100px; }
.controles, .fila { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.controles > :first-child { min-width: min(100%, 210px); }
.fila > div { min-width: 0; overflow-wrap: anywhere; }
</style>
