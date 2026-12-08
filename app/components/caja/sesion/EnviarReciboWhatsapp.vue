<script setup lang="ts">
import axios from 'axios'
import { computed, ref, watch } from 'vue'
import { CajaService } from '~/services/caja/caja.service'

type Telefono = {
  id: string
  numero: string
  detalle: string
  principal: boolean
  disponible: boolean
  requiere_autorizacion: boolean
}

const props = defineProps<{ codigo?: string; disabled?: boolean }>()
const { $api2 } = useNuxtApp()
const caja = CajaService()
const abierto = ref(false)
const cargando = ref(false)
const enviando = ref(false)
const aceptado = ref(false)
const error = ref('')
const telefonos = ref<Telefono[]>([])
const seleccionado = ref<string | null>(null)
const autorizacion = ref(false)
const ruta = ref('')
const destino = computed(() => telefonos.value.find(telefono => telefono.id === seleccionado.value))
const puedeEnviar = computed(() => destino.value?.disponible
  && (!destino.value.requiere_autorizacion || autorizacion.value))

watch(seleccionado, () => { autorizacion.value = false }, { flush: 'sync' })

function mensaje(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) return fallback
  const detalle = error.response?.data?.message
  return typeof detalle === 'string' ? detalle : fallback
}

async function abrir() {
  if (!props.codigo) return
  ruta.value = '/caja/recibos/' + encodeURIComponent(props.codigo) + '/whatsapp'
  abierto.value = true
  cargando.value = true
  aceptado.value = false
  error.value = ''
  seleccionado.value = null
  autorizacion.value = false
  telefonos.value = []
  try {
    const { data } = await $api2.get<Telefono[]>(ruta.value + '/telefonos', {
      headers: caja.headersSesionCaja(),
    })
    telefonos.value = data
  } catch (e) {
    error.value = mensaje(e, 'No se pudieron cargar los teléfonos del cliente.')
  } finally {
    cargando.value = false
  }
}

async function enviar() {
  if (!puedeEnviar.value || enviando.value || aceptado.value) return
  enviando.value = true
  error.value = ''
  try {
    await $api2.post(ruta.value, {
      telefono_id: seleccionado.value,
      autorizacion_cliente: autorizacion.value,
    }, {
      headers: caja.headersSesionCaja(),
      timeout: 90000,
    })
    aceptado.value = true
  } catch (e) {
    error.value = mensaje(e, 'No se pudo confirmar la solicitud. Revisa la conversación en Chatwoot antes de reintentar.')
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <v-btn
    block variant="outlined" color="success" prepend-icon="mdi-whatsapp"
    :disabled="!codigo || disabled" @click="abrir"
  >
    Enviar por WhatsApp
  </v-btn>
  <v-dialog v-model="abierto" max-width="480" :persistent="enviando || cargando" scrollable>
    <v-card title="Enviar por WhatsApp">
      <v-card-text aria-live="polite">
        <v-alert v-if="aceptado" type="success" variant="tonal">
          Chatwoot recibió la solicitud de envío.
        </v-alert>
        <template v-else>
          <p class="mb-3">Confirma a qué número telefónico deseas enviarlo.</p>
          <v-progress-linear v-if="cargando" indeterminate aria-label="Cargando teléfonos" />
          <v-radio-group v-else-if="telefonos.length" v-model="seleccionado" hide-details :disabled="enviando">
            <v-radio v-for="telefono in telefonos" :key="telefono.id" :value="telefono.id" :disabled="!telefono.disponible">
              <template #label>
                <span>
                  {{ telefono.numero }}<span v-if="telefono.principal"> · Principal</span>
                  <small v-if="telefono.detalle || !telefono.disponible || telefono.requiere_autorizacion" class="d-block">
                    {{ [telefono.detalle, !telefono.disponible && 'Número inválido', telefono.disponible && telefono.requiere_autorizacion && 'Requiere autorización'].filter(Boolean).join(' · ') }}
                  </small>
                </span>
              </template>
            </v-radio>
          </v-radio-group>
          <p v-else-if="!error">El cliente no tiene teléfonos registrados.</p>
          <v-alert v-if="destino?.requiere_autorizacion" type="warning" variant="tonal" class="mt-3">
            <p>Pregunta al cliente: ¿Autoriza a Surtidora Lainez a enviar este recibo por WhatsApp al {{ destino.numero }}?</p>
            <v-checkbox
              v-model="autorizacion" label="Sí, el cliente autorizó este envío"
              hide-details density="compact" :disabled="enviando"
            />
          </v-alert>
          <v-alert v-if="error" type="error" variant="tonal" class="mt-3">{{ error }}</v-alert>
        </template>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn :disabled="enviando || cargando" @click="abierto = false">{{ aceptado ? 'Cerrar' : 'Cancelar' }}</v-btn>
        <v-btn v-if="!aceptado" color="success" variant="flat" :loading="enviando" :disabled="!puedeEnviar || cargando" @click="enviar">
          Enviar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
