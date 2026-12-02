<script setup lang="ts">
import { errorPolitica, usePoliticasGarantia } from '~/composables/sac/usePoliticasGarantia'
interface Linea { linea: string; venta: string; articulo: string; cantidad: number; serie: string | null; factura_sugerida: string | null; constancia: string | null }
interface Factura { id: string; proveedor: string; codigo: string; num_factura: string; fecha: string }
const props = defineProps<{ folio?: string }>()
const api = usePoliticasGarantia()
const referencia = ref('')
const lineas = ref<Linea[]>([])
const seleccion = ref<Linea>()
const facturas = ref<Factura[]>([])
const buscaFactura = ref('')
const factura = ref<string | null>(null)
const ocupado = ref(false)
const consultado = ref(false)
const error = ref('')

async function ejecutar(accion: () => Promise<void>) {
  if (ocupado.value) return
  ocupado.value = true
  error.value = ''
  try { await accion() } catch (causa) { error.value = errorPolitica(causa) } finally { ocupado.value = false }
}
async function consultar() {
  const termino = props.folio || referencia.value.trim()
  if (!termino) return
  const ruta = (props.folio ? '/fichas/' : '/ventas/') + encodeURIComponent(termino)
  seleccion.value = undefined
  lineas.value = (await api.get<{ data: Linea[] }>(ruta)).data
  consultado.value = true
}
async function cargarFacturas() {
  if (!seleccion.value) return
  facturas.value = (await api.get<{ data: Factura[] }>('/lineas/' + seleccion.value.linea + '/facturas', { buscar: buscaFactura.value })).data
}
async function seleccionar(item: Linea) {
  seleccion.value = item
  facturas.value = []
  buscaFactura.value = ''
  factura.value = item.factura_sugerida
  if (!factura.value) await cargarFacturas()
}
async function emitir() {
  const item = seleccion.value
  if (!item || !factura.value) return
  await api.post('/lineas/' + item.linea + '/constancia', { factura_proveedor_id: factura.value })
  item.constancia = item.linea
  seleccion.value = undefined
}
onMounted(() => {
  watch(() => props.folio, folio => { if (folio) ejecutar(consultar) }, { immediate: true })
})
</script>

<template>
  <v-card variant="outlined" rounded="lg" class="pa-4 mb-4">
    <h2 class="text-h6 mb-2">Política aplicada y constancia</h2>
    <div v-if="!folio" class="d-flex flex-wrap align-center ga-2 mb-3">
      <v-text-field v-model="referencia" label="Código de venta o cuenta" hide-details density="compact" variant="outlined" @keydown.enter="ejecutar(consultar)" />
      <v-btn variant="outlined" :loading="ocupado" :disabled="!referencia.trim()" @click="ejecutar(consultar)">Consultar venta</v-btn>
    </div>
    <p v-if="ocupado" class="mb-2 text-body-2" role="status">Consultando…</p>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-3">{{ error }}</v-alert>
    <p v-if="consultado && !lineas.length" class="text-body-2">No encontramos líneas de venta vinculadas.</p>
    <div v-for="item in lineas" :key="item.linea" class="d-flex flex-wrap align-center justify-space-between ga-2 border-t py-3">
      <div><strong>{{ item.articulo }}</strong><p class="text-body-2">Venta {{ item.venta }} · Cantidad {{ item.cantidad }}<template v-if="item.serie"> · Serie {{ item.serie }}</template></p></div>
      <v-btn v-if="item.constancia" :to="'/apps/sac/politicas-garantia/constancias/' + item.linea" target="_blank" rel="noopener" prepend-icon="mdi-printer-outline" variant="outlined">Ver constancia</v-btn>
      <v-btn v-else variant="tonal" :disabled="ocupado" @click="ejecutar(() => seleccionar(item))">Asignar y emitir</v-btn>
    </div>
    <div v-if="seleccion" class="mt-3 rounded-lg border pa-3">
      <h3>{{ seleccion.articulo }}</h3>
      <p v-if="seleccion.factura_sugerida" class="my-2 text-body-2">La unidad está vinculada a una factura de proveedor en inventario.</p>
      <template v-else>
        <p class="my-2 text-body-2">Proveedor por confirmar. Selecciona la factura de compra que corresponde a esta unidad.</p>
        <div class="d-flex align-center ga-2">
          <v-text-field v-model="buscaFactura" label="Proveedor o número de factura" density="compact" hide-details @keydown.enter="ejecutar(cargarFacturas)" />
          <v-btn variant="text" :disabled="ocupado" @click="ejecutar(cargarFacturas)">Buscar</v-btn>
        </div>
        <v-select v-model="factura" :items="facturas" :item-title="f => f.proveedor + ' · ' + f.num_factura + ' · ' + f.fecha" item-value="id" label="Factura de proveedor" class="mt-2" />
      </template>
      <v-btn color="primary" :disabled="ocupado || !factura" @click="ejecutar(emitir)">Emitir constancia</v-btn>
      <v-btn variant="text" :disabled="ocupado" @click="seleccion = undefined">Cancelar</v-btn>
    </div>
  </v-card>
</template>
