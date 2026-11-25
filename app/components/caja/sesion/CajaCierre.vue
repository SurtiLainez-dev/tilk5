<template>
  <section class="caja-cierre">
    <header class="cierre-header">
      <div class="header-icono">
        <v-icon icon="mdi-lock-check-outline" size="26" />
      </div>

      <div class="header-texto">
        <h2>Cierre de caja</h2>
        <p>Arqueo, declaración de efectivo y documento firmado</p>
      </div>

      <v-spacer />

      <v-btn color="primary" variant="tonal" prepend-icon="mdi-refresh" :loading="cargando" :disabled="ocupado" @click="cargarResumen">
        Actualizar
      </v-btn>
    </header>

    <!-- SELECCIÓN DE FECHA -->

    <div class="fecha-panel">
      <div class="fecha-encabezado">
        <v-icon icon="mdi-calendar-check-outline" color="primary" size="26" />

        <div class="fecha-texto">
          <strong>Fecha del cierre</strong>
          <small>Realiza el cierre de hoy o consulta cualquier fecha anterior.</small>
        </div>
      </div>

      <div class="fecha-opciones">
        <button
            type="button"
            class="fecha-opcion"
            :class="{ seleccionada: modalidadFecha === 'HOY' }"
            :disabled="ocupado"
            @click="seleccionarHoy"
        >
          <v-icon icon="mdi-calendar-today" size="25" />

          <div>
            <strong>Cierre de hoy</strong>
            <small>Realizar cierre de la jornada actual</small>
          </div>

          <v-icon v-if="modalidadFecha === 'HOY'" icon="mdi-check-circle" size="20" class="opcion-check" />
        </button>

        <button
            type="button"
            class="fecha-opcion"
            :class="{ seleccionada: modalidadFecha === 'ANTERIOR' }"
            :disabled="ocupado"
            @click="seleccionarOtroDia"
        >
          <v-icon icon="mdi-calendar-clock-outline" size="25" />

          <div>
            <strong>Cierre de otro día</strong>
            <small>Consultar o registrar cierres anteriores</small>
          </div>

          <v-icon v-if="modalidadFecha === 'ANTERIOR'" icon="mdi-check-circle" size="20" class="opcion-check" />
        </button>
      </div>

      <div class="fecha-seleccion">
        <div class="fecha-texto">
          <strong>Fecha seleccionada</strong>
          <small>Horario de Honduras</small>
        </div>

        <v-text-field
            v-if="modalidadFecha === 'ANTERIOR'"
            v-model="fecha"
            type="date"
            variant="outlined"
            density="compact"
            hide-details
            :max="ayer"
            :disabled="ocupado"
            class="fecha-input"
        />

        <div v-else class="fecha-actual">
          <v-icon icon="mdi-calendar-outline" size="20" />
          {{ fechaFormateada }}
        </div>
      </div>

      <v-alert
          v-if="modalidadFecha === 'ANTERIOR'"
          type="info"
          variant="tonal"
          density="compact"
          class="mt-3"
      >
        Los cierres de fechas anteriores no finalizarán la jornada actual ni cerrarán esta pestaña.
      </v-alert>
    </div>

    <!-- MENSAJES -->

    <v-alert v-if="mensajeError" type="error" variant="tonal" closable class="mb-4" @click:close="mensajeError = ''">
      {{ mensajeError }}
    </v-alert>

    <v-alert v-if="mensajeExito" type="success" variant="tonal" closable class="mb-4" @click:close="mensajeExito = ''">
      {{ mensajeExito }}
    </v-alert>

    <v-alert v-if="mensajeAdvertencia" type="warning" variant="tonal" class="mb-4">
      {{ mensajeAdvertencia }}
    </v-alert>

    <!-- CARGANDO -->

    <div v-if="cargando" class="cargando-panel">
      <v-progress-circular indeterminate color="primary" size="42" />
      <strong>Consultando información de caja...</strong>
      <small>Obteniendo saldos, formas de pago y movimientos.</small>
    </div>

    <!-- INFORMACIÓN DEL CIERRE -->

    <template v-else-if="resumen">
      <div v-if="store.caja?.slug === props.slug" class="caja-identidad">
        <div class="identidad-icono">
          <v-icon icon="mdi-cash-register" size="24" />
        </div>

        <div class="identidad-texto">
          <small>CAJA ACTUAL</small>
          <strong>{{ store.caja?.codigo }} · Caja {{ store.caja?.num_caja }}</strong>
          <span>{{ store.caja?.sucursal?.nombre }}</span>
        </div>

        <v-chip :color="estadoColor" variant="tonal" size="small">
          {{ estadoTexto }}
        </v-chip>
      </div>

      <!-- PROCESO -->

      <div class="proceso">
        <div class="paso" :class="{ activo: !cierre, terminado: !!cierre }">
          <div class="paso-numero">
            <v-icon v-if="cierre" icon="mdi-check" size="19" />
            <span v-else>1</span>
          </div>

          <div>
            <strong>Declaración de efectivo</strong>
            <small>Registrar cierre</small>
          </div>
        </div>

        <div class="paso-linea" />

        <div class="paso" :class="{ activo: !!cierre && !completado, terminado: completado }">
          <div class="paso-numero">
            <v-icon v-if="completado" icon="mdi-check" size="19" />
            <span v-else>2</span>
          </div>

          <div>
            <strong>Documento firmado</strong>
            <small>Escanear y finalizar</small>
          </div>
        </div>
      </div>

      <v-alert v-if="cierre && !completado" type="warning" variant="tonal" density="compact" class="mb-4">
        El cierre de esta fecha está registrado. Está pendiente cargar el documento firmado.
      </v-alert>

      <v-alert v-if="completado" type="success" variant="tonal" density="compact" class="mb-4">
        El cierre correspondiente al {{ fechaFormateada }} ya fue completado correctamente.
      </v-alert>

      <!-- CONTENIDO -->

      <div class="cierre-contenido">

        <CajaCierreResumen
            :totales="totalesVisibles"
            :formas-pago="formasPago"
            :cantidad-movimientos="movimientos.length"
            :mostrar-detalles="detallesDisponibles"
        />

        <CajaCierreTransacciones
            :movimientos="movimientos"
            :disponible="detallesDisponibles"
        />

        <v-alert v-if="!detallesDisponibles" type="warning" variant="tonal" density="compact">
          No se dispone del historial completo para esta fecha.
          No se utilizarán las transacciones de otro día.
        </v-alert>

        <CajaCierreDeclaracion
            :key="fecha"
            :fecha="fecha"
            :efectivo-esperado="totalesVisibles.efectivo"
            :cierre="cierre"
            :guardando="ocupado"
            :bloqueado="!detallesDisponibles"
            @registrar="registrarCierre"
        />

        <div v-if="cierre" ref="documentoRef">
          <CajaCierreDocumento
              :key="`documento-${fecha}`"
              :fecha="fecha"
              :completado="completado"
              :guardando="guardandoDocumento"
              @cargar="cargarDocumento"
          />
        </div>

        <div v-if="completado" class="cierre-acciones">
          <v-btn
              v-if="esHoy"
              color="primary"
              prepend-icon="mdi-close-box-outline"
              @click="cerrarPestana"
          >
            Cerrar pestaña
          </v-btn>

          <template v-else>
            <v-btn color="primary" variant="tonal" prepend-icon="mdi-calendar-outline" @click="seleccionarOtroDia">
              Consultar otro día
            </v-btn>

            <v-btn color="primary" prepend-icon="mdi-home-outline" @click="emit('irInicio')">
              Regresar al inicio
            </v-btn>
          </template>
        </div>
      </div>
    </template>

    <!-- SIN INFORMACIÓN -->

    <div v-else class="cargando-panel">
      <v-icon icon="mdi-clipboard-alert-outline" size="42" color="grey" />
      <strong>No hay información disponible</strong>

      <v-btn color="primary" variant="tonal" prepend-icon="mdi-refresh" @click="cargarResumen">
        Volver a consultar
      </v-btn>
    </div>

    <!-- BLOQUEO DURANTE REGISTRO -->

    <v-overlay
        :model-value="guardando || guardandoDocumento"
        persistent
        class="align-center justify-center"
        :z-index="2500"
    >
      <v-card rounded="xl" class="pa-6 text-center" min-width="280">
        <v-progress-circular indeterminate color="primary" size="46" />

        <div class="mt-4 font-weight-bold">
          {{ guardandoDocumento ? 'Guardando documento...' : 'Registrando cierre...' }}
        </div>

        <div class="text-caption mt-2">
          Espera la confirmación del servidor.
        </div>
      </v-card>
    </v-overlay>

    <!-- CIERRE DE PESTAÑA -->

    <v-dialog v-model="dialogoCajaCerrada" persistent max-width="450">
      <v-card rounded="xl" class="pa-6 text-center">
        <v-icon icon="mdi-check-circle-outline" color="success" size="65" />

        <h2 class="mt-4">Cierre completado</h2>

        <p class="mt-3 text-body-2">
          El cierre de caja y el documento firmado fueron registrados correctamente.
        </p>

        <p class="mt-3 text-caption">
          Si el navegador no cierra automáticamente esta pestaña, puedes cerrarla manualmente.
        </p>

        <v-btn color="primary" block class="mt-5" prepend-icon="mdi-close" @click="cerrarPestana">
          Cerrar pestaña
        </v-btn>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useCajaStore } from '@app/store/caja/caja.store'

import CajaCierreResumen from './cierres/CajaCierreResumen.vue'
import CajaCierreTransacciones from './cierres/CajaCierreTransacciones.vue'
import CajaCierreDeclaracion from './cierres/CajaCierreDeclaracion.vue'
import CajaCierreDocumento from './cierres/CajaCierreDocumento.vue'

import {
  CajaCierresService,
  fechaActualHonduras,
  type ResumenCierre,
  type CierreRegistrado,
  type RegistrarCierrePayload,
  type TotalesCierre,
  type MovimientoCierre,
  type FormaPagoCierre,
} from '@app/services/caja/caja-cierres.service'

const props = withDefaults(defineProps<{ slug?: string }>(), { slug: '' })

const emit = defineEmits<{
  registrado: [respuesta: unknown]
  finalizado: [respuesta: unknown]
  irInicio: []
}>()

const store = useCajaStore()
const servicio = CajaCierresService()

// ==========================================
// ESTADO
// ==========================================

const hoy = ref(fechaActualHonduras())
const fecha = ref(hoy.value)
const modalidadFecha = ref<'HOY' | 'ANTERIOR'>('HOY')

const resumen = ref<ResumenCierre | null>(null)
const cierre = ref<CierreRegistrado | null>(null)
const movimientos = ref<MovimientoCierre[]>([])
const formasPago = ref<FormaPagoCierre[]>([])
const detallesDisponibles = ref(false)

const documentoRef = ref<HTMLElement | null>(null)

const cargando = ref(false)
const guardando = ref(false)
const guardandoDocumento = ref(false)
const dialogoCajaCerrada = ref(false)

const mensajeError = ref('')
const mensajeExito = ref('')
const mensajeAdvertencia = ref('')

let consultaActual = 0
let componenteActivo = true

// ==========================================
// COMPUTADOS
// ==========================================

const ocupado = computed(() => cargando.value || guardando.value || guardandoDocumento.value)

const esHoy = computed(() => fecha.value === hoy.value)

const ayer = computed(() => {
  const date = new Date(`${hoy.value}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
})

const fechaFormateada = computed(() => {
  if (!fecha.value) return 'Sin fecha'
  const partes = fecha.value.split('-')
  return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : fecha.value
})

const completado = computed(() => Boolean(cierre.value && (cierre.value.tiene_documento === true || cierre.value.file)))

const estadoTexto = computed(() => completado.value ? 'Cierre completado' : cierre.value ? 'Pendiente de documento' : 'Sin registrar')

const estadoColor = computed(() => completado.value ? 'success' : cierre.value ? 'warning' : 'primary')

const totalesVisibles = computed<TotalesCierre>(() => {
  if (cierre.value) {
    return {
      total: cierre.value.total,
      ingreso: cierre.value.ingreso,
      egreso: cierre.value.egreso,
      efectivo: cierre.value.efectivo,
    }
  }

  return resumen.value?.totales || { total: 0, ingreso: 0, egreso: 0, efectivo: 0 }
})

// ==========================================
// VALIDACIONES
// ==========================================

const fechaValida = (valor: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false

  const date = new Date(`${valor}T00:00:00.000Z`)

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === valor && valor <= fechaActualHonduras()
}

const validarCierre = (datos: CierreRegistrado): boolean => {
  if (!datos) return false

  return [
    datos.total,
    datos.ingreso,
    datos.egreso,
    datos.efectivo,
    datos.efectivo_declarado,
    datos.descuadre,
  ].every(valor => valor !== null && valor !== undefined && valor !== '' && Number.isFinite(Number(valor)))
}

// ==========================================
// SELECCIÓN DE FECHA
// ==========================================

const seleccionarHoy = () => {
  if (ocupado.value) return

  hoy.value = fechaActualHonduras()
  modalidadFecha.value = 'HOY'

  if (fecha.value === hoy.value) {
    void cargarResumen()
    return
  }

  fecha.value = hoy.value
}

const seleccionarOtroDia = () => {
  if (ocupado.value) return

  hoy.value = fechaActualHonduras()
  modalidadFecha.value = 'ANTERIOR'

  if (!fecha.value || fecha.value >= hoy.value) {
    fecha.value = ayer.value
    return
  }

  void cargarResumen()
}

// ==========================================
// CONSULTAR RESUMEN
// ==========================================

// ==========================================
// CONSULTAR RESUMEN Y DETALLES DE CAJA
// ==========================================

const cargarResumen = async () => {
  if (!componenteActivo || guardando.value || guardandoDocumento.value) return

  const numeroConsulta = ++consultaActual
  const fechaConsulta = fecha.value
  const slugConsulta = props.slug

  resumen.value = null
  cierre.value = null
  movimientos.value = []
  formasPago.value = []
  detallesDisponibles.value = false

  mensajeError.value = ''
  mensajeExito.value = ''
  mensajeAdvertencia.value = ''

  hoy.value = fechaActualHonduras()

  // ==========================================
  // VALIDAR CAJA Y FECHA
  // ==========================================

  if (!slugConsulta || !fechaValida(fechaConsulta)) {
    mensajeError.value = 'La caja o la fecha seleccionada no es válida.'
    cargando.value = false
    return
  }

  cargando.value = true

  try {

    // ==========================================
    // CONSULTAR RESUMEN Y DETALLES EN PARALELO
    // ==========================================

    const [respuesta, detalles] = await Promise.all([
      servicio.obtenerResumen(fechaConsulta),
      store.cargarDetalle(slugConsulta, true, fechaConsulta),
    ])

    // ==========================================
    // VALIDAR CONSULTA ACTUAL
    // ==========================================

    if (!componenteActivo || numeroConsulta !== consultaActual) return

    const datos = respuesta.data

    // ==========================================
    // VALIDAR RESUMEN
    // ==========================================

    if (datos.fecha !== fechaConsulta) {
      throw new Error('El servidor devolvió información correspondiente a otra fecha.')
    }

    if (datos.cierre && (!validarCierre(datos.cierre) || datos.cierre.fecha !== fechaConsulta)) {
      throw new Error('El servidor devolvió un cierre inválido.')
    }

    resumen.value = datos
    cierre.value = datos.cierre || null

    // ==========================================
    // VALIDAR DETALLES DE CAJA
    // ==========================================

    if (!detalles) {
      throw new Error('No fue posible obtener los detalles de caja para la fecha seleccionada.')
    }

    if (detalles.caja.slug !== slugConsulta) {
      throw new Error('Los detalles recibidos corresponden a otra caja.')
    }

    if (detalles.consulta?.fecha !== fechaConsulta) {
      throw new Error('Los detalles recibidos corresponden a otra fecha.')
    }

    if (!Array.isArray(detalles.historial) || !Array.isArray(detalles.formas_pago)) {
      throw new Error('El servidor no devolvió el historial completo de caja.')
    }

    // ==========================================
    // CARGAR MOVIMIENTOS DE LA FECHA SELECCIONADA
    // EXCLUIR REGISTROS DE CIERRE DE CAJA
    // ==========================================

    movimientos.value = detalles.historial
        .filter(m => String(m.fecha || '').slice(0, 10) === fechaConsulta && Number(m.tipo_documento) !== 7)
        .map(m => ({ ...m }))

    // ==========================================
    // CARGAR FORMAS DE PAGO
    // ==========================================

    formasPago.value = detalles.formas_pago.map(forma => ({ ...forma }))

    // ==========================================
    // CONFIRMAR DISPONIBILIDAD DE INFORMACIÓN
    // ==========================================

    detallesDisponibles.value = true

    console.log('[CAJA CIERRE] Información cargada correctamente:', {
      fecha: fechaConsulta,
      codigo: detalles.caja.codigo,
      movimientos: movimientos.value.length,
      formasPago: formasPago.value.length,
      esHoy: fechaConsulta === fechaActualHonduras(),
      cierreRegistrado: Boolean(cierre.value),
    })

  } catch (error) {

    if (!componenteActivo || numeroConsulta !== consultaActual) return

    detallesDisponibles.value = false
    mensajeError.value = servicio.obtenerMensajeError(error)

    console.error('[CAJA CIERRE] Error consultando información:', error)

  } finally {

    if (componenteActivo && numeroConsulta === consultaActual) {
      cargando.value = false
    }
  }
}

// ==========================================
// REGISTRAR CIERRE
// ==========================================

const registrarCierre = async (datos: RegistrarCierrePayload) => {
  if (ocupado.value || cierre.value || !resumen.value || !detallesDisponibles.value) return

  if (datos.fecha !== fecha.value || !fechaValida(datos.fecha)) {
    mensajeError.value = 'La fecha seleccionada no es válida.'
    return
  }

  if (!Number.isFinite(datos.efectivo_declarado) || datos.efectivo_declarado < 0 || datos.efectivo_declarado > 9999999.99) {
    mensajeError.value = 'El efectivo declarado no es válido.'
    return
  }

  if (!/^\d+(\.\d{1,2})?$/.test(String(datos.efectivo_declarado))) {
    mensajeError.value = 'El efectivo declarado admite un máximo de dos decimales.'
    return
  }

  if (String(datos.observacion || '').length > 200) {
    mensajeError.value = 'La observación no puede superar los 200 caracteres.'
    return
  }

  guardando.value = true

  mensajeError.value = ''
  mensajeExito.value = ''
  mensajeAdvertencia.value = ''

  try {
    const respuesta = await servicio.registrar(datos)

    if (!componenteActivo) return

    if (!validarCierre(respuesta.data) || respuesta.data.fecha !== datos.fecha) {
      throw new Error('El servidor no devolvió el cierre completo. Verifica si fue registrado antes de reintentar.')
    }

    cierre.value = respuesta.data

    resumen.value = {
      ...resumen.value!,
      cierre: respuesta.data,
    }

    mensajeExito.value = respuesta.message || 'Cierre registrado. Adjunta el documento firmado.'

    emit('registrado', respuesta)

    await nextTick()

    documentoRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  } catch (error) {
    mensajeError.value = servicio.obtenerMensajeError(error)

  } finally {
    guardando.value = false
  }
}

// ==========================================
// CERRAR PESTAÑA
// SOLO PARA EL CIERRE DEL DÍA ACTUAL
// ==========================================

const cerrarPestana = () => {
  if (!import.meta.client) return
  if (!completado.value || fecha.value !== fechaActualHonduras()) return

  dialogoCajaCerrada.value = true

  window.close()
}

// ==========================================
// CARGAR DOCUMENTO FIRMADO
// ==========================================

const cargarDocumento = async (archivo: File) => {
  if (ocupado.value || !cierre.value || completado.value) return

  if (!archivo || !archivo.size || archivo.size > 15 * 1024 * 1024) {
    mensajeError.value = 'Selecciona un PDF válido de hasta 15 MB.'
    return
  }

  guardandoDocumento.value = true

  mensajeError.value = ''
  mensajeExito.value = ''
  mensajeAdvertencia.value = ''

  const fechaDocumento = fecha.value
  const slugDocumento = props.slug

  try {
    const bytes = new Uint8Array(await archivo.slice(0, 5).arrayBuffer())

    if (String.fromCharCode(...bytes) !== '%PDF-') {
      throw new Error('El archivo no contiene un PDF válido.')
    }

    const respuesta = await servicio.cargarDocumento(fechaDocumento, archivo)

    if (!componenteActivo) return

    if (!respuesta.data?.file && respuesta.data?.tiene_documento !== true) {
      throw new Error('El servidor no confirmó el almacenamiento del documento.')
    }

    if (respuesta.data.fecha && respuesta.data.fecha !== fechaDocumento) {
      throw new Error('El servidor confirmó un documento de otra fecha. Verifica el cierre.')
    }

    cierre.value = {
      ...cierre.value!,
      ...respuesta.data,
    }

    if (resumen.value) {
      resumen.value = {
        ...resumen.value,
        cierre: cierre.value,
      }
    }

    mensajeExito.value = respuesta.message || 'Documento firmado guardado correctamente.'

    // ==========================================
    // CIERRE DE UNA FECHA ANTERIOR
    // NO CERRAR LA PESTAÑA
    // NO FINALIZAR LA JORNADA ACTUAL
    // ==========================================

    if (fechaDocumento !== fechaActualHonduras()) {
      mensajeExito.value = `Cierre del ${fechaFormateada.value} completado correctamente. Puedes continuar utilizando la caja.`

      emit('finalizado', respuesta)

      return
    }

    // ==========================================
    // CIERRE DE HOY
    // VERIFICAR ESTADO DE LA CAJA
    // ==========================================

    let cajaCerrada = respuesta.data.estado_cierre !== undefined && Number(respuesta.data.estado_cierre) === 0

    try {
      await store.cargarDetalle(slugDocumento, true)

      if (!componenteActivo) return

      if (!store.error && store.cargado && store.detalle?.caja.slug === slugDocumento) {
        cajaCerrada = cajaCerrada || (
            store.caja?.estado_cierre !== undefined &&
            store.caja?.estado_cierre !== null &&
            Number(store.caja.estado_cierre) === 0
        )
      }
    } catch (error) {
      console.error('[CAJA CIERRE] Error actualizando estado:', error)
    }

    emit('finalizado', respuesta)

    if (!cajaCerrada) {
      mensajeAdvertencia.value = 'El documento fue guardado correctamente, pero no se pudo confirmar que la caja haya finalizado su jornada.'
      return
    }

    // ==========================================
    // CERRAR PESTAÑA AUTOMÁTICAMENTE
    // ==========================================

    guardandoDocumento.value = false

    await nextTick()

    cerrarPestana()

  } catch (error) {
    mensajeError.value = servicio.obtenerMensajeError(error)

  } finally {
    guardandoDocumento.value = false
  }
}

// ==========================================
// OBSERVADORES
// ==========================================

watch([fecha, () => props.slug], () => {
  void cargarResumen()
}, { immediate: true })

onBeforeUnmount(() => {
  componenteActivo = false
  consultaActual++
})
</script>

<style scoped>
.caja-cierre { width: 100%; min-width: 0; }

.cierre-header { display: flex; align-items: center; gap: 13px; margin-bottom: 18px; }

.header-icono { width: 49px; height: 49px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border-radius: 13px; background: #e8f0ff; color: #2563eb; }

.header-texto h2 { margin: 0; font-size: 23px; font-weight: 850; color: #1e344f; }

.header-texto p { margin: 4px 0 0; font-size: 12px; color: #8290a5; }

/* SELECCIÓN DE FECHA */

.fecha-panel { padding: 16px; margin-bottom: 15px; border: 1px solid #e3eaf3; border-radius: 13px; background: #fff; }

.fecha-encabezado { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }

.fecha-texto { flex: 1; min-width: 0; }

.fecha-texto strong { display: block; font-size: 13px; color: #1e344f; }

.fecha-texto small { display: block; font-size: 11px; color: #8290a5; margin-top: 3px; }

.fecha-opciones { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }

.fecha-opcion { position: relative; display: flex; align-items: center; gap: 13px; width: 100%; min-height: 75px; padding: 15px; border: 1px solid #e3eaf3; border-radius: 11px; background: #fff; color: #64748b; font-family: inherit; text-align: left; cursor: pointer; transition: .15s ease; }

.fecha-opcion strong { display: block; font-size: 13px; color: #1e344f; }

.fecha-opcion small { display: block; margin-top: 4px; font-size: 10px; color: #8290a5; }

.fecha-opcion:hover:not(:disabled) { border-color: #8bb5ed; background: #f8fbff; }

.fecha-opcion.seleccionada { background: #edf4ff; border-color: #2563eb; color: #2563eb; box-shadow: inset 0 0 0 1px #2563eb; }

.fecha-opcion.seleccionada strong { color: #2563eb; }

.fecha-opcion:disabled { opacity: .65; cursor: not-allowed; }

.opcion-check { margin-left: auto; flex-shrink: 0; }

.fecha-seleccion { display: flex; align-items: center; gap: 14px; margin-top: 15px; padding-top: 15px; border-top: 1px solid #edf0f5; }

.fecha-input { max-width: 200px; min-width: 155px; }

.fecha-actual { display: flex; align-items: center; gap: 9px; padding: 10px 14px; border: 1px solid #e3eaf3; border-radius: 8px; background: #f8fafc; color: #334155; font-size: 14px; font-weight: 700; }

/* IDENTIDAD Y PROCESO */

.caja-identidad, .proceso { display: flex; align-items: center; gap: 13px; padding: 15px; margin-bottom: 15px; border: 1px solid #e3eaf3; border-radius: 13px; background: #fff; }

.identidad-texto { flex: 1; min-width: 0; }

.identidad-texto strong { display: block; font-size: 13px; color: #1e344f; }

.identidad-texto small, .identidad-texto span { display: block; font-size: 11px; color: #8290a5; margin-top: 3px; }

.identidad-icono { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 10px; background: #edf4ff; color: #2563eb; }

.paso { flex: 1; display: flex; align-items: center; gap: 10px; color: #94a3b8; }

.paso strong { display: block; font-size: 13px; }

.paso small { display: block; font-size: 10px; margin-top: 3px; }

.paso-numero { width: 35px; height: 35px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border-radius: 50%; background: #f1f5f9; font-weight: 800; }

.paso.activo { color: #2563eb; }

.paso.activo .paso-numero { background: #2563eb; color: #fff; }

.paso.terminado { color: #16834b; }

.paso.terminado .paso-numero { background: #e8f8ee; color: #16834b; }

.paso-linea { width: 50px; height: 2px; background: #e2e8f0; }

/* CONTENIDO */

.cierre-contenido { display: flex; flex-direction: column; gap: 16px; min-width: 0; }

.cargando-panel { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; min-height: 250px; padding: 25px; background: #fff; border: 1px solid #e3eaf3; border-radius: 14px; }

.cargando-panel strong { font-size: 14px; color: #334155; }

.cargando-panel small { font-size: 11px; color: #8290a5; }

.cierre-acciones { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 10px; }

/* RESPONSIVE */

@media (max-width: 700px) {
  .fecha-opciones { grid-template-columns: 1fr; }
  .fecha-opcion { min-height: 65px; padding: 12px; }
  .fecha-seleccion { flex-wrap: wrap; }
  .fecha-input { flex: 1; max-width: none; }
  .header-texto h2 { font-size: 19px; }
  .header-texto p { font-size: 10px; }
  .cierre-header :deep(.v-btn) { font-size: 10px; }
  .paso strong { font-size: 11px; }
  .paso small { font-size: 9px; }
  .paso-linea { width: 15px; }
  .paso-numero { width: 29px; height: 29px; }
}

@media (max-width: 450px) {
  .fecha-seleccion { flex-direction: column; align-items: stretch; }
  .fecha-input { width: 100%; }
  .fecha-actual { justify-content: center; }
  .cierre-acciones { flex-direction: column; }
}
</style>