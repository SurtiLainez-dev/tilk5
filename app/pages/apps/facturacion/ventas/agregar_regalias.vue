<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useVentaContado } from '@app/composables/caja/venta-contado/useVentaContado'
import { CarritosRegaliasService, type CarritoRegaliasAbierto } from '@app/services/ventas/regalias/carritos-regalias.service'
import { FacturacionCarritosDetalleService, type FacturacionCarritoDetalle } from '@app/services/ventas/regalias/facturacion-carritos-detalle.service'
import { InventarioRegaliasService, type ArticuloRegaliaInventario } from '@app/services/ventas/regalias/inventario-regalias.service'
import DrawerBuscarCliente from '@app/components/caja/sesion/venta-contado/drawers/DrawerBuscarCliente.vue'
import DrawerBuscarRegalia from '@app/components/ventas/regalias/DrawerBuscarRegalia.vue'
import { useTabsStore } from '~/store/tabs.store'

const tabsStore = useTabsStore()

interface RegaliaApi {
  id?: number | string
  linea_id?: number | string
  linea_regalia_id?: number | string
  linea_principal_id?: number | string
  articulo_slug?: string
  nombre_articulo?: string
  modelo?: string | null
  cantidad?: number | string
  estado?: string
  cuerpo_carrito_compra_id?: number | string
  cuerpo_carrito_regalia_id?: number | string
  articulo?: { slug?: string; nombre?: string; modelo?: string }
}
interface RegaliaEditable {
  clave: string
  id: number | null
  articuloSlug: string
  nombre: string
  modelo: string
  cantidad: number
  cantidadOriginal: number
  disponible: number | null
  lineaPrincipalId: number | null
  guardada: boolean
}

const { clienteSeleccionado, drawerBuscarCliente, cerrarBuscarCliente } = useVentaContado()
const carritosService = FacturacionCarritosDetalleService()
const carritosRegaliasService = CarritosRegaliasService()
const inventarioService = InventarioRegaliasService()
const { $api2 } = useNuxtApp()

const paso = ref(1)
const cargandoCarritos = ref(false)
const cargandoDetalle = ref(false)
const cargandoInventario = ref(false)
const guardando = ref(false)
const error = ref<string | null>(null)
const exito = ref<string | null>(null)
const drawerInventario = ref(false)
const carritos = ref<CarritoRegaliasAbierto[]>([])
const carrito = ref<FacturacionCarritoDetalle | null>(null)
const inventario = ref<ArticuloRegaliaInventario[]>([])
const regalias = ref<RegaliaEditable[]>([])
const inventarioError = ref<string | null>(null)
const dinero = (n: unknown) => new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(Number(n) || 0)
const clienteSlug = computed(() => clienteSeleccionado.value?.slug || '')
const clienteNombre = computed(() => clienteSeleccionado.value?.nombre_completo || 'Sin cliente seleccionado')
const totalRegalias = computed(() => regalias.value.reduce((s, r) => s + Math.max(0, Number(r.cantidad) || 0), 0))
const sucursalId = computed(() => Number((carrito.value as (FacturacionCarritoDetalle & { sucursal_id?: number | string | null }) | null)?.sucursal_id) || 0)
const lineasPrincipales = computed(() => (carrito.value?.articulos || []).map((a, i) => ({ title: `${a.nombre_articulo || 'Artículo'} ${a.modelo || ''}`, value: Number(a.linea_id ?? a.id ?? a.cuerpo_carrito_compra_id) })).filter(a => Number.isInteger(a.value) && a.value > 0))
const cambios = computed(() => regalias.value.filter(r => !r.guardada ? r.cantidad > 0 : r.cantidad !== r.cantidadOriginal))
const puedeAvanzar = computed(() => paso.value === 1 ? !!clienteSlug.value : paso.value === 2 ? !!carrito.value : true)

function mensajeError(e: unknown) { return carritosService.obtenerMensajeError(e) }
function limpiarCarrito() { carrito.value = null; regalias.value = []; inventario.value = []; paso.value = 1; exito.value = null; error.value = null }

watch(clienteSlug, async (nuevo, anterior) => {
  if (nuevo === anterior) return
  limpiarCarrito()
  carritos.value = []
  error.value = null
  // La consulta se ejecuta al entrar al paso 2, no al seleccionar el cliente.
}, { immediate: true })

async function cargarCarritos() {
  if (!clienteSlug.value) return
  cargandoCarritos.value = true; error.value = null; carritos.value = []
  try {
    const slugConsultado = clienteSlug.value
    const resultado = await carritosRegaliasService.buscarAbiertos(slugConsultado)
    if (clienteSlug.value === slugConsultado) carritos.value = resultado
  }
  catch (e) { error.value = mensajeError(e) }
  finally { cargandoCarritos.value = false }
}

function normalizarRegalias(datos: unknown): RegaliaEditable[] {
  if (!Array.isArray(datos)) return []
  return datos.map((raw: RegaliaApi, i) => {
    const id = Number(raw.linea_regalia_id ?? raw.linea_id ?? raw.cuerpo_carrito_regalia_id ?? raw.id)
    const cantidad = Math.max(0, Number(raw.cantidad) || 0)
    return {
      clave: `existente-${Number.isFinite(id) && id > 0 ? id : i}`,
      id: Number.isInteger(id) && id > 0 ? id : null,
      articuloSlug: String(raw.articulo_slug || raw.articulo?.slug || ''),
      nombre: String(raw.nombre_articulo || raw.articulo?.nombre || 'Regalía registrada'),
      modelo: String(raw.modelo || raw.articulo?.modelo || ''),
      cantidad, cantidadOriginal: cantidad, disponible: null, lineaPrincipalId: Number(raw.linea_principal_id) || null, guardada: true,
    }
  })
}
function cerrarVista() {
  const tabId = tabsStore.activeId
  if (tabId) tabsStore.closeTab(tabId)
}
async function seleccionarCarrito(item: CarritoRegaliasAbierto) {
  cargandoDetalle.value = true; error.value = null; exito.value = null
  try {
    const detalle = await carritosService.obtenerDetalle(item.slug)
    if (detalle.cliente?.slug && detalle.cliente.slug !== clienteSlug.value) throw new Error('El carrito no corresponde al cliente seleccionado.')
    carrito.value = detalle
    // El detalle puede incluir regalías tanto a nivel del carrito como en cada artículo.
    const nivelCarrito = Array.isArray(detalle.regalias) ? detalle.regalias : []
    const nivelArticulos = (detalle.articulos || []).flatMap(a => Array.isArray(a.regalias) ? a.regalias : [])
    const unicas = new Map<string, RegaliaApi>()
    for (const [i, r] of [...nivelCarrito, ...nivelArticulos].entries()) {
      const reg = r as RegaliaApi
      const id = reg.linea_regalia_id ?? reg.linea_id ?? reg.cuerpo_carrito_regalia_id ?? reg.id
      const clave = id != null ? `id-${id}` : `sin-id-${i}`
      if (!unicas.has(clave)) unicas.set(clave, reg)
    }
    regalias.value = normalizarRegalias([...unicas.values()])
    paso.value = 3
  } catch (e) { error.value = mensajeError(e) }
  finally { cargandoDetalle.value = false }
}

async function cargarInventario() {
  cargandoInventario.value = true; inventarioError.value = null
  try {
    if (!sucursalId.value) throw new Error('El detalle del carrito no incluye sucursal_id. Comprueba la respuesta de Facturación.')
    inventario.value = await inventarioService.buscarPorSucursal(sucursalId.value)
  } catch (e) { inventarioError.value = mensajeError(e) }
  finally { cargandoInventario.value = false }
}
async function abrirInventario() { drawerInventario.value = true; if (!inventario.value.length) await cargarInventario() }
function agregarRegalia(articulo: ArticuloRegaliaInventario) {
  error.value = null
  if (!articulo.slug) { error.value = 'El artículo no tiene identificador público.'; return }
  const disponible = Number(articulo.stock_actual) || 0
  if (disponible <= 0) { error.value = 'No hay existencias disponibles.'; return }
  const existente = regalias.value.find(r => r.articuloSlug === articulo.slug && !r.guardada)
  if (existente) {
    if (existente.cantidad >= disponible) { error.value = 'No hay más unidades disponibles.'; return }
    existente.cantidad++
  } else {
    regalias.value.push({
      clave: `nueva-${articulo.slug}-${regalias.value.length}`,
      id: null, articuloSlug: articulo.slug,
      nombre: String(articulo.nombre_articulo || articulo.slug),
      modelo: String(articulo.modelo || ''),
      cantidad: 1, cantidadOriginal: 0, disponible, lineaPrincipalId: null, guardada: false,
    })
  }
  drawerInventario.value = false
}
function cambiarCantidad(regalia: RegaliaEditable, valor: number | string) {
  const cantidad = Math.max(0, Math.floor(Number(valor) || 0))
  regalia.cantidad = regalia.disponible == null ? cantidad : Math.min(cantidad, regalia.disponible)
}
function eliminarNueva(clave: string) { regalias.value = regalias.value.filter(r => r.clave !== clave || r.guardada) }
function siguiente() {
  error.value = null
  if (!puedeAvanzar.value || paso.value >= 4) return
  if (paso.value === 1) { paso.value = 2; void cargarCarritos(); return }
  if (paso.value === 3) { if (cambios.value.some(r => !r.guardada && !r.lineaPrincipalId)) { error.value = 'Selecciona el artículo principal de cada regalía.'; return }; paso.value = 4 }
}

async function guardar() {
  if (!carrito.value || guardando.value) return
  error.value = null; exito.value = null
  if (!cambios.value.length) { error.value = 'No hay cambios pendientes por guardar.'; return }
  if (cambios.value.some(r => !r.guardada && !r.lineaPrincipalId)) { error.value = 'Selecciona el artículo principal al que pertenece cada regalía nueva.'; return }
  // Los endpoints son los definidos en CarritosController. El cuerpo exacto de los DTO
  // debe coincidir con CarritosRegaliasService antes de activar el guardado.
  guardando.value = true
  try {
    await $api2.post(`/facturacion/carritos/${encodeURIComponent(carrito.value.slug)}/regalias/lote`, { cambios: cambios.value.map(r => r.guardada ? { linea_regalia_id: r.id, cantidad: r.cantidad } : { linea_principal_id: r.lineaPrincipalId, articulo_slug: r.articuloSlug, cantidad: r.cantidad }) })
    exito.value = 'Las regalías se registraron correctamente.'
    cerrarVista()
    // Evita conservar modificaciones locales tras guardar.
    regalias.value = normalizarRegalias(actual.regalias || (actual.articulos || []).flatMap(a => a.regalias || []))
    paso.value = 3
  } catch (e) {
    error.value = `No se completó el proceso: ${mensajeError(e)}. Recarga el carrito antes de reintentar para evitar duplicados.`
  } finally { guardando.value = false }
}
</script>

<template>
  <section class="regalias-page">
    <header class="regalias-header">
      <div class="regalias-heading">
        <div class="text-overline text-primary">Facturación / Ventas</div>
        <h1 class="regalias-title">Agregar regalías</h1>
        <p class="regalias-subtitle">Selecciona un cliente, revisa su carrito y registra las regalías.</p>
      </div>
      <v-btn class="regalias-reset" variant="outlined" prepend-icon="mdi-refresh" :disabled="guardando" @click="limpiarCarrito()">Reiniciar</v-btn>
    </header>

    <v-card class="regalias-stepper" variant="outlined" rounded="lg">
      <div class="regalias-steps" role="list" aria-label="Pasos para registrar regalías">
        <div v-for="(nombre, i) in ['Cliente', 'Carrito', 'Regalías', 'Confirmación']" :key="nombre" class="regalias-step" :class="{ 'is-current': paso === i + 1, 'is-complete': paso > i + 1 }" role="listitem">
          <span class="regalias-step-number"><v-icon v-if="paso > i + 1" icon="mdi-check" size="16" /><template v-else>{{ i + 1 }}</template></span>
          <span class="regalias-step-name">{{ nombre }}</span>
        </div>
      </div>
    </v-card>

    <v-alert v-if="error" type="error" variant="tonal" closable class="regalias-alert" @click:close="error = null">{{ error }}</v-alert>
    <v-alert v-if="exito" type="success" variant="tonal" closable class="regalias-alert" @click:close="exito = null">{{ exito }}</v-alert>

    <v-card v-if="paso === 1" rounded="lg" elevation="0" class="regalias-panel">
      <v-card-title class="regalias-panel-title">1. Seleccionar cliente</v-card-title>
      <v-divider />
      <v-card-text class="regalias-panel-content">
        <div class="regalias-client">
          <v-avatar color="primary" size="48"><v-icon icon="mdi-account" /></v-avatar>
          <div class="regalias-client-info">
            <div class="text-caption">Cliente seleccionado</div>
            <div class="font-weight-bold">{{ clienteNombre }}</div>
            <div v-if="clienteSlug" class="regalias-identifier">{{ clienteSlug }}</div>
          </div>
        </div>
        <v-btn class="regalias-action" color="primary" prepend-icon="mdi-account-search" @click="drawerBuscarCliente = true">Buscar cliente</v-btn>
      </v-card-text>
    </v-card>

    <v-card v-else-if="paso === 2" rounded="lg" elevation="0" class="regalias-panel">
      <v-card-title class="regalias-panel-title regalias-panel-title-row">
        <span>2. Seleccionar carrito</span>
        <v-btn icon="mdi-refresh" variant="text" size="small" :loading="cargandoCarritos" aria-label="Recargar carritos" @click="cargarCarritos" />
      </v-card-title>
      <v-divider />
      <v-card-text class="regalias-panel-content">
        <p class="regalias-context">Cliente: <strong>{{ clienteNombre }}</strong></p>
        <div v-if="cargandoCarritos || cargandoDetalle" class="regalias-loading"><v-progress-circular indeterminate color="primary" /></div>
        <v-alert v-else-if="!carritos.length && !error" type="info" variant="tonal">No se encontraron carritos abiertos para este cliente.</v-alert>
        <div v-else class="regalias-cart-grid">
          <v-card v-for="item in carritos" :key="item.slug" variant="outlined" rounded="lg" class="regalias-cart">
            <v-card-text>
              <div class="regalias-cart-name">{{ item.nombre || item.slug }}</div>
              <div class="regalias-cart-meta">Estado: {{ item.estado }} · Líneas: {{ item.cantidad_lineas }}</div>
              <div class="regalias-cart-total">{{ dinero(item.total_neto) }}</div>
            </v-card-text>
            <v-card-actions><v-spacer /><v-btn class="regalias-action" color="primary" variant="flat" :loading="cargandoDetalle" @click="seleccionarCarrito(item)">Seleccionar</v-btn></v-card-actions>
          </v-card>
        </div>
      </v-card-text>
    </v-card>

    <template v-else-if="carrito">
      <v-card rounded="lg" elevation="0" class="regalias-panel regalias-section">
        <v-card-title class="regalias-panel-title">Carrito: {{ carrito.nombre || carrito.slug }}</v-card-title>
        <v-divider />
        <v-card-text class="regalias-panel-content">
          <div class="regalias-summary-meta"><div><span>Cliente</span><strong>{{ clienteNombre }}</strong></div><div><span>Estado</span><strong>{{ carrito.estado || 'Sin estado' }}</strong></div></div>
          <div class="regalias-desktop-table">
            <v-table density="compact"><thead><tr><th>Artículo</th><th class="text-end">Cantidad</th><th class="text-end">Total</th></tr></thead><tbody>
            <tr v-for="(a, i) in carrito.articulos" :key="i"><td>{{ a.nombre_articulo }} <span class="text-medium-emphasis">{{ a.modelo }}</span></td><td class="text-end">{{ a.cantidad }}</td><td class="text-end">{{ dinero(a.total) }}</td></tr>
            </tbody></v-table>
          </div>
          <div class="regalias-mobile-list">
            <div v-for="(a, i) in carrito.articulos" :key="i" class="regalias-mobile-item">
              <div class="regalias-item-name">{{ a.nombre_articulo }}</div><div class="regalias-item-model">{{ a.modelo }}</div>
              <div class="regalias-item-stats"><span>Cantidad: <strong>{{ a.cantidad }}</strong></span><strong>{{ dinero(a.total) }}</strong></div>
            </div>
          </div>
          <div class="regalias-totals"><div>Subtotal: {{ dinero(carrito.subtotal) }}</div><div>Descuento: {{ dinero(carrito.descuento) }}</div><strong>Total de compra: {{ dinero(carrito.total_neto) }}</strong></div>
        </v-card-text>
      </v-card>

      <v-card rounded="lg" elevation="0" class="regalias-panel">
        <v-card-title class="regalias-panel-title regalias-panel-title-row">
          <span>{{ paso === 3 ? '3. Regalías del carrito' : '4. Revisar y guardar' }}</span>
          <v-btn v-if="paso === 3" class="regalias-add" color="primary" prepend-icon="mdi-gift-outline" @click="abrirInventario">Agregar regalía</v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text class="regalias-panel-content">
          <v-alert v-if="paso === 3" type="info" variant="tonal" density="compact" class="regalias-alert">Las regalías guardadas no se eliminan. Para anular su cantidad, escribe 0. Solo puedes quitar las nuevas que aún no se han guardado.</v-alert>
          <v-alert v-if="!regalias.length" type="info" variant="tonal">Este carrito todavía no tiene regalías.</v-alert>
          <template v-else>
            <div class="regalias-desktop-table">
              <v-table density="comfortable"><thead><tr><th>Regalía</th><th>Origen</th><th style="width: 150px">Cantidad</th><th v-if="paso === 3" class="text-end">Acción</th></tr></thead><tbody>
              <tr v-for="r in regalias" :key="r.clave"><td><div class="font-weight-medium">{{ r.nombre }}</div><div class="text-caption text-medium-emphasis">{{ r.modelo }}</div></td>
                <td><v-chip size="small" :color="r.guardada ? 'secondary' : 'primary'" variant="tonal">{{ r.guardada ? 'Guardada' : 'Nueva' }}</v-chip></td>
                <td><v-select v-if="paso === 3 && !r.guardada" v-model="r.lineaPrincipalId" :items="lineasPrincipales" label="Artículo principal" density="compact" variant="outlined" hide-details class="mb-2" /><v-text-field v-if="paso === 3" :model-value="r.cantidad" type="number" min="0" :max="r.disponible ?? undefined" density="compact" hide-details variant="outlined" @update:model-value="cambiarCantidad(r, $event)" /><span v-else>{{ r.cantidad }}</span></td>
                <td v-if="paso === 3" class="text-end"><v-btn v-if="!r.guardada" icon="mdi-delete-outline" color="error" variant="text" size="small" @click="eliminarNueva(r.clave)" /><span v-else class="text-caption text-medium-emphasis">No eliminable</span></td>
              </tr></tbody></v-table>
            </div>
            <div class="regalias-mobile-list">
              <div v-for="r in regalias" :key="r.clave" class="regalias-mobile-item">
                <div class="regalias-mobile-item-head"><div class="regalias-item-name">{{ r.nombre }}</div><v-chip size="x-small" :color="r.guardada ? 'secondary' : 'primary'" variant="tonal">{{ r.guardada ? 'Guardada' : 'Nueva' }}</v-chip></div>
                <div class="regalias-item-model">{{ r.modelo }}</div>
                <v-select v-if="paso === 3 && !r.guardada" v-model="r.lineaPrincipalId" :items="lineasPrincipales" label="Artículo principal" density="compact" variant="outlined" hide-details class="mb-2" /><div class="regalias-mobile-controls"><div class="regalias-quantity"><span>Cantidad</span><v-text-field v-if="paso === 3" :model-value="r.cantidad" type="number" min="0" :max="r.disponible ?? undefined" density="compact" hide-details variant="outlined" @update:model-value="cambiarCantidad(r, $event)" /><strong v-else>{{ r.cantidad }}</strong></div>
                <v-btn v-if="paso === 3 && !r.guardada" variant="outlined" color="error" prepend-icon="mdi-delete-outline" @click="eliminarNueva(r.clave)">Quitar</v-btn><span v-else-if="paso === 3" class="regalias-item-model">No eliminable</span>
              </div>
              </div>
            </div>
          </template>
          <div class="regalias-count">Total de unidades de regalía: <strong>{{ totalRegalias }}</strong></div>
          <v-alert v-if="paso === 4" type="warning" variant="tonal" class="regalias-confirm">Se guardarán {{ cambios.length }} cambios de regalías. El total de la compra seguirá siendo {{ dinero(carrito.total_neto) }}. Verifica las cantidades antes de confirmar.</v-alert>
        </v-card-text>
      </v-card>
    </template>

    <footer class="regalias-footer">
      <v-btn class="regalias-footer-btn" variant="outlined" :disabled="paso === 1 || guardando" prepend-icon="mdi-arrow-left" @click="paso--">Anterior</v-btn>
      <v-btn v-if="paso === 1 || paso === 3" class="regalias-footer-btn" color="primary" :disabled="!puedeAvanzar || cargandoCarritos || cargandoDetalle" append-icon="mdi-arrow-right" @click="siguiente">Continuar</v-btn>
      <v-btn v-else-if="paso === 4" class="regalias-footer-btn" color="success" prepend-icon="mdi-content-save-check" :loading="guardando" :disabled="!cambios.length" @click="guardar">Guardar regalías</v-btn>
    </footer>

    <DrawerBuscarCliente v-model="drawerBuscarCliente" @cerrar="cerrarBuscarCliente" />
    <DrawerBuscarRegalia v-model="drawerInventario" :articulos="inventario" :cargando="cargandoInventario" :error="inventarioError" @agregar="agregarRegalia" @recargar="cargarInventario" />
  </section>
</template>

<style src="@app/assets/css/agregar_regalias.css" scoped></style>
