
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { useCajaDetallePago } from '@app/composables/caja/useCajaDetallePago'
import { PosteoDetalleService } from '@app/services/caja/components/posteo-detalle.service'

import CajaConfirmacionPosModal from '@app/components/caja/sesion/CajaConfirmacionPosModal.vue'
import CajaDistribucionDrawer from '@app/components/caja/sesion/CajaDistribucionDrawer.vue'
import CajaReciboExitosoModal from '@app/components/caja/sesion/CajaReciboExitosoModal.vue'

import type {
  CajaDistribucionRespuesta,
} from '@apptypes/api/caja/caja-distribucion.types'

// ==========================================
// PROPIEDADES
// ==========================================

const props = defineProps<{
  ventaSlug: string
}>()

const emit = defineEmits<{
  volver: []
}>()

// ==========================================
// VENTA
// ==========================================

const slug = computed(() => props.ventaSlug)

// ==========================================
// COMPOSABLE PRINCIPAL
// ==========================================

const {
  detalle,
  auditoria,
  planPagos,
  recibos,
  formasPago,
  cargando,
  cargandoPlan,
  cargandoRecibos,
  cargandoFormas,
  error,
  errorPlan,
  errorRecibos,
  errorFormas,
  puedePostear,
  inconsistencias,
  cargarPrincipal,
  cargarPlan,
  cargarRecibos,
  cargarFormas,
} = useCajaDetallePago(slug)

// ==========================================
// AUDITORÍA
// ==========================================

const avisarAuditoria = computed(() =>
        !!auditoria.value && (
            auditoria.value.correcto !== true ||
            auditoria.value.puede_postear !== true ||
            inconsistencias.value.length > 0
        ),
)

// ==========================================
// ESTADO DEL FORMULARIO
// ==========================================

type Pestana = 'abonar' | 'pagos' | 'recibos' | 'dxc'

const pestana = ref<Pestana>('abonar')

const monto = ref<number | null>(null)
const formaPagoId = ref<string | null>(null)
const observacion = ref('')

// ==========================================
// SERVICIO DE PAGOS
// ==========================================

const posteoDetalleService = PosteoDetalleService()

// ==========================================
// DRAWER DE DISTRIBUCIÓN
// ==========================================

const drawerDistribucion = ref(false)
const procesandoPago = ref(false)
const modalReciboExitoso = ref(false)

const reciboExitoso = ref<{
  codigo: string
  monto: number
  saldo_nuevo: number
  url_pdf: string | null
} | null>(null)

const cargandoDistribucion = ref(false)
const errorDistribucion = ref<string | null>(null)

const distribucion = ref<CajaDistribucionRespuesta | null>(null)

// Identificador de la última consulta válida.
const firmaConsulta = ref('')

interface NotaAbono {
  slug: string
  codigo: string
  concepto: string
  saldo_disponible: string | number
  para_esta_venta: boolean | number
}

const notasDisponibles = ref<NotaAbono[]>([])
const notasSeleccionadas = ref<Record<string, number>>({})
const cargandoNotas = ref(false)
const errorNotas = ref('')
const pagoConNotas = computed(() => String(formaPagoId.value) === '12')
const saldoNotas = computed(() => Object.values(notasSeleccionadas.value).reduce((total, importe) => total + importe, 0))
const notaEditando = ref<NotaAbono | null>(null)
const mostrarNota = ref(false)
const importeNota = ref('')
const saldoNota = computed(() => Math.round(Number(notaEditando.value?.saldo_disponible ?? 0) * 100))
const importeIngresado = computed(() => {
  const texto = importeNota.value.trim().replace(',', '.')
  return /^\d+(?:\.\d{1,2})?$/.test(texto) ? Math.round(Number(texto) * 100) : 0
})
const maximoNota = computed(() => {
  const abonosPrevios = saldoNotas.value - (notasSeleccionadas.value[notaEditando.value?.slug ?? ''] ?? 0)
  const saldoCuenta = Math.round(Number(detalle.value?.venta.saldo_actual ?? 0) * 100)
  return Math.max(0, Math.min(saldoNota.value, saldoCuenta - abonosPrevios))
})
watch([saldoNotas, pagoConNotas], ([total, conNotas], anterior) => {
  if (conNotas) monto.value = total > 0 ? total / 100 : null
  else if (anterior?.[1]) monto.value = null
}, { flush: 'sync' })

function editarNota(nota: NotaAbono) {
  notaEditando.value = nota
  const actual = notasSeleccionadas.value[nota.slug]
  importeNota.value = actual ? (actual / 100).toFixed(2) : ''
  mostrarNota.value = true
}
function confirmarNota() {
  if (!notaEditando.value || importeIngresado.value <= 0 || importeIngresado.value > maximoNota.value) return
  notasSeleccionadas.value[notaEditando.value.slug] = importeIngresado.value
  mostrarNota.value = false
}

let versionNotas = 0

async function cargarNotas() {
  const version = ++versionNotas
  cargandoNotas.value = true
  errorNotas.value = ''
  try {
    const notas = await posteoDetalleService.listarNotas<NotaAbono>(slug.value)
    if (version === versionNotas) notasDisponibles.value = notas
  } catch (error) {
    if (version === versionNotas) errorNotas.value = error instanceof Error ? error.message : 'No se pudieron consultar las notas.'
  } finally {
    if (version === versionNotas) cargandoNotas.value = false
  }
}

watch([slug, pagoConNotas], () => {
  ++versionNotas
  notasSeleccionadas.value = {}
  mostrarNota.value = false
  notasDisponibles.value = []
  cargandoNotas.value = false
  errorNotas.value = ''
  if (pagoConNotas.value) void cargarNotas()
})



// ==========================================
// FIRMA DEL FORMULARIO
// ==========================================

const firmaActual = computed(() =>
    JSON.stringify({
      slug: slug.value,
      monto: monto.value,
      formaPagoId: formaPagoId.value,
      notas: pagoConNotas.value ? notasSeleccionadas.value : [],
      observacion: observacion.value,
    }),
)

// ==========================================
// FORMA DE PAGO SELECCIONADA
// ==========================================

const formaPagoSeleccionada = computed(() => {
  if (pagoConNotas.value) return 'Nota de crédito'
  return (
      formasPago.value.find(
          f => String(f.id) === String(formaPagoId.value),
      )?.nombre ?? 'No seleccionada'
  )
})

// ==========================================
// CONFIRMACIÓN OBLIGATORIA DE PAGOS POS
// ==========================================

const modalConfirmacionPos = ref(false)

const referenciaPosConfirmada = ref('')

const formaPagoPosConfirmada = ref<string | null>(null)

// Identifica efectivo por su nombre.
// No dependemos de un ID fijo.
const esEfectivo = (nombre: string): boolean =>
    /\befectivo\b/i.test(String(nombre ?? '').trim())

// Cualquier forma diferente de efectivo
// requiere el procedimiento POS.
const formaPagoEsPos = computed(() => {
  if (!formaPagoId.value || pagoConNotas.value) return false

  const seleccionada = formasPago.value.find(
      f => String(f.id) === String(formaPagoId.value),
  )

  if (!seleccionada) return false

  return !esEfectivo(seleccionada.nombre)
})

// Buscar la forma de pago efectivo.
const formaPagoEfectivo = computed(() =>
    formasPago.value.find(
        f => esEfectivo(f.nombre),
    ) ?? null,
)

// ==========================================
// LIMPIAR REFERENCIA POS DE OBSERVACIÓN
// ==========================================

const limpiarReferenciaPosObservacion = () => {
  observacion.value = observacion.value
      .replace(
          /(?:\s*\|\s*)?Ref de comprobante por pago pos #[A-Z0-9]{5}/gi,
          '',
      )
      .trim()
      .replace(/\s*\|\s*$/, '')
      .trim()
}

// ==========================================
// ABRIR MODAL POS
// ==========================================

const abrirConfirmacionPos = () => {
  referenciaPosConfirmada.value = ''
  formaPagoPosConfirmada.value = null

  modalConfirmacionPos.value = true
}

// ==========================================
// CAMBIAR A EFECTIVO
// ==========================================

const cambiarAEfectivo = () => {
  const efectivo = formaPagoEfectivo.value

  if (!efectivo) {
    errorDistribucion.value =
        'No se encontró la forma de pago Efectivo. Verifica las formas de pago disponibles.'

    return
  }

  limpiarReferenciaPosObservacion()

  referenciaPosConfirmada.value = ''
  formaPagoPosConfirmada.value = null

  formaPagoId.value = String(efectivo.id)

  modalConfirmacionPos.value = false

  errorDistribucion.value = null
}

// ==========================================
// CERRAR POS POR ERROR
// ==========================================

const cerrarPosPorError = () => {
  limpiarReferenciaPosObservacion()

  referenciaPosConfirmada.value = ''
  formaPagoPosConfirmada.value = null

  // No se permite continuar con el POS
  // porque el cobro no fue confirmado.
  formaPagoId.value = null

  modalConfirmacionPos.value = false

  errorDistribucion.value = null
}

// ==========================================
// CONFIRMAR REFERENCIA DEL POS
// ==========================================

const confirmarReferenciaPos = (referencia: string) => {
  const refNormalizada = String(referencia ?? '')
      .trim()
      .toUpperCase()

  // Se exigen exactamente cinco caracteres.
  if (!/^[A-Z0-9]{5}$/.test(refNormalizada)) {
    return
  }

  if (!formaPagoEsPos.value || !formaPagoId.value) {
    return
  }

  referenciaPosConfirmada.value = refNormalizada

  formaPagoPosConfirmada.value = String(formaPagoId.value)

  // Eliminar una referencia POS anterior.
  limpiarReferenciaPosObservacion()

  const nuevaReferencia =
      `Ref de comprobante por pago pos #${refNormalizada}`

  // Conservar cualquier observación adicional
  // escrita por el cajero.
  observacion.value = observacion.value
      ? `${observacion.value} | ${nuevaReferencia}`
      : nuevaReferencia

  modalConfirmacionPos.value = false

  errorDistribucion.value = null
}

// ==========================================
// VALIDAR CONFIRMACIÓN POS
// ==========================================

const posConfirmado = computed(() => {
  if (!formaPagoEsPos.value) return true

  if (!formaPagoId.value || pagoConNotas.value) return false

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

  // La referencia confirmada debe continuar
  // presente en la observación del pago.
  return observacion.value.includes(
      `Ref de comprobante por pago pos #${referenciaPosConfirmada.value}`,
  )
})

// ==========================================
// DETECTAR CAMBIOS DE FORMA DE PAGO
// ==========================================

watch(formaPagoId, (nuevo, anterior) => {
  if (nuevo === anterior || procesandoPago.value) {
    return
  }

  referenciaPosConfirmada.value = ''
  formaPagoPosConfirmada.value = null

  // Eliminar la referencia anterior cuando
  // se cambia de forma de pago.
  limpiarReferenciaPosObservacion()

  if (!nuevo || String(nuevo) === '12') {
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

  if (!esEfectivo(seleccionada.nombre)) {
    abrirConfirmacionPos()
  } else {
    modalConfirmacionPos.value = false
  }
})

// ==========================================
// DISTRIBUIR PAGO
// ==========================================

const distribuirPago = async () => {
  if (
      cargandoDistribucion.value ||
      procesandoPago.value ||
      !puedePostear.value
  ) {
    return
  }

  errorDistribucion.value = null

  // No permitir distribución mientras
  // el procedimiento POS está abierto.
  if (modalConfirmacionPos.value) {
    return
  }

  const importe = Number(monto.value)

  if (
      !Number.isFinite(importe) ||
      importe <= 0 ||
      !/^\d+(?:\.\d{1,2})?$/.test(String(monto.value))
  ) {
    errorDistribucion.value =
        'Ingresa un monto válido mayor que cero, con máximo dos decimales.'

    return
  }

  if (!formaPagoId.value) {
    errorDistribucion.value =
        'Selecciona la forma de pago.'

    return
  }

  // ======================================
  // VALIDACIÓN OBLIGATORIA DEL POS
  // ======================================

  if (formaPagoEsPos.value && !posConfirmado.value) {
    errorDistribucion.value =
        'Debe completar el procedimiento POS y registrar la referencia del comprobante antes de distribuir el pago.'

    abrirConfirmacionPos()

    return
  }

  if (pagoConNotas.value && (cargandoNotas.value || saldoNotas.value !== Math.round(importe * 100))) {
    errorDistribucion.value = 'Indica cuánto quieres usar de cada nota.'
    return
  }

  cargandoDistribucion.value = true

  const firma = firmaActual.value

  try {
    // ======================================
    // CONSULTAR DISTRIBUCIÓN EN NESTJS
    // ======================================

    const resultado =
        await posteoDetalleService.distribuirPago(
            slug.value,
            importe,
        )

    // Si el usuario cambió los datos mientras
    // se consultaba, descartamos la respuesta.
    if (firma !== firmaActual.value) {
      return
    }

    // ======================================
    // VALIDAR RESPUESTA
    // ======================================

    if (
        !resultado ||
        resultado.success !== true ||
        !Array.isArray(resultado.distribucion)
    ) {
      throw new Error(
          'La API no devolvió una distribución válida.',
      )
    }

    // ======================================
    // VALIDAR UUID GENERADO POR NESTJS
    // ======================================

    if (
        typeof resultado.operacion_id !== 'string' ||
        !resultado.operacion_id.trim()
    ) {
      throw new Error(
          'NestJS no devolvió el UUID de la operación de pago.',
      )
    }

    if (resultado.estado_operacion !== 'PENDIENTE') {
      throw new Error(
          'La operación de pago no está en estado PENDIENTE.',
      )
    }

    // ======================================
    // GUARDAR DISTRIBUCIÓN COMPLETA
    // ======================================

    distribucion.value = resultado

    firmaConsulta.value = firma

    // ======================================
    // ABRIR DRAWER
    // ======================================

    drawerDistribucion.value = true

  } catch (e) {
    errorDistribucion.value =
        posteoDetalleService.obtenerMensajeError(e)

    distribucion.value = null
    drawerDistribucion.value = false

  } finally {
    cargandoDistribucion.value = false
  }
}

// ==========================================
// REGISTRAR EL PAGO DEFINITIVAMENTE
// ==========================================
// La operación ya fue creada en la simulación.
// Nunca generamos otro UUID al procesar.
// ==========================================

const procesarPago = async (operacionId: string) => {
  if (
      procesandoPago.value ||
      modalReciboExitoso.value
  ) {
    return
  }

  errorDistribucion.value = null

  if (!puedePostear.value) {
    errorDistribucion.value =
        'La cuenta no está autorizada para recibir pagos.'

    return
  }

  // Validar nuevamente la confirmación POS
  // antes de registrar definitivamente.
  if (formaPagoEsPos.value && !posConfirmado.value) {
    errorDistribucion.value =
        'La confirmación del POS no es válida. Verifica nuevamente el comprobante.'

    drawerDistribucion.value = false

    abrirConfirmacionPos()

    return
  }

  if (
      !distribucion.value ||
      firmaConsulta.value !== firmaActual.value
  ) {
    errorDistribucion.value =
        'La distribución ya no corresponde a los datos actuales.'

    return
  }

  if (
      distribucion.value.operacion_id !== operacionId ||
      distribucion.value.estado_operacion !== 'PENDIENTE'
  ) {
    errorDistribucion.value =
        'La operación de pago no es válida o ya no está pendiente.'

    return
  }

  const importe = Number(monto.value)

  if (
      !Number.isFinite(importe) ||
      importe <= 0 ||
      !formaPagoId.value
  ) {
    errorDistribucion.value =
        'Verifica el monto y la forma de pago.'

    return
  }

  procesandoPago.value = true

  try {
    // El servicio debe adjuntar x-caja-token
    // desde la sesión vigente.
    // No se envía caja_id ni user_id:
    // NestJS los obtiene del token.

    const respuesta =
        await posteoDetalleService.procesarPago({
          operacion_id: operacionId,
          venta_slug: slug.value,
          monto: importe,
          forma_pago_id: formaPagoId.value,
          notas_credito: pagoConNotas.value ? Object.entries(notasSeleccionadas.value).map(([slug, centavos]) => ({ slug, monto: (centavos / 100).toFixed(2) })) : undefined,
          observacion: observacion.value.trim(),
          historial: null,
          avisar_auditoria: avisarAuditoria.value,
        })

    // Se admite respuesta en raíz o en data.
    // Nunca interpretar error explícito
    // como pago confirmado.

    const raiz = respuesta as Record<string, any>

    if (!raiz || raiz.success === false) {
      throw new Error(
          raiz?.message ||
          'NestJS no confirmó el registro del pago.',
      )
    }

    const datos =
        raiz.data && typeof raiz.data === 'object'
            ? raiz.data
            : raiz

    const recibo =
        datos.recibo && typeof datos.recibo === 'object'
            ? datos.recibo
            : datos

    const codigo = String(
        recibo.codigo ??
        recibo.codigo_recibo ??
        '',
    ).trim()

    if (!codigo) {
      throw new Error(
          'El backend no devolvió el código del recibo. Verifica el pago antes de intentar nuevamente.',
      )
    }

    reciboExitoso.value = {
      codigo,
      monto: Number(
          recibo.total ??
          recibo.monto ??
          importe,
      ),
      saldo_nuevo: Number(
          recibo.saldo_nuevo ??
          datos.saldo_nuevo ??
          0,
      ),
      url_pdf:
          String(
              recibo.url_pdf ??
              recibo.pdf_url ??
              datos.url_pdf ??
              '',
          ).trim() || null,
    }

    drawerDistribucion.value = false

    modalReciboExitoso.value = true

  } catch (e) {
    errorDistribucion.value =
        posteoDetalleService.obtenerMensajeError(e)

  } finally {
    procesandoPago.value = false
  }
}

// ==========================================
// SALIR DE POSTEO
// ==========================================

const salirDePosteo = () => {
  if (procesandoPago.value) return

  modalReciboExitoso.value = false
  reciboExitoso.value = null

  distribucion.value = null
  drawerDistribucion.value = false

  emit('volver')
}

// ==========================================
// CONTACTO DEL CLIENTE
// ==========================================

const contactoCliente = computed(() => {
  const cliente =
      detalle.value?.cliente as
          Record<string, any> | null | undefined

  const telefono =
      cliente?.telefono_principal ??
      cliente?.telefono ??
      null

  const codigoPais = String(
      telefono?.cod_pais ??
      telefono?.codigo_pais ??
      '',
  ).replace(/\D/g, '')

  const numero = String(
      telefono?.tel ??
      telefono?.numero ??
      '',
  ).replace(/\D/g, '')

  return {
    email: String(
        cliente?.mail ??
        cliente?.email ??
        '',
    ).trim(),

    telefono:
        codigoPais && numero
            ? `${codigoPais}${numero}`
            : numero,
  }
})

// ==========================================
// INVALIDAR DISTRIBUCIÓN AL CAMBIAR DATOS
// ==========================================

watch(firmaActual, () => {
  if (procesandoPago.value) return

  if (firmaConsulta.value !== firmaActual.value) {
    distribucion.value = null
    drawerDistribucion.value = false
  }
})

// ==========================================
// FORMATO DE MONEDA
// ==========================================

const moneda = (valor: unknown) =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
    }).format(Number(valor) || 0)

// ==========================================
// FORMATO DE FECHA
// ==========================================

const fecha = (
    valor: string | null | undefined,
) =>
    valor ? String(valor).slice(0, 10) : '—'

// ==========================================
// NOMBRE DEL CLIENTE
// ==========================================

const nombreCliente = computed(() => {
  const c = detalle.value?.cliente

  if (!c) {
    return 'Cliente no disponible'
  }

  return `${c.nombres || ''} ${c.apellidos || ''}`.trim()
})

// ==========================================
// OPCIONES DE FORMAS DE PAGO
// ==========================================

const opcionesFormas = computed(() => [
  ...formasPago.value.filter(f => String(f.id) !== '12').map(f => ({ title: f.nombre, value: f.id })),
  { title: 'Nota de crédito', value: '12' },
])

// ==========================================
// ESTADO DE LA VENTA
// ==========================================

const estadoVenta = computed(() =>
    Number(detalle.value?.venta.estado) === 2
        ? 'En mora'
        : 'Al día',
)

// ==========================================
// CAMBIAR PESTAÑA
// ==========================================

const abrirPestana = async (nueva: Pestana) => {
  pestana.value = nueva

  if (nueva === 'pagos') {
    await cargarPlan()
  }

  if (nueva === 'recibos') {
    await cargarRecibos()
  }

  if (
      nueva === 'abonar' &&
      !formasPago.value.length
  ) {
    await cargarFormas()
  }
}

// ==========================================
// REINICIAR AL CAMBIAR DE VENTA
// ==========================================

watch(
    slug,
    () => {
      pestana.value = 'abonar'

      modalReciboExitoso.value = false
      reciboExitoso.value = null

      monto.value = null
      formaPagoId.value = null
      observacion.value = ''

      distribucion.value = null
      drawerDistribucion.value = false

      errorDistribucion.value = null
      firmaConsulta.value = ''

      // Reiniciar procedimiento POS.
      modalConfirmacionPos.value = false
      referenciaPosConfirmada.value = ''
      formaPagoPosConfirmada.value = null

      void cargarFormas()
    },
    { immediate: true },
)
</script>


<template>
  <div class="caja-detalle">
    <!-- ========================================
         HEADER DE LA CUENTA
    ========================================= -->
    <div class="cuenta-header">
      <div class="header-superior">
        <v-btn
            variant="text"
            color="primary"
            prepend-icon="mdi-arrow-left"
            size="small"
            class="btn-volver"
            :disabled="procesandoPago || modalReciboExitoso"
            @click="emit('volver')"
        >
          Volver a cuentas
        </v-btn>

        <div class="header-superior-derecha">
          <span class="header-modulo">POSTEAR CUENTAS</span>

          <v-tooltip text="Recargar información de la cuenta" location="bottom">
            <template #activator="{ props: tooltipProps }">
              <v-btn
                  v-bind="tooltipProps"
                  icon="mdi-refresh"
                  variant="tonal"
                  color="primary"
                  size="small"
                  :loading="cargando"
                  :disabled="procesandoPago"
                  @click="cargarPrincipal()"
              />
            </template>
          </v-tooltip>
        </div>
      </div>

      <div v-if="detalle" class="header-contenido">
        <div class="header-cliente">
          <div class="header-avatar">
            <v-icon icon="mdi-account-outline" size="30" />
          </div>

          <div class="header-cliente-info">
            <span class="header-etiqueta">DETALLE DE CUENTA</span>

            <h1>{{ nombreCliente }}</h1>

            <div class="header-meta">
              <span>
                <v-icon icon="mdi-receipt-text-outline" size="16" />
                Venta: {{ detalle.venta.cod }}
              </span>

              <span>
                <v-icon icon="mdi-card-account-details-outline" size="16" />
                {{ detalle.cliente?.identidad || 'Sin identidad' }}
              </span>
            </div>

            <div class="header-estados">
              <v-chip
                  size="small"
                  variant="tonal"
                  :color="Number(detalle.venta.estado) === 2 ? 'deep-orange' : 'success'"
              >
                <v-icon
                    :icon="Number(detalle.venta.estado) === 2
                    ? 'mdi-alert-circle'
                    : 'mdi-check-circle'"
                    start
                    size="16"
                />
                {{ estadoVenta }}
              </v-chip>

              <v-chip
                  size="small"
                  variant="outlined"
                  :color="Number(detalle.venta.dias_mora) > 0 ? 'deep-orange' : 'primary'"
              >
                <v-icon icon="mdi-calendar-clock-outline" start size="16" />
                {{ detalle.venta.dias_mora }} días de mora
              </v-chip>
            </div>
          </div>
        </div>

        <div class="header-credito">
          <div class="credito-titulo">
            <v-icon icon="mdi-credit-card-check-outline" size="20" />
            <span>CRÉDITO DISPONIBLE</span>
          </div>

          <strong
              class="credito-monto"
              :class="{ 'sin-credito': !detalle.cliente?.credito }"
          >
            {{
              detalle.cliente?.credito
                  ? moneda(detalle.cliente.credito.disponible)
                  : 'No disponible'
            }}
          </strong>

          <div v-if="detalle.cliente?.credito" class="credito-detalles">
            <span>
              Aprobado:
              <strong>{{ moneda(detalle.cliente.credito.aprobado) }}</strong>
            </span>

            <span>
              Utilizado:
              <strong>{{ moneda(detalle.cliente.credito.utilizado) }}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================
         ERRORES Y CARGA
    ========================================= -->
    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        rounded="lg"
        class="mb-3"
    >
      {{ error }}

      <template #append>
        <v-btn
            size="small"
            variant="text"
            @click="cargarPrincipal()"
        >
          Reintentar
        </v-btn>
      </template>
    </v-alert>

    <div v-if="cargando" class="cargando">
      <v-progress-circular
          indeterminate
          color="primary"
          size="40"
      />
      <span>Consultando información de la cuenta...</span>
    </div>

    <template v-else-if="detalle">
      <!-- ========================================
           AUDITORÍA
      ========================================= -->
      <div class="auditoria">
        <v-alert
            v-if="!auditoria"
            type="warning"
            variant="tonal"
            density="compact"
            rounded="lg"
        >
          No se ha podido verificar la auditoría.
          El pago permanecerá bloqueado.
        </v-alert>

        <v-alert
            v-else-if="avisarAuditoria"
            type="warning"
            variant="tonal"
            density="compact"
            rounded="lg"
        >
          <strong>
            Esta cuenta presenta diferencias de auditoría.
          </strong>

          <p class="mt-1">{{ auditoria.mensaje }}</p>

          <div
              v-for="d in inconsistencias"
              :key="d.campo"
              class="mt-2"
          >
            <strong>{{ d.campo }}</strong>:
            registrado {{ d.almacenado ?? 'Sin dato' }},
            esperado {{ d.esperado ?? 'Sin dato' }}
          </div>

          <p class="mt-3 font-weight-bold">
            Aun así, puedes realizar el abono a esta cuenta.
            Al registrar el pago, se notificará automáticamente
            a Auditoría para que revise las diferencias posteriormente.
          </p>
        </v-alert>

        <v-alert
            v-else
            type="success"
            variant="tonal"
            density="compact"
            rounded="lg"
        >
          <v-icon icon="mdi-check-circle-outline" class="mr-2" />
          Auditoría de saldos correcta. La cuenta está lista para registrar el pago.
        </v-alert>
      </div>

      <!-- ========================================
           BOTONES DE NAVEGACIÓN
      ========================================= -->
      <div class="navegacion-tabs">
        <v-btn
            :variant="pestana === 'abonar' ? 'flat' : 'text'"
            :color="pestana === 'abonar' ? 'primary' : 'secondary'"
            prepend-icon="mdi-cash-plus"
            class="nav-boton"
            :class="{ 'nav-activo': pestana === 'abonar' }"
            :disabled="procesandoPago"
            @click="abrirPestana('abonar')"
        >
          Abonar
        </v-btn>

        <v-btn
            :variant="pestana === 'pagos' ? 'flat' : 'text'"
            :color="pestana === 'pagos' ? 'primary' : 'secondary'"
            prepend-icon="mdi-calendar-month-outline"
            class="nav-boton"
            :class="{ 'nav-activo': pestana === 'pagos' }"
            :disabled="procesandoPago"
            @click="abrirPestana('pagos')"
        >
          Tabla de pagos
        </v-btn>

        <v-btn
            :variant="pestana === 'recibos' ? 'flat' : 'text'"
            :color="pestana === 'recibos' ? 'primary' : 'secondary'"
            prepend-icon="mdi-receipt-text-outline"
            class="nav-boton"
            :class="{ 'nav-activo': pestana === 'recibos' }"
            :disabled="procesandoPago"
            @click="abrirPestana('recibos')"
        >
          Recibos
        </v-btn>

        <v-btn
            :variant="pestana === 'dxc' ? 'flat' : 'text'"
            :color="pestana === 'dxc' ? 'primary' : 'secondary'"
            prepend-icon="mdi-file-document-outline"
            class="nav-boton"
            :class="{ 'nav-activo': pestana === 'dxc' }"
            :disabled="procesandoPago"
            @click="abrirPestana('dxc')"
        >
          DXC
        </v-btn>
      </div>

      <!-- ========================================
           VISTA ABONAR
           3 COLUMNAS EN PC
      ========================================= -->
      <v-row
          v-if="pestana === 'abonar'"
          class="contenido-grid"
          dense
      >
        <!-- ====================================
             COLUMNA 1: RESUMEN FINANCIERO
        ===================================== -->

        <!-- ====================================
             COLUMNA 1: RESUMEN FINANCIERO
        ===================================== -->
        <v-col cols="12" md="6" lg="4">
          <section class="panel columna-panel">
            <div class="seccion-titulo">
              <div class="seccion-icono">
                <v-icon icon="mdi-finance" size="22" />
              </div>

              <div>
                <h3>Resumen financiero</h3>
                <p>Información financiera de la cuenta</p>
              </div>
            </div>

            <div class="finanzas-lista finanzas-compactas">

              <!-- TOTAL ORIGINAL DE LA VENTA -->
              <div class="finanza-item finanza-principal">
                <div class="finanza-icono">
                  <v-icon icon="mdi-receipt-text-outline" size="19" />
                </div>

                <div class="finanza-datos">
                  <span>Total de la venta</span>
                  <strong>{{ moneda(detalle.venta.total) }}</strong>
                </div>
              </div>

              <!-- SALDO ACTUAL -->
              <div class="finanza-item">
                <div class="finanza-icono">
                  <v-icon icon="mdi-wallet-outline" size="19" />
                </div>

                <div class="finanza-datos">
                  <span>Saldo actual</span>
                  <strong>{{ moneda(detalle.venta.saldo_actual) }}</strong>
                </div>
              </div>

              <!-- SALDO CAPITAL -->
              <div class="finanza-item">
                <div class="finanza-icono">
                  <v-icon icon="mdi-bank-outline" size="19" />
                </div>

                <div class="finanza-datos">
                  <span>Saldo capital</span>
                  <strong>{{ moneda(detalle.venta.saldo_actual_cap) }}</strong>
                </div>
              </div>

              <!-- PARA PONERSE AL DÍA -->
              <div class="finanza-item">
                <div class="finanza-icono icono-verde">
                  <v-icon icon="mdi-calendar-check-outline" size="19" />
                </div>

                <div class="finanza-datos">
                  <span>Para ponerse al día</span>
                  <strong>{{ moneda(detalle.venta.para_ponerse_al_dia) }}</strong>
                </div>
              </div>

              <!-- SALDO EN MORA -->
              <div class="finanza-item">
                <div class="finanza-icono icono-naranja">
                  <v-icon icon="mdi-alert-outline" size="19" />
                </div>

                <div class="finanza-datos">
                  <span>Saldo en mora</span>
                  <strong>{{ moneda(detalle.venta.saldo_en_mora) }}</strong>
                </div>
              </div>

              <!-- CAPITAL EN MORA -->
              <div class="finanza-item">
                <div class="finanza-icono icono-naranja">
                  <v-icon icon="mdi-cash-multiple" size="19" />
                </div>

                <div class="finanza-datos">
                  <span>Capital en mora</span>
                  <strong>{{ moneda(detalle.venta.saldo_capital_en_mora) }}</strong>
                </div>
              </div>

              <!-- TOTAL ABONADO -->
              <div class="finanza-item">
                <div class="finanza-icono icono-verde">
                  <v-icon icon="mdi-cash-check" size="19" />
                </div>

                <div class="finanza-datos">
                  <span>Total abonado</span>
                  <strong class="monto-abonado">{{ moneda(detalle.venta.total_abonado) }}</strong>
                </div>
              </div>

              <!-- TOTAL ABONADO A CAPITAL -->
              <div class="finanza-item">
                <div class="finanza-icono icono-verde">
                  <v-icon icon="mdi-bank-check" size="19" />
                </div>

                <div class="finanza-datos">
                  <span>Total abonado a capital</span>
                  <strong class="monto-abonado">{{ moneda(detalle.venta.total_abonado_capital) }}</strong>
                </div>
              </div>

            </div>
          </section>
        </v-col>


        <!-- ====================================
             COLUMNA 2: ARTÍCULOS DE LA VENTA
        ===================================== -->
        <v-col cols="12" md="6" lg="4">
          <section class="panel columna-panel">
            <div class="seccion-titulo">
              <div class="seccion-icono">
                <v-icon icon="mdi-package-variant-closed" size="22" />
              </div>

              <div class="seccion-titulo-texto">
                <h3>Artículos de la venta</h3>
                <p>Productos asociados a esta cuenta</p>
              </div>

              <v-chip
                  size="x-small"
                  color="primary"
                  variant="tonal"
              >
                {{ detalle.articulos.length }}
              </v-chip>
            </div>

            <div
                v-if="!detalle.articulos.length"
                class="sin-datos"
            >
              No se encontraron artículos asociados.
            </div>

            <div v-else class="articulos-lista">
              <div
                  v-for="(articulo, i) in detalle.articulos"
                  :key="`${articulo.codigo_sistema}-${i}`"
                  class="articulo-card"
              >
                <div class="articulo-card-superior">
                  <div class="articulo-icono">
                    <v-icon icon="mdi-package-variant" size="22" />
                  </div>

                  <div class="articulo-principal">
                    <strong>{{ articulo.nombre_articulo }}</strong>
                    <span>{{ articulo.codigo_sistema }}</span>
                  </div>

                  <v-chip
                      size="x-small"
                      color="primary"
                      variant="tonal"
                  >
                    x{{ articulo.cantidad }}
                  </v-chip>
                </div>

                <div class="articulo-detalles">
                  <div>
                    <span>Marca</span>
                    <strong>{{ articulo.marca || 'Sin marca' }}</strong>
                  </div>

                  <div>
                    <span>Modelo</span>
                    <strong>{{ articulo.modelo || 'Sin modelo' }}</strong>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </v-col>

        <!-- ====================================
             COLUMNA 3: REGISTRAR NUEVO ABONO
        ===================================== -->
        <v-col cols="12" lg="4">
          <section class="panel columna-panel abono-panel">
            <div class="seccion-titulo">
              <div class="seccion-icono">
                <v-icon icon="mdi-cash-register" size="22" />
              </div>

              <div>
                <h3>Registrar nuevo abono</h3>
                <p>Introduce los datos del pago</p>
              </div>
            </div>

            <div class="abono-formulario">
              <v-text-field
                  v-model.number="monto"
                  label="Monto a abonar (L)"
                  type="number"
                  min="0.01"
                  step="0.01"
                  variant="outlined"
                  density="comfortable"
                  hide-details="auto"
                  prepend-inner-icon="mdi-cash"
                  :disabled="!puedePostear || procesandoPago || pagoConNotas"
              />

              <v-select
                  v-model="formaPagoId"
                  label="Forma de pago"
                  :items="opcionesFormas"
                  :loading="cargandoFormas"
                  :disabled="!puedePostear || cargandoFormas || procesandoPago"
                  variant="outlined"
                  density="comfortable"
                  hide-details="auto"
                  prepend-inner-icon="mdi-credit-card-outline"
                  class="mt-3"
              />

              <v-alert
                  v-if="errorFormas"
                  type="warning"
                  variant="tonal"
                  density="compact"
                  class="mt-3"
              >
                {{ errorFormas }}

                <v-btn
                    size="x-small"
                    variant="text"
                    @click="cargarFormas()"
                >
                  Reintentar
                </v-btn>
              </v-alert>

              <v-card v-if="pagoConNotas" variant="outlined" class="mt-4">
                <v-card-title class="text-subtitle-1">Notas de crédito disponibles</v-card-title>
                <v-card-text>
                  <v-progress-linear v-if="cargandoNotas" indeterminate color="primary" />
                  <v-alert v-else-if="errorNotas" type="error" variant="tonal">
                    {{ errorNotas }}
                    <v-btn variant="text" @click="cargarNotas">Reintentar</v-btn>
                  </v-alert>
                  <p v-else-if="!notasDisponibles.length">Este cliente no tiene notas disponibles para esta cuenta.</p>
                  <v-list v-else density="compact" aria-label="Seleccionar notas de crédito">
                    <v-list-item v-for="nota in notasDisponibles" :key="nota.slug">
                      <template #prepend>
                        <v-checkbox-btn :model-value="!!notasSeleccionadas[nota.slug]"
                          :aria-label="'Seleccionar ' + (nota.codigo || nota.concepto)" :disabled="procesandoPago"
                          @update:model-value="$event ? editarNota(nota) : delete notasSeleccionadas[nota.slug]" />
                      </template>
                      <p class="font-weight-bold">{{ nota.codigo }} · {{ moneda(nota.saldo_disponible) }}</p>
                      <p class="text-body-2 text-medium-emphasis">{{ nota.concepto }}</p>
                      <v-chip v-if="Number(nota.para_esta_venta)" color="primary" variant="tonal" size="small" class="mt-1">
                        Nota para esta venta
                      </v-chip>
                      <div v-if="notasSeleccionadas[nota.slug]" class="d-flex flex-wrap align-center ga-2 mt-1">
                        <span>Abonar {{ moneda((notasSeleccionadas[nota.slug] ?? 0) / 100) }}</span>
                        <v-btn variant="text" size="small" :disabled="procesandoPago" @click="editarNota(nota)">Editar</v-btn>
                      </div>
                    </v-list-item>
                  </v-list>
                  <p class="mt-3">Total a abonar <strong>{{ moneda(saldoNotas / 100) }}</strong></p>
                </v-card-text>
              </v-card>


              <v-textarea
                  v-model="observacion"
                  label="Observación del pago (opcional)"
                  placeholder="Ingrese una observación..."
                  variant="outlined"
                  density="comfortable"
                  rows="2"
                  auto-grow
                  hide-details="auto"
                  class="mt-3"
                  :disabled="!puedePostear || procesandoPago"
              />
            </div>

            <!-- RESUMEN DEL ABONO -->
            <div class="abono-resumen">
              <div class="abono-resumen-titulo">
                <v-icon icon="mdi-calculator-variant-outline" size="19" />
                <strong>Resumen del abono</strong>
              </div>

              <div class="abono-resumen-linea">
                <span>Saldo actual</span>
                <strong>{{ moneda(detalle.venta.saldo_actual) }}</strong>
              </div>

              <div class="abono-resumen-linea">
                <span>Monto ingresado</span>
                <strong>{{ moneda(monto) }}</strong>
              </div>

              <div class="abono-resumen-total">
                <span>Saldo estimado después del abono</span>

                <strong>
                  {{
                    moneda(
                        Number(detalle.venta.saldo_actual) -
                        (Number(monto) || 0)
                    )
                  }}
                </strong>
              </div>

              <p class="abono-advertencia">
                Cálculo orientativo. NestJS determinará
                el saldo y la distribución definitivos.
              </p>
            </div>

            <v-alert
                v-if="errorDistribucion"
                type="error"
                variant="tonal"
                density="compact"
                class="mt-3"
            >
              {{ errorDistribucion }}
            </v-alert>

            <!-- ÚNICO BOTÓN DE ACCIÓN -->
            <v-btn
                color="primary"
                prepend-icon="mdi-calculator"
                rounded="lg"
                size="large"
                block
                class="btn-distribuir"
                :loading="cargandoDistribucion"
                :disabled="!puedePostear || cargandoDistribucion || procesandoPago"
                @click="distribuirPago"
            >
              Distribuir pago
            </v-btn>

            <p class="nota-distribucion">
              <v-icon icon="mdi-information-outline" size="15" />
              El pago se registra al confirmar la operación
              en el panel de distribución.
            </p>
          </section>
        </v-col>
      </v-row>

      <!-- ========================================
           TABLA DE PAGOS
      ========================================= -->
      <section
          v-if="pestana === 'pagos'"
          class="panel contenido-pestana"
      >
        <div class="seccion-titulo">
          <div class="seccion-icono">
            <v-icon icon="mdi-calendar-month-outline" size="22" />
          </div>

          <div>
            <h3>Tabla de pagos</h3>
            <p>Cuotas, vencimientos y saldos pendientes</p>
          </div>
        </div>

        <v-alert
            v-if="errorPlan"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-3"
        >
          {{ errorPlan }}

          <v-btn
              variant="text"
              size="small"
              @click="cargarPlan(true)"
          >
            Reintentar
          </v-btn>
        </v-alert>

        <v-progress-linear
            v-if="cargandoPlan"
            indeterminate
            color="primary"
            class="mb-3"
        />

        <div
            v-if="!cargandoPlan && !planPagos.length"
            class="sin-datos"
        >
          No hay cuotas para mostrar.
        </div>

        <div v-else class="tabla-scroll">
          <table class="tabla-datos">
            <thead>
            <tr>
              <th>Cuota</th>
              <th>Vencimiento</th>
              <th>Estado</th>
              <th class="derecha">Total</th>
              <th class="derecha">Abonado</th>
              <th class="derecha">Saldo</th>
              <th class="derecha">Capital</th>
              <th class="derecha">Mora</th>
            </tr>
            </thead>

            <tbody>
            <tr
                v-for="(p, i) in planPagos"
                :key="i"
            >
              <td>{{ p.detalle }}</td>
              <td>{{ fecha(p.fecha_pago) }}</td>

              <td>
                  <span :class="{ 'texto-mora': p.estado === 2 }">
                    {{
                      p.estado === 2
                          ? 'En mora'
                          : p.estado === 1
                              ? 'Pendiente'
                              : 'Finalizado'
                    }}
                  </span>
              </td>

              <td class="derecha">{{ moneda(p.total_pago) }}</td>
              <td class="derecha">{{ moneda(p.total_abonado) }}</td>
              <td class="derecha">{{ moneda(p.saldo_actual) }}</td>
              <td class="derecha">{{ moneda(p.saldo_cap) }}</td>
              <td class="derecha">{{ moneda(p.mora) }}</td>
            </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ========================================
           RECIBOS
      ========================================= -->
      <section
          v-if="pestana === 'recibos'"
          class="panel contenido-pestana"
      >
        <div class="seccion-titulo">
          <div class="seccion-icono">
            <v-icon icon="mdi-receipt-text-outline" size="22" />
          </div>

          <div>
            <h3>Recibos anteriores</h3>
            <p>Historial de pagos registrados</p>
          </div>
        </div>

        <v-alert
            v-if="errorRecibos"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-3"
        >
          {{ errorRecibos }}

          <v-btn
              variant="text"
              size="small"
              @click="cargarRecibos(true)"
          >
            Reintentar
          </v-btn>
        </v-alert>

        <v-progress-linear
            v-if="cargandoRecibos"
            indeterminate
            color="primary"
            class="mb-3"
        />

        <div
            v-if="!cargandoRecibos && !recibos.length"
            class="sin-datos"
        >
          No hay recibos registrados para esta cuenta.
        </div>

        <div v-else class="tabla-scroll">
          <table class="tabla-datos">
            <thead>
            <tr>
              <th>Recibo</th>
              <th>Fecha</th>
              <th>Forma de pago</th>
              <th class="derecha">Monto</th>
              <th class="derecha">Saldo nuevo</th>
            </tr>
            </thead>

            <tbody>
            <tr
                v-for="(r, i) in recibos"
                :key="`${r.codigo}-${i}`"
            >
              <td>
                <strong>{{ r.codigo }}</strong>
              </td>

              <td>{{ fecha(r.fecha) }} {{ r.hora }}</td>
              <td>{{ r.forma_pago }}</td>
              <td class="derecha">{{ moneda(r.total) }}</td>
              <td class="derecha">{{ moneda(r.saldo_nuevo) }}</td>
            </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ========================================
           DXC
      ========================================= -->
      <section
          v-if="pestana === 'dxc'"
          class="panel contenido-pestana"
      >
        <div class="seccion-titulo">
          <div class="seccion-icono">
            <v-icon icon="mdi-file-document-multiple-outline" size="22" />
          </div>

          <div>
            <h3>Documentos por cobrar (DXC)</h3>
            <p>Consulta de documentos pendientes de cobro</p>
          </div>
        </div>

        <div class="dxc-vacio">
          <div class="dxc-icono">
            <v-icon icon="mdi-file-document-outline" size="38" />
          </div>

          <h4>Selección de documentos por cobrar</h4>

          <p>
            Esta sección se conectará al módulo DXC del backend.
            Todavía no se están consultando ni modificando documentos.
          </p>
        </div>
      </section>
    </template>

    <!-- ========================================
         DRAWER DE DISTRIBUCIÓN
    ========================================= -->
    <CajaDistribucionDrawer
        v-model="drawerDistribucion"
        :resultado="distribucion"
        :cliente="detalle?.cliente ?? null"
        :forma-pago="formaPagoSeleccionada"
        :observacion="observacion"
        :procesando="procesandoPago"
        @procesar="procesarPago"
    />

    <!-- ========================================
         RECIBO EXITOSO
    ========================================= -->
    <CajaReciboExitosoModal
        v-model="modalReciboExitoso"
        :recibo="reciboExitoso"
        :nombre-cliente="nombreCliente"
        :email="contactoCliente.email"
        :telefono="contactoCliente.telefono"
        @salir="salirDePosteo"
    />

    <!-- ========================================
         LOADING GLOBAL AL PROCESAR PAGO
    ========================================= -->
    <v-overlay
        :model-value="procesandoPago"
        persistent
        class="align-center justify-center"
        :z-index="9999"
        scrim="rgba(9, 22, 43, 0.88)"
    >
      <div class="loading-pago">
        <v-progress-circular
            indeterminate
            color="white"
            :size="72"
            :width="6"
        />

        <h3>Procesando pago...</h3>

        <p>
          Estamos registrando el abono y generando su recibo.
          Por favor, espere.
        </p>
      </div>
    </v-overlay>

    <CajaConfirmacionPosModal
        v-model="modalConfirmacionPos"
        :forma-pago="formaPagoSeleccionada"
        :monto="monto"
        @confirmar="confirmarReferenciaPos"
        @cambiar-efectivo="cambiarAEfectivo"
        @cerrar-error="cerrarPosPorError"
    />
  </div>
    <v-dialog v-model="mostrarNota" max-width="480" aria-label="Importe de la nota de crédito">
      <v-card rounded="lg">
        <v-card-title>Usar nota {{ notaEditando?.codigo }}</v-card-title>
        <v-card-text>
          <div class="d-flex flex-wrap justify-space-between ga-2 mb-3">
            <span>Saldo disponible</span><strong>{{ moneda(saldoNota / 100) }}</strong>
          </div>
          <v-form @submit.prevent="confirmarNota">
            <v-text-field v-model="importeNota" label="¿Cuánto deseas usar?" prefix="L" inputmode="decimal"
              variant="outlined" :error-messages="importeIngresado > maximoNota ? ['El máximo para este abono es ' + moneda(maximoNota / 100)] : []" />
            <div class="d-flex flex-wrap justify-space-between ga-2 mb-4">
              <span>Saldo que quedará en la nota</span>
              <strong>{{ importeIngresado <= maximoNota ? moneda((saldoNota - importeIngresado) / 100) : '—' }}</strong>
            </div>
            <div class="d-flex flex-wrap justify-end ga-2">
              <v-btn variant="text" @click="mostrarNota = false">Cancelar</v-btn>
              <v-btn type="submit" color="primary" :disabled="importeIngresado <= 0 || importeIngresado > maximoNota">Usar saldo</v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

</template>

<style scoped>
/* ==========================================
   TILK CLOUD - DETALLE DE CUENTA
   ========================================== */

.caja-detalle {
  width: 100%;
  min-width: 0;
  padding-bottom: 35px;
  color: #142b4c;
}

.panel {
  min-width: 0;
  border: 1px solid #dce6f3;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(21, 52, 95, 0.025);
}

/* ==========================================
   HEADER PRINCIPAL
   ========================================== */

.cuenta-header {
  overflow: hidden;
  margin-bottom: 14px;
  border: 1px solid #dce6f3;
  border-radius: 15px;
  background: #ffffff;
}

.header-superior {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 17px;
  border-bottom: 1px solid #edf1f7;
  background: #f8fbff;
}

.header-superior-derecha {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-modulo,
.header-etiqueta {
  color: #53749e;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.7px;
}

.btn-volver {
  text-transform: none;
  letter-spacing: 0;
  font-weight: 700;
}

.header-contenido {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
  padding: 19px 22px;
}

.header-cliente {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  flex: 1;
  min-width: 0;
}

.header-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 55px;
  height: 55px;
  border-radius: 14px;
  background: #e8f2ff;
  color: #1765c9;
}

.header-cliente-info {
  flex: 1;
  min-width: 0;
}

.header-cliente-info h1 {
  margin: 5px 0 9px;
  color: #142b4c;
  font-size: clamp(17px, 1.6vw, 23px);
  font-weight: 800;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 17px;
  flex-wrap: wrap;
  color: #637e9f;
  font-size: 11px;
}

.header-meta span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.header-estados {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

/* CRÉDITO DEL HEADER */

.header-credito {
  flex: 0 1 310px;
  min-width: 230px;
  padding: 14px 18px;
  border: 1px solid #dceafa;
  border-radius: 12px;
  background: #f3f8ff;
}

.credito-titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #55739a;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.4px;
}

.credito-titulo .v-icon {
  color: #1765c9;
}

.credito-monto {
  display: block;
  margin-top: 8px;
  color: #07883c;
  font-size: clamp(21px, 2vw, 28px);
  font-weight: 800;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.credito-monto.sin-credito {
  font-size: 21px;
}

.credito-detalles {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 10px;
  color: #627d9d;
  font-size: 10px;
}

.credito-detalles strong {
  color: #234467;
}

/* ==========================================
   AUDITORÍA
   ========================================== */

.auditoria {
  margin-bottom: 13px;
}

.auditoria :deep(.v-alert) {
  font-size: 12px;
  border-radius: 10px !important;
}

/* ==========================================
   NAVEGACIÓN POR BOTONES
   ========================================== */

.navegacion-tabs {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 15px;
  padding: 6px;
  overflow-x: auto;
  border: 1px solid #dce6f3;
  border-radius: 12px;
  background: #f0f5fc;
  scrollbar-width: thin;
}

.nav-boton {
  flex: 1 0 auto;
  min-height: 40px;
  border-radius: 8px !important;
  text-transform: none;
  letter-spacing: 0;
  font-size: 12px;
  font-weight: 700;
}

.nav-activo {
  box-shadow: 0 3px 9px rgba(20, 99, 213, 0.13);
}

/* ==========================================
   GRID PRINCIPAL
   ========================================== */

.contenido-grid {
  align-items: stretch;
  margin-bottom: 10px;
}

.contenido-grid > .v-col {
  display: flex;
  min-width: 0;
}

.columna-panel {
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 17px;
}

.seccion-titulo {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 17px;
}

.seccion-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 42px;
  height: 42px;
  border-radius: 11px;
  background: #e8f2ff;
  color: #1765c9;
}

.seccion-titulo-texto {
  flex: 1;
  min-width: 0;
}

.seccion-titulo h3 {
  color: #142b4c;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.3;
}

.seccion-titulo p {
  margin-top: 3px;
  color: #8598b0;
  font-size: 11px;
  line-height: 1.4;
}

/* ==========================================
   RESUMEN FINANCIERO
   ========================================== */

.finanzas-lista {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.finanza-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  min-height: 65px;
  padding: 11px 13px;
  border: 1px solid #e1e9f4;
  border-radius: 10px;
  background: #ffffff;
}

.finanza-principal {
  border-color: #bdd8ff;
  background: #eaf3ff;
}

.finanza-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 38px;
  height: 38px;
  border-radius: 10px;
  background: #e8f2ff;
  color: #1765c9;
}

.icono-verde {
  background: #e8f8ee;
  color: #0c9b4e;
}

.icono-naranja {
  background: #fff4e5;
  color: #e88a0a;
}

.finanza-datos {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.finanza-datos span {
  color: #647b99;
  font-size: 11px;
}

.finanza-datos strong {
  color: #142b4c;
  font-size: 17px;
  font-weight: 800;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.finanza-principal strong {
  color: #1762c7;
}

/* ==========================================
   ARTÍCULOS DE LA VENTA
   ========================================== */

.articulos-lista {
  display: flex;
  flex-direction: column;
  gap: 11px;
  max-height: 600px;
  overflow-y: auto;
  padding-right: 3px;
}

.articulo-card {
  padding: 13px;
  border: 1px solid #e0e9f4;
  border-radius: 11px;
  background: #fbfdff;
}

.articulo-card-superior {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.articulo-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 41px;
  height: 41px;
  border-radius: 10px;
  background: #e8f2ff;
  color: #1765c9;
}

.articulo-principal {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
  min-width: 0;
}

.articulo-principal strong {
  color: #142b4c;
  font-size: 12px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.articulo-principal span {
  color: #7a8ea8;
  font-size: 10px;
  overflow-wrap: anywhere;
}

.articulo-detalles {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 13px;
  padding-top: 11px;
  border-top: 1px solid #e6edf6;
}

.articulo-detalles div {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.articulo-detalles span {
  color: #8396ad;
  font-size: 10px;
}

.articulo-detalles strong {
  color: #3d5677;
  font-size: 11px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

/* ==========================================
   REGISTRAR ABONO
   ========================================== */

.abono-panel {
  display: flex;
  flex-direction: column;
}

.abono-formulario {
  min-width: 0;
}

.abono-formulario :deep(.v-field) {
  border-radius: 9px;
}

.abono-formulario :deep(.v-label) {
  font-size: 12px;
}

/* RESUMEN DEL ABONO */

.abono-resumen {
  margin-top: 18px;
  padding: 13px;
  border: 1px solid #d6e6fb;
  border-radius: 11px;
  background: #eff6ff;
}

.abono-resumen-titulo {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 9px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #e1edff;
  color: #153d79;
  font-size: 12px;
}

.abono-resumen-linea {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 5px;
  border-bottom: 1px solid #d9e6f7;
  font-size: 11px;
}

.abono-resumen-linea span {
  color: #526b89;
}

.abono-resumen-linea strong {
  color: #1b3457;
  font-size: 12px;
  text-align: right;
  overflow-wrap: anywhere;
}

.abono-resumen-total {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  padding: 13px;
  border-radius: 9px;
  background: #d8f4e9;
}

.abono-resumen-total span {
  color: #176642;
  font-size: 11px;
  font-weight: 700;
}

.abono-resumen-total strong {
  color: #07883c;
  font-size: 23px;
  font-weight: 800;
  text-align: right;
  overflow-wrap: anywhere;
}

.abono-advertencia {
  margin-top: 10px;
  color: #748ca8;
  font-size: 10px;
  line-height: 1.5;
}

/* BOTÓN DE DISTRIBUCIÓN */

.btn-distribuir {
  margin-top: 17px;
  text-transform: none;
  letter-spacing: 0;
  font-size: 13px;
  font-weight: 800;
}

.nota-distribucion {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 12px;
  color: #758da9;
  font-size: 10px;
  line-height: 1.6;
}

.nota-distribucion .v-icon {
  flex-shrink: 0;
  margin-top: 1px;
  color: #1765c9;
}

/* ==========================================
   TABLA DE PAGOS Y RECIBOS
   ========================================== */

.contenido-pestana {
  padding: 19px;
}

.tabla-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid #e1e8f2;
  border-radius: 10px;
}

.tabla-datos {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}

.tabla-datos th {
  padding: 13px;
  background: #f0f5fc;
  color: #526b89;
  font-size: 11px;
  font-weight: 800;
  text-align: left;
}

.tabla-datos td {
  padding: 13px;
  border-bottom: 1px solid #edf1f6;
  color: #3c5575;
}

.tabla-datos tbody tr:last-child td {
  border-bottom: 0;
}

.tabla-datos tbody tr:hover {
  background: #f8fbff;
}

.derecha {
  text-align: right !important;
}

.texto-mora {
  color: #c36337;
  font-weight: 800;
}

/* ==========================================
   DXC Y SIN DATOS
   ========================================== */

.sin-datos {
  padding: 30px 15px;
  color: #8996a7;
  font-size: 12px;
  text-align: center;
}

.dxc-vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 45px 15px;
  text-align: center;
}

.dxc-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 70px;
  height: 70px;
  border-radius: 17px;
  background: #edf4ff;
  color: #6f96c7;
}

.dxc-vacio h4 {
  margin-top: 15px;
  color: #34465e;
  font-size: 15px;
  font-weight: 800;
}

.dxc-vacio p {
  max-width: 450px;
  margin-top: 8px;
  color: #8996a7;
  font-size: 12px;
  line-height: 1.7;
}

/* ==========================================
   CARGA GENERAL
   ========================================== */

.cargando {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 13px;
  padding: 65px 15px;
  color: #8492a5;
  font-size: 12px;
}

/* ==========================================
   LOADING GLOBAL DE PAGO
   ========================================== */

.loading-pago {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  max-width: 370px;
  padding: 25px;
  color: white;
  text-align: center;
}

.loading-pago h3 {
  font-size: 22px;
  font-weight: 800;
}

.loading-pago p {
  font-size: 13px;
  line-height: 1.7;
  opacity: 0.85;
}

/* ==========================================
   PANTALLAS MEDIANAS
   ========================================== */

@media (max-width: 1279px) {
  .header-contenido {
    gap: 15px;
  }

  .header-credito {
    flex-basis: 270px;
  }

  .finanza-item {
    min-height: 60px;
  }
}

/* ==========================================
   TABLET
   ========================================== */

@media (max-width: 959px) {
  .header-contenido {
    align-items: stretch;
    flex-direction: column;
  }

  .header-credito {
    flex: none;
    width: 100%;
    min-width: 0;
  }

  .credito-detalles {
    justify-content: flex-start;
    gap: 25px;
  }

  .navegacion-tabs {
    gap: 5px;
  }

  .nav-boton {
    flex: 0 0 auto;
  }
}

/* ==========================================
   CELULARES
   ========================================== */

@media (max-width: 600px) {
  .caja-detalle {
    padding-bottom: 85px;
  }

  .header-superior {
    padding: 9px 11px;
  }

  .header-modulo {
    display: none;
  }

  .header-contenido {
    padding: 14px;
  }

  .header-cliente {
    gap: 11px;
  }

  .header-avatar {
    flex-basis: 43px;
    height: 43px;
  }

  .header-cliente-info h1 {
    font-size: 17px;
  }

  .header-meta {
    gap: 9px;
    font-size: 10px;
  }

  .header-estados {
    gap: 6px;
  }

  .header-credito {
    padding: 13px;
  }

  .credito-monto {
    font-size: 24px;
  }

  .columna-panel {
    padding: 13px;
  }

  .seccion-titulo h3 {
    font-size: 14px;
  }

  .finanza-item {
    min-height: 58px;
    padding: 9px 11px;
  }

  .finanza-datos strong {
    font-size: 16px;
  }

  .abono-resumen-total strong {
    font-size: 21px;
  }

  .contenido-pestana {
    padding: 13px;
  }

  .nav-boton {
    min-height: 38px;
    font-size: 11px;
  }
}

/* ==========================================
   RESUMEN FINANCIERO COMPACTO
========================================== */

.finanzas-compactas {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.finanzas-compactas .finanza-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 49px;
  padding: 7px 10px;
  border: 1px solid #e1e9f4;
  border-radius: 9px;
  background: #fff;
}

.finanzas-compactas .finanza-principal {
  background: #eaf3ff;
  border-color: #bdd8ff;
}

.finanzas-compactas .finanza-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 33px;
  width: 33px;
  height: 33px;
  border-radius: 8px;
  background: #e8f2ff;
  color: #1765c9;
}

.finanzas-compactas .finanza-icono.icono-verde {
  background: #e8f8ee;
  color: #0c9b4e;
}

.finanzas-compactas .finanza-icono.icono-naranja {
  background: #fff4e5;
  color: #e88a0a;
}

.finanzas-compactas .finanza-datos {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.finanzas-compactas .finanza-datos span {
  color: #647b99;
  font-size: 11px;
  line-height: 1.3;
}

.finanzas-compactas .finanza-datos strong {
  color: #142b4c;
  font-size: 14px;
  font-weight: 800;
  line-height: 1.3;
  text-align: right;
  white-space: nowrap;
}

.finanzas-compactas .finanza-principal strong {
  color: #1762c7;
  font-size: 16px;
}

@media (max-width: 400px) {
  .finanzas-compactas .finanza-datos strong {
    font-size: 12px;
  }

  .finanzas-compactas .finanza-datos span {
    font-size: 10px;
  }
}
.finanzas-compactas .finanza-datos .monto-abonado {
  font-size: 12px;
  font-weight: 400;
  color: #647b99;
}
</style>

