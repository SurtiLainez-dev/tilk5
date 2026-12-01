<template>
  <section class="caja-deposito">
    <header class="deposito-hero">
      <v-icon icon="mdi-bank-transfer-in" size="32" />
      <div><h1>Depósito de cliente</h1><p>Registra el depósito y envía el comprobante a Contabilidad.</p></div>
    </header>

    <v-form @submit.prevent="guardar">
      <div class="deposito-layout">
        <v-card class="deposito-card" rounded="xl" variant="flat" border>
          <v-card-title><v-icon icon="mdi-account-credit-card-outline" color="primary" /> Datos del depósito</v-card-title>
          <v-card-text>
            <div class="cliente-seleccion">
              <div><small>Cliente</small><strong>{{ cliente?.nombre_completo || 'Selecciona un cliente' }}</strong></div>
              <v-btn color="primary" variant="tonal" prepend-icon="mdi-account-search" :disabled="ocupado" @click="buscar = true">
                {{ cliente ? 'Cambiar cliente' : 'Buscar cliente' }}
              </v-btn>
            </div>
            <div class="deposito-campos">
              <v-text-field v-model="fecha" label="Fecha del depósito" type="date" :max="hoy" variant="outlined" required :disabled="ocupado" />
              <v-text-field v-model="monto" label="Monto en lempiras" prefix="L" inputmode="decimal" variant="outlined" required :disabled="ocupado" />
            </div>
            <v-text-field v-model="referencia" label="Referencia bancaria" maxlength="100" variant="outlined" required :disabled="ocupado" />
            <v-textarea v-model="observacion" label="Observación (opcional)" maxlength="255" rows="2" variant="outlined" hide-details :disabled="ocupado" />
          </v-card-text>
        </v-card>

        <v-card class="deposito-card" rounded="xl" variant="flat" border>
          <v-card-title><v-icon icon="mdi-file-document-outline" color="primary" /> Comprobante</v-card-title>
          <v-card-text>
            <div class="captura">
              <v-icon icon="mdi-camera-outline" color="primary" size="32" />
              <v-btn color="primary" prepend-icon="mdi-camera" block :disabled="ocupado" @click="escaner = true">Escanear comprobante</v-btn>
              <v-btn color="primary" variant="outlined" prepend-icon="mdi-upload" block :disabled="ocupado" @click="entrada?.click()">Adjuntar PDF</v-btn>
              <input ref="entrada" type="file" accept="application/pdf,.pdf" hidden @change="seleccionarArchivo" />
            </div>
            <div v-if="archivo" class="archivo-listo mt-4">
              <strong><v-icon icon="mdi-check-circle" color="success" /> {{ archivo.name }}</strong>
              <div class="d-flex flex-wrap ga-2 mt-2">
                <v-btn size="small" variant="tonal" color="primary" @click="visor = true">Vista previa</v-btn>
                <v-btn size="small" variant="text" :disabled="ocupado" @click="archivo = null">Quitar</v-btn>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </div>
      <v-alert v-if="error" type="error" variant="tonal" class="mt-4">{{ error }}</v-alert>
      <v-alert v-if="aviso" type="success" variant="tonal" class="mt-4">{{ aviso }}</v-alert>
      <div class="deposito-acciones">
        <v-btn type="submit" size="large" color="primary" prepend-icon="mdi-content-save-outline"
          :loading="ocupado" :disabled="!cliente || !archivo">Registrar depósito</v-btn>
      </div>
    </v-form>
    <DrawerBuscarCliente v-model="buscar" @seleccionar="cliente = $event" />
    <DocumentoEscaner v-model="escaner" titulo="Escanear comprobante" nombre-archivo="comprobante-deposito"
      @documento-generado="recibirDocumento" />
    <v-dialog v-model="visor" max-width="960" aria-label="Vista previa del comprobante">
      <v-card>
        <v-card-title class="d-flex justify-space-between align-center">
          Vista previa
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar vista previa" @click="visor = false" />
        </v-card-title>
        <iframe v-if="visor && urlArchivo" :src="urlArchivo" title="Comprobante de depósito" class="deposito-pdf" />
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import axios from 'axios'
import DocumentoEscaner from '~/components/documentos/DocumentoEscaner.vue'
import DrawerBuscarCliente from '~/components/clientes/DrawerBuscarCliente.vue'
import type { ClienteBusqueda } from '~/services/cliente/clientes.service'
import { CajaService } from '~/services/caja/caja.service'

const { $api2 } = useNuxtApp()
const caja = CajaService()
const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Tegucigalpa' }).format(new Date())
const cliente = ref<ClienteBusqueda | null>(null)
const buscar = ref(false)
const fecha = ref(hoy)
const monto = ref('')
const referencia = ref('')
const observacion = ref('')
const archivo = ref<File | null>(null)
const error = ref('')
const aviso = ref('')
const ocupado = ref(false)
let operacion: string | undefined
watch([cliente, fecha, monto, referencia, observacion, archivo], () => { operacion = undefined })

const escaner = ref(false)
const visor = ref(false)
const entrada = ref<HTMLInputElement | null>(null)
const urlArchivo = ref('')
watch(archivo, archivoNuevo => {
  if (urlArchivo.value) URL.revokeObjectURL(urlArchivo.value)
  urlArchivo.value = archivoNuevo ? URL.createObjectURL(archivoNuevo) : ''
})
onBeforeUnmount(() => { if (urlArchivo.value) URL.revokeObjectURL(urlArchivo.value) })

async function recibirDocumento(documento: File) {
  error.value = ''
  if (documento.size > 15 * 1024 * 1024 || await documento.slice(0, 5).text() !== '%PDF-') {
    error.value = 'Selecciona un PDF válido de hasta 15 MB.'
    return
  }
  archivo.value = documento
  escaner.value = false
}

function seleccionarArchivo(evento: Event) {
  const input = evento.target as HTMLInputElement
  const seleccionado = input.files?.[0]
  input.value = ''
  if (seleccionado) void recibirDocumento(seleccionado)
}


async function guardar() {
  if (!cliente.value || !archivo.value || ocupado.value) return
  ocupado.value = true
  error.value = ''
  aviso.value = ''
  try {
    const datos = new FormData()
    datos.append('cliente_slug', cliente.value.slug)
    datos.append('fecha_deposito', fecha.value)
    datos.append('monto', monto.value.trim().replace(',', '.'))
    datos.append('referencia', referencia.value)
    datos.append('observacion', observacion.value)
    datos.append('comprobante', archivo.value)
    datos.append('operacion_uuid', operacion ??= crypto.randomUUID())
    await $api2.post('/caja/depositos-clientes', datos, {
      headers: { ...caja.headersSesionCaja(), 'Content-Type': 'multipart/form-data' }, timeout: 120000,
    })
    aviso.value = 'Depósito registrado y enviado a Contabilidad.'
    monto.value = ''
    referencia.value = ''
    observacion.value = ''
    archivo.value = null
  } catch (e) {
    const mensaje = axios.isAxiosError(e) ? e.response?.data?.message : undefined
    error.value = Array.isArray(mensaje) ? mensaje.join(' ') : mensaje || 'No se pudo registrar el depósito.'
  } finally {
    ocupado.value = false
  }
}
</script>

<style scoped>
.caja-deposito { max-width: 1120px; margin-inline: auto; }
.deposito-hero { display: flex; align-items: center; gap: 16px; padding: clamp(16px, 3vw, 28px); margin-bottom: 18px; border-radius: 20px; color: white; background: linear-gradient(112deg, #104c92, #067b8c); }
.deposito-hero h1 { font-size: clamp(1.25rem, 3vw, 1.8rem); }
.deposito-hero p { color: #e4f6ff; }
.deposito-layout { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 16px; }
.deposito-card .v-card-title { display: flex; align-items: center; gap: 10px; white-space: normal; }
.cliente-seleccion { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding: 12px; border-radius: 12px; background: rgba(var(--v-theme-primary), .1); margin-bottom: 18px; }
.cliente-seleccion strong, .cliente-seleccion small { display: block; }
.deposito-campos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.captura { display: grid; justify-items: center; gap: 12px; padding: 14px; border: 1px dashed rgb(var(--v-theme-primary)); border-radius: 14px; }
.archivo-listo { overflow-wrap: anywhere; }
.deposito-acciones { display: flex; justify-content: flex-end; margin-top: 18px; }
.deposito-pdf { width: 100%; height: 74dvh; border: 0; display: block; }
@media (max-width: 850px) { .deposito-layout { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 460px) { .deposito-campos { grid-template-columns: minmax(0, 1fr); gap: 0; } .deposito-acciones .v-btn { width: 100%; } }
</style>
