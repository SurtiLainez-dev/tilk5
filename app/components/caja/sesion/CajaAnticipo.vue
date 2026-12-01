<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'

import DocumentoEscaner from '~/components/documentos/DocumentoEscaner.vue'
import DrawerBuscarCliente from '@app/components/clientes/DrawerBuscarCliente.vue'
import CajaConfirmacionPosModal from '@app/components/caja/sesion/CajaConfirmacionPosModal.vue'
import AnticipoConfirmarDrawer from '@app/components/caja/sesion/anticipos/AnticipoConfirmarDrawer.vue'
import AnticipoExitosoDialog from '@app/components/caja/sesion/anticipos/AnticipoExitosoDialog.vue'

import { useCajaAnticipos } from '@app/composables/caja/useCajaAnticipos'

import type {
  AccionReciboAnticipo,
  RegistrarAnticipoRespuesta,
} from '@apptypes/api/caja/caja-anticipos.types'

// ==========================================
// EVENTOS
// ==========================================

const emit = defineEmits<{
  irInicio: []
  registrado: [resultado: RegistrarAnticipoRespuesta]
  accionRecibo: [
    accion: AccionReciboAnticipo,
    resultado: RegistrarAnticipoRespuesta
  ]
}>()

// ==========================================
// COMPOSABLE PRINCIPAL
// ==========================================

const {
  clienteSeleccionado,
  uso,
  monto,
  formaPagoId,
  observacion,
  archivo,
  usos,
  formasPago,
  drawerCliente,
  drawerConfirmar,
  dialogExitoso,
  dialogLimpiar,
  cargandoFormas,
  guardando,
  error,
  errorFormas,
  resultado,
  operacionPendiente,
  nombreCliente,
  formaPagoSeleccionada,
  usoSeleccionado,
  montoNumerico,
  montoValido,
  errorArchivo,
  formularioValido,
  formularioBloqueado,
  resumen,
  dinero,
  cargarFormasPago,
  seleccionarCliente,
  quitarCliente,
  seleccionarArchivo,
  revisarAnticipo,
  registrarAnticipo,
  limpiarFormulario,
  cerrarResultado,
} = useCajaAnticipos()

const escanerAbierto = ref(false)
const dialogDocumento = ref(false)
const documentoUrl = ref('')
const validandoDocumento = ref(false)
const recibirDocumento = async (documento: File) => {
  if (formularioBloqueado.value || validandoDocumento.value) return
  validandoDocumento.value = true
  try {
    if (!documento.size || documento.size > 15 * 1024 * 1024 || await documento.slice(0, 5).text() !== '%PDF-') {
      throw new Error('El escáner debe generar un PDF válido de hasta 15 MB.')
    }
    if (!formularioBloqueado.value) seleccionarArchivo(documento)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'No se pudo cargar el documento.'
  } finally { validandoDocumento.value = false }
}
const elegirDocumento = (valor: File | File[] | null) => {
  const documento = Array.isArray(valor) ? valor[0] : valor
  if (documento) void recibirDocumento(documento)
  else seleccionarArchivo(null)
}
watch(archivo, nuevo => {
  dialogDocumento.value = false
  if (documentoUrl.value) URL.revokeObjectURL(documentoUrl.value)
  documentoUrl.value = nuevo ? URL.createObjectURL(nuevo) : ''
})
onBeforeUnmount(() => { if (documentoUrl.value) URL.revokeObjectURL(documentoUrl.value) })
const descargarDocumento = () => {
  if (!archivo.value || !documentoUrl.value) return
  const enlace = document.createElement('a')
  enlace.href = documentoUrl.value
  enlace.download = archivo.value.name
  enlace.click()
}
const finalizarEIrInicio = () => {
  cerrarResultado()
  emit('irInicio')
}

// ==========================================
// CONFIRMACIÓN OBLIGATORIA POS
// ==========================================

const modalConfirmacionPos = ref(false)

const referenciaPosConfirmada = ref('')

const formaPagoPosConfirmada = ref<string | null>(null)

// ==========================================
// IDENTIFICAR EFECTIVO
// ==========================================

const esEfectivo = (nombre: string): boolean =>
    /\befectivo\b/i.test(String(nombre ?? '').trim())

// ==========================================
// IDENTIFICAR FORMA DE PAGO POS
// ==========================================

const formaPagoEsPos = computed(() => {
  if (!formaPagoId.value) return false

  const seleccionada = formasPago.value.find(
      f => String(f.id) === String(formaPagoId.value),
  )

  if (!seleccionada) return false

  return !esEfectivo(seleccionada.nombre)
})

// ==========================================
// BUSCAR FORMA DE PAGO EFECTIVO
// ==========================================

const formaPagoEfectivo = computed(() =>
    formasPago.value.find(
        f => esEfectivo(f.nombre),
    ) ?? null,
)

// ==========================================
// LIMPIAR REFERENCIA POS DE LA OBSERVACIÓN
// ==========================================

const limpiarReferencia = (texto: string): string => {
  return String(texto ?? '')
      .replace(
          /(?:\s*\|\s*)?Ref de comprobante por pago pos #[A-Z0-9]{5}/gi,
          '',
      )
      .trim()
      .replace(/^\s*\|\s*|\s*\|\s*$/g, '')
      .trim()
}

const limpiarReferenciaPosObservacion = () => {
  observacion.value = limpiarReferencia(
      observacion.value,
  )
}

// ==========================================
// TEXTO DE REFERENCIA CONFIRMADA
// ==========================================

const referenciaTexto = computed(() =>
    `Ref de comprobante por pago pos #${referenciaPosConfirmada.value}`,
)

// ==========================================
// VALIDAR DETALLE DEL ANTICIPO
// ==========================================
// La referencia POS no reemplaza el motivo
// por el cual se realiza el anticipo.
// ==========================================

const detalleValido = computed(() => {
  return !!limpiarReferencia(
      observacion.value,
  )
})

// ==========================================
// VALIDAR CONFIRMACIÓN POS
// ==========================================

const montoPosConfirmado = ref<number | null>(null)
const posConfirmado = computed(() => {
  if (!formaPagoEsPos.value) return true

  if (!formaPagoId.value || !montoValido.value || montoPosConfirmado.value !== montoNumerico.value) return false

  if (
      formaPagoPosConfirmada.value !==
      String(formaPagoId.value)
  ) {
    return false
  }

  if (
      !/^[A-Z0-9]{5}$/.test(
          referenciaPosConfirmada.value,
      )
  ) {
    return false
  }

  return observacion.value
      .split('|')
      .some(
          parte => parte.trim() === referenciaTexto.value,
      )
})

// ==========================================
// ABRIR MODAL DE PROCEDIMIENTOS POS
// ==========================================

const abrirConfirmacionPos = () => {
  if (
      formularioBloqueado.value ||
      !formaPagoEsPos.value || !montoValido.value
  ) {
    return
  }

  referenciaPosConfirmada.value = ''

  formaPagoPosConfirmada.value = null

  limpiarReferenciaPosObservacion()

  modalConfirmacionPos.value = true
}

// ==========================================
// CAMBIAR FORMA DE PAGO A EFECTIVO
// ==========================================

const cambiarAEfectivo = () => {
  if (formularioBloqueado.value) return

  const efectivo = formaPagoEfectivo.value

  limpiarReferenciaPosObservacion()

  referenciaPosConfirmada.value = ''

  formaPagoPosConfirmada.value = null

  if (!efectivo) {
    formaPagoId.value = null

    modalConfirmacionPos.value = false

    error.value =
        'No se encontró la forma de pago Efectivo.'

    return
  }

  formaPagoId.value = String(efectivo.id)

  modalConfirmacionPos.value = false

  error.value = null
}

// ==========================================
// CERRAR MODAL POS POR ERROR
// ==========================================

const cerrarPosPorError = () => {
  if (formularioBloqueado.value) return

  limpiarReferenciaPosObservacion()

  referenciaPosConfirmada.value = ''

  formaPagoPosConfirmada.value = null

  formaPagoId.value = null

  modalConfirmacionPos.value = false

  error.value = null
}

// ==========================================
// CONFIRMAR REFERENCIA POS
// ==========================================

const confirmarReferenciaPos = (
    referencia: string,
) => {
  const referenciaNormalizada = String(
      referencia ?? '',
  )
      .trim()
      .toUpperCase()

  if (
      !/^[A-Z0-9]{5}$/.test(
          referenciaNormalizada,
      )
  ) {
    return
  }

  if (
      !formaPagoEsPos.value ||
      !formaPagoId.value || !montoValido.value ||
      formularioBloqueado.value
  ) {
    return
  }

  const detalle = limpiarReferencia(
      observacion.value,
  )

  const nuevaReferencia =
      `Ref de comprobante por pago pos #${referenciaNormalizada}`

  const nuevaObservacion = detalle
      ? `${detalle} | ${nuevaReferencia}`
      : nuevaReferencia

  // El backend admite un máximo de 150 caracteres.

  if (nuevaObservacion.length > 150) {
    error.value =
        'Reduce el detalle del pago para incluir la referencia POS dentro de los 150 caracteres permitidos y confirma nuevamente.'

    modalConfirmacionPos.value = false

    return
  }

  referenciaPosConfirmada.value =
      referenciaNormalizada

  formaPagoPosConfirmada.value =
      String(formaPagoId.value)

  montoPosConfirmado.value = montoNumerico.value
  observacion.value = nuevaObservacion

  modalConfirmacionPos.value = false

  error.value = null
}

// ==========================================
// DETECTAR CAMBIO DE FORMA DE PAGO
// ==========================================

watch(
    formaPagoId,
    (nuevo, anterior) => {
      if (
          nuevo === anterior ||
          guardando.value ||
          operacionPendiente.value
      ) {
        return
      }

      referenciaPosConfirmada.value = ''

      formaPagoPosConfirmada.value = null

      limpiarReferenciaPosObservacion()

      if (!nuevo) {
        modalConfirmacionPos.value = false
        return
      }

      const seleccionada = formasPago.value.find(
          f => String(f.id) === String(nuevo),
      )

      if (!seleccionada) {
        modalConfirmacionPos.value = false
        return
      }

      // Cualquier forma de pago diferente
      // de efectivo requiere confirmación POS.

      if (!esEfectivo(seleccionada.nombre)) {
        abrirConfirmacionPos()
      } else {
        modalConfirmacionPos.value = false
      }
    },
    {
      flush: 'sync',
    },
)

// ==========================================
// REVISAR ANTICIPO
// ==========================================

const revisarAnticipoConPos = () => {
  if (
      guardando.value ||
      resultado.value ||
      modalConfirmacionPos.value
  ) {
    return
  }

  // Cuando existe una operación pendiente,
  // conservar los datos originales del intento.

  if (operacionPendiente.value) {
    return revisarAnticipo()
  }

  if (
      formaPagoEsPos.value &&
      !posConfirmado.value
  ) {
    error.value =
        'Debe completar el procedimiento POS antes de continuar.'

    abrirConfirmacionPos()

    return
  }

  if (!detalleValido.value) {
    error.value =
        'Ingrese el motivo por el cual se realiza el anticipo.'

    return
  }

  if (!formularioValido.value) return

  error.value = null

  return revisarAnticipo()
}

// ==========================================
// REGISTRAR ANTICIPO DEFINITIVAMENTE
// ==========================================

const registrarAnticipoConPos = () => {
  if (
      guardando.value ||
      resultado.value ||
      modalConfirmacionPos.value
  ) {
    return
  }

  // Los reintentos conservan la operación
  // y los datos previamente enviados.

  if (operacionPendiente.value) {
    return registrarAnticipo()
  }

  if (
      formaPagoEsPos.value &&
      !posConfirmado.value
  ) {
    drawerConfirmar.value = false

    error.value =
        'La confirmación del POS no es válida. Verifique nuevamente el comprobante.'

    abrirConfirmacionPos()

    return
  }

  if (
      !detalleValido.value ||
      !formularioValido.value
  ) {
    error.value =
        'Verifique la información del anticipo antes de continuar.'

    return
  }

  return registrarAnticipo()
}

// ==========================================
// VALIDACIÓN DEL BOTÓN PRINCIPAL
// ==========================================

const puedeRevisarAnticipo = computed(() => {
  if (validandoDocumento.value || escanerAbierto.value) return false
  if (
      guardando.value ||
      resultado.value ||
      modalConfirmacionPos.value
  ) {
    return false
  }

  if (operacionPendiente.value) {
    return true
  }

  return (
      formularioValido.value &&
      detalleValido.value &&
      posConfirmado.value
  )
})

// ==========================================
// LISTADO DE VALIDACIONES
// ==========================================

const validacionesAnticipo = computed(() => [
  {
    titulo: 'Cliente seleccionado',
    valido: !!clienteSeleccionado.value?.slug,
  },
  {
    titulo: 'Propósito seleccionado',
    valido: !!uso.value,
  },
  {
    titulo: 'Forma de pago seleccionada',
    valido: !!formaPagoSeleccionada.value,
  },
  {
    titulo: 'Monto válido',
    valido: montoValido.value,
  },
  {
    titulo: 'Detalle del pago',
    valido: detalleValido.value,
  },
  ...(
      formaPagoEsPos.value
          ? [
            {
              titulo: 'Procedimiento POS confirmado',
              valido: posConfirmado.value,
            },
          ]
          : []
  ),
  {
    titulo: 'Documento válido u opcional',
    valido: !errorArchivo.value,
  },
])

// ==========================================
// INICIAR COMPONENTE
// ==========================================

onMounted(() => {
  void cargarFormasPago()
})

// ==========================================
// ANTICIPO REGISTRADO
// ==========================================

watch(resultado, valor => {
  if (valor?.registrado) {
    emit('registrado', valor)
  }
})

// ==========================================
// ACCIONES DEL RECIBO
// ==========================================

const ejecutarAccionRecibo = (
    accion: AccionReciboAnticipo,
    respuesta: RegistrarAnticipoRespuesta,
) => {
  emit(
      'accionRecibo',
      accion,
      respuesta,
  )
}
</script>

<template>
  <section class="anticipo-page">

    <!-- ========================================
         ENCABEZADO
    ========================================= -->

    <header class="anticipo-page-header">

      <div class="anticipo-page-identidad">

        <v-avatar
            color="primary"
            variant="tonal"
            size="48"
        >
          <v-icon
              icon="mdi-wallet-plus-outline"
              size="27"
          />
        </v-avatar>

        <div>
          <span class="anticipo-eyebrow">
            OPERACIONES DE CAJA
          </span>

          <h1>Anticipos de clientes</h1>

          <p>
            Registra pagos anticipados y saldos a favor.
          </p>
        </div>

      </div>

      <v-btn
          variant="outlined"
          color="primary"
          prepend-icon="mdi-refresh"
          :loading="cargandoFormas"
          :disabled="formularioBloqueado"
          @click="cargarFormasPago"
      >
        Recargar
      </v-btn>

    </header>

    <!-- ========================================
         OPERACIÓN PENDIENTE
    ========================================= -->

    <div
        v-if="operacionPendiente && !resultado"
        class="mb-4"
    >

      <v-alert
          type="warning"
          variant="tonal"
          density="compact"
          title="Operación pendiente de confirmar"
      >
        Ya se enviaron los datos al servidor.
        Reintenta el registro sin modificar el formulario.
      </v-alert>

    </div>

    <!-- ========================================
         MENSAJES DE ERROR
    ========================================= -->

    <v-alert
        v-if="error && !drawerConfirmar"
        type="error"
        variant="tonal"
        density="compact"
        class="mb-4"
    >
      {{ error }}
    </v-alert>

    <div class="anticipo-grid">

      <!-- ======================================
           COLUMNA PRINCIPAL
      ======================================= -->

      <div class="anticipo-columna">

        <!-- ====================================
             INFORMACIÓN DEL CLIENTE
        ===================================== -->

        <section class="anticipo-panel">

          <div class="anticipo-panel-header">

            <div>
              <h2>Información del cliente</h2>
              <p>Selecciona el titular del anticipo.</p>
            </div>

            <v-icon
                icon="mdi-account-outline"
                color="primary"
                size="24"
            />

          </div>

          <v-divider />

          <div class="anticipo-panel-body">

            <div
                v-if="!clienteSeleccionado"
                class="anticipo-cliente-vacio"
            >

              <v-avatar
                  color="primary"
                  variant="tonal"
                  size="50"
              >
                <v-icon
                    icon="mdi-account-search-outline"
                    size="27"
                />
              </v-avatar>

              <div class="flex-grow-1">
                <strong>Seleccionar cliente</strong>

                <small>
                  Busca por nombre o identidad.
                </small>
              </div>

              <v-btn
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-magnify"
                  :disabled="formularioBloqueado"
                  @click="drawerCliente = true"
              >
                Buscar cliente
              </v-btn>

            </div>

            <div v-else>

              <div class="anticipo-cliente-principal">

                <v-avatar
                    color="success"
                    variant="tonal"
                    size="48"
                >
                  <v-icon
                      icon="mdi-account-check-outline"
                      size="26"
                  />
                </v-avatar>

                <div class="anticipo-cliente-nombre">

                  <span>CLIENTE SELECCIONADO</span>

                  <h3>{{ nombreCliente }}</h3>

                </div>

                <v-btn
                    icon="mdi-close-circle-outline"
                    color="error"
                    variant="text"
                    size="small"
                    :disabled="formularioBloqueado"
                    aria-label="Quitar cliente"
                    @click="quitarCliente"
                />

              </div>

              <div class="anticipo-cliente-datos">

                <div>
                  <span>Identidad</span>

                  <strong>
                    {{
                      clienteSeleccionado.identidad ||
                      'Sin identidad'
                    }}
                  </strong>
                </div>

                <div>
                  <span>Correo electrónico</span>

                  <strong>
                    {{
                      clienteSeleccionado.email ||
                      'Sin correo registrado'
                    }}
                  </strong>
                </div>

              </div>

              <div class="d-flex justify-end mt-3">

                <v-btn
                    color="primary"
                    variant="outlined"
                    size="small"
                    prepend-icon="mdi-account-switch-outline"
                    :disabled="formularioBloqueado"
                    @click="drawerCliente = true"
                >
                  Cambiar cliente
                </v-btn>

              </div>

            </div>

          </div>

        </section>

        <!-- ====================================
             INFORMACIÓN DEL ANTICIPO
        ===================================== -->

        <section class="anticipo-panel">

          <div class="anticipo-panel-header">

            <div>
              <h2>Información del anticipo</h2>

              <p>
                Indica el propósito y el monto recibido.
              </p>
            </div>

            <v-icon
                icon="mdi-cash-multiple"
                color="primary"
                size="24"
            />

          </div>

          <v-divider />

          <div class="anticipo-panel-body">

            <!-- PROPÓSITO -->

            <label class="anticipo-label">
              Propósito del anticipo *
            </label>

            <div class="anticipo-usos">

              <button
                  v-for="item in usos"
                  :key="item.value"
                  type="button"
                  class="anticipo-uso"
                  :class="{
                    'anticipo-uso-activo': uso === item.value,
                  }"
                  :disabled="formularioBloqueado"
                  :aria-pressed="uso === item.value"
                  @click="uso = item.value"
              >

                <v-icon
                    :icon="
                      item.value === 'GENERAL'
                        ? 'mdi-wallet-outline'
                        : 'mdi-file-document-outline'
                    "
                    :color="
                      uso === item.value
                        ? 'primary'
                        : 'secondary'
                    "
                    size="26"
                />

                <div>
                  <strong>{{ item.title }}</strong>

                  <small>{{ item.descripcion }}</small>
                </div>

                <v-icon
                    :icon="
                      uso === item.value
                        ? 'mdi-radiobox-marked'
                        : 'mdi-radiobox-blank'
                    "
                    :color="
                      uso === item.value
                        ? 'primary'
                        : 'grey'
                    "
                    size="21"
                />

              </button>

            </div>

            <!-- FORMA DE PAGO Y MONTO -->

            <div class="anticipo-form-grid mt-5">

              <div>

                <label class="anticipo-label">
                  Total recibido *
                </label>

                <v-text-field
                    v-model="monto"
                    prefix="L"
                    placeholder="0.00"
                    inputmode="decimal"
                    variant="outlined"
                    density="comfortable"
                    class="anticipo-monto-input"
                    :disabled="formularioBloqueado"
                    :error-messages="
                      monto && !montoValido
                        ? [
                            'Ingresa un monto válido con hasta dos decimales.'
                          ]
                        : []
                    "
                    hide-details="auto"
                />

              </div>

              <div>

                <label class="anticipo-label">
                  Forma de pago *
                </label>

                <v-select
                    v-model="formaPagoId"
                    :items="formasPago"
                    item-title="nombre"
                    item-value="id"
                    placeholder="Seleccionar forma de pago"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-credit-card-outline"
                    :loading="cargandoFormas"
                    :disabled="
                      cargandoFormas || !montoValido ||
                      formularioBloqueado
                    "
                    :error-messages="
                      errorFormas
                        ? [errorFormas]
                        : []
                    "
                    hide-details="auto"
                    clearable
                />

                <!-- CONFIRMACIÓN POS PENDIENTE -->

                <v-alert
                    v-if="montoValido && formaPagoEsPos && !posConfirmado"
                    type="warning"
                    variant="tonal"
                    density="compact"
                    class="mt-3"
                >
                  Debe completar el procedimiento POS
                  antes de continuar.
                </v-alert>

                <v-btn
                    v-if="montoValido && formaPagoEsPos && !posConfirmado"
                    size="small"
                    variant="outlined"
                    color="warning"
                    prepend-icon="mdi-credit-card-check-outline"
                    class="mt-2"
                    :disabled="
                      formularioBloqueado ||
                      modalConfirmacionPos
                    "
                    @click="abrirConfirmacionPos"
                >
                  Confirmar procedimiento POS
                </v-btn>

                <!-- CONFIRMACIÓN POS EXITOSA -->

                <v-chip
                    v-if="formaPagoEsPos && posConfirmado"
                    color="success"
                    variant="tonal"
                    size="small"
                    prepend-icon="mdi-check-circle-outline"
                    class="mt-3"
                >
                  POS confirmado:
                  {{ referenciaPosConfirmada }}
                </v-chip>

                <!-- ERROR FORMAS DE PAGO -->

                <v-btn
                    v-if="errorFormas"
                    size="small"
                    variant="text"
                    color="primary"
                    prepend-icon="mdi-refresh"
                    :disabled="formularioBloqueado"
                    @click="cargarFormasPago"
                >
                  Volver a cargar
                </v-btn>

              </div>

            </div>

            <!-- DETALLE DEL PAGO -->

            <div class="mt-5">

              <label class="anticipo-label">
                Detalle del pago *
              </label>

              <v-textarea
                  v-model="observacion"
                  placeholder="Describe el motivo por el cual el cliente está realizando este anticipo..."
                  variant="outlined"
                  density="comfortable"
                  :rows="3"
                  :maxlength="150"
                  :counter="150"
                  :disabled="formularioBloqueado"
                  no-resize
                  hide-details="auto"
              />

            </div>

          </div>

        </section>

        <!-- ====================================
             DOCUMENTO ADJUNTO
        ===================================== -->

        <section class="anticipo-panel">

          <div class="anticipo-panel-header">

            <div>
              <h2>Documento adjunto</h2>

              <p>
                Adjunta el comprobante o respaldo del pago.
              </p>
            </div>

            <v-chip
                size="small"
                variant="tonal"
            >
              Opcional
            </v-chip>

          </div>

          <v-divider />

          <div class="anticipo-panel-body">

            <div class="anticipo-upload">

              <v-icon
                  icon="mdi-cloud-upload-outline"
                  color="primary"
                  size="37"
              />

              <strong>Adjuntar comprobante</strong>

              <p>
                PDF de hasta 15 MB.
              </p>

              <v-btn color="teal-darken-1" variant="tonal" prepend-icon="mdi-camera" class="mb-3"
                     :disabled="formularioBloqueado || validandoDocumento" @click="escanerAbierto = true">
                Escanear documento
              </v-btn>
              <v-file-input
                  :model-value="archivo"
                  accept="application/pdf,.pdf"
                  label="Seleccionar documento"
                  variant="outlined"
                  density="comfortable"
                  prepend-icon=""
                  prepend-inner-icon="mdi-paperclip"
                  :disabled="formularioBloqueado || validandoDocumento"
                  :error-messages="
                    errorArchivo
                      ? [errorArchivo]
                      : []
                  "
                  show-size
                  clearable
                  hide-details="auto"
                  class="anticipo-file-input"
                  @update:model-value="elegirDocumento"
              />

            </div>

            <div
                v-if="archivo && !errorArchivo"
                class="anticipo-archivo-listo"
            >

              <v-icon
                  icon="mdi-file-check-outline"
                  color="success"
                  size="24"
              />

              <div>

                <strong>{{ archivo.name }}</strong>

                <small>
                  {{ (archivo.size / 1024).toFixed(1) }} KB
                </small>

              </div>

              <v-icon
                  icon="mdi-check-circle"
                  color="success"
              />

              <div class="anticipo-documento-acciones">
                <v-btn icon="mdi-eye-outline" title="Ver documento" variant="text" @click="dialogDocumento = true" />
                <v-btn icon="mdi-download-outline" title="Descargar" variant="text" @click="descargarDocumento" />
                <v-btn icon="mdi-delete-outline" title="Eliminar" variant="text" color="error" :disabled="formularioBloqueado || validandoDocumento" @click="seleccionarArchivo(null)" />
              </div>
            </div>

          </div>

        </section>

      </div>

      <!-- ======================================
           COLUMNA DERECHA
      ======================================= -->

      <aside class="anticipo-sidebar">

        <!-- RESUMEN DEL ANTICIPO -->

        <section class="anticipo-panel">

          <div class="anticipo-panel-header">

            <div>
              <h2>Resumen del anticipo</h2>

              <p>Información previa al registro.</p>
            </div>

            <v-icon
                icon="mdi-clipboard-text-outline"
                color="primary"
                size="24"
            />

          </div>

          <v-divider />

          <div class="anticipo-panel-body">

            <div class="anticipo-total-confirmacion">

              <span>TOTAL A RECIBIR</span>

              <strong>
                {{ dinero(montoNumerico) }}
              </strong>

            </div>

            <div class="anticipo-resumen-detalle">

              <!-- CLIENTE -->

              <div class="anticipo-detalle-fila">

                <span>Cliente</span>

                <strong>{{ nombreCliente }}</strong>

              </div>

              <!-- PROPÓSITO -->

              <div class="anticipo-detalle-fila">

                <span>Propósito</span>

                <strong>
                  {{ usoSeleccionado?.title }}
                </strong>

              </div>

              <!-- FORMA DE PAGO -->

              <div class="anticipo-detalle-fila">

                <span>Forma de pago</span>

                <strong>
                  {{
                    formaPagoSeleccionada?.nombre ||
                    'Sin seleccionar'
                  }}
                </strong>

              </div>

              <!-- REFERENCIA POS -->

              <div
                  v-if="formaPagoEsPos"
                  class="anticipo-detalle-fila"
              >

                <span>Referencia POS</span>

                <strong
                    :class="
                      posConfirmado
                        ? 'text-success'
                        : 'text-warning'
                    "
                >
                  {{
                    posConfirmado
                        ? `#${referenciaPosConfirmada}`
                        : 'Pendiente de confirmar'
                  }}
                </strong>

              </div>

              <!-- DOCUMENTO -->

              <div class="anticipo-detalle-fila">

                <span>Documento</span>

                <strong>
                  {{ archivo?.name || 'Sin adjunto' }}
                </strong>

              </div>

            </div>

            <v-divider class="my-4" />

            <!-- SALDO A FAVOR -->

            <div class="anticipo-nota-info">

              <v-icon
                  icon="mdi-information-outline"
                  color="primary"
                  size="23"
              />

              <div>

                <strong>Saldo a favor</strong>

                <small>
                  El anticipo generará una nota de crédito
                  disponible para el cliente.
                </small>

              </div>

            </div>

            <v-divider class="my-4" />

            <!-- REVISAR Y REGISTRAR -->

            <v-btn
                block
                color="primary"
                variant="flat"
                size="large"
                prepend-icon="mdi-cash-check"
                :loading="guardando"
                :disabled="!puedeRevisarAnticipo"
                @click="revisarAnticipoConPos"
            >
              {{
                operacionPendiente
                    ? 'Reintentar registro'
                    : 'Revisar y registrar'
              }}
            </v-btn>

            <!-- LIMPIAR FORMULARIO -->

            <v-btn
                block
                variant="outlined"
                color="secondary"
                prepend-icon="mdi-refresh"
                class="mt-3"
                :disabled="formularioBloqueado"
                @click="dialogLimpiar = true"
            >
              Limpiar formulario
            </v-btn>

          </div>

        </section>

        <!-- ====================================
             VALIDACIONES
        ===================================== -->

        <section class="anticipo-panel">

          <div class="anticipo-panel-header">

            <h2>Validación del anticipo</h2>

          </div>

          <v-divider />

          <div
              class="anticipo-panel-body anticipo-validaciones"
          >

            <div
                v-for="item in validacionesAnticipo"
                :key="item.titulo"
            >

              <v-icon
                  :icon="
                    item.valido
                      ? 'mdi-check-circle'
                      : 'mdi-circle-outline'
                  "
                  :color="
                    item.valido
                      ? 'success'
                      : 'grey'
                  "
                  size="20"
              />

              <span>{{ item.titulo }}</span>

            </div>

          </div>

        </section>

      </aside>

    </div>

    <!-- ========================================
         MODAL DE CONFIRMACIÓN POS
    ========================================= -->

    <CajaConfirmacionPosModal
        v-model="modalConfirmacionPos"
        :forma-pago="
          formaPagoSeleccionada?.nombre || ''
        "
        :monto="
          montoValido
            ? montoNumerico
            : null
        "
        @confirmar="confirmarReferenciaPos"
        @cambiar-efectivo="cambiarAEfectivo"
        @cerrar-error="cerrarPosPorError"
    />

    <!-- ========================================
         BUSCADOR GENERAL DE CLIENTES
    ========================================= -->

    <DrawerBuscarCliente
        v-model="drawerCliente"
        @seleccionar="seleccionarCliente"
    />

    <!-- ========================================
         DRAWER DE CONFIRMACIÓN DEL ANTICIPO
    ========================================= -->

    <AnticipoConfirmarDrawer
        v-model="drawerConfirmar"
        :resumen="resumen"
        :guardando="guardando"
        :error="error"
        :operacion-pendiente="!!operacionPendiente"
        @confirmar="registrarAnticipoConPos"
    />

    <!-- ========================================
         MODAL DE ANTICIPO EXITOSO
    ========================================= -->

    <DocumentoEscaner v-model="escanerAbierto" titulo="Escanear comprobante de anticipo"
                      nombre-archivo="comprobante-anticipo" marca-agua="Escaneada por Tilk Cloud" :max-paginas="20"
                      @documento-generado="recibirDocumento" />
    <v-dialog v-model="dialogDocumento" fullscreen>
      <v-card class="anticipo-documento-preview">
        <v-toolbar color="primary">
          <v-btn icon="mdi-close" @click="dialogDocumento = false" />
          <v-toolbar-title>Vista previa del comprobante</v-toolbar-title>
          <v-btn icon="mdi-download" @click="descargarDocumento" />
        </v-toolbar>
        <iframe v-if="documentoUrl" :src="documentoUrl" title="Comprobante del anticipo" />
      </v-card>
    </v-dialog>
    <AnticipoExitosoDialog
        v-model="dialogExitoso"
        :resultado="resultado"
        :correo="clienteSeleccionado?.email || undefined"
        @accion="ejecutarAccionRecibo"
        @cerrar="finalizarEIrInicio"
        @otro="cerrarResultado"
    />

    <!-- ========================================
         CONFIRMACIÓN LIMPIAR FORMULARIO
    ========================================= -->

    <v-dialog
        v-model="dialogLimpiar"
        max-width="420"
    >

      <v-card rounded="lg">

        <v-card-title class="d-flex align-center ga-2">

          <v-icon
              icon="mdi-alert-circle-outline"
              color="warning"
          />

          Limpiar formulario

        </v-card-title>

        <v-card-text>

          Se eliminarán todos los datos ingresados
          y el documento seleccionado.

          ¿Deseas continuar?

        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">

          <v-spacer />

          <v-btn
              variant="text"
              @click="dialogLimpiar = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="error"
              variant="flat"
              @click="limpiarFormulario"
          >
            Limpiar
          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

  </section>
</template>

<style src="@app/assets/css/caja/caja-anticipos.css"></style>

