<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CajaVentaContadoProcesarService } from '@app/services/caja/venta-contado/caja-venta-contado-procesar.service'

import type {
  VentaContadoLinea,
} from '@apptypes/response/caja/venta-contado.types'

import {
  PosteoDetalleService,
} from '@app/services/caja/components/posteo-detalle.service'

import { CajaVentaContadoNotasCreditoService } from '@app/services/caja/venta-contado/caja-venta-contado-notas-credito.service'

import CajaConfirmacionPosModal from
      '@app/components/caja/sesion/CajaConfirmacionPosModal.vue'

// ==========================================
// TIPOS
// ==========================================

type LineaPago = VentaContadoLinea & {
  planSlug?: string | null
  precioContado?: number
}

interface NotaCredito {
  slug: string
  codigo: string | null
  fecha: string | null
  concepto?: string
  saldo_disponible: number
}

interface SolicitudPago {
  modalidad: 'DIRECTO' | 'NOTAS_CREDITO'
  monto: number
  forma_pago_id: string | null
  efectivo_recibido: number | null
  cambio: number
  referencia_pos: string | null
  observacion: string
  notas_credito: string[]
}

interface ResultadoCompra {
  success: boolean
  message?: string
  data?: {
    codigo_venta: string
    codigo_factura: string
    codigo_recibo_dxc?: string | null
    total: string
    cantidad_articulos: number
    cantidad_remisiones: number
  }
}

type FormatoFactura = 'CARTA' | 'TICKET'

// ==========================================
// PROPIEDADES
// ==========================================

const props = defineProps<{
  modelValue: boolean
  clienteNombre: string
  clienteSlug?: string | null
  carritoNombre: string
  articulos: LineaPago[]
  subtotal: number
  descuento: number
  total: number
  impuestos: number | null

  consultarImpuestos?: () => Promise<number>

  consultarAnticipos?: (
      clienteSlug: string
  ) => Promise<NotaCredito[]>

  procesarCompra?: (
      solicitud: SolicitudPago
  ) => Promise<ResultadoCompra>

  imprimirFactura?: (codigoFactura: string, formato: FormatoFactura) => Promise<void>
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  'compra-procesada': [resultado: ResultadoCompra]
  finalizar: []
}>()

// ==========================================
// SERVICIOS
// ==========================================

const posteoDetalleService = PosteoDetalleService()
const notasCreditoService = CajaVentaContadoNotasCreditoService()
const servicioProcesar = CajaVentaContadoProcesarService()

type FormaPago = Awaited<
    ReturnType<
        typeof posteoDetalleService.obtenerFormasPago
        >
    >[number]

// ==========================================
// ESTADOS GENERALES
// ==========================================

const paso = ref(1)

const pestanaPago = ref<
    'directo' | 'notas_credito'
    >('directo')

const procesando = ref(false)

const compraProcesada = ref(false)
const resultadoCompra = ref<ResultadoCompra | null>(null)
const formatoFactura = ref<FormatoFactura>('TICKET')
const imprimiendoFactura = ref(false)
const imprimiendoReciboDxc = ref(false)
const errorImpresion = ref('')
const resumenVenta = ref({ cliente: '', total: 0, cantidad: 0 })
const codigoFactura = computed(() => resultadoCompra.value?.data?.codigo_factura ?? '')
const codigoReciboDxc = computed(() => resultadoCompra.value?.data?.codigo_recibo_dxc ?? '')
const codigoVenta = computed(() => resultadoCompra.value?.data?.codigo_venta ?? '')

async function imprimirFacturaRegistrada() {
  if (!compraProcesada.value || imprimiendoFactura.value) return
  if (!codigoFactura.value) {
    errorImpresion.value = 'No se encontró el código de la factura registrada.'
    return
  }
  imprimiendoFactura.value = true
  errorImpresion.value = ''
  try {
    if (props.imprimirFactura) await props.imprimirFactura(codigoFactura.value, 'TICKET')
    else await servicioProcesar.imprimirFactura(codigoFactura.value)
  } catch (error) {
    errorImpresion.value = error instanceof Error ? error.message : 'No se pudo imprimir la factura. La venta ya está registrada.'
  } finally {
    imprimiendoFactura.value = false
  }
}

const errorPago = ref('')

async function imprimirReciboDxcRegistrado() {
  if (!codigoReciboDxc.value || imprimiendoReciboDxc.value) return
  imprimiendoReciboDxc.value = true
  errorImpresion.value = ''
  try {
    await servicioProcesar.imprimirReciboDxc(codigoReciboDxc.value)
  } catch (error) {
    errorImpresion.value = error instanceof Error ? error.message : 'No se pudo imprimir el recibo DXC.'
  } finally {
    imprimiendoReciboDxc.value = false
  }
}

const pasos = [
  {
    numero: 1,
    nombre: 'Series',
  },
  {
    numero: 2,
    nombre: 'Resumen',
  },
  {
    numero: 3,
    nombre: 'Pago',
  },
  {
    numero: 4,
    nombre: 'Facturación',
  },
]

// ==========================================
// INFORMACIÓN DE SERIES
// ==========================================

const categoriasSeries = [
  {
    nombre: 'Lavadoras',
    icono: 'mdi-washing-machine',
  },
  {
    nombre: 'Refrigeradoras',
    icono: 'mdi-fridge-outline',
  },
  {
    nombre: 'Televisores',
    icono: 'mdi-television',
  },
  {
    nombre: 'Aires acondicionados',
    icono: 'mdi-air-conditioner',
  },
  {
    nombre: 'Microondas',
    icono: 'mdi-microwave',
  },
  {
    nombre: 'Otros artículos con serie',
    icono: 'mdi-package-variant-closed',
  },
]

const beneficiosSeries = [
  'Mantener un control correcto del inventario.',
  'Identificar el artículo entregado al cliente.',
  'Facilitar futuras solicitudes de garantía.',
  'Evitar diferencias en el inventario.',
  'Mantener la trazabilidad de cada artículo.',
]

// ==========================================
// CONTROL DEL DRAWER
// ==========================================

const abierto = computed({
  get: () => props.modelValue,

  set: (valor: boolean) => {
    if (!procesando.value) {
      emit('update:modelValue', valor)
    }
  },
})

// ==========================================
// FORMATO DE DINERO
// ==========================================

function centavos(valor: number): number {
  if (!Number.isFinite(valor)) {
    return 0
  }

  return Math.round(valor * 100)
}

function redondear(valor: number): number {
  return centavos(valor) / 100
}

function dinero(valor: number): string {
  return `L ${Number(valor || 0).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      },
  )}`
}

// ==========================================
// CONSULTA DE IMPUESTOS AL CONTINUAR
// ==========================================

const impuestosConsultados = ref<number | null>(null)
const cargandoImpuestos = ref(false)
const errorImpuestos = ref('')
let consultaImpuestosActual = 0

const impuestosAplicados = computed(() => impuestosConsultados.value)

async function cargarImpuestos() {
  if (cargandoImpuestos.value) return
  const consulta = ++consultaImpuestosActual
  cargandoImpuestos.value = true
  errorImpuestos.value = ''
  impuestosConsultados.value = null

  try {
    if (!props.consultarImpuestos) throw new Error('La consulta de impuestos no está conectada al servidor.')
    const respuesta = Number(await props.consultarImpuestos())
    if (consulta !== consultaImpuestosActual || !props.modelValue) return
    if (!Number.isFinite(respuesta) || respuesta < 0) throw new Error('El servidor devolvió un importe de impuestos no válido.')
    impuestosConsultados.value = redondear(respuesta)
    paso.value = 2
  } catch (error) {
    if (consulta !== consultaImpuestosActual) return
    errorImpuestos.value = error instanceof Error ? error.message : 'No se pudieron consultar los impuestos.'
  } finally {
    if (consulta === consultaImpuestosActual) cargandoImpuestos.value = false
  }
}

// ==========================================
// TOTALES DE LA COMPRA
// ==========================================

const totalFinal = computed<number | null>(() => {
  if (impuestosAplicados.value === null) {
    return null
  }

  const total = Number(props.total)
  const impuestos = Number(impuestosAplicados.value)

  if (
      !Number.isFinite(total) ||
      !Number.isFinite(impuestos)
  ) {
    return null
  }

  // El impuesto ya está incluido en el total del carrito.
  return redondear(total)
})

const totalValido = computed(() => {
  return (
      totalFinal.value !== null &&
      totalFinal.value > 0 &&
      props.articulos.length > 0
  )
})

const cantidadArticulos = computed(() =>
    props.articulos.reduce(
        (total, articulo) =>
            total + Number(articulo.cantidad || 0),
        0,
    ),
)

// ==========================================
// FORMAS DE PAGO
// ==========================================

const formasPago = ref<FormaPago[]>([])

const formaPagoId = ref<string | null>(null)

const cargandoFormasPago = ref(false)

const errorFormasPago = ref('')

let consultaFormasActual = 0

const formaPagoSeleccionada = computed(() => {
  return formasPago.value.find(
      forma =>
          String(forma.id) === String(formaPagoId.value),
  ) ?? null
})

const opcionesFormasPago = computed(() =>
    formasPago.value.map(forma => ({
      id: String(forma.id),
      nombre: forma.nombre,
    })),
)

// ==========================================
// IDENTIFICAR EFECTIVO Y POS
// ==========================================
// Misma regla utilizada en Postear cuentas.
//
// No utilizamos IDs fijos.
//
// Cada forma diferente de efectivo requiere
// el procedimiento de confirmación POS.
// ==========================================

function esEfectivo(nombre: string): boolean {
  return /\befectivo\b/i.test(
      String(nombre ?? '').trim(),
  )
}

const formaPagoEsEfectivo = computed(() => {
  if (!formaPagoSeleccionada.value) {
    return false
  }

  return esEfectivo(
      formaPagoSeleccionada.value.nombre,
  )
})

const formaPagoEsPos = computed(() => {
  return (
      formaPagoSeleccionada.value !== null &&
      !formaPagoEsEfectivo.value
  )
})

const formaPagoEfectivo = computed(() => {
  return formasPago.value.find(
      forma => esEfectivo(forma.nombre),
  ) ?? null
})

// ==========================================
// CONSULTAR FORMAS DE PAGO
// ==========================================

async function cargarFormasPago() {
  const consulta = ++consultaFormasActual

  cargandoFormasPago.value = true
  errorFormasPago.value = ''

  try {
    const respuesta =
        await posteoDetalleService.obtenerFormasPago()

    if (consulta !== consultaFormasActual) {
      return
    }

    if (!Array.isArray(respuesta)) {
      throw new Error(
          'La respuesta de formas de pago no es válida.',
      )
    }

    formasPago.value = respuesta

    if (!formaPagoSeleccionada.value) {
      formaPagoId.value = null
    }

  } catch (error) {
    if (consulta !== consultaFormasActual) {
      return
    }

    formasPago.value = []
    formaPagoId.value = null

    errorFormasPago.value =
        posteoDetalleService.obtenerMensajeError(error)

  } finally {
    if (consulta === consultaFormasActual) {
      cargandoFormasPago.value = false
    }
  }
}

// ==========================================
// PAGO EN EFECTIVO
// ==========================================

const efectivoRecibido = ref<string | number>('')

const observacion = ref('')

const efectivoNumero = computed(() =>
    Number(efectivoRecibido.value),
)

const efectivoValido = computed(() => {
  const recibido = efectivoNumero.value

  return (
      efectivoRecibido.value !== '' &&
      Number.isFinite(recibido) &&
      recibido >= 0 &&
      Math.abs(
          recibido * 100 - centavos(recibido),
      ) < 0.000001
  )
})

const cambio = computed(() => {
  if (
      totalFinal.value === null ||
      !efectivoValido.value
  ) {
    return 0
  }

  return Math.max(
      0,
      (
          centavos(efectivoNumero.value) -
          centavos(totalFinal.value)
      ) / 100,
  )
})

const efectivoFaltante = computed(() => {
  if (totalFinal.value === null) {
    return 0
  }

  const recibido = efectivoValido.value
      ? efectivoNumero.value
      : 0

  return Math.max(
      0,
      (
          centavos(totalFinal.value) -
          centavos(recibido)
      ) / 100,
  )
})

function colocarMontoExacto() {
  efectivoRecibido.value =
      totalFinal.value ?? 0
}

// ==========================================
// CONFIRMACIÓN DE PAGO POS
// ==========================================

const modalConfirmacionPos = ref(false)

const referenciaPosConfirmada = ref('')

const formaPagoPosConfirmada = ref<string | null>(
    null,
)

const montoPosConfirmado = ref<number | null>(
    null,
)

const posConfirmado = computed(() => {
  if (!formaPagoEsPos.value) {
    return false
  }

  return (
      formaPagoPosConfirmada.value ===
      String(formaPagoId.value) &&

      montoPosConfirmado.value === totalFinal.value &&

      /^[A-Z0-9]{5}$/.test(
          referenciaPosConfirmada.value,
      )
  )
})

function limpiarConfirmacionPos() {
  referenciaPosConfirmada.value = ''
  formaPagoPosConfirmada.value = null
  montoPosConfirmado.value = null
}

function abrirConfirmacionPos() {
  if (
      !formaPagoEsPos.value ||
      !totalValido.value ||
      procesando.value
  ) {
    return
  }

  limpiarConfirmacionPos()

  observacion.value = ''
  errorPago.value = ''

  modalConfirmacionPos.value = true
}

// ==========================================
// CONFIRMAR REFERENCIA DEL POS
// ==========================================

function confirmarReferenciaPos(
    referencia: string,
) {
  const referenciaNormalizada =
      String(referencia ?? '')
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
      !formaPagoId.value ||
      totalFinal.value === null ||
      pestanaPago.value !== 'directo' ||
      paso.value !== 3
  ) {
    return
  }

  referenciaPosConfirmada.value =
      referenciaNormalizada

  formaPagoPosConfirmada.value =
      String(formaPagoId.value)

  montoPosConfirmado.value =
      totalFinal.value

  observacion.value =
      `Ref de comprobante por pago pos #${referenciaNormalizada}`

  modalConfirmacionPos.value = false
  errorPago.value = ''
}

// ==========================================
// CAMBIAR DE POS A EFECTIVO
// ==========================================

function cambiarAEfectivo() {
  limpiarConfirmacionPos()

  observacion.value = ''
  efectivoRecibido.value = ''

  modalConfirmacionPos.value = false

  if (!formaPagoEfectivo.value) {
    formaPagoId.value = null

    errorPago.value =
        'No se encontró una forma de pago en efectivo.'

    return
  }

  formaPagoId.value = String(
      formaPagoEfectivo.value.id,
  )

  errorPago.value = ''
}

function cerrarPosPorError() {
  limpiarConfirmacionPos()

  observacion.value = ''
  formaPagoId.value = null

  modalConfirmacionPos.value = false

  errorPago.value =
      'El procedimiento POS no fue confirmado.'
}

// ==========================================
// CAMBIO DE FORMA DE PAGO
// ==========================================

watch(formaPagoId, (nuevo, anterior) => {
  if (nuevo === anterior) {
    return
  }

  limpiarConfirmacionPos()

  observacion.value = ''
  efectivoRecibido.value = ''
  errorPago.value = ''

  modalConfirmacionPos.value = false

  if (
      nuevo &&
      formaPagoEsPos.value &&
      paso.value === 3 &&
      pestanaPago.value === 'directo'
  ) {
    abrirConfirmacionPos()
  }
})

// ==========================================
// INVALIDAR POS SI CAMBIA EL TOTAL
// ==========================================

watch(totalFinal, (nuevo, anterior) => {
  if (nuevo === anterior) {
    return
  }

  if (
      referenciaPosConfirmada.value ||
      modalConfirmacionPos.value
  ) {
    limpiarConfirmacionPos()

    observacion.value = ''
    modalConfirmacionPos.value = false

    errorPago.value =
        'El total de la compra cambió. Verifique nuevamente el pago POS.'
  }
})

// ==========================================
// NOTAS DE CRÉDITO
// ==========================================

const notasCredito = ref<NotaCredito[]>([])

const notasSeleccionadas = ref<string[]>([])

const cargandoNotasCredito = ref(false)

const notasConsultadas = ref(false)

const errorNotasCredito = ref('')

const observacionNotasCredito = ref('')

let consultaNotasActual = 0

// ==========================================
// CONSULTAR ANTICIPOS DEL CLIENTE
// ==========================================

async function cargarNotasCredito() {
  const consulta = ++consultaNotasActual

  notasSeleccionadas.value = []
  notasCredito.value = []

  notasConsultadas.value = false
  errorNotasCredito.value = ''
  errorPago.value = ''

  if (!props.clienteSlug) {
    errorNotasCredito.value =
        'No se ha identificado el cliente de la compra.'

    return
  }

  cargandoNotasCredito.value = true

  try {
    const respuesta = props.consultarAnticipos
        ? await props.consultarAnticipos(props.clienteSlug)
        : await notasCreditoService.consultar(props.clienteSlug)

    if (consulta !== consultaNotasActual) {
      return
    }

    if (!Array.isArray(respuesta)) {
      throw new Error(
          'La respuesta de anticipos no es válida.',
      )
    }

    const notasValidas = respuesta.filter(
        nota =>
            Boolean(nota.slug) &&
            Number.isFinite(
                Number(nota.saldo_disponible),
            ) &&
            Number(nota.saldo_disponible) > 0,
    )

    const notasUnicas = new Map<
        string,
        NotaCredito
        >()

    for (const nota of notasValidas) {
      notasUnicas.set(nota.slug, nota)
    }

    notasCredito.value = Array.from(
        notasUnicas.values(),
    )

    notasConsultadas.value = true

  } catch (error) {
    if (consulta !== consultaNotasActual) {
      return
    }

    errorNotasCredito.value =
        error instanceof Error
            ? error.message
            : 'No se pudieron consultar los anticipos.'

  } finally {
    if (consulta === consultaNotasActual) {
      cargandoNotasCredito.value = false
    }
  }
}

// ==========================================
// TOTALES DE NOTAS DE CRÉDITO
// ==========================================

const totalNotasDisponibles = computed(() => {
  return notasCredito.value.reduce(
      (total, nota) =>
          total + centavos(
              Number(nota.saldo_disponible),
          ),
      0,
  ) / 100
})

const totalNotasSeleccionadas = computed(() => {
  const seleccionadas = new Set(
      notasSeleccionadas.value,
  )

  return notasCredito.value
      .filter(nota =>
          seleccionadas.has(nota.slug),
      )
      .reduce(
          (total, nota) =>
              total + centavos(
                  Number(nota.saldo_disponible),
              ),
          0,
      ) / 100
})

const saldoFaltanteNotas = computed(() => {
  return Math.max(
      0,
      (
          centavos(totalFinal.value ?? 0) -
          centavos(totalNotasSeleccionadas.value)
      ) / 100,
  )
})

const ultimaNotaSeleccionada = computed(() => {
  return notasCredito.value.find(nota => nota.slug === notasSeleccionadas.value.at(-1)) ?? null
})

const aplicacionesNotas = computed(() => {
  let pendiente = centavos(totalFinal.value ?? 0)
  return notasSeleccionadas.value.map(slug => notasCredito.value.find(nota => nota.slug === slug)).filter((nota): nota is NotaCredito => Boolean(nota)).map(nota => {
    const disponible = centavos(Number(nota.saldo_disponible))
    const aplicado = Math.min(pendiente, disponible)
    pendiente = Math.max(0, pendiente - aplicado)
    return { slug: nota.slug, codigo: nota.codigo, aplicado: aplicado / 100, restante: (disponible - aplicado) / 100 }
  })
})

const saldoUltimaNota = computed(() => aplicacionesNotas.value.at(-1)?.restante ?? 0)

const saldoRestanteNotas = computed(() => {
  return Math.max(
      0,
      (
          centavos(totalNotasSeleccionadas.value) -
          centavos(totalFinal.value ?? 0)
      ) / 100,
  )
})

const todasNotasSeleccionadas = computed(() => {
  return (
      notasCredito.value.length > 0 &&
      notasCredito.value.every(nota =>
          notasSeleccionadas.value.includes(
              nota.slug,
          ),
      )
  )
})

function seleccionarTodasNotas() {
  if (todasNotasSeleccionadas.value) {
    notasSeleccionadas.value = []
    return
  }

  notasSeleccionadas.value =
      notasCredito.value.map(nota => nota.slug)
}

// ==========================================
// CAMBIAR PESTAÑA DE PAGO
// ==========================================

watch(pestanaPago, async pestana => {
  errorPago.value = ''

  if (paso.value !== 3) {
    return
  }

  if (pestana === 'notas_credito') {
    modalConfirmacionPos.value = false

    await cargarNotasCredito()

    return
  }

  if (!formasPago.value.length) {
    await cargarFormasPago()
  }
})

// ==========================================
// VALIDAR PAGO DIRECTO
// ==========================================

const puedeProcesarDirecto = computed(() => {
  if (
      !totalValido.value ||
      !formaPagoSeleccionada.value ||
      cargandoFormasPago.value ||
      modalConfirmacionPos.value ||
      procesando.value ||
      compraProcesada.value
  ) {
    return false
  }

  if (formaPagoEsEfectivo.value) {
    return (
        efectivoValido.value &&
        centavos(efectivoNumero.value) >=
        centavos(totalFinal.value ?? 0)
    )
  }

  if (formaPagoEsPos.value) {
    return posConfirmado.value
  }

  return false
})

// ==========================================
// VALIDAR PAGO CON NOTAS DE CRÉDITO
// ==========================================

const puedeProcesarNotas = computed(() => {
  if (
      !totalValido.value ||
      !notasConsultadas.value ||
      cargandoNotasCredito.value ||
      procesando.value ||
      compraProcesada.value ||
      notasSeleccionadas.value.length === 0
  ) {
    return false
  }

  return (
      centavos(totalNotasSeleccionadas.value) >=
      centavos(totalFinal.value ?? 0)
  )
})

const puedeProcesarPago = computed(() => {
  if (!props.procesarCompra) {
    return false
  }

  return pestanaPago.value === 'directo'
      ? puedeProcesarDirecto.value
      : puedeProcesarNotas.value
})

// ==========================================
// CONSTRUIR SOLICITUD DE PAGO
// ==========================================

function construirSolicitudPago(): SolicitudPago {
  const monto = totalFinal.value ?? 0

  if (pestanaPago.value === 'notas_credito') {
    return {
      modalidad: 'NOTAS_CREDITO',
      monto,
      forma_pago_id: '12',
      efectivo_recibido: null,
      cambio: 0,
      referencia_pos: null,
      observacion: observacionNotasCredito.value.trim(),
      notas_credito: [...new Set(notasSeleccionadas.value)],
    }
  }

  return {
    modalidad: 'DIRECTO',
    monto,
    forma_pago_id: formaPagoId.value,
    efectivo_recibido: formaPagoEsEfectivo.value ? redondear(efectivoNumero.value) : null,
    cambio: formaPagoEsEfectivo.value ? cambio.value : 0,
    referencia_pos: formaPagoEsPos.value ? referenciaPosConfirmada.value : null,
    observacion: observacion.value.trim(),
    notas_credito: [],
  }
}

// ==========================================
// PROCESAR COMPRA
// ==========================================

async function procesarPago() {
  if (
      !puedeProcesarPago.value ||
      !props.procesarCompra ||
      procesando.value ||
      compraProcesada.value
  ) {
    return
  }

  procesando.value = true
  errorPago.value = ''

  try {
    const solicitud =
        construirSolicitudPago()

    const resumen = { cliente: props.clienteNombre, total: totalFinal.value ?? props.total, cantidad: cantidadArticulos.value }
    const respuesta = await props.procesarCompra(solicitud)

    if (respuesta?.success !== true) {
      throw new Error(
          respuesta?.message ||
          'El servidor no confirmó la compra.',
      )
    }

    resultadoCompra.value = respuesta
    resumenVenta.value = resumen
    compraProcesada.value = true

    paso.value = 4

    emit('compra-procesada', respuesta)

  } catch (error) {
    errorPago.value =
        error instanceof Error
            ? error.message
            : 'No se pudo confirmar la compra. Verifique el estado de la operación antes de reintentar.'

  } finally {
    procesando.value = false
  }
}

// ==========================================
// REINICIAR DRAWER
// ==========================================

function reiniciarDrawer() {
  consultaFormasActual++
  consultaNotasActual++
  consultaImpuestosActual++
  cargandoImpuestos.value = false
  impuestosConsultados.value = null
  errorImpuestos.value = ''

  paso.value = 1

  pestanaPago.value = 'directo'

  compraProcesada.value = false
  resultadoCompra.value = null
  formatoFactura.value = 'TICKET'
  imprimiendoFactura.value = false
  errorImpresion.value = ''
  resumenVenta.value = { cliente: '', total: 0, cantidad: 0 }
  procesando.value = false
  errorPago.value = ''

  formasPago.value = []
  formaPagoId.value = null
  cargandoFormasPago.value = false
  errorFormasPago.value = ''

  efectivoRecibido.value = ''
  observacion.value = ''

  modalConfirmacionPos.value = false

  limpiarConfirmacionPos()

  notasCredito.value = []
  notasSeleccionadas.value = []
  notasConsultadas.value = false
  cargandoNotasCredito.value = false
  errorNotasCredito.value = ''
  observacionNotasCredito.value = ''
}

watch(
    () => props.modelValue,
    valor => {
      if (valor) {
        reiniciarDrawer()
      } else {
        consultaFormasActual++
        consultaNotasActual++
        consultaImpuestosActual++
        cargandoImpuestos.value = false
      }
    },
    {
      immediate: true,
    },
)

watch(
    () => props.clienteSlug,
    () => {
      consultaNotasActual++

      notasCredito.value = []
      notasSeleccionadas.value = []
      notasConsultadas.value = false
      cargandoNotasCredito.value = false

      if (
          props.modelValue &&
          paso.value === 3 &&
          pestanaPago.value === 'notas_credito'
      ) {
        void cargarNotasCredito()
      }
    },
)

// ==========================================
// NAVEGACIÓN
// ==========================================

function cerrar() {
  if (
      procesando.value ||
      compraProcesada.value
  ) {
    return
  }

  abierto.value = false
}

async function siguiente() {
  if (paso.value === 1) {
    await cargarImpuestos()
    return
  }

  if (
      paso.value === 2 &&
      totalValido.value
  ) {
    pestanaPago.value = 'directo'

    paso.value = 3

    await cargarFormasPago()
  }
}

function anterior() {
  if (
      procesando.value ||
      compraProcesada.value ||
      cargandoImpuestos.value
  ) {
    return
  }

  if (paso.value > 1 && paso.value < 4) {
    modalConfirmacionPos.value = false

    paso.value -= 1
  }
}

function finalizarVenta() {
  if (
      !compraProcesada.value ||
      imprimiendoFactura.value
  ) {
    return
  }

  emit('finalizar')

  abierto.value = false
}
</script>

<template>
  <v-dialog
      v-model="abierto"
      transition="pago-lateral-transition"
      content-class="pago-dialogo"
      persistent
  >
    <v-card
        class="pago-panel"
        rounded="0"
        elevation="0"
    >
      <!-- ==================================
           ENCABEZADO
      =================================== -->

      <div class="pago-cabecera">
        <div class="pago-cabecera-contenido">
          <v-avatar
              color="primary"
              variant="tonal"
              size="44"
          >
            <v-icon icon="mdi-cash-register" />
          </v-avatar>

          <div class="pago-cabecera-texto">
            <div class="pago-titulo">
              Procesar venta de contado
            </div>

            <div class="text-caption text-medium-emphasis">
              {{ carritoNombre }}
            </div>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              aria-label="Cerrar"
              :disabled="
              procesando || compraProcesada
            "
              @click="cerrar"
          />
        </div>
      </div>

      <v-divider />

      <!-- ==================================
           INDICADORES DE PASOS
      =================================== -->

      <div class="pago-pasos">
        <div
            v-for="item in pasos"
            :key="item.numero"
            class="pago-paso"
            :class="{
            'pago-paso-activo':
              paso === item.numero,

            'pago-paso-completo':
              paso > item.numero,
          }"
        >
          <div class="pago-paso-circulo">
            <v-icon
                v-if="paso > item.numero"
                icon="mdi-check"
                size="19"
            />

            <span v-else>
              {{ item.numero }}
            </span>
          </div>

          <span class="pago-paso-nombre">
            {{ item.nombre }}
          </span>
        </div>
      </div>

      <v-divider />

      <!-- ==================================
           CONTENIDO PRINCIPAL
      =================================== -->

      <div
          :key="paso"
          class="pago-contenido"
      >
        <!-- ==================================
             PASO 1: SERIES
        =================================== -->

        <template v-if="paso === 1">
          <v-alert v-if="errorImpuestos" type="error" variant="tonal" density="compact" class="mb-4">
            {{ errorImpuestos }}
            <div class="mt-2">Puede volver a presionar «Entendido, continuar» para reintentar.</div>
          </v-alert>
          <div class="series-encabezado">
            <v-avatar
                color="primary"
                variant="tonal"
                size="84"
            >
              <v-icon
                  icon="mdi-barcode-scan"
                  size="46"
              />
            </v-avatar>

            <h2 class="series-titulo">
              Registro de series de artículos
            </h2>

            <p class="series-subtitulo">
              Información importante antes de
              procesar la venta.
            </p>
          </div>

          <v-alert
              type="info"
              variant="tonal"
              rounded="lg"
              class="mb-5"
          >
            <div class="font-weight-bold mb-2">
              Verificación de números de serie
            </div>

            Antes de entregar un artículo que
            maneje número de serie, asegúrese
            de que la serie física coincida
            con la registrada en Tilk.

            <div class="mt-2">
              Cada artículo debe quedar
              correctamente identificado con
              su número de serie correspondiente.
            </div>
          </v-alert>

          <div class="series-seccion-titulo">
            Artículos que normalmente manejan series
          </div>

          <div class="series-grid">
            <div
                v-for="item in categoriasSeries"
                :key="item.nombre"
                class="series-item"
            >
              <v-avatar
                  color="primary"
                  variant="tonal"
                  size="42"
                  rounded="lg"
              >
                <v-icon
                    :icon="item.icono"
                    size="27"
                />
              </v-avatar>

              <span>
                {{ item.nombre }}
              </span>
            </div>
          </div>

          <v-divider class="my-5" />

          <div class="series-seccion-titulo">
            ¿Por qué es importante?
          </div>

          <div class="series-beneficios">
            <div
                v-for="beneficio in beneficiosSeries"
                :key="beneficio"
                class="series-beneficio"
            >
              <v-icon
                  icon="mdi-check-circle-outline"
                  color="success"
                  size="21"
              />

              <span>
                {{ beneficio }}
              </span>
            </div>
          </div>

          <v-alert
              type="warning"
              variant="tonal"
              rounded="lg"
              density="compact"
              class="mt-5"
          >
            Esta indicación aplica únicamente
            a los artículos que manejan números
            de serie. Los artículos que no
            requieren serie pueden procesarse
            normalmente.
          </v-alert>
        </template>

        <!-- ==================================
             PASO 2: RESUMEN DE COMPRA
        =================================== -->

        <template v-else-if="paso === 2">
          <div class="seccion-encabezado">
            <v-avatar
                color="primary"
                variant="tonal"
                size="46"
            >
              <v-icon
                  icon="mdi-receipt-text-outline"
                  size="27"
              />
            </v-avatar>

            <div>
              <div class="seccion-titulo">
                Resumen de compra
              </div>

              <div class="text-caption text-medium-emphasis">
                Revise la información antes del pago.
              </div>
            </div>
          </div>

          <v-alert
              v-if="impuestosAplicados === null"
              type="warning"
              variant="tonal"
              density="compact"
              class="mb-4"
          >
            Los impuestos todavía no se han podido
            consultar al servidor. No es posible continuar
            al pago hasta obtenerlos.
          </v-alert>

          <!-- CLIENTE -->

          <div class="pago-cliente">
            <v-avatar
                color="primary"
                variant="tonal"
                size="42"
            >
              <v-icon icon="mdi-account-outline" />
            </v-avatar>

            <div class="pago-cliente-info">
              <div class="text-caption text-medium-emphasis">
                Cliente
              </div>

              <div class="font-weight-bold">
                {{ clienteNombre }}
              </div>

              <div class="text-caption text-medium-emphasis mt-1">
                Carrito: {{ carritoNombre }}
              </div>
            </div>
          </div>

          <!-- ARTÍCULOS -->

          <div class="pago-articulos-cabecera">
            <div class="font-weight-bold">
              Artículos del carrito
            </div>

            <v-chip
                color="primary"
                variant="tonal"
                size="small"
            >
              {{ cantidadArticulos }} unidades
            </v-chip>
          </div>

          <div class="pago-articulos">
            <div
                v-for="(articulo, indice) in articulos"
                :key="articulo.clave"
                class="pago-articulo"
            >
              <div class="pago-articulo-superior">
                <v-avatar
                    color="primary"
                    variant="tonal"
                    rounded="lg"
                    size="36"
                >
                  <v-icon
                      icon="mdi-package-variant-closed"
                      size="20"
                  />
                </v-avatar>

                <div class="pago-articulo-info">
                  <div class="pago-articulo-nombre">
                    {{ indice + 1 }}.
                    {{ articulo.nombreArticulo }}
                  </div>

                  <div
                      v-if="articulo.modelo"
                      class="text-caption text-medium-emphasis"
                  >
                    Modelo: {{ articulo.modelo }}
                  </div>

                  <div
                      v-if="articulo.serieFabricante"
                      class="text-caption text-medium-emphasis"
                  >
                    Serie fabricante:
                    {{ articulo.serieFabricante }}
                  </div>

                  <div
                      v-if="articulo.serieSistema"
                      class="text-caption text-medium-emphasis"
                  >
                    Serie sistema:
                    {{ articulo.serieSistema }}
                  </div>
                </div>
              </div>

              <div class="pago-articulo-inferior">
                <div>
                  <div class="text-caption text-medium-emphasis">
                    Cantidad × precio
                  </div>

                  <div class="font-weight-medium">
                    {{ articulo.cantidad }}
                    × {{ dinero(articulo.precio) }}
                  </div>

                  <v-chip
                      v-if="articulo.planSlug"
                      color="success"
                      variant="tonal"
                      size="x-small"
                      class="mt-2"
                  >
                    <v-icon
                        icon="mdi-tag-outline"
                        size="13"
                        start
                    />

                    Promoción aplicada
                  </v-chip>
                </div>

                <div class="pago-articulo-total">
                  <div class="text-caption text-medium-emphasis">
                    Total
                  </div>

                  <strong>
                    {{
                      dinero(
                          articulo.cantidad *
                          articulo.precio
                      )
                    }}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <!-- TOTALES -->

          <div class="pago-resumen">
            <div class="pago-total-fila">
              <span>Subtotal</span>

              <strong>
                {{ dinero(subtotal) }}
              </strong>
            </div>

            <div class="pago-total-fila">
              <span>Descuentos</span>

              <strong class="text-success">
                -{{ dinero(descuento) }}
              </strong>
            </div>

            <div class="pago-total-fila">
              <span>Impuestos incluidos</span>

              <strong v-if="impuestosAplicados !== null">
                {{ dinero(impuestosAplicados ?? 0) }}
              </strong>

              <span
                  v-else
                  class="text-medium-emphasis"
              >
                Pendientes
              </span>
            </div>

            <v-divider class="my-3" />

            <div class="pago-total-fila pago-total-principal">
              <span>
                {{
                  totalFinal === null
                      ? 'Total del carrito'
                      : 'Total a pagar'
                }}
              </span>

              <strong>
                {{ dinero(totalFinal ?? total) }}
              </strong>
            </div>
          </div>
        </template>

        <!-- ==================================
             PASO 3: PAGO
        =================================== -->

        <template v-else-if="paso === 3">
          <div class="seccion-encabezado">
            <v-avatar
                color="primary"
                variant="tonal"
                size="46"
            >
              <v-icon
                  icon="mdi-wallet-outline"
                  size="27"
              />
            </v-avatar>

            <div>
              <div class="seccion-titulo">
                Pago de la compra
              </div>

              <div class="text-caption text-medium-emphasis">
                Seleccione cómo pagará el cliente.
              </div>
            </div>
          </div>

          <!-- TOTAL GENERAL -->

          <div class="pago-monto">
            <div class="text-caption text-medium-emphasis">
              TOTAL A PAGAR
            </div>

            <div class="pago-monto-valor">
              {{ dinero(totalFinal ?? 0) }}
            </div>

            <div class="text-caption text-medium-emphasis mt-1">
              {{ clienteNombre }}
            </div>
          </div>

          <!-- PESTAÑAS -->

          <v-tabs
              v-model="pestanaPago"
              color="primary"
              grow
              class="pago-tabs mb-5"
              :disabled="procesando"
          >
            <v-tab
                value="directo"
                class="pago-tab"
            >
              <v-icon
                  icon="mdi-cash-multiple"
                  start
              />

              Pago en el momento
            </v-tab>

            <v-tab
                value="notas_credito"
                class="pago-tab"
            >
              <v-icon
                  icon="mdi-file-document-outline"
                  start
              />

              Notas de crédito
            </v-tab>
          </v-tabs>

          <!-- ==================================
               TAB 1: PAGO EN EL MOMENTO
          =================================== -->

          <template v-if="pestanaPago === 'directo'">
            <v-card
                variant="outlined"
                rounded="lg"
            >
              <v-card-text>
                <div class="bloque-titulo mb-4">
                  Datos del pago
                </div>

                <!-- ERROR FORMAS DE PAGO -->

                <v-alert
                    v-if="errorFormasPago"
                    type="error"
                    variant="tonal"
                    density="compact"
                    class="mb-4"
                >
                  {{ errorFormasPago }}

                  <div class="mt-2">
                    <v-btn
                        size="small"
                        variant="outlined"
                        prepend-icon="mdi-refresh"
                        :loading="cargandoFormasPago"
                        @click="cargarFormasPago"
                    >
                      Reintentar
                    </v-btn>
                  </div>
                </v-alert>

                <!-- SELECTOR DE FORMAS DE PAGO -->

                <v-select
                    v-model="formaPagoId"
                    :items="opcionesFormasPago"
                    item-title="nombre"
                    item-value="id"
                    label="Forma de pago"
                    placeholder="Seleccione la forma de pago"
                    prepend-inner-icon="mdi-credit-card-outline"
                    variant="outlined"
                    density="comfortable"
                    :loading="cargandoFormasPago"
                    :disabled="
                    cargandoFormasPago ||
                    procesando ||
                    modalConfirmacionPos
                  "
                    no-data-text="No hay formas de pago disponibles"
                    hide-details
                    class="mb-4"
                />

                <!-- TOTAL NO EDITABLE -->

                <v-text-field
                    :model-value="
                    dinero(totalFinal ?? 0)
                  "
                    label="Total de la compra"
                    prepend-inner-icon="mdi-cash"
                    append-inner-icon="mdi-lock-outline"
                    variant="outlined"
                    density="comfortable"
                    disabled
                    hide-details
                    class="mb-4"
                />

                <!-- ==================================
                     EFECTIVO
                =================================== -->

                <template v-if="formaPagoEsEfectivo">
                  <v-text-field
                      v-model="efectivoRecibido"
                      label="Efectivo recibido"
                      type="number"
                      min="0"
                      step="0.01"
                      prefix="L"
                      inputmode="decimal"
                      prepend-inner-icon="mdi-cash-multiple"
                      variant="outlined"
                      density="comfortable"
                      :disabled="procesando"
                      hide-details
                  />

                  <div class="d-flex justify-end mt-2 mb-4">
                    <v-btn
                        size="small"
                        variant="tonal"
                        color="primary"
                        :disabled="procesando"
                        @click="colocarMontoExacto"
                    >
                      Monto exacto
                    </v-btn>
                  </div>

                  <!-- CAMBIO -->

                  <div
                      class="cambio-card"
                      :class="{
                      'cambio-insuficiente':
                        efectivoFaltante > 0,
                    }"
                  >
                    <div class="d-flex align-center ga-2">
                      <v-icon
                          :icon="
                          efectivoFaltante > 0
                            ? 'mdi-alert-circle-outline'
                            : 'mdi-cash-check'
                        "
                          size="25"
                      />

                      <div>
                        <div class="text-caption">
                          {{
                            efectivoFaltante > 0
                                ? 'Efectivo faltante'
                                : 'Cambio a entregar'
                          }}
                        </div>

                        <div class="cambio-valor">
                          {{
                            dinero(
                                efectivoFaltante > 0
                                    ? efectivoFaltante
                                    : cambio
                            )
                          }}
                        </div>
                      </div>
                    </div>
                  </div>
                </template>

                <!-- ==================================
                     PAGO POS
                =================================== -->

                <template v-if="formaPagoEsPos">
                  <v-alert
                      v-if="posConfirmado"
                      type="success"
                      variant="tonal"
                      rounded="lg"
                      class="mb-4"
                  >
                    <div class="font-weight-bold">
                      Referencia POS confirmada
                    </div>

                    <div class="mt-1">
                      Forma de pago:
                      {{ formaPagoSeleccionada?.nombre }}
                    </div>

                    <div class="mt-1">
                      Referencia:
                      #{{ referenciaPosConfirmada }}
                    </div>

                    <div class="text-caption mt-2">
                      El registro de la compra aún
                      está pendiente.
                    </div>
                  </v-alert>

                  <v-alert
                      v-else
                      type="warning"
                      variant="tonal"
                      rounded="lg"
                      class="mb-4"
                  >
                    Debe completar el procedimiento
                    POS y confirmar la referencia
                    del comprobante.
                  </v-alert>

                  <v-btn
                      v-if="!posConfirmado"
                      block
                      color="primary"
                      variant="tonal"
                      prepend-icon="mdi-credit-card-check-outline"
                      class="mb-4"
                      :disabled="procesando"
                      @click="abrirConfirmacionPos"
                  >
                    Confirmar pago POS
                  </v-btn>
                </template>

                <!-- OBSERVACIÓN -->

                <v-textarea
                    v-model="observacion"
                    label="Observación"
                    placeholder="Observación del pago"
                    variant="outlined"
                    density="comfortable"
                    rows="3"
                    auto-grow
                    :disabled="
                    formaPagoEsPos ||
                    procesando
                  "
                    :append-inner-icon="
                    formaPagoEsPos
                      ? 'mdi-lock-outline'
                      : undefined
                  "
                    hide-details
                    class="mt-4"
                />
              </v-card-text>
            </v-card>
          </template>

          <!-- ==================================
               TAB 2: NOTAS DE CRÉDITO
          =================================== -->

          <template v-else>
            <div class="notas-cabecera">
              <div>
                <div class="bloque-titulo">
                  Notas de crédito disponibles
                </div>

                <div class="text-caption text-medium-emphasis">
                  Notas de crédito pendientes de aplicar.
                </div>
              </div>

              <v-btn
                  icon="mdi-refresh"
                  size="small"
                  variant="tonal"
                  color="primary"
                  :loading="cargandoNotasCredito"
                  :disabled="procesando"
                  aria-label="Recargar anticipos"
                  @click="cargarNotasCredito"
              />
            </div>

            <!-- CARGANDO -->

            <div
                v-if="cargandoNotasCredito"
                class="notas-cargando"
            >
              <v-progress-circular
                  indeterminate
                  color="primary"
                  size="40"
              />

              <div class="mt-4 font-weight-medium">
                Consultando notas de crédito del cliente...
              </div>
            </div>

            <!-- ERROR -->

            <v-alert
                v-else-if="errorNotasCredito"
                type="warning"
                variant="tonal"
                class="mt-4"
            >
              {{ errorNotasCredito }}
            </v-alert>

            <!-- SIN NOTAS -->

            <v-alert
                v-else-if="
                notasConsultadas &&
                notasCredito.length === 0
              "
                type="info"
                variant="tonal"
                class="mt-4"
            >
              El cliente no tiene notas de crédito
              disponibles para esta compra.
            </v-alert>

            <!-- LISTADO DE NOTAS -->

            <template v-else-if="notasCredito.length">
              <v-card
                  color="primary"
                  variant="tonal"
                  rounded="lg"
                  class="mb-4"
              >
                <v-card-text>
                  <div class="text-caption">
                    Saldo total disponible
                  </div>

                  <div class="notas-monto-principal">
                    {{ dinero(totalNotasDisponibles) }}
                  </div>

                  <div class="text-caption mt-1">
                    {{ notasCredito.length }}
                    notas de crédito disponibles
                  </div>
                </v-card-text>
              </v-card>

              <div class="d-flex justify-space-between align-center mb-3">
                <span class="font-weight-bold text-body-2">
                  Seleccione las notas a utilizar
                </span>

                <v-btn
                    size="small"
                    variant="text"
                    color="primary"
                    :disabled="procesando"
                    @click="seleccionarTodasNotas"
                >
                  {{
                    todasNotasSeleccionadas
                        ? 'Deseleccionar'
                        : 'Seleccionar todas'
                  }}
                </v-btn>
              </div>

              <div class="notas-listado">
                <div
                    v-for="nota in notasCredito"
                    :key="nota.slug"
                    class="nota-card"
                    :class="{
                    'nota-seleccionada':
                      notasSeleccionadas.includes(
                        nota.slug
                      ),
                  }"
                >
                  <v-checkbox
                      v-model="notasSeleccionadas"
                      :value="nota.slug"
                      color="primary"
                      density="compact"
                      hide-details
                      :disabled="procesando"
                      class="nota-checkbox"
                  />

                  <div class="nota-informacion">
                    <div class="nota-codigo">
                      {{ nota.codigo || nota.slug }}
                    </div>

                    <div class="text-caption text-medium-emphasis">
                      Fecha: {{ nota.fecha || 'Sin fecha' }}
                    </div>

                    <div
                        v-if="nota.concepto"
                        class="text-caption mt-1"
                    >
                      {{ nota.concepto }}
                    </div>

                    <v-chip
                        size="x-small"
                        color="success"
                        variant="tonal"
                        class="mt-2"
                    >
                      Pendiente de aplicar
                    </v-chip>
                  </div>

                  <div class="nota-saldo">
                    <div class="text-caption text-medium-emphasis">
                      Disponible
                    </div>

                    <strong>
                      {{
                        dinero(
                            Number(nota.saldo_disponible)
                        )
                      }}
                    </strong>
                  </div>
                </div>
              </div>

              <!-- RESUMEN DE ANTICIPOS -->

              <div class="pago-resumen">
                <div class="pago-total-fila">
                  <span>Total de la compra</span>

                  <strong>
                    {{ dinero(totalFinal ?? 0) }}
                  </strong>
                </div>

                <div class="pago-total-fila">
                  <span>Notas seleccionadas (saldo total)</span>

                  <strong class="text-primary">
                    {{
                      dinero(totalNotasSeleccionadas)
                    }}
                  </strong>
                </div>

                <div class="pago-total-fila">
                  <span>Cantidad de notas seleccionadas</span>

                  <strong>
                    {{ notasSeleccionadas.length }}
                  </strong>
                </div>

                <v-divider class="my-3" />

                <div class="pago-total-fila">
                  <span>Saldo faltante</span>

                  <strong
                      :class="
                      saldoFaltanteNotas > 0
                        ? 'text-error'
                        : 'text-success'
                    "
                  >
                    {{ dinero(saldoFaltanteNotas) }}
                  </strong>
                </div>

                <div class="pago-total-fila">
                  <span>Saldo a favor sin aplicar</span>

                  <strong>
                    {{ dinero(saldoRestanteNotas) }}
                  </strong>
                </div>
              </div>

              <v-alert
                  v-if="notasSeleccionadas.length > 0 && saldoFaltanteNotas > 0"
                  type="warning"
                  variant="tonal"
                  density="compact"
                  class="mt-4"
              >
                Selecciona más notas de crédito para cubrir la totalidad de la compra.
              </v-alert>

              <v-alert
                  v-else-if="notasSeleccionadas.length > 0 && saldoFaltanteNotas === 0"
                  type="success"
                  variant="tonal"
                  density="compact"
                  class="mt-4"
              >
                Las notas seleccionadas cubren el total de la compra.
              </v-alert>

              <v-alert v-if="saldoRestanteNotas > 0 && saldoFaltanteNotas === 0" type="info" variant="tonal" density="compact" class="mt-3">
                La compra se cubrirá completamente. Quedarán {{ dinero(saldoRestanteNotas) }} sin utilizar de las notas seleccionadas.
                <div v-if="ultimaNotaSeleccionada && saldoUltimaNota > 0" class="mt-1">
                  La última nota aplicada ({{ ultimaNotaSeleccionada.codigo || ultimaNotaSeleccionada.slug }}) conservará {{ dinero(saldoUltimaNota) }} de saldo a favor.
                </div>
              </v-alert>

              <v-textarea
                  v-model="observacionNotasCredito"
                  label="Observación"
                  placeholder="Observaciones de la aplicación de notas de crédito"
                  variant="outlined"
                  density="comfortable"
                  rows="3"
                  hide-details
                  auto-grow
                  :disabled="procesando"
                  class="mt-4"
              />
            </template>
          </template>

          <!-- ERROR GENERAL DE PAGO -->

          <v-alert
              v-if="errorPago"
              type="error"
              variant="tonal"
              class="mt-4"
          >
            {{ errorPago }}
          </v-alert>

          <!-- INTEGRACIÓN PENDIENTE -->

          <v-alert
              v-if="!procesarCompra"
              type="info"
              variant="tonal"
              density="compact"
              class="mt-4"
          >
            El procesamiento definitivo de ventas
            todavía no está conectado al servidor.
          </v-alert>
        </template>

        <!-- ==================================
             PASO 4: FACTURACIÓN Y ENTREGA
        =================================== -->

        <template v-else-if="paso === 4">
          <div class="entrega-encabezado">
            <v-avatar color="success" variant="tonal" size="76">
              <v-icon icon="mdi-check-decagram-outline" size="44" />
            </v-avatar>
            <h2 class="mt-4">¡Venta registrada correctamente!</h2>
            <p class="text-medium-emphasis mt-2">La factura y la orden de entrega se han registrado correctamente.</p>
          </div>

          <div class="pago-resumen mt-0 mb-5">
            <div class="pago-total-fila"><span>Factura</span><strong>{{ codigoFactura || 'Registrada' }}</strong></div>
            <div class="pago-total-fila"><span>Venta</span><strong>{{ codigoVenta || 'Registrada' }}</strong></div>
            <div class="pago-total-fila"><span>Cliente</span><strong>{{ resumenVenta.cliente }}</strong></div>
            <div class="pago-total-fila"><span>Artículos</span><strong>{{ resumenVenta.cantidad }}</strong></div>
            <v-divider class="my-3" />
            <div class="pago-total-fila pago-total-principal"><span>Total pagado</span><strong>{{ dinero(resumenVenta.total) }}</strong></div>
          </div>

          <div class="seccion-encabezado mb-3">
            <v-avatar color="primary" variant="tonal" size="42"><v-icon icon="mdi-printer-outline" /></v-avatar>
            <div>
              <div class="seccion-titulo">¿Cómo desea imprimir la factura?</div>
              <div class="text-caption text-medium-emphasis">Seleccione el formato de impresión.</div>
            </div>
          </div>
          <v-radio-group v-model="formatoFactura" :disabled="imprimiendoFactura" hide-details class="mb-3">
            <v-row dense>
              <v-col v-for="opcion in [{ valor: 'CARTA', nombre: 'Tamaño carta', detalle: '8.5 × 11 pulgadas', icono: 'mdi-file-document-outline' }, { valor: 'TICKET', nombre: 'Ticket', detalle: 'Impresora térmica', icono: 'mdi-receipt-text-outline' }]" :key="opcion.valor" cols="6">
                <v-card variant="outlined" rounded="lg" class="formato-factura" :class="{ 'formato-factura-activo': formatoFactura === opcion.valor }" :disabled="imprimiendoFactura || opcion.valor === 'CARTA'" @click="opcion.valor === 'TICKET' && (formatoFactura = 'TICKET')">
                  <v-card-text class="text-center">
                    <v-icon :icon="opcion.icono" size="42" color="primary" />
                    <div class="font-weight-bold mt-2">{{ opcion.nombre }}</div>
                    <div class="text-caption text-medium-emphasis">{{ opcion.detalle }}</div>
                    <v-radio :value="opcion.valor" :disabled="opcion.valor === 'CARTA' || imprimiendoFactura" color="primary" class="d-flex justify-center mt-2" />
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-radio-group>
          <v-btn block color="primary" variant="flat" prepend-icon="mdi-printer-outline" class="mb-3" :loading="imprimiendoFactura" :disabled="imprimiendoFactura" @click="imprimirFacturaRegistrada">Imprimir factura</v-btn>
          <v-btn v-if="codigoReciboDxc" block color="primary" variant="outlined" prepend-icon="mdi-receipt-text-outline" class="mb-3" :loading="imprimiendoReciboDxc" @click="imprimirReciboDxcRegistrado">Imprimir recibo DXC</v-btn>
          <v-alert v-if="errorImpresion" type="error" variant="tonal" density="compact" class="mb-3">{{ errorImpresion }}</v-alert>
          <v-divider class="my-5" />
          <v-alert type="success" variant="tonal" rounded="lg" icon="mdi-truck-check-outline" class="mb-4">
            <div class="font-weight-bold mb-2">Orden de entrega registrada</div>
            Usted ha sido asignada automáticamente como responsable de la orden de entrega de esta venta. Deberá coordinar la entrega de los artículos al cliente.
          </v-alert>
          <v-alert type="warning" variant="tonal" rounded="lg">
            <div class="font-weight-bold mb-2">Cambio de responsable</div>
            Si necesita asignar la orden de entrega a otro colaborador, deberá solicitar el cambio al encargado de Logística.
          </v-alert>
        </template>
      </div>

      <v-divider />

      <!-- ==================================
           BOTONES INFERIORES
      =================================== -->

      <div class="pago-pie">
        <v-btn
            v-if="paso < 4"
            variant="outlined"
            prepend-icon="mdi-arrow-left"
            class="pago-boton"
            :disabled="procesando"
            @click="
            paso === 1
              ? cerrar()
              : anterior()
          "
        >
          {{
            paso === 1
                ? 'Volver al carrito'
                : 'Anterior'
          }}
        </v-btn>

        <!-- PASO 1 -->

        <v-btn
            v-if="paso === 1"
            color="primary"
            variant="flat"
            append-icon="mdi-arrow-right"
            class="pago-boton"
            :loading="cargandoImpuestos"
            :disabled="cargandoImpuestos"
            @click="siguiente"
        >
          Entendido, continuar
        </v-btn>

        <!-- PASO 2 -->

        <v-btn
            v-else-if="paso === 2"
            color="primary"
            variant="flat"
            append-icon="mdi-arrow-right"
            class="pago-boton"
            :disabled="!totalValido"
            @click="siguiente"
        >
          Continuar a pago
        </v-btn>

        <!-- PASO 3 -->

        <v-btn
            v-else-if="paso === 3"
            color="success"
            variant="flat"
            prepend-icon="mdi-cash-register"
            class="pago-boton"
            :loading="procesando"
            :disabled="!puedeProcesarPago"
            @click="procesarPago"
        >
          {{
            pestanaPago === 'directo'
                ? 'Procesar pago'
                : 'Procesar compra'
          }}
        </v-btn>

        <!-- PASO 4 -->

        <v-btn
            v-else-if="paso === 4"
            color="success"
            variant="flat"
            prepend-icon="mdi-check"
            class="pago-boton flex-grow-1"
            :disabled="
            !compraProcesada ||
            imprimiendoFactura
          "
            @click="finalizarVenta"
        >
          Finalizar venta
        </v-btn>
      </div>
    </v-card>

    <!-- ==================================
         MODAL POS EXISTENTE
         REUTILIZADO DE POSTEAR CUENTAS
    =================================== -->

    <CajaConfirmacionPosModal
        v-model="modalConfirmacionPos"
        :forma-pago="formaPagoSeleccionada"
        :monto="totalFinal"
        @confirmar="confirmarReferenciaPos"
        @cambiar-efectivo="cambiarAEfectivo"
        @cerrar-error="cerrarPosPorError"
    />
  </v-dialog>
</template>

<style scoped>
/* ==========================================
   PANEL PRINCIPAL
========================================== */

.pago-panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
  height: 100dvh;
  min-height: 0;
  margin: 0;
  overflow: hidden;
  border-radius: 0 !important;
  background: rgb(var(--v-theme-surface));
}

/* ==========================================
   ENCABEZADO
========================================== */

.pago-cabecera {
  padding: 20px;
  flex-shrink: 0;
}

.pago-cabecera-contenido {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pago-cabecera-texto {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.pago-titulo {
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.4;
}

/* ==========================================
   INDICADORES DE PASOS
========================================== */

.pago-pasos {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  padding: 20px 16px;
  flex-shrink: 0;
}

.pago-paso {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), .5);
  font-size: .8rem;
  font-weight: 600;
}

.pago-paso:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 16px;
  left: calc(50% + 23px);
  width: calc(100% - 38px);
  height: 2px;
  background: rgba(var(--v-border-color), .15);
}

.pago-paso-completo::after {
  background: rgb(var(--v-theme-success)) !important;
}

.pago-paso-circulo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: .85rem;
}

.pago-paso-activo {
  color: rgb(var(--v-theme-primary));
}

.pago-paso-activo .pago-paso-circulo {
  color: white;
  background: rgb(var(--v-theme-primary));
  border-color: rgb(var(--v-theme-primary));
}

.pago-paso-completo {
  color: rgb(var(--v-theme-success));
}

.pago-paso-completo .pago-paso-circulo {
  color: white;
  background: rgb(var(--v-theme-success));
  border-color: rgb(var(--v-theme-success));
}

/* ==========================================
   CONTENIDO
========================================== */

.pago-contenido {
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 24px;
  overscroll-behavior: contain;
}

/* ==========================================
   SERIES
========================================== */

.series-encabezado {
  padding: 16px 0 24px;
  text-align: center;
}

.series-titulo {
  font-size: 1.35rem;
  font-weight: 750;
  margin-top: 18px;
}

.series-subtitulo {
  margin-top: 8px;
  font-size: .9rem;
  color: rgba(var(--v-theme-on-surface), .6);
}

.series-seccion-titulo {
  font-size: .95rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.series-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.series-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px;
  border-radius: 10px;
  border: 1px solid rgba(var(--v-border-color), .16);
  background: rgba(var(--v-theme-primary), .035);
  font-size: .84rem;
  font-weight: 600;
}

.series-item span {
  overflow-wrap: anywhere;
}

.series-item :deep(.v-avatar) {
  flex-shrink: 0;
}

.series-beneficios {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.series-beneficio {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: .88rem;
  line-height: 1.5;
}

.series-beneficio :deep(.v-icon) {
  flex-shrink: 0;
}

/* ==========================================
   ENCABEZADOS
========================================== */

.seccion-encabezado {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.seccion-titulo {
  font-size: 1.1rem;
  font-weight: 700;
}

.bloque-titulo {
  font-size: .95rem;
  font-weight: 750;
}

/* ==========================================
   CLIENTE
========================================== */

.pago-cliente {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid rgba(var(--v-theme-primary), .12);
  background: rgba(var(--v-theme-primary), .055);
}

.pago-cliente-info {
  min-width: 0;
  overflow-wrap: anywhere;
}

/* ==========================================
   ARTÍCULOS
========================================== */

.pago-articulos-cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.pago-articulos {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pago-articulo {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px;
  border: 1px solid rgba(var(--v-border-color), .18);
  border-radius: 12px;
}

.pago-articulo-superior {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.pago-articulo-superior :deep(.v-avatar) {
  flex-shrink: 0;
}

.pago-articulo-info {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.pago-articulo-nombre {
  font-size: .93rem;
  font-weight: 700;
}

.pago-articulo-inferior {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(var(--v-border-color), .12);
  font-size: .85rem;
}

.pago-articulo-total {
  flex-shrink: 0;
  text-align: right;
  white-space: nowrap;
}

.pago-articulo-total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1rem;
}

/* ==========================================
   RESUMEN
========================================== */

.pago-resumen {
  padding: 16px;
  margin-top: 20px;
  border-radius: 12px;
  border: 1px solid rgba(var(--v-border-color), .16);
  background: rgba(var(--v-theme-on-surface), .02);
}

.pago-total-fila {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 12px 0;
  font-size: .9rem;
}

.pago-total-fila span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.pago-total-fila strong {
  text-align: right;
}

.pago-total-fila:first-child {
  margin-top: 0;
}

.pago-total-fila:last-child {
  margin-bottom: 0;
}

.pago-total-principal {
  color: rgb(var(--v-theme-primary));
  font-size: 1.12rem;
  font-weight: 750;
}

.pago-total-principal strong {
  flex-shrink: 0;
  white-space: nowrap;
}

/* ==========================================
   MONTO A PAGAR
========================================== */

.pago-monto {
  padding: 22px;
  margin-bottom: 22px;
  border-radius: 12px;
  text-align: center;
  background: rgba(var(--v-theme-primary), .06);
}

.pago-monto-valor {
  margin-top: 5px;
  font-size: 2rem;
  font-weight: 800;
  color: rgb(var(--v-theme-primary));
}

/* ==========================================
   PESTAÑAS
========================================== */

.pago-tabs {
  border-radius: 10px;
  background: rgba(var(--v-theme-primary), .055);
}

.pago-tab {
  min-width: 0 !important;
  font-size: .84rem;
  text-transform: none;
  font-weight: 650;
  letter-spacing: 0;
}

.pago-tab :deep(.v-btn__content) {
  white-space: normal;
}

/* ==========================================
   CAMBIO EN EFECTIVO
========================================== */

.cambio-card {
  padding: 18px;
  border-radius: 12px;
  background: rgba(var(--v-theme-success), .09);
  color: rgb(var(--v-theme-success));
  border: 1px solid rgba(var(--v-theme-success), .16);
}

.cambio-insuficiente {
  background: rgba(var(--v-theme-error), .07);
  color: rgb(var(--v-theme-error));
  border-color: rgba(var(--v-theme-error), .16);
}

.cambio-valor {
  font-size: 1.65rem;
  font-weight: 800;
  line-height: 1.3;
}

/* ==========================================
   NOTAS DE CRÉDITO
========================================== */

.notas-cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.notas-cargando {
  padding: 35px 15px;
  text-align: center;
}

.notas-monto-principal {
  font-size: 1.75rem;
  font-weight: 800;
}

.notas-listado {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nota-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  min-width: 0;
  border: 1px solid rgba(var(--v-border-color), .2);
  border-radius: 12px;
  transition:
      background .15s ease,
      border-color .15s ease;
}

.nota-seleccionada {
  border-color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .055);
}

.nota-checkbox {
  flex: 0 0 auto;
}

.nota-informacion {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.nota-codigo {
  font-size: .95rem;
  font-weight: 750;
}

.nota-saldo {
  flex-shrink: 0;
  text-align: right;
  white-space: nowrap;
}

.nota-saldo strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1rem;
}

/* ==========================================
   ENTREGA
========================================== */

.entrega-encabezado {
  text-align: center;
  padding: 20px 0;
}

.entrega-encabezado h2 {
  font-size: 1.25rem;
  font-weight: 700;
}

/* ==========================================
   BOTONES INFERIORES
========================================== */

.pago-pie {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  gap: 12px;
  padding: 18px;
  padding-bottom: calc(
      18px + env(safe-area-inset-bottom, 0px)
  );
  background: rgb(var(--v-theme-surface));
}

.pago-boton {
  min-height: 44px;
  letter-spacing: .2px;
  text-transform: none;
  font-weight: 600;
}

.pago-pie :deep(.v-btn__content) {
  white-space: normal;
}

/* ==========================================
   TABLET
========================================== */

@media (min-width: 768px) and (max-width: 1280px) {
  .pago-contenido {
    padding: 18px;
  }

  .pago-pie {
    flex-wrap: wrap;
  }

  .pago-boton {
    flex: 1;
  }

  .series-item {
    padding: 12px;
    gap: 8px;
  }
}

/* ==========================================
   CELULAR
========================================== */

@media (max-width: 767px) {
  .pago-cabecera {
    padding: 14px;
  }

  .pago-titulo {
    font-size: 1rem;
  }

  .pago-pasos {
    padding: 14px 8px;
    gap: 4px;
  }

  .pago-paso {
    font-size: .72rem;
    gap: 6px;
  }

  .pago-paso-circulo {
    width: 30px;
    height: 30px;
  }

  .pago-paso:not(:last-child)::after {
    top: 14px;
    left: calc(50% + 20px);
    width: calc(100% - 36px);
  }

  .pago-contenido {
    padding: 14px;
  }

  .series-titulo {
    font-size: 1.15rem;
  }

  .series-encabezado {
    padding-top: 8px;
  }

  .series-grid {
    gap: 8px;
  }

  .series-item {
    flex-direction: column;
    justify-content: center;
    text-align: center;
    gap: 8px;
    padding: 12px 8px;
    min-height: 100px;
    font-size: .8rem;
  }

  .series-beneficio {
    font-size: .84rem;
  }

  .pago-cliente {
    padding: 12px;
  }

  .pago-articulo {
    padding: 12px;
  }

  .pago-articulo-nombre {
    font-size: .85rem;
  }

  .pago-resumen {
    padding: 12px;
  }

  .pago-total-principal {
    font-size: 1rem;
  }

  .pago-monto-valor {
    font-size: 1.75rem;
  }

  .pago-tab {
    font-size: .72rem;
    padding: 0 8px;
  }

  .pago-tab :deep(.v-icon) {
    font-size: 17px;
    margin-inline-end: 5px;
  }

  .nota-card {
    gap: 4px;
    padding: 10px 6px;
  }

  .nota-codigo {
    font-size: .84rem;
  }

  .nota-saldo strong {
    font-size: .86rem;
  }

  .cambio-valor {
    font-size: 1.4rem;
  }

  .pago-pie {
    flex-direction: column-reverse;
    align-items: stretch;
    gap: 8px;
    padding: 12px;
    padding-bottom: calc(
        12px + env(safe-area-inset-bottom, 0px)
    );
  }

  .pago-pie :deep(.v-btn) {
    width: 100%;
  }
}
.formato-factura {
  cursor: pointer;
  height: 100%;
  transition: border-color .2s ease, background .2s ease;
}

.formato-factura-activo {
  border-color: rgb(var(--v-theme-primary)) !important;
  background: rgba(var(--v-theme-primary), .055);
}

</style>

<style>
/* ==========================================
   DRAWER LATERAL MEDIANTE V-DIALOG
========================================== */

.v-overlay__content.pago-dialogo {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: auto !important;

  display: flex !important;
  flex-direction: column !important;

  width: 50vw !important;
  max-width: 50vw !important;

  height: 100dvh !important;
  max-height: 100dvh !important;

  padding: 0 !important;
  margin: 0 !important;

  border-radius: 0 !important;
  overflow: hidden !important;
}

/* TABLET */

@media (min-width: 768px) and (max-width: 1280px) {
  .v-overlay__content.pago-dialogo {
    width: 60vw !important;
    max-width: 60vw !important;
  }
}

/* CELULAR */

@media (max-width: 767px) {
  .v-overlay__content.pago-dialogo {
    width: 100vw !important;
    max-width: 100vw !important;
  }
}

/* ANIMACIÓN LATERAL */

.pago-lateral-transition-enter-active,
.pago-lateral-transition-leave-active {
  transition:
      transform .28s ease,
      opacity .28s ease !important;
}

.pago-lateral-transition-enter-from,
.pago-lateral-transition-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

.pago-lateral-transition-enter-to,
.pago-lateral-transition-leave-from {
  transform: translateX(0);
  opacity: 1;
}
</style>
