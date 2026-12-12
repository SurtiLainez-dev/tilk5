<template>
  <v-navigation-drawer v-model="abierto" temporary location="right" :width="ancho" class="calendario-pagos">
    <header class="d-flex align-center pa-4">
      <div>
        <h2>Calendario de pagos</h2>
        <p v-if="codigo" class="text-medium-emphasis">{{ codigo }}</p>
      </div>
      <v-spacer />
      <v-btn icon="mdi-close" variant="text" aria-label="Cerrar calendario" :disabled="guardando" @click="abierto = false" />
    </header>
    <v-divider />
    <v-tabs v-model="pestana" density="compact" color="primary">
      <v-tab value="pagos">Pagos</v-tab>
      <v-tab value="historial">Historial</v-tab>
    </v-tabs>
    <v-progress-linear v-if="cargando" indeterminate color="primary" />
    <div class="pa-4">
      <v-alert v-if="error" type="error" variant="tonal" class="mb-3">{{ error }}</v-alert>
      <v-alert v-if="confirmacion" type="success" variant="tonal" class="mb-3">{{ confirmacion }}</v-alert>
      <template v-if="pestana === 'pagos'">
        <v-form v-if="seleccion" class="mb-4" @submit.prevent="guardar">
          <v-card variant="outlined" rounded="lg">
            <v-card-title>{{ seleccion.detalle }}</v-card-title>
            <v-card-subtitle>{{ moneda(seleccion.monto) }} · {{ seleccion.fecha }}</v-card-subtitle>
            <v-card-text>
              <v-select v-model="accion" label="Acción" :items="acciones" :disabled="guardando" />
              <v-text-field v-model="fecha" type="date" :label="accion === 'DIVIDIR' ? 'Primera fecha' : 'Nueva fecha'"
                  :disabled="guardando" required />
              <template v-if="accion === 'DIVIDIR'">
                <v-text-field v-model="monto" type="number" inputmode="decimal" label="Primer importe"
                    prefix="L" min="0.01" step="0.01" :disabled="guardando" required />
                <p class="mb-3">Segundo importe <strong>{{ moneda(restante) }}</strong></p>
                <v-text-field v-model="segundaFecha" type="date" label="Segunda fecha" :disabled="guardando" required />
              </template>
              <v-textarea v-model.trim="motivo" label="Motivo del acuerdo" counter="500" maxlength="500" rows="2"
                  :disabled="guardando" required />
            </v-card-text>
            <v-card-actions>
              <v-btn variant="text" :disabled="guardando" @click="seleccion = null">Cancelar</v-btn>
              <v-spacer />
              <v-btn type="submit" color="primary" variant="flat" :loading="guardando" :disabled="!formularioValido">
                Guardar ajuste
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-form>
        <p v-if="!cargando && !pagos.length && !error">La venta no tiene pagos programados.</p>
        <div v-for="pago in pagos" :key="pago.id" class="pago-fila">
          <div>
            <strong>{{ pago.detalle }}</strong>
            <div class="text-medium-emphasis">{{ pago.fecha }} · {{ estado(pago.estado) }}</div>
          </div>
          <div class="text-right">
            <strong>{{ moneda(pago.monto) }}</strong>
            <div class="text-medium-emphasis">Saldo {{ moneda(pago.saldo) }}</div>
          </div>
          <v-btn v-if="pago.reprogramable" variant="tonal" size="small" :disabled="guardando" @click="editar(pago)">
            Ajustar
          </v-btn>
        </div>
      </template>
      <template v-else>
        <p v-if="!cargando && !historial.length && !error">Todavía no hay ajustes registrados.</p>
        <article v-for="item in historial" :key="item.id" class="historial-fila">
          <strong>{{ item.accion === 'DIVIDIR' ? 'Pago dividido' : 'Fecha reprogramada' }}</strong>
          <div class="text-medium-emphasis">{{ item.usuario }} · {{ item.fecha }}</div>
          <p class="my-2">{{ item.motivo }}</p>
          <div>Antes · {{ describir(item.antes) }}</div>
          <div>Después · {{ describir(item.despues) }}</div>
        </article>
      </template>
    </div>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

type Pago = {
  id: string
  detalle: string
  fecha: string
  monto: number
  saldo: number
  estado: number
  version: string
  reprogramable: boolean
  divisible: boolean
}
type Ajuste = {
  id: string
  accion: string
  usuario: string
  motivo: string
  fecha: string
  antes: Pago | string
  despues: Pago[] | string
}
const props = defineProps<{ slug: string; codigo?: string }>()
const abierto = defineModel<boolean>({ default: false })
const { $api2 } = useNuxtApp()
const { width } = useDisplay()
const ancho = computed(() => Math.min(width.value, 620))
const endpoint = computed(() => 'facturacion/ventas/' + encodeURIComponent(props.slug) + '/calendario-pagos')
const pagos = ref<Pago[]>([])
const historial = ref<Ajuste[]>([])
const seleccion = ref<Pago | null>(null)
const pestana = ref('pagos')
const accion = ref('REPROGRAMAR')
const fecha = ref('')
const segundaFecha = ref('')
const monto = ref('')
const motivo = ref('')
const error = ref('')
const confirmacion = ref('')
const cargando = ref(false)
const guardando = ref(false)
const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const moneda = (valor: number) => formato.format(valor)
const estados: Record<number, string> = { 1: 'Pendiente', 2: 'En mora', 3: 'Pagado', 4: 'Anulado' }
const estado = (id: number) => estados[id] ?? 'Sin estado'
const acciones = computed(() => [
  { title: 'Cambiar fecha', value: 'REPROGRAMAR' },
  ...(seleccion.value?.divisible ? [{ title: 'Dividir en dos pagos', value: 'DIVIDIR' }] : []),
])
const restante = computed(() => Math.max(0,
  (Math.round((seleccion.value?.monto ?? 0) * 100) - Math.round(Number(monto.value || 0) * 100)) / 100))
const formularioValido = computed(() => Boolean(seleccion.value && fecha.value && motivo.value && (
  accion.value === 'REPROGRAMAR' ? fecha.value !== seleccion.value.fecha :
    segundaFecha.value > fecha.value && /^\d+(?:\.\d{1,2})?$/.test(String(monto.value)) &&
    Number(monto.value) > 0 && restante.value > 0
)))

function describir(datos: Pago | Pago[] | string) {
  const valor = typeof datos === 'string' ? JSON.parse(datos) : datos
  const filas: Pago[] = Array.isArray(valor) ? valor : [valor]
  return filas.map(pago => pago.fecha + ' · ' + moneda(pago.monto)).join(' / ')
}

async function cargar() {
  cargando.value = true
  try {
    const { data } = await $api2.get<{ pagos: Pago[]; historial: Ajuste[] }>(endpoint.value)
    pagos.value = data.pagos
    historial.value = data.historial
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'No se pudo cargar el calendario.'
  } finally {
    cargando.value = false
  }
}

function editar(pago: Pago) {
  error.value = ''
  confirmacion.value = ''
  seleccion.value = pago
  accion.value = 'REPROGRAMAR'
  fecha.value = pago.fecha
  segundaFecha.value = ''
  monto.value = ''
  motivo.value = ''
}

async function guardar() {
  if (!formularioValido.value || !seleccion.value || guardando.value) return
  guardando.value = true
  error.value = ''
  try {
    await $api2.post(endpoint.value + '/' + seleccion.value.id, {
      version: seleccion.value.version, accion: accion.value, motivo: motivo.value,
      fecha: fecha.value, segunda_fecha: segundaFecha.value, primer_monto: monto.value,
    })
    confirmacion.value = 'Ajuste guardado en el historial.'
    seleccion.value = null
    await cargar()
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'No se pudo guardar el ajuste.'
    if (e?.response?.status === 409) {
      seleccion.value = null
      await cargar()
    }
  } finally {
    guardando.value = false
  }
}

watch(abierto, valor => {
  if (!valor) return
  pestana.value = 'pagos'
  seleccion.value = null
  error.value = ''
  confirmacion.value = ''
  pagos.value = []
  historial.value = []
  void cargar()
})
</script>

<style scoped>
.pago-fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.pago-fila > :first-child { flex: 1; }
.historial-fila {
  padding: 12px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  overflow-wrap: anywhere;
}
</style>
