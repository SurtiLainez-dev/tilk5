<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'

import { useVentaContado } from '@app/composables/caja/venta-contado/useVentaContado'
import { useVentaContadoCarritos } from '@app/composables/caja/venta-contado/useVentaContadoCarritos'
import { CajaVentaContadoCarritosService } from '@app/services/caja/venta-contado/caja-venta-contado-carritos.service'
import { CajaVentaContadoImpuestosService } from '@app/services/caja/venta-contado/caja-venta-contado-impuestos.service'
import { useCaja } from '@app/composables/caja/useCaja'
import { useCajaVentaContadoArticulosService } from '@app/services/caja/venta-contado/caja-venta-contado-articulos.service'
import { CajaVentaContadoProcesarService } from '@app/services/caja/venta-contado/caja-venta-contado-procesar.service'

import VentaContadoHeader from '@app/components/caja/sesion/venta-contado/VentaContadoHeader.vue'
import VentaContadoCarritoEstado from '@app/components/caja/sesion/venta-contado/VentaContadoCarritoEstado.vue'
import CarritoTabla from '@app/components/caja/sesion/venta-contado/CarritoTabla.vue'
import CarritoResumen from '@app/components/caja/sesion/venta-contado/CarritoResumen.vue'

import DrawerBuscarCliente from '@app/components/caja/sesion/venta-contado/drawers/DrawerBuscarCliente.vue'
import DrawerBuscarCarrito from '@app/components/caja/sesion/venta-contado/drawers/DrawerBuscarCarrito.vue'
import DrawerPrecioArticulo from '@app/components/caja/sesion/venta-contado/drawers/DrawerPrecioArticulo.vue'
import DrawerAgregarArticulo from '@app/components/caja/sesion/venta-contado/drawers/DrawerAgregarArticulo.vue'
import DrawerPagar from '@app/components/caja/sesion/venta-contado/drawers/DrawerPagar.vue'
import DrawerVincularMotocicleta from '@app/components/caja/sesion/venta-contado/drawers/DrawerVincularMotocicleta.vue'

import type { VentaContadoLinea } from '@apptypes/response/caja/venta-contado.types'

import type {
  VentaContadoCarritoAbierto,
  VentaContadoCarritoDetalle,
} from '@app/services/caja/venta-contado/caja-venta-contado-carritos.service'

import type {
  ArticuloDisponible,
  TipoArticuloDisponible,
} from '@app/services/caja/venta-contado/caja-venta-contado-articulos.service'

import type {
  SolicitudPagoVentaContado,
  ResultadoVentaContado,
} from '@app/services/caja/venta-contado/caja-venta-contado-procesar.service'

interface PrecioArticuloAplicado {
  articuloSlug: string
  precioContado: number
  precioFinal: number
  descuentoPorcentaje: number
  planSlug: string | null
}

type LineaEditable = VentaContadoLinea & {
  tk2PrecioId?: string | null
  tipoArticulo?: TipoArticuloDisponible
  cantidadDisponible?: number
  esMotocicleta?: boolean
  tieneSerie?: boolean
  requiereVinculacion?: boolean
  remisionArticulo?: unknown | null
  regalias?: unknown[]
  tipoLinea?: string
  esRegalia?: boolean
  lineaId?: string
  seriesManuales?: string[]
  capturaSerie?: boolean
}

interface LineaGuardar {
  articulo_slug: string
  tk2_precio_id: string
  cantidad: number
  plan_slug: string | null
}

const {
  clienteSeleccionado,
  drawerBuscarCliente,
  cerrarBuscarCliente,
} = useVentaContado()

const {
  carritosAbiertos,
  buscandoCarritos,
  cargandoCarrito,
  errorCarritos,
  buscarCarritos,
  cargarCarrito,
  limpiarCarritos,
} = useVentaContadoCarritos()

const servicioArticulos = useCajaVentaContadoArticulosService()
const servicioCarritos = CajaVentaContadoCarritosService()
const servicioImpuestos = CajaVentaContadoImpuestosService()
const servicioProcesar = CajaVentaContadoProcesarService()

const { obtenerTokenCaja } = useCaja()

const registrandoVenta = ref(false)
const ventaRegistrada = ref<ResultadoVentaContado | null>(null)
const operacionVentaId = ref<string | null>(null)
const impuestosVenta = ref<number | null>(null)

const guardandoCarrito = ref(false)
const preparandoPago = ref(false)

const mensajeGuardado = ref<string | null>(null)
const errorVenta = ref<string | null>(null)

const nombreCarrito = ref('')
const slugCarrito = ref<string | null>(null)
const carritoModificado = ref(false)
const carritoExistente = ref(false)
const carritoCodigo = ref<string | null>(null)

const articulos = ref<LineaEditable[]>([])

const drawerBuscarCarrito = ref(false)
const drawerAgregarArticulo = ref(false)
const drawerPrecio = ref(false)
const drawerPagar = ref(false)
const drawerMotocicleta = ref(false)
const claveMotocicleta = ref<string | null>(null)

const claveArticuloPrecio = ref<string | null>(null)
const dialogoLimpiar = ref(false)

const articulosDisponibles = ref<ArticuloDisponible[]>([])
const cargandoArticulos = ref(false)
const inventarioCargado = ref(false)
const errorInventario = ref<string | null>(null)

let versionCarga = 0
let desmontado = false

// ==========================================
// UTILIDADES
// ==========================================

function numero(valor: unknown): number {
  const resultado = Number(valor)
  return Number.isFinite(resultado) ? resultado : 0
}

function redondear(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}

// ==========================================
// DATOS CALCULADOS
// ==========================================

const totalDisponibles = computed(() => articulosDisponibles.value.length)

const totalSeries = computed(() =>
    articulosDisponibles.value.filter(articulo => articulo.tipo === 'SERIE').length,
)

const totalInventario = computed(() =>
    articulosDisponibles.value.filter(articulo => articulo.tipo === 'INVENTARIO').length,
)

const articuloParaPrecio = computed(() => {
  if (!claveArticuloPrecio.value) return null
  return articulos.value.find(articulo => articulo.clave === claveArticuloPrecio.value) ?? null
})

const articuloParaMotocicleta = computed(() =>
    articulos.value.find(item => item.clave === claveMotocicleta.value) ?? null,
)

const cantidadArticulos = computed(() =>
    articulos.value.reduce((acumulado, articulo) => acumulado + numero(articulo.cantidad), 0),
)

const subtotal = computed(() =>
    redondear(
        articulos.value.reduce((acumulado, articulo) => {
          const cantidad = numero(articulo.cantidad)

          const precioBase = articulo.precioContado !== undefined
              ? numero(articulo.precioContado)
              : numero(articulo.precio) + (cantidad > 0 ? numero(articulo.descuento) / cantidad : 0)

          return acumulado + cantidad * precioBase
        }, 0),
    ),
)

const descuento = computed(() =>
    redondear(
        articulos.value.reduce((acumulado, articulo) => acumulado + numero(articulo.descuento), 0),
    ),
)

const total = computed(() =>
    redondear(
        articulos.value.reduce((acumulado, articulo) => acumulado + numero(articulo.cantidad) * numero(articulo.precio), 0),
    ),
)

const puedeGuardar = computed(() =>
    Boolean(clienteSeleccionado.value?.slug) &&
    articulos.value.length > 0 &&
    !guardandoCarrito.value &&
    !preparandoPago.value &&
    !registrandoVenta.value &&
    !ventaRegistrada.value,
)

// ==========================================
// VINCULACIÓN DE MOTOCICLETAS
// ==========================================

async function abrirDrawerMotocicleta(clave: string) {
  const linea = articulos.value.find(item => item.clave === clave)

  if (!linea || !linea.esMotocicleta) {
    errorVenta.value = 'El artículo seleccionado no es una motocicleta.'
    return
  }

  if (!slugCarrito.value || carritoModificado.value) {
    errorVenta.value = 'Guarda primero el carrito y sus cambios antes de vincular la motocicleta.'
    return
  }

  errorVenta.value = null
  claveMotocicleta.value = clave
  drawerMotocicleta.value = true
}

async function motocicletaVinculada(carritoSlug: string) {
  if (carritoSlug !== slugCarrito.value) return

  try {
    const detalle = await servicioCarritos.obtenerDetalle(carritoSlug)

    const anteriores = articulos.value
    articulos.value = convertirLineas(detalle).map(linea => {
      const anterior = anteriores.find(item => linea.lineaId && item.lineaId === linea.lineaId)
      return anterior ? { ...linea, clave: anterior.clave, capturaSerie: anterior.capturaSerie, seriesManuales: anterior.seriesManuales } : linea
    })
    carritoModificado.value = false
    mensajeGuardado.value = 'Motocicleta vinculada correctamente.'
    errorVenta.value = null
  } catch (error: unknown) {
    errorVenta.value = servicioCarritos.obtenerMensajeError(error)
  } finally {
    drawerMotocicleta.value = false
    claveMotocicleta.value = null
  }
}

// ==========================================
// INVENTARIO
// ==========================================

async function cargarArticulosDisponibles(forzar = false) {
  if (!clienteSeleccionado.value) return
  if (cargandoArticulos.value && !forzar) return
  if (inventarioCargado.value && !forzar) return

  const version = ++versionCarga

  cargandoArticulos.value = true
  inventarioCargado.value = false
  errorInventario.value = null

  try {
    const resultado = await servicioArticulos.cargarTodos()

    if (desmontado || version !== versionCarga) return

    articulosDisponibles.value = resultado.articulos

    errorInventario.value = resultado.errores.length
        ? resultado.errores.join(' ')
        : null

    inventarioCargado.value = resultado.errores.length === 0
  } catch (error) {
    if (desmontado || version !== versionCarga) return

    console.error('Error cargando artículos:', error)

    errorInventario.value = 'No se pudo cargar el inventario de la sucursal.'
  } finally {
    if (!desmontado && version === versionCarga) {
      cargandoArticulos.value = false
    }
  }
}

function recargarInventario() {
  void cargarArticulosDisponibles(true)
}

function buscarArticulosDisponibles(_termino: string, _tipo: TipoArticuloDisponible) {
  // El drawer realiza el filtrado local.
}

// ==========================================
// ESTADO DEL CARRITO
// ==========================================

function reiniciarCarritoVisual() {
  ventaRegistrada.value = null
  operacionVentaId.value = null
  impuestosVenta.value = null

  articulos.value = []
  nombreCarrito.value = ''
  slugCarrito.value = null
  carritoModificado.value = false
  mensajeGuardado.value = null

  carritoExistente.value = false
  carritoCodigo.value = null

  drawerPrecio.value = false
  claveArticuloPrecio.value = null
  drawerPagar.value = false
  drawerMotocicleta.value = false
  claveMotocicleta.value = null
  dialogoLimpiar.value = false

  errorVenta.value = null
}

async function consultarCarritos(clienteSlug: string) {
  const resultados = await buscarCarritos(clienteSlug)

  if (clienteSeleccionado.value?.slug !== clienteSlug) return

  if (errorCarritos.value) {
    errorVenta.value = errorCarritos.value
    return
  }

  if (resultados.length > 0) {
    drawerBuscarCarrito.value = true
  }
}

watch(
    () => clienteSeleccionado.value?.slug,
    (nuevoSlug, anteriorSlug) => {
      if (nuevoSlug === anteriorSlug) return

      drawerBuscarCarrito.value = false
      drawerAgregarArticulo.value = false

      reiniciarCarritoVisual()
      limpiarCarritos()

      if (!nuevoSlug) {
        ++versionCarga
        cargandoArticulos.value = false
        return
      }

      if (!inventarioCargado.value) {
        void cargarArticulosDisponibles(true)
      }

      void consultarCarritos(nuevoSlug)
    },
    { immediate: true },
)

onBeforeUnmount(() => {
  desmontado = true
  ++versionCarga
})

// ==========================================
// DRAWERS
// ==========================================

function abrirBuscarCliente() {
  if (registrandoVenta.value || ventaRegistrada.value) return
  drawerBuscarCliente.value = true
}

async function abrirBuscarCarrito() {
  if (registrandoVenta.value || ventaRegistrada.value) return

  const cliente = clienteSeleccionado.value

  if (!cliente) {
    drawerBuscarCliente.value = true
    return
  }

  drawerBuscarCarrito.value = true
  await buscarCarritos(cliente.slug)
}

function abrirAgregarArticulo() {
  if (registrandoVenta.value || ventaRegistrada.value) return

  if (!clienteSeleccionado.value) {
    drawerBuscarCliente.value = true
    return
  }

  errorVenta.value = null
  drawerAgregarArticulo.value = true

  if (!inventarioCargado.value && !cargandoArticulos.value) {
    void cargarArticulosDisponibles()
  }
}

function marcarModificado() {
  carritoModificado.value = true
  mensajeGuardado.value = null
  errorVenta.value = null
  impuestosVenta.value = null
  drawerPagar.value = false
}

function actualizarSeries(datos: { clave: string; tieneSerie: boolean; series: string[] }) {
  if (registrandoVenta.value || ventaRegistrada.value) return
  const linea = articulos.value.find(item => item.clave === datos.clave)
  if (!linea || linea.esMotocicleta || linea.esRegalia) return
  linea.capturaSerie = datos.tieneSerie
  linea.seriesManuales = datos.tieneSerie ? datos.series.map(serie => serie.trim()) : []
}

function actualizarDescuentoLinea(linea: LineaEditable) {
  const precioBase = numero(linea.precioContado ?? linea.precio)
  const precioFinal = numero(linea.precioFinal ?? linea.precio)
  const descuentoUnitario = redondear(Math.max(0, precioBase - precioFinal))

  linea.descuento = redondear(descuentoUnitario * numero(linea.cantidad))

  linea.descuentoPorcentaje = precioBase > 0
      ? redondear((descuentoUnitario / precioBase) * 100)
      : 0
}

// ==========================================
// AGREGAR ARTÍCULOS
// ==========================================

function agregarArticuloAlCarrito(articulo: ArticuloDisponible) {
  if (registrandoVenta.value || ventaRegistrada.value) return

  if (!clienteSeleccionado.value) {
    errorVenta.value = 'Debes seleccionar un cliente.'
    return
  }

  const disponible = numero(articulo.cantidadDisponible)

  if (disponible < 1 || numero(articulo.precio) <= 0) {
    errorVenta.value = 'El artículo no tiene existencias o precio válido.'
    return
  }

  if (!articulo.tk2PrecioId) {
    errorVenta.value = 'El inventario no devolvió tk2_precio_id para este artículo.'
    return
  }

  const existente = articulos.value.find(item =>
      articulo.tipo === 'SERIE'
          ? item.clave === articulo.clave
          : item.articuloSlug === articulo.articuloSlug && item.tipoArticulo !== 'SERIE',
  )

  if (existente) {
    if (articulo.esMotocicleta) {
      errorVenta.value = 'Ya agregaste este modelo. Vincula su unidad en el carrito.'
      return
    }
    if (articulo.tipo === 'SERIE') {
      errorVenta.value = 'Esta unidad con serie ya está agregada.'
      return
    }

    if (existente.tk2PrecioId && existente.tk2PrecioId !== articulo.tk2PrecioId) {
      errorVenta.value = 'El artículo está agregado con otro precio.'
      return
    }

    if (numero(existente.cantidad) + 1 > disponible) {
      errorVenta.value = `Solo hay ${disponible} unidades disponibles.`
      return
    }

    existente.cantidad += 1
    existente.tk2PrecioId = articulo.tk2PrecioId
    existente.cantidadDisponible = disponible

    actualizarDescuentoLinea(existente)
  } else {
    const precio = redondear(numero(articulo.precio))

    articulos.value.push({
      clave: articulo.clave,
      articuloSlug: articulo.articuloSlug,
      nombreArticulo: articulo.nombreArticulo,
      modelo: articulo.modelo,
      codSistema: articulo.codSistema,
      serieSistema: articulo.serieSistema,
      serieFabricante: articulo.serieFabricante,
      cantidad: 1,
      precio,
      precioContado: precio,
      precioFinal: precio,
      descuento: 0,
      descuentoPorcentaje: 0,
      planSlug: null,
      tk2PrecioId: articulo.tk2PrecioId,
      tipoArticulo: articulo.tipo,
      esMotocicleta: articulo.esMotocicleta,
      cantidadDisponible: disponible,
    })
  }

  marcarModificado()
}

// ==========================================
// CANTIDADES
// ==========================================

function aumentarArticulo(clave: string) {
  if (registrandoVenta.value || ventaRegistrada.value) return

  const linea = articulos.value.find(item => item.clave === clave)

  if (!linea) return

  if (linea.esMotocicleta || linea.tipoArticulo === 'SERIE' || linea.serieSistema || linea.serieFabricante) {
    errorVenta.value = 'Las unidades con serie deben agregarse individualmente.'
    return
  }

  const disponible = articulosDisponibles.value.find(item =>
      item.tipo === 'INVENTARIO' && item.articuloSlug === linea.articuloSlug,
  )?.cantidadDisponible

  if (disponible === undefined) {
    errorVenta.value = 'Actualiza el inventario para comprobar las existencias.'
    return
  }

  if (linea.cantidad + 1 > disponible) {
    errorVenta.value = `Disponible: ${disponible}. En carrito: ${linea.cantidad}.`
    return
  }

  linea.cantidad += 1
  linea.cantidadDisponible = disponible

  actualizarDescuentoLinea(linea)
  marcarModificado()
}

function disminuirArticulo(clave: string) {
  if (registrandoVenta.value || ventaRegistrada.value) return

  const linea = articulos.value.find(item => item.clave === clave)

  if (!linea) return

  if (linea.cantidad <= 1) {
    quitarArticulo(clave)
    return
  }

  linea.cantidad -= 1
  if (linea.seriesManuales) linea.seriesManuales = linea.seriesManuales.slice(0, linea.cantidad)

  actualizarDescuentoLinea(linea)
  marcarModificado()
}

// ==========================================
// PRECIOS
// ==========================================

function abrirPrecioArticulo(clave: string) {
  if (registrandoVenta.value || ventaRegistrada.value) return

  const articulo = articulos.value.find(item => item.clave === clave)

  if (!articulo) {
    errorVenta.value = 'No se encontró el artículo.'
    return
  }

  errorVenta.value = null
  claveArticuloPrecio.value = clave
  drawerPrecio.value = true
}

function aplicarPrecioArticulo(precio: PrecioArticuloAplicado) {
  if (registrandoVenta.value || ventaRegistrada.value) return

  const articuloActual = articuloParaPrecio.value

  if (!articuloActual) {
    errorVenta.value = 'No se encontró el artículo seleccionado.'
    return
  }

  if (articuloActual.articuloSlug !== precio.articuloSlug) {
    errorVenta.value = 'El precio recibido no corresponde al artículo.'
    return
  }

  const cantidad = numero(articuloActual.cantidad)
  const precioBase = redondear(numero(precio.precioContado))
  const precioFinal = redondear(numero(precio.precioFinal))

  const descuentoUnitario = redondear(Math.max(0, precioBase - precioFinal))
  const descuentoTotal = redondear(descuentoUnitario * cantidad)
  const porcentaje = precioBase > 0
      ? redondear((descuentoUnitario / precioBase) * 100)
      : 0

  articulos.value = articulos.value.map(articulo => {
    if (articulo.clave !== articuloActual.clave) return articulo

    return {
      ...articulo,
      precio: precioFinal,
      precioContado: precioBase,
      precioFinal,
      descuento: descuentoTotal,
      descuentoPorcentaje: porcentaje,
      planSlug: precio.planSlug,
      plan: articulo.planSlug === precio.planSlug ? articulo.plan : null,
      tk2PrecioPlanId: articulo.planSlug === precio.planSlug ? articulo.tk2PrecioPlanId : null,
    }
  })

  drawerPrecio.value = false
  claveArticuloPrecio.value = null

  marcarModificado()
}

// ==========================================
// CONVERTIR DETALLE DEL CARRITO
// ==========================================

function convertirLineas(detalle: VentaContadoCarritoDetalle): LineaEditable[] {
  return detalle.articulos.map((articulo, indice) => {
    const precioBase = numero(articulo.precio_contado)
    const precioFinal = numero(articulo.precio_final)
    const cantidad = numero(articulo.cantidad)

    const tipoLinea = articulo.tipo_linea ?? 'NORMAL'
    const esRegalia = tipoLinea.toUpperCase() === 'REGALIA'

    const esMotocicleta = articulo.es_motocicleta === true
    const tieneSerie = esMotocicleta || articulo.tiene_serie === true

    const tipoArticulo: TipoArticuloDisponible = tieneSerie ? 'SERIE' : 'INVENTARIO'

    const descuentoUnitario = redondear(Math.max(0, precioBase - precioFinal))
    const descuentoTotal = redondear(descuentoUnitario * cantidad)

    const descuentoPorcentaje = precioBase > 0
        ? redondear((descuentoUnitario / precioBase) * 100)
        : 0

    return {
      clave: `GUARDADO:${articulo.articulo_slug}:${String(articulo.tk2_precio_id ?? '')}:${indice}`,

      lineaId: articulo.linea_id == null ? undefined : String(articulo.linea_id),

      articuloSlug: articulo.articulo_slug,
      nombreArticulo: articulo.nombre_articulo,
      modelo: articulo.modelo,
      codSistema: articulo.codigo_sistema,

      serieSistema: null,
      serieFabricante: articulo.remision_articulo?.serie_fabricante ?? null,

      cantidad,
      precio: precioFinal,
      precioContado: precioBase,
      precioFinal,

      tipoLinea,
      esRegalia,

      descuento: descuentoTotal,
      descuentoPorcentaje,

      planSlug: articulo.plan_slug ?? articulo.plan?.slug ?? null,
      plan: articulo.plan ?? null,

      tk2PrecioId: articulo.tk2_precio_id == null
          ? null
          : String(articulo.tk2_precio_id),

      tk2PrecioPlanId: articulo.tk2_precio_plan_id ?? null,

      tipoArticulo,
      cantidadDisponible: undefined,

      esMotocicleta,
      tieneSerie,
      requiereVinculacion: articulo.requiere_vinculacion === true,
      remisionArticulo: articulo.remision_articulo ?? null,

      comentario: articulo.comentario ?? null,

      regalias: Array.isArray(articulo.regalias)
          ? articulo.regalias
          : [],
    }
  })
}

// ==========================================
// SELECCIONAR CARRITO
// ==========================================

async function seleccionarCarrito(carrito: VentaContadoCarritoAbierto) {
  if (registrandoVenta.value || ventaRegistrada.value) return

  const clienteSlug = clienteSeleccionado.value?.slug

  if (!clienteSlug) return

  errorVenta.value = null

  const detalle = await cargarCarrito(carrito.slug)

  if (!detalle) {
    errorVenta.value = 'No se pudo recuperar el detalle del carrito.'
    return
  }

  if (clienteSeleccionado.value?.slug !== clienteSlug || detalle.cliente.slug !== clienteSlug) {
    errorVenta.value = 'El carrito no corresponde al cliente seleccionado.'
    return
  }

  if (slugCarrito.value !== detalle.slug) {
    operacionVentaId.value = null
    impuestosVenta.value = null
    ventaRegistrada.value = null
  }

  articulos.value = convertirLineas(detalle)
  carritoExistente.value = true
  carritoCodigo.value = detalle.nombre || detalle.slug
  nombreCarrito.value = detalle.nombre
  slugCarrito.value = detalle.slug
  carritoModificado.value = false
  mensajeGuardado.value = null
  drawerBuscarCarrito.value = false
  drawerPagar.value = false
}

function crearCarritoNuevo() {
  if (registrandoVenta.value || ventaRegistrada.value) return

  reiniciarCarritoVisual()
  drawerBuscarCarrito.value = false
}

// ==========================================
// ELIMINAR ARTÍCULOS Y LIMPIAR
// ==========================================

function quitarArticulo(clave: string) {
  if (registrandoVenta.value || ventaRegistrada.value) return

  const articulo = articulos.value.find(item => item.clave === clave)

  if (!articulo) return

  if (articulo.esRegalia) {
    errorVenta.value = 'Las regalías no pueden eliminarse individualmente.'
    return
  }

  articulos.value = articulos.value.filter(item => item.clave !== clave)

  if (claveArticuloPrecio.value === clave) {
    drawerPrecio.value = false
    claveArticuloPrecio.value = null
  }

  marcarModificado()
}

function limpiarCarrito() {
  if (registrandoVenta.value || ventaRegistrada.value) return
  reiniciarCarritoVisual()
}

function solicitarLimpiarCarrito() {
  if (registrandoVenta.value || ventaRegistrada.value || !articulos.value.length) return
  dialogoLimpiar.value = true
}

function confirmarLimpiarCarrito() {
  dialogoLimpiar.value = false
  limpiarCarrito()
}

// ==========================================
// GUARDAR CARRITO
// ==========================================

async function guardarCarrito(): Promise<boolean> {
  if (registrandoVenta.value || ventaRegistrada.value) return false

  errorVenta.value = null
  mensajeGuardado.value = null

  const clienteSlug = clienteSeleccionado.value?.slug

  if (!clienteSlug) {
    errorVenta.value = 'Selecciona un cliente.'
    return false
  }

  if (!articulos.value.length) {
    errorVenta.value = 'Agrega al menos un artículo.'
    return false
  }

  if (guardandoCarrito.value) return false

  const sinPrecio = articulos.value.find(linea => !linea.esRegalia && !linea.tk2PrecioId)

  if (sinPrecio) {
    errorVenta.value = `Falta el identificador del precio de ${sinPrecio.nombreArticulo}. Actualiza el inventario y vuelve a agregarlo.`
    return false
  }

  const lineas: LineaGuardar[] = articulos.value
      .filter(linea => !linea.esRegalia)
      .map(linea => ({
        articulo_slug: linea.articuloSlug,
        tk2_precio_id: String(linea.tk2PrecioId),
        cantidad: numero(linea.cantidad),
        plan_slug: linea.planSlug ?? null,
      }))

  if (lineas.some(linea => linea.cantidad < 1)) {
    errorVenta.value = 'Hay artículos con cantidad inválida.'
    return false
  }

  guardandoCarrito.value = true

  try {
    const detalle = await servicioCarritos.guardarContado({
      cliente_slug: clienteSlug,
      carrito_slug: slugCarrito.value,
      nombre: nombreCarrito.value || undefined,
      articulos: lineas,
    })

    for (const linea of articulos.value.filter(item => !item.esRegalia)) {
      const coincidencias = detalle.articulos.filter(item => item.articulo_slug === linea.articuloSlug && String(item.tk2_precio_id) === String(linea.tk2PrecioId) && ((item as typeof item & { plan_slug?: string | null }).plan_slug ?? null) === (linea.planSlug ?? null) && String(item.tipo_linea ?? 'NORMAL').toUpperCase() !== 'REGALIA')
      linea.lineaId = coincidencias.length === 1 && coincidencias[0]?.linea_id != null ? String(coincidencias[0].linea_id) : undefined
    }

    slugCarrito.value = detalle.slug
    nombreCarrito.value = detalle.nombre
    carritoCodigo.value = detalle.nombre || detalle.slug
    carritoExistente.value = true
    carritoModificado.value = false

    mensajeGuardado.value = 'Carrito guardado correctamente.'

    return true
  } catch (error: unknown) {
    errorVenta.value = servicioCarritos.obtenerMensajeError(error)
    return false
  } finally {
    guardandoCarrito.value = false
  }
}

// ==========================================
// CONSULTAR IMPUESTOS
// ==========================================

async function consultarImpuestosPago(): Promise<number> {
  if (!slugCarrito.value) throw new Error('No se identificó el carrito para calcular los impuestos.')

  if (carritoModificado.value) throw new Error('El carrito cambió. Guárdalo nuevamente antes de continuar.')

  impuestosVenta.value = null

  const tokenCaja = obtenerTokenCaja()

  if (!tokenCaja?.trim()) throw new Error('No existe una sesión activa de Caja.')

  const resultado = await servicioImpuestos.consultar(slugCarrito.value, tokenCaja)

  const impuestos = Number(resultado.impuestos)
  const subtotalNeto = Number(resultado.subtotal_neto)
  const totalFactura = Number(resultado.total_factura)

  if (
      ![impuestos, subtotalNeto, totalFactura].every(Number.isFinite) ||
      impuestos < 0 ||
      impuestos > subtotalNeto ||
      Math.abs(Math.round((subtotalNeto - totalFactura) * 100)) > 1
  ) {
    throw new Error('El servidor devolvió un cálculo de impuestos inconsistente: el total debe ser el del carrito.')
  }

  // El impuesto ya está incluido en el precio.
  // El total a cobrar no aumenta.

  if (Math.abs(Math.round((totalFactura - Number(total.value)) * 100)) > 1) {
    throw new Error('El total del carrito cambió en el servidor. Vuelve al carrito y actualízalo antes de cobrar.')
  }

  impuestosVenta.value = impuestos

  return impuestos
}

// ==========================================
// ABRIR DRAWER DE PAGO
// ==========================================

async function procesarPago() {
  if (
      preparandoPago.value ||
      guardandoCarrito.value ||
      registrandoVenta.value ||
      ventaRegistrada.value
  ) return

  preparandoPago.value = true
  impuestosVenta.value = null

  try {
    const guardado = await guardarCarrito()

    if (!guardado) return

    drawerPagar.value = true
  } finally {
    preparandoPago.value = false
  }
}

// ==========================================
// REGISTRAR VENTA Y FACTURA
// ==========================================

async function procesarCompra(solicitud: SolicitudPagoVentaContado): Promise<ResultadoVentaContado> {
  if (ventaRegistrada.value) return ventaRegistrada.value

  if (registrandoVenta.value) {
    throw new Error('La venta ya se está procesando.')
  }

  const clienteSlug = clienteSeleccionado.value?.slug
  const carritoSlug = slugCarrito.value

  if (!clienteSlug || !carritoSlug || carritoModificado.value) {
    throw new Error('Guarda el carrito antes de facturar.')
  }

  if (solicitud.modalidad !== 'DIRECTO' && solicitud.modalidad !== 'NOTAS_CREDITO') {
    throw new Error('La modalidad de pago no es válida.')
  }

  const esPagoNotas = solicitud.modalidad === 'NOTAS_CREDITO'
  const formaPagoId = esPagoNotas ? '12' : solicitud.forma_pago_id

  if (!formaPagoId) throw new Error('Selecciona una forma de pago directo.')
  if (esPagoNotas && !solicitud.notas_credito?.length) throw new Error('Selecciona al menos una nota de crédito.')

  if (impuestosVenta.value === null || redondear(solicitud.monto) !== total.value) {
    throw new Error('Verifica los impuestos y el total de la compra.')
  }

  const series: { cuerpo_carrito_id: string; serie_fabricante: string }[] = []
  for (const linea of articulos.value) {
    if (linea.esRegalia || linea.esMotocicleta || linea.remisionArticulo || !linea.capturaSerie) continue
    const seriesLinea = linea.seriesManuales?.map(serie => serie.trim()) ?? []
    if (seriesLinea.length !== numero(linea.cantidad) || seriesLinea.some(serie => !serie || serie.length > 100)) {
      throw new Error(`Ingresa una serie de hasta 100 caracteres por cada unidad de ${linea.nombreArticulo}.`)
    }
    if (new Set(seriesLinea.map(serie => serie.toUpperCase())).size !== seriesLinea.length) {
      throw new Error(`Las unidades de ${linea.nombreArticulo} deben tener series diferentes.`)
    }
    if (!linea.lineaId) throw new Error(`No se identificó la línea guardada de ${linea.nombreArticulo}.`)
    for (const serie of seriesLinea) {
      series.push({ cuerpo_carrito_id: linea.lineaId, serie_fabricante: serie })
    }
  }

  registrandoVenta.value = true

  try {
    operacionVentaId.value ??= crypto.randomUUID()

    const respuesta = await servicioProcesar.registrar({
      operacion_id: operacionVentaId.value,
      carrito_slug: carritoSlug,
      cliente_slug: clienteSlug,
      modalidad: solicitud.modalidad,
      forma_pago_id: formaPagoId,
      monto_recibido: esPagoNotas ? undefined : solicitud.efectivo_recibido ?? undefined,
      referencia_pos: esPagoNotas ? null : solicitud.referencia_pos,
      observacion: solicitud.observacion,
      notas_credito: solicitud.notas_credito,
      series,
    })

    ventaRegistrada.value = respuesta

    return respuesta
  } catch (error: unknown) {
    throw new Error(servicioProcesar.obtenerMensajeError(error))
  } finally {
    registrandoVenta.value = false
  }
}

// ==========================================
// FINALIZAR VENTA
// ==========================================

function finalizarVenta() {
  if (!ventaRegistrada.value?.success) return

  const codigo = ventaRegistrada.value.data?.codigo_factura

  reiniciarCarritoVisual()
  limpiarCarritos()

  mensajeGuardado.value = codigo
      ? `Factura ${codigo} registrada correctamente.`
      : 'Venta registrada correctamente.'

  void cargarArticulosDisponibles(true)
}
</script>

<template>
  <section class="venta-contado">
    <VentaContadoHeader
        :cliente="clienteSeleccionado"
        @buscar-cliente="abrirBuscarCliente"
        @buscar-carrito="abrirBuscarCarrito"
        @agregar-articulo="abrirAgregarArticulo"
    />

    <v-card
        v-if="clienteSeleccionado && cargandoArticulos"
        variant="outlined"
        rounded="lg"
        class="pa-3"
    >
      <div class="d-flex align-center ga-3 mb-2">
        <v-icon
            icon="mdi-package-variant-closed"
            color="info"
        />

        <div class="flex-grow-1">
          <div class="text-body-2 font-weight-bold">
            Cargando inventario de la sucursal
          </div>

          <div class="text-caption text-medium-emphasis">
            Consultando artículos con serie, existencias y precios...
          </div>
        </div>
      </div>

      <v-progress-linear
          indeterminate
          color="info"
          rounded
          height="5"
      />
    </v-card>

    <v-card
        v-else-if="clienteSeleccionado && inventarioCargado"
        variant="tonal"
        rounded="lg"
        class="pa-3"
    >
      <div class="d-flex align-center ga-2 flex-wrap">
        <v-icon
            icon="mdi-check-circle-outline"
            color="success"
        />

        <span class="text-body-2 font-weight-medium">
          Artículos disponibles: {{ totalDisponibles }}
        </span>

        <v-chip size="x-small" variant="outlined">
          Con serie: {{ totalSeries }}
        </v-chip>

        <v-chip size="x-small" variant="outlined">
          Inventario: {{ totalInventario }}
        </v-chip>

        <v-spacer />

        <v-btn
            size="small"
            variant="text"
            color="info"
            prepend-icon="mdi-refresh"
            @click="recargarInventario"
        >
          Actualizar
        </v-btn>
      </div>
    </v-card>

    <v-alert
        v-if="clienteSeleccionado && errorInventario"
        type="warning"
        variant="tonal"
        density="compact"
    >
      <div class="d-flex align-center justify-space-between ga-2">
        <span>{{ errorInventario }}</span>

        <v-btn
            size="small"
            variant="text"
            @click="recargarInventario"
        >
          Reintentar
        </v-btn>
      </div>
    </v-alert>

    <v-alert
        v-if="errorVenta"
        type="error"
        variant="tonal"
        density="compact"
        closable
        @click:close="errorVenta = null"
    >
      {{ errorVenta }}
    </v-alert>

    <VentaContadoCarritoEstado
        :existente="carritoExistente"
        :codigo="carritoCodigo"
        :cantidad-articulos="cantidadArticulos"
    />

    <CarritoTabla
        :articulos="articulos"
        @quitar="quitarArticulo"
        @aumentar="aumentarArticulo"
        @disminuir="disminuirArticulo"
        @precio="abrirPrecioArticulo"
        @update:series="actualizarSeries"
        @vincular-motocicleta="abrirDrawerMotocicleta"
        @agregar-articulo="abrirAgregarArticulo"
    />

    <CarritoResumen
        :subtotal="subtotal"
        :descuento="descuento"
        :total="total"
        :cantidad-articulos="cantidadArticulos"
    />

    <v-alert
        v-if="mensajeGuardado"
        type="success"
        variant="tonal"
        density="compact"
    >
      {{ mensajeGuardado }}
    </v-alert>

    <div class="acciones-carrito">
      <v-btn
          class="accion-limpiar"
          color="error"
          variant="outlined"
          size="large"
          prepend-icon="mdi-delete-outline"
          :disabled="
            !articulos.length ||
            guardandoCarrito ||
            preparandoPago ||
            registrandoVenta ||
            !!ventaRegistrada
          "
          @click="solicitarLimpiarCarrito"
      >
        Limpiar
      </v-btn>

      <v-btn
          class="accion-guardar"
          color="primary"
          variant="tonal"
          size="large"
          prepend-icon="mdi-content-save-outline"
          :loading="guardandoCarrito"
          :disabled="!puedeGuardar"
          @click="guardarCarrito"
      >
        Guardar carrito
      </v-btn>

      <v-btn
          class="accion-pagar"
          color="primary"
          variant="flat"
          size="large"
          prepend-icon="mdi-cash-register"
          append-icon="mdi-arrow-right"
          :loading="preparandoPago || registrandoVenta"
          :disabled="!puedeGuardar"
          @click="procesarPago"
      >
        Procesar pago
      </v-btn>
    </div>

    <DrawerBuscarCliente
        v-model="drawerBuscarCliente"
        @cerrar="cerrarBuscarCliente"
    />

    <DrawerBuscarCarrito
        v-model="drawerBuscarCarrito"
        :carritos="carritosAbiertos"
        :cargando="buscandoCarritos || cargandoCarrito"
        :error="errorCarritos"
        @seleccionar="seleccionarCarrito"
        @nuevo="crearCarritoNuevo"
        @recargar="abrirBuscarCarrito"
    />

    <DrawerPrecioArticulo
        v-model="drawerPrecio"
        :articulo-slug="articuloParaPrecio?.articuloSlug ?? null"
        :nombre-articulo="articuloParaPrecio?.nombreArticulo ?? ''"
        @aplicar="aplicarPrecioArticulo"
    />

    <DrawerAgregarArticulo
        v-model="drawerAgregarArticulo"
        :articulos="articulosDisponibles"
        :cargando="cargandoArticulos"
        :error="errorInventario"
        @buscar="buscarArticulosDisponibles"
        @agregar="agregarArticuloAlCarrito"
        @recargar="recargarInventario"
    />

    <DrawerVincularMotocicleta
        v-if="articuloParaMotocicleta"
        v-model="drawerMotocicleta"
        :articulo-slug="articuloParaMotocicleta.articuloSlug"
        :carrito-slug="slugCarrito"
        :nombre-articulo="articuloParaMotocicleta.nombreArticulo"
        @vinculada="motocicletaVinculada"
    />

    <DrawerPagar
        v-model="drawerPagar"
        :cliente-nombre="clienteSeleccionado?.nombre_completo || ''"
        :carrito-nombre="carritoCodigo || slugCarrito || ''"
        :articulos="articulos"
        :subtotal="subtotal"
        :descuento="descuento"
        :total="total"
        :impuestos="null"
        :consultar-impuestos="consultarImpuestosPago"
        :cliente-slug="clienteSeleccionado?.slug || null"
        :procesar-compra="procesarCompra"
        :imprimir-factura="servicioProcesar.imprimirFactura"
        @finalizar="finalizarVenta"
    />

    <v-dialog
        v-model="dialogoLimpiar"
        max-width="430"
    >
      <v-card rounded="xl">
        <v-card-title class="d-flex align-center ga-2 pa-4">
          <v-icon
              icon="mdi-alert-outline"
              color="error"
          />

          Limpiar carrito
        </v-card-title>

        <v-card-text>
          ¿Deseas quitar todos los artículos de la pantalla?

          <div class="text-caption text-medium-emphasis mt-2">
            Esta acción no elimina el carrito guardado
            de la base de datos.
          </div>
        </v-card-text>

        <v-card-actions class="pa-4 pt-0">
          <v-spacer />

          <v-btn
              variant="text"
              @click="dialogoLimpiar = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="error"
              variant="flat"
              @click="confirmarLimpiarCarrito"
          >
            Sí, limpiar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<style scoped>
.venta-contado {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  min-width: 0;
  padding: 12px;
}

.acciones-carrito {
  display: grid;
  grid-template-columns:
    minmax(130px, 1fr)
    minmax(180px, 1fr)
    minmax(200px, 1.2fr);
  gap: 12px;
  align-items: stretch;
  width: 100%;
  min-width: 0;
  margin-top: 4px;
  padding: 14px;
  border: 1px solid rgba(var(--v-border-color), .15);
  border-radius: 14px;
  background: rgb(var(--v-theme-surface));
}

.acciones-carrito :deep(.v-btn) {
  width: 100%;
  min-width: 0;
  min-height: 46px;
  text-transform: none;
  letter-spacing: .2px;
  font-weight: 600;
}

@media (min-width: 601px) and (max-width: 960px) {
  .acciones-carrito {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .accion-pagar {
    grid-column: 1 / -1;
  }
}

@media (max-width: 600px) {
  .venta-contado {
    padding: 8px;
    gap: 10px;
  }

  .acciones-carrito {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 10px;
  }

  .accion-pagar {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  .accion-limpiar {
    grid-column: 1;
    grid-row: 2;
  }

  .accion-guardar {
    grid-column: 2;
    grid-row: 2;
  }

  .acciones-carrito :deep(.v-btn) {
    min-height: 44px;
    font-size: .78rem;
    padding-inline: 8px;
  }
}
</style>
