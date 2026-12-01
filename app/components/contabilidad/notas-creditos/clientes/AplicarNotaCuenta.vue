<template>
  <v-btn color="primary" variant="tonal" prepend-icon="mdi-cash-check" :disabled="!!recibo" @click="abrir">
    Aplicar nota a esta cuenta
  </v-btn>
  <v-dialog v-model="abierto" max-width="840" scrollable :persistent="aplicando" aria-label="Distribución de la nota">
    <v-card rounded="lg">
      <v-card-title class="d-flex flex-wrap ga-2">Aplicar nota a esta cuenta</v-card-title>
      <v-card-text>
        <v-progress-linear v-if="cargando" indeterminate color="primary" />
        <v-alert v-if="error" type="error" variant="tonal" class="mb-3">{{ error }}</v-alert>
        <v-alert v-if="recibo" type="success" variant="tonal">Nota liquidada · Recibo {{ recibo }}</v-alert>
        <template v-else-if="vista">
          <p class="mb-3">Saldo de la nota a aplicar <strong>{{ moneda(vista.monto) }}</strong></p>
          <v-list density="compact" aria-label="Cuotas que se modificarán">
            <v-list-item v-for="fila in vista.distribucion" :key="fila.pago_id + fila.tipo" border rounded="lg" class="mb-2">
              <strong>{{ fila.detalle }}</strong>
              <div class="distribucion-montos text-body-2">
                <span>Pendiente <strong>{{ moneda(fila.pendiente) }}</strong></span>
                <span>Aplicar <strong class="text-primary">{{ moneda(fila.pagara) }}</strong></span>
                <span>Saldo nuevo <strong>{{ moneda(fila.saldo) }}</strong></span>
              </div>
            </v-list-item>
          </v-list>
        </template>
      </v-card-text>
      <v-card-actions class="flex-wrap ga-2">
        <v-spacer />
        <v-btn variant="text" :disabled="aplicando" @click="abierto = false">Cerrar</v-btn>
        <v-btn v-if="error && !recibo" variant="tonal" :disabled="cargando || aplicando" @click="preparar">Actualizar distribución</v-btn>
        <v-btn v-if="!recibo" color="primary" variant="flat" :disabled="!vista || cargando" :loading="aplicando" @click="confirmar">Aplicar nota</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import axios from 'axios'

const props = defineProps<{ slug: string; abrirAlMontar?: boolean }>()
const emit = defineEmits<{ aplicada: [recibo: string] }>()
interface Distribucion {
  monto: string
  firma: string
  operacion_id: string
  distribucion: { pago_id: string; tipo: string; detalle: string; pendiente: string; pagara: string; saldo: string }[]
}
const { $api2 } = useNuxtApp()
const ruta = computed(() => '/contabilidad/notas-en-cuenta/' + encodeURIComponent(props.slug))
const abierto = ref(false)
const cargando = ref(false)
const aplicando = ref(false)
const error = ref('')
const recibo = ref('')
const vista = ref<Distribucion | null>(null)
const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const moneda = (valor: string) => formato.format(Number(valor))

function mensaje(e: unknown, fallback: string) {
  const texto = axios.isAxiosError(e) ? e.response?.data?.message : undefined
  return Array.isArray(texto) ? texto.join(' ') : typeof texto === 'string' ? texto : fallback
}

async function preparar() {
  if (cargando.value || aplicando.value) return
  cargando.value = true
  error.value = ''
  vista.value = null
  try {
    vista.value = (await $api2.post<Distribucion>(ruta.value + '/distribuir')).data
  } catch (e) {
    error.value = mensaje(e, 'La nota ya está emitida. No se pudo consultar la distribución.')
  } finally {
    cargando.value = false
  }
}

function abrir() {
  abierto.value = true
  if (!vista.value && !recibo.value) void preparar()
}

async function confirmar() {
  if (!vista.value || aplicando.value || cargando.value) return
  aplicando.value = true
  error.value = ''
  const { operacion_id, firma, monto } = vista.value
  try {
    const { data } = await $api2.post<{ recibo: { codigo: string } }>(ruta.value + '/aplicar', { operacion_id, firma, monto })
    recibo.value = data.recibo.codigo

  } catch (e) {
    error.value = mensaje(e, 'No se pudo confirmar el abono. Puedes reintentar la misma operación.')
  } finally {
    aplicando.value = false
  }
}
watch(abierto, abiertoAhora => {
  if (!abiertoAhora && recibo.value) emit('aplicada', recibo.value)
})
watch(() => props.abrirAlMontar, auto => { if (auto) abrir() }, { immediate: true })
</script>

<style scoped>
.distribucion-montos { display: flex; flex-wrap: wrap; gap: 6px 18px; margin-top: 4px; }
</style>
