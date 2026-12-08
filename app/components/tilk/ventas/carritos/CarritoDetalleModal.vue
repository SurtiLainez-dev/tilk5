<template>
  <!-- ============================================================
       MODAL PRINCIPAL DEL CARRITO
  ============================================================ -->

  <v-dialog
      :model-value="modelValue"
      transition="dialog-bottom-transition"
      scrollable
      class="cart-detail-dialog"
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card class="cart-detail-card">

      <!-- ========================================================
           HEADER
      ========================================================= -->
      <header class="detail-header">
        <div class="detail-header-main">
          <div class="detail-kicker">
            Carrito de compra
          </div>

          <div class="detail-title">
            {{ tituloHeader }}
          </div>

          <div class="detail-subtitle">
            {{ subtituloHeader }}
          </div>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            class="close-btn"
            @click="$emit('update:modelValue', false)"
        />
      </header>
      <v-alert
          v-if="carritoSoloLectura"
          type="info"
          variant="tonal"
          density="compact"
          class="cart-readonly-alert mx-4 my-2"
          icon="mdi-lock-outline"
      >
        Carrito en estado {{ detalleLocal?.carrito?.estado }}. Solo se pueden editar carritos abiertos.
      </v-alert>

      <v-divider />

      <!-- ========================================================
           CUERPO
      ========================================================= -->
      <v-card-text class="detail-body" :inert="carritoSoloLectura" :class="{ 'detail-body--readonly': carritoSoloLectura }">
        <v-alert v-if="!carritoSoloLectura && !planesTodosContado && unidadesAgrupadas" type="warning"
            variant="tonal" density="compact" class="aviso-unidades mb-4">
          Para solicitar crédito, separa las líneas con varias unidades y selecciona un plan para cada una.
        </v-alert>

        <!-- LOADING -->
        <div
            v-if="loading || loadingInterno"
            class="loading-box"
        >
          <v-progress-circular
              indeterminate
              color="primary"
              size="42"
          />

          <div class="loading-title">
            Cargando carrito
          </div>

          <div class="loading-subtitle">
            Estamos obteniendo la información más reciente.
          </div>
        </div>

        <!-- ERROR -->
        <div
            v-else-if="!detalleLocal"
            class="loading-box"
        >
          <div class="empty-icon">
            <v-icon
                icon="mdi-cart-off"
                size="30"
            />
          </div>

          <div class="loading-title">
            No se pudo cargar el carrito
          </div>

          <div class="loading-subtitle">
            Intenta volver a abrirlo.
          </div>
        </div>

        <!-- ======================================================
             CONTENIDO
        ======================================================= -->
        <div
            v-else
            class="view-wrap"
        >

          <!-- ====================================================
               VISTA DE ARTÍCULOS
          ===================================================== -->
          <div
              v-if="vista === 'articulos'"
              class="items-panel"
          >

            <!-- ================================================
                 ENCABEZADO DE CONFIGURACIÓN
            ================================================= -->
            <section class="top-config">
              <div class="top-config-main">
                <div class="section-icon">
                  <v-icon
                      icon="mdi-package-variant-closed"
                      size="21"
                  />
                </div>

                <div>
                  <div class="panel-title">
                    Artículos del carrito
                  </div>

                  <p>
                    Selecciona un plan para cada artículo.
                    Los cambios se guardan automáticamente.
                  </p>
                </div>
              </div>

              <div class="cash-toggle">
                <v-checkbox
                    :model-value="esTodoContado"
                    color="primary"
                    hide-details
                    :disabled="guardandoPlanes"
                    @update:model-value="aplicarContadoTodos"
                />

                <div>
                  <strong>
                    Todo de contado
                  </strong>

                  <small>
                    Aplicar precio de contado a todos los artículos.
                  </small>
                </div>
              </div>
            </section>

            <!-- ================================================
                 CARRITO MIXTO
            ================================================= -->
            <v-alert
                v-if="carritoMixtoInvalido"
                type="warning"
                variant="tonal"
                density="comfortable"
                rounded="lg"
                class="status-alert"
            >
              <strong>
                Cotización mixta
              </strong>

              <div class="mt-1">
                Puedes imprimir la cotización con contado y crédito. El envío a revisión requiere una modalidad por carrito.
              </div>
            </v-alert>

            <!-- ================================================
                 POLÍTICA DE CRÉDITO
            ================================================= -->
            <section
                v-if="politicaCredito && planesTodosConPlan"
                class="credit-status"
                :class="{
                  success: politicaCredito.color === 'success',
                  warning: politicaCredito.color === 'warning',
                  error: politicaCredito.color === 'error'
                }"
            >
              <div class="credit-status-head">
                <div class="credit-status-icon">
                  <v-icon
                      :icon="politicaCredito.icon"
                      size="21"
                  />
                </div>

                <div>
                  <strong>
                    {{ politicaCredito.titulo }}
                  </strong>

                  <p>
                    {{ politicaCredito.mensaje }}
                  </p>
                </div>
              </div>

              <div class="credit-meta">
                <div>
                  <span>
                    Disponible
                  </span>

                  <strong>
                    L {{ money(creditoDisponible) }}
                  </strong>
                </div>

                <div>
                  <span>
                    Gran total
                  </span>

                  <strong>
                    L {{ money(totalCredito) }}
                  </strong>
                </div>

                <div>
                  <span>
                    Frecuencia aprobada
                  </span>

                  <strong>
                    {{ frecuenciaPagoAprobada || '—' }}
                  </strong>
                </div>

                <div>
                  <span>
                    Sin prima
                  </span>

                  <strong>
                    {{ aplicaSinPrima ? 'Sí' : 'No' }}
                  </strong>
                </div>
              </div>
            </section>

            <!-- ================================================
                 LISTADO DE ARTÍCULOS
            ================================================= -->
            <section class="articles-section">

              <div class="articles-heading">
                <div>
                  <strong>
                    Productos
                  </strong>

                  <span>
                    {{ totalArticulos }}
                    {{ totalArticulos === 1 ? 'artículo' : 'artículos' }}
                  </span>
                </div>

                <div
                    v-if="guardandoPlanes"
                    class="saving-state"
                >
                  <v-progress-circular
                      indeterminate
                      size="15"
                      width="2"
                      color="primary"
                  />

                  Guardando...
                </div>
              </div>

              <div class="articles-list">
                <article
                    v-for="item in detalleLocal.items"
                    :key="item.id"
                    class="item-row"
                    :class="{
                      selected: planSeleccionadoPorItem(item.id)
                    }"
                    @click="abrirPlanes(item)"
                >
                  <!-- ICONO -->
                  <div class="item-icon">
                    <v-icon
                        icon="mdi-package-variant"
                        size="22"
                    />
                  </div>

                  <!-- INFORMACIÓN -->
                  <div class="item-info">
                    <div class="item-name">
                      {{
                        item.articulo
                            ? item.articulo.nombre_articulo
                            : 'Artículo sin nombre'
                      }}
                    </div>

                    <div class="item-code">
                      Código:
                      {{
                        item.articulo
                            ? item.articulo.codigo_sistema
                            : 'N/D'
                      }}
                    </div>

                    <div class="item-meta">
                      <span>
                        {{ item.cantidad }}
                        {{ Number(item.cantidad) === 1 ? 'unidad' : 'unidades' }}
                      </span>

                      <span class="meta-dot">
                        ·
                      </span>

                      <span>
                        {{
                          item.planes_activos
                              ? item.planes_activos.length
                              : 0
                        }}
                        planes disponibles
                      </span>
                    </div>

                    <div class="item-actions">
                      <v-chip v-if="esContadoSinPlan(item)" size="x-small" color="primary" variant="tonal">
                        Contado · L {{ money(precioContadoItem(item) * Number(item.cantidad)) }}
                      </v-chip>
                      <v-btn v-if="!carritoSoloLectura && Number(item.cantidad) > 1"
                          size="small" variant="tonal" color="primary" :loading="separandoUnidades"
                          @click.stop="separarUnidades(item.id)">
                        Separar unidades para crédito
                      </v-btn>
                      <v-chip
                          v-if="planSeleccionadoPorItem(item.id)"
                          size="x-small"
                          color="success"
                          variant="tonal"
                          prepend-icon="mdi-check-circle-outline"
                      >
                        Plan guardado
                      </v-chip>

                      <v-btn
                          v-if="planSeleccionadoPorItem(item.id)"
                          size="x-small"
                          variant="text"
                          color="warning"
                          prepend-icon="mdi-close-circle-outline"
                          @click.stop="quitarPlanSeleccionadoPorLinea(item.id)"
                      >
                        Quitar plan
                      </v-btn>

                      <v-btn
                          size="x-small"
                          variant="text"
                          color="error"
                          prepend-icon="mdi-trash-can-outline"
                          :loading="itemEliminandoId === item.id"
                          @click.stop="eliminarArticulo(item)"
                      >
                        Eliminar
                      </v-btn>
                    </div>
                  </div>

                  <!-- PRECIO -->
                  <div class="item-price">
                    <span>
                      Contado
                    </span>

                    <strong>
                      L {{ money(precioContadoItem(item)) }}
                    </strong>
                  </div>

                  <!-- INDICADOR -->
                  <div class="item-arrow">
                    <v-icon
                        icon="mdi-chevron-right"
                        size="22"
                    />
                  </div>
                </article>
              </div>

            </section>

            <!-- ================================================
                 RESUMEN
            ================================================= -->
            <CarritoResumenPlanesSeleccionados
                :planes="lineasCotizadas"
                :perfil="perfil"
                @quitar-plan="
                  quitarPlanSeleccionadoPorLinea(
                    $event.cuerpo_carrito_compra_id
                  )
                "
            />

          </div>

          <!-- ====================================================
               VISTA DE PLAN
          ===================================================== -->
          <div
              v-else
              class="plans-view"
          >
            <div class="plans-toolbar">
              <v-btn
                  variant="tonal"
                  color="primary"
                  prepend-icon="mdi-arrow-left"
                  rounded="lg"
                  size="small"
                  @click="volverArticulos"
              >
                Volver a artículos
              </v-btn>
            </div>

            <div class="plans-content">
              <CarritoPlanesArticulo
                  :item="itemSeleccionado"
                  :aplica-sin-prima="limiteCreditoActual?.aplica_sin_prima ?? 0"
                  @seleccionar-plan="registrarPlanArticulo"
              />
            </div>
          </div>

        </div>

        <!-- ======================================================
             FOOTER FIJO DEL LAYOUT
        ======================================================= -->
        <footer
            v-if="detalleLocal"
            class="footer-carrito"
        >
          <div class="footer-info">

            <div class="footer-stat">
              <span>
                Configurados
              </span>

              <strong>
                {{ lineasCotizadas.length }}/{{ totalArticulos }}
              </strong>
            </div>

            <div class="footer-divider" />

            <div class="footer-stat">
              <span>
                Prima de crédito
              </span>

              <strong>
                L {{ money(primaCotizada) }}
              </strong>
            </div>

            <div class="footer-divider" />

            <div v-if="contadoCotizado > 0" class="footer-stat">
              <span>Contado</span>
              <strong>L {{ money(contadoCotizado) }}</strong>
            </div>

            <div v-if="hayPlanesCotizados && contadoCotizado > 0" class="footer-stat">
              <span>Pago inicial estimado</span>
              <strong>L {{ money(redondear(primaCotizada + contadoCotizado)) }}</strong>
            </div>

            <div class="footer-stat">
              <span>
                Total cotizado
              </span>

              <strong>
                L {{ money(totalCotizado) }}
              </strong>
            </div>

          </div>

          <div class="footer-actions">

            <v-btn
                icon
                color="info"
                variant="tonal"
                size="default"
                class="flex-shrink-0"
                title="Imprimir cotización"
                :disabled="guardandoPlanes"
                @click="imprimirCotizacion"
            >
              <v-icon icon="mdi-printer-outline" size="22" />
            </v-btn>

            <v-btn
                v-if="bloqueoPorPrecalificacion"
                color="warning"
                size="large"
                prepend-icon="mdi-file-sign"
                :disabled="carritoSoloLectura || !puedeAvanzar || guardandoPlanes"
                class="footer-action"
                @click="crearPrecalificacion"
            >
              Requiere precalificación
            </v-btn>

            <v-btn
                v-else
                color="primary"
                size="large"
                prepend-icon="mdi-arrow-right"
                :disabled="carritoSoloLectura || !puedeAvanzar || guardandoPlanes"
                :loading="guardandoPlanes"
                class="footer-action"
                @click="siguientePaso"
            >
              Siguiente
            </v-btn>

          </div>
        </footer>

      </v-card-text>
    </v-card>
  </v-dialog>

  <!-- ============================================================
       PREVIEW DE CUOTAS
  ============================================================ -->
  <v-dialog
      v-model="dialogCuotas"
      max-width="900"
      scrollable
  >
    <v-card class="cuotas-card">
      <div class="cuotas-header">
        <div>
          <div class="dialog-kicker">
            Plan de pagos
          </div>

          <h3>
            Vista previa de cuotas
          </h3>

          <p>
            Revisa las fechas y montos antes de continuar.
          </p>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            @click="dialogCuotas = false"
        />
      </div>

      <v-divider />

      <v-card-text class="cuotas-body">
        <div class="date-config">
          <v-text-field
              v-model="fechaPrimeraCuota"
              label="Fecha del pago inicial"
              type="date"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-calendar-outline"
              hide-details
          />
        </div>

        <div class="cuotas-list">
          <section
              v-for="grupo in previewCuotas"
              :key="grupo.fecha"
              class="fecha-grupo"
          >
            <header class="fecha-header">
              <div>
                <strong>
                  {{ grupo.fecha }}
                </strong>

                <span>
                  {{ grupo.pagos.length }}
                  pagos programados
                </span>
              </div>

              <div class="fecha-total">
                L {{ money(grupo.total) }}
              </div>
            </header>

            <div
                v-for="pago in grupo.pagos"
                :key="pago.key"
                class="cuota-row"
            >
              <div>
                <strong>
                  {{ pago.articulo }}
                </strong>

                <span>
                  {{ pago.concepto }}
                  ·
                  {{ pago.detalle }}
                </span>
              </div>

              <div class="cuota-money">
                <small>
                  Monto
                </small>

                <b>
                  L {{ money(pago.monto) }}
                </b>
              </div>
            </div>
          </section>
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="dialog-actions">
        <v-spacer />

        <v-btn
            variant="text"
            @click="dialogCuotas = false"
        >
          Volver
        </v-btn>

        <v-btn
            color="primary"
            prepend-icon="mdi-check"
            @click="confirmarSiguiente"
        >
          Continuar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- ============================================================
       REFERENCIAS
  ============================================================ -->
  <v-dialog
      v-model="dialogReferencias"
      max-width="900"
      scrollable
  >
    <v-card class="secondary-dialog">
      <div class="cuotas-header">
        <div>
          <div class="dialog-kicker">
            Referencias
          </div>

          <h3>
            Seleccionar referencias
          </h3>

          <p>
            Seleccione los contactos que acompañarán la solicitud de crédito.
          </p>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            @click="dialogReferencias = false"
        />
      </div>

      <v-divider />

      <v-card-text>
        <CarritoSeleccionReferencias
            :perfil="perfil"
            @volver="
              dialogReferencias = false;
              dialogCuotas = true
            "
            @continuar="continuarReferencias"
        />
      </v-card-text>
    </v-card>
  </v-dialog>

  <!-- ============================================================
       TÉRMINOS
  ============================================================ -->
  <v-dialog
      v-model="dialogTerminos"
      max-width="900"
      scrollable
  >
    <v-card class="secondary-dialog">
      <div class="cuotas-header">
        <div>
          <div class="dialog-kicker">
            Confirmación
          </div>

          <h3>
            Términos y condiciones
          </h3>

          <p>
            El cliente debe aceptar antes de firmar.
          </p>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            @click="dialogTerminos = false"
        />
      </div>

      <v-divider />

      <v-card-text>
        <CarritoTerminosCondiciones
            :perfil="perfil"
            @volver="
              dialogTerminos = false;
              dialogReferencias = true
            "
            @continuar="continuarTerminos"
        />
      </v-card-text>
    </v-card>
  </v-dialog>

  <!-- =========================================================
      COTIZACIÓN
 ========================================================= -->
  <v-dialog
      v-model="dialogCotizacion"
      width="520"
      max-width="calc(100vw - 32px)"
      content-class="cotizacion-dialog-content"
      persistent
  >
    <v-card class="cotizacion-modal">

      <div class="cotizacion-modal-header">

        <div class="cotizacion-modal-heading">
        <span class="cotizacion-modal-kicker">
          COTIZACIÓN
        </span>

          <strong>
            Datos del prospecto
          </strong>

          <small>
            Estos datos aparecerán en el documento.
          </small>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            @click="cerrarDialogCotizacion"
        />

      </div>

      <v-divider />

      <div class="cotizacion-modal-body">

        <v-text-field
            v-model="cotizacionForm.nombre"
            label="Nombre del prospecto"
            prepend-inner-icon="mdi-account-outline"
            variant="outlined"
            density="comfortable"
            hide-details="auto"
            autofocus
            :rules="[
            v =>
              !!String(v || '').trim()
              || 'El nombre es obligatorio'
          ]"
            @keyup.enter="confirmarCotizacion"
        />

        <v-text-field
            v-model="cotizacionForm.direccion"
            label="Dirección"
            placeholder="Opcional"
            prepend-inner-icon="mdi-map-marker-outline"
            variant="outlined"
            density="comfortable"
            hide-details="auto"
            @keyup.enter="confirmarCotizacion"
        />

        <div class="cotizacion-carrito">

          <div class="cotizacion-carrito-icon">
            <v-icon
                icon="mdi-cart-outline"
                size="19"
            />
          </div>

          <div class="cotizacion-carrito-data">
            <span>Carrito</span>

            <strong>
              {{
                detalleLocal?.carrito?.nombre
                || 'Carrito de compra'
              }}
            </strong>

            <small>
              {{ detalleLocal?.carrito?.slug }}
            </small>
          </div>

        </div>

      </div>

      <v-divider />

      <div class="cotizacion-modal-actions">

        <v-btn
            variant="text"
            @click="cerrarDialogCotizacion"
        >
          Cancelar
        </v-btn>

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-printer-outline"
            :disabled="
            !String(
              cotizacionForm.nombre || ''
            ).trim()
          "
            @click="confirmarCotizacion"
        >
          Generar cotización
        </v-btn>

      </div>

    </v-card>
  </v-dialog>

  <!-- ============================================================
       FIRMA
  ============================================================ -->
  <CarritoFirmaCliente
      v-model="dialogFirma"
      :perfil="perfil"
      :payload="payloadFirma"
      @guardado="enviarSolicitudCredito"
  />

  <v-dialog
      v-model="dialogSeriesSinSdc"
      max-width="900"
      scrollable
      persistent
  >
    <v-card rounded="lg" class="position-relative">
      <v-card-text class="pa-0">
        <CarritoSeriesSinSdc
            :articulos="detalleLocal?.items || []"
            @volver="dialogSeriesSinSdc = false"
            @continuar="continuarSeriesSinSdc"
        />
      </v-card-text>

      <v-overlay
          :model-value="generandoVentaContado"
          contained
          persistent
          class="align-center justify-center"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="64"
        />
      </v-overlay>
    </v-card>
  </v-dialog>

</template>

<script setup lang="ts">
import {
  computed,
  ref,
  watch,
} from 'vue'

import { useRouter } from 'vue-router'

import type {
  ClienteType,
} from '@apptypes/api/cliente/ClienteType'

import CarritoSeriesSinSdc from '~/components/tilk/ventas/carritos/CarritoSeriesSinSdc.vue'

import {
  useCotizacionCarrito,
} from '~/composables/useCotizacionCarrito'
import CarritoPlanesArticulo
  from '~/components/tilk/ventas/carritos/CarritoPlanesArticulo.vue'

import CarritoResumenPlanesSeleccionados
  from '~/components/tilk/ventas/carritos/CarritoResumenPlanesSeleccionados.vue'

import CarritoSeleccionReferencias
  from '~/components/tilk/ventas/carritos/CarritoSeleccionReferencias.vue'

import CarritoTerminosCondiciones
  from '~/components/tilk/ventas/carritos/CarritoTerminosCondiciones.vue'

import CarritoFirmaCliente
  from '~/components/tilk/ventas/carritos/CarritoFirmaCliente.vue'

import {
  CarritoCompraService,
} from '~/services/ventas/carritocompra.service'

import { SdcV2Service } from "~/services/ventas/sdc.service";

import { useUiStore } from '~/store/ui'

type VistaCarrito =
    | 'articulos'
    | 'planes'

type FirmaResultado = {
  firma_base64: string
  firmado_en: string
}
const {
  generarCotizacion,
} = useCotizacionCarrito()

const dialogCotizacion = ref(false)

const cotizacionForm = ref({
  nombre: '',
  direccion: '',
})
type PagoCuota = {
  key: string
  fecha_original: string
  fecha: string
  articulo: string
  concepto: string
  detalle: string
  numero_cuota: number
  total_cuotas: number
  monto: number
  monto_prima: number
  monto_cuota: number
  tipo: 'PAGO_INICIAL' | 'CUOTA'
  periodo: 'SEMANAL' | 'QUINCENAL' | 'MENSUAL'
  cuerpo_carrito_compra_id: number
  articulo_id: number
}

type GrupoCuotas = {
  fecha: string
  total: number
  pagos: PagoCuota[]
}

const props = defineProps<{
  modelValue: boolean
  loading: boolean
  detalle: any
  slugCliente: string
  perfil: ClienteType
}>()
const mobileCotizacion = computed(() => {
  if (!import.meta.client) {
    return false
  }

  return window.innerWidth <= 600
})
const emit = defineEmits<{
  (
      e: 'update:modelValue',
      value: boolean
  ): void

  (
      e: 'guardar-info-carrito',
      data: any
  ): void

  (
      e: 'siguiente',
      data: any
  ): void

  (
      e: 'crear-precalificacion',
      data: any
  ): void
}>()

const router = useRouter()
const useUi = useUiStore()
const dialogSeriesSinSdc = ref(false)
const {
  eliminarArticuloCarrito,
  getDetallesCarrito,
  guardarPlanesCarrito,
  desactivarPlanLineaCarrito,
} = CarritoCompraService()

const {
  crearSolicitudCredito,
} = SdcV2Service()

const detalleLocal = ref<any>(null)

const vista = ref<VistaCarrito>(
    'articulos'
)

const itemSeleccionado = ref<any>(null)

const planesSeleccionados = ref<any[]>(
    []
)

const carritoService = CarritoCompraService()
const { $api2 } = useNuxtApp()
const separandoUnidades = ref(false)

async function separarUnidades(linea: string | number) {
  const slug = detalleLocal.value?.carrito?.slug
  if (!slug || separandoUnidades.value || carritoSoloLectura.value || guardandoPlanes.value) return
  separandoUnidades.value = true
  try {
    await $api2.post(`/carritos/${encodeURIComponent(slug)}/articulos/${encodeURIComponent(String(linea))}/separar-unidades`)
    detalleLocal.value = await getDetallesCarrito(slug)
    cargarPlanesGuardados(detalleLocal.value)
    infoGuardada.value = false
    useUi.notify('Selecciona un plan para cada unidad.', 'success')
  } catch (error) {
    useUi.notify(obtenerMensajeError(error, 'No se pudieron separar las unidades.'), 'error')
  } finally {
    separandoUnidades.value = false
  }
}
const generandoVentaContado = ref(false)
const loadingInterno = ref(false)
const guardandoPlanes = ref(false)
const guardandoSdc = ref(false)

const itemEliminandoId = ref<
    number | null
>(null)

const infoGuardada = ref(false)

const carritoSoloLectura = computed(() => {
  const estado = String(
      detalleLocal.value?.carrito?.estado ?? ''
  ).toUpperCase()

  return !!detalleLocal.value?.carrito && estado !== 'ABIERTO'
})

const dialogCuotas = ref(false)
const dialogReferencias = ref(false)
const dialogTerminos = ref(false)
const dialogFirma = ref(false)

const referenciasSeleccionadas = ref<
    any[]
>([])

const terminosAceptados = ref<any>(
    null
)

const payloadFirma = ref<any>(
    null
)

const fechaPrimeraCuota = ref(
    new Date()
        .toISOString()
        .slice(0, 10)
)

const totalArticulos = computed(() => {
  return Array.isArray(
      detalleLocal.value?.items
  )
      ? detalleLocal.value.items.length
      : 0
})

const planesConfigurados = computed(
    () => planesSeleccionados.value.length
)
const cantidadesCubiertas = computed(() => (detalleLocal.value?.items ?? []).every(item => {
  const planes = planesSeleccionados.value.filter(plan => String(plan.cuerpo_carrito_compra_id) === String(item.id))
  if (planes.length !== 1 || Number(planes[0]?.cantidad) !== Number(item.cantidad)) return false
  return planesTodosContado.value || Number(item.cantidad) === 1
}))
const unidadesAgrupadas = computed(() => planesSeleccionados.value.some(plan =>
  requiereSdc(plan) && (detalleLocal.value?.items ?? []).some(item =>
    String(item.id) === String(plan.cuerpo_carrito_compra_id) && Number(item.cantidad) > 1,
  ),
))

const totalCredito = computed(() => {
  return redondear(
      planesSeleccionados.value.reduce(
          (total, plan) => {
            return total +
                Number(
                    plan.total_credito || 0
                )
          },
          0
      )
  )
})

const totalPrima = computed(() => {
  return redondear(
      planesSeleccionados.value.reduce(
          (total, plan) => {
            return total +
                Number(
                    plan.prima_cliente || 0
                )
          },
          0
      )
  )
})

const limiteCreditoActual = computed(
    () => {
      return (
          (props.perfil as any)
              ?.limite_credito_actual
          ?? (props.perfil as any)
              ?.limiteCreditoActual
          ?? (props.perfil as any)
              ?.registro_limite_credito
          ?? null
      )
    }
)

const limiteCreditoId = computed<
    number | null
>(() => {
  const id =
      limiteCreditoActual.value?.id

  if (!id) {
    return null
  }

  return Number(id)
})

const creditoDisponible = computed(
    () => {
      return Number(
          limiteCreditoActual.value
              ?.monto_disponible
          ?? 0
      )
    }
)

const frecuenciaPagoAprobada =
    computed(() => {
      return String(
          limiteCreditoActual.value
              ?.forma_pago_aprobado
          ?? ''
      )
          .trim()
          .toUpperCase()
    })

/*
|--------------------------------------------------------------------------
| VALIDAR FRECUENCIA PERMITIDA
|--------------------------------------------------------------------------
|
| REGLA:
|
| Si tiene aprobado MENSUAL:
|   - MENSUAL     ✅
|   - QUINCENAL   ✅
|   - SEMANAL     ✅
|
| Si tiene aprobado QUINCENAL:
|   - MENSUAL     ❌
|   - QUINCENAL   ✅
|   - SEMANAL     ✅
|
| Si tiene aprobado SEMANAL:
|   - MENSUAL     ❌
|   - QUINCENAL   ❌
|   - SEMANAL     ✅
|
|--------------------------------------------------------------------------
*/

function frecuenciaPermitida(
    frecuenciaPlan: any,
    frecuenciaAprobada: any
) {
  const plan =
      normalizarFrecuencia(
          frecuenciaPlan
      )

  const aprobada =
      String(
          frecuenciaAprobada ?? ''
      )
          .trim()
          .toUpperCase()

  /*
   * Si por alguna razón no viene
   * frecuencia aprobada, esta validación
   * no bloquea.
   */
  if (!aprobada) {
    return true
  }

  /*
   * MENSUAL puede elegir cualquier
   * frecuencia igual o más frecuente.
   */
  if (
      aprobada === 'MENSUAL'
  ) {
    return [
      'MENSUAL',
      'QUINCENAL',
      'SEMANAL',
    ].includes(plan)
  }

  /*
   * QUINCENAL puede elegir
   * QUINCENAL o SEMANAL.
   */
  if (
      aprobada === 'QUINCENAL'
  ) {
    return [
      'QUINCENAL',
      'SEMANAL',
    ].includes(plan)
  }

  /*
   * SEMANAL solamente puede
   * elegir SEMANAL.
   */
  if (
      aprobada === 'SEMANAL'
  ) {
    return plan === 'SEMANAL'
  }

  return true
}

/*
|--------------------------------------------------------------------------
| TEXTO DE FRECUENCIAS PERMITIDAS
|--------------------------------------------------------------------------
*/

function textoFrecuenciasPermitidas(
    frecuenciaAprobada: any
) {
  const aprobada =
      String(
          frecuenciaAprobada ?? ''
      )
          .trim()
          .toUpperCase()

  if (
      aprobada === 'MENSUAL'
  ) {
    return 'MENSUAL, QUINCENAL o SEMANAL'
  }

  if (
      aprobada === 'QUINCENAL'
  ) {
    return 'QUINCENAL o SEMANAL'
  }

  if (
      aprobada === 'SEMANAL'
  ) {
    return 'SEMANAL'
  }

  return '—'
}

const aplicaSinPrima = computed(
    () => {
      return Number(
          limiteCreditoActual.value
              ?.aplica_sin_prima
          ?? 0
      ) === 1
    }
)

function requiereSdc(plan: any): boolean {
  if (!plan.id_plan) return false

  if (plan.necesario_sdc === null || plan.necesario_sdc === undefined) {
    return true
  }

  return Number(plan.necesario_sdc) === 1
}

const planesTodosContado = computed(() => {
  return (
      totalArticulos.value > 0 &&
      planesConfigurados.value === totalArticulos.value &&
      planesSeleccionados.value.every(
          (plan) => Number(plan.necesario_sdc) === 0
      )
  )
})

const planesTodosConPlan = computed(() => {
  return (
      totalArticulos.value > 0 &&
      planesConfigurados.value === totalArticulos.value &&
      planesSeleccionados.value.every(
          (plan) => Number(plan.necesario_sdc) === 1
      )
  )
})

const carritoMixtoInvalido = computed(
    () => {
      if (planesConfigurados.value === 0) return false

      const tieneContado = planesSeleccionados.value.some(
          (plan) => !requiereSdc(plan)
      )
      const tieneCredito = planesSeleccionados.value.some(
          (plan) => requiereSdc(plan)
      )

      return tieneContado && tieneCredito
    }
)

/*
|--------------------------------------------------------------------------
| FRECUENCIA NO APROBADA
|--------------------------------------------------------------------------
*/

const hayFrecuenciaNoAprobada =
    computed(() => {
      if (
          !frecuenciaPagoAprobada.value
      ) {
        return false
      }

      return planesSeleccionados.value
          .filter(
              (plan) => !!plan.id_plan
          )
          .some((plan) => {
            return !frecuenciaPermitida(
                plan.periodo_pago,
                frecuenciaPagoAprobada.value
            )
          })
    })

const hayPrimaNoPermitida =
    computed(() => {
      if (aplicaSinPrima.value) {
        return false
      }

      return planesSeleccionados.value
          .filter(
              (plan) => !!plan.id_plan
          )
          .some((plan) => {
            return Number(
                plan.prima_cliente || 0
            ) <= 0
          })
    })

const politicaCredito = computed(
    () => {
      if (
          !planesTodosConPlan.value
      ) {
        return null
      }

      if (
          !limiteCreditoActual.value
      ) {
        return {
          requierePrecalificacion: true,
          color: 'warning',
          icon:
              'mdi-alert-circle-outline',
          titulo:
              'Precalificación requerida',
          mensaje:
              'Este cliente no tiene un límite de crédito asignado.',
        }
      }

      if (
          limiteCreditoActual.value
              .estado !== 'ACTIVO'
      ) {
        return {
          requierePrecalificacion: true,
          color: 'warning',
          icon:
              'mdi-lock-alert-outline',
          titulo:
              'Límite no activo',
          mensaje:
              `El límite de crédito está en estado ${limiteCreditoActual.value.estado}.`,
        }
      }

      if (
          totalCredito.value >
          creditoDisponible.value
      ) {
        return {
          requierePrecalificacion: true,
          color: 'warning',
          icon:
              'mdi-credit-card-alert-outline',
          titulo:
              'Supera el crédito disponible',
          mensaje:
              'El gran total supera el crédito disponible del cliente.',
        }
      }

      /*
       * ÚNICO CAMBIO EN LA POLÍTICA:
       * ahora usa la jerarquía de frecuencias.
       */
      if (
          hayFrecuenciaNoAprobada.value
      ) {
        return {
          requierePrecalificacion: true,
          color: 'warning',
          icon:
              'mdi-calendar-alert-outline',
          titulo:
              'Frecuencia no aprobada',
          mensaje:
              `La frecuencia aprobada es ${frecuenciaPagoAprobada.value}. Los planes permitidos son ${textoFrecuenciasPermitidas(frecuenciaPagoAprobada.value)}.`,
        }
      }

      if (
          hayPrimaNoPermitida.value
      ) {
        return {
          requierePrecalificacion: true,
          color: 'warning',
          icon:
              'mdi-cash-alert',
          titulo:
              'Prima requerida',
          mensaje:
              'Este cliente no aplica sin prima y hay planes sin prima.',
        }
      }

      return {
        requierePrecalificacion: false,
        color: 'success',
        icon:
            'mdi-check-circle-outline',
        titulo:
            'Compra dentro del límite',
        mensaje:
            'La compra cumple con el límite, la frecuencia aprobada y la política de prima.',
      }
    }
)

const bloqueoPorPrecalificacion =
    computed(() => {
      return (
          planesTodosConPlan.value &&
          !!politicaCredito.value &&
          politicaCredito.value
              .requierePrecalificacion ===
          true
      )
    })
function obtenerNombreCliente() {
  const perfil =
      props.perfil as any

  if (perfil?.nombre) {
    return String(
        perfil.nombre
    ).trim()
  }

  return [
    perfil?.nombres,
    perfil?.apellidos,
  ]
      .filter(Boolean)
      .join(' ')
      .trim()
}

function imprimirCotizacion() {
  if (!puedeImprimirCotizacion.value) {
    useUi.notify(
        'Selecciona un plan para los artículos que ofrecen planes antes de imprimir.',
        'warning'
    )

    return
  }

  const carrito =
      detalleLocal.value?.carrito

  if (!carrito) {
    useUi.notify(
        'No se encontró la información del carrito.',
        'error'
    )

    return
  }

  cotizacionForm.value = {
    nombre:
        obtenerNombreCliente(),

    direccion: '',
  }

  dialogCotizacion.value = true
}

function cerrarDialogCotizacion() {
  dialogCotizacion.value = false
}

function confirmarCotizacion() {
  const nombre =
      String(
          cotizacionForm.value.nombre
          || ''
      ).trim()

  const direccion =
      String(
          cotizacionForm.value.direccion
          || ''
      ).trim()

  if (!nombre) {
    useUi.notify(
        'Debes ingresar el nombre del prospecto.',
        'warning'
    )

    return
  }

  const carrito =
      detalleLocal.value?.carrito

  if (!carrito?.slug) {
    useUi.notify(
        'El carrito no tiene un slug válido.',
        'error'
    )

    return
  }

  /*
   * ==========================================================
   * ITEMS ORIGINALES DEL CARRITO
   * ==========================================================
   *
   * Aquí está la información que usa la pantalla para mostrar:
   *
   * Contado
   * L 4,490.01
   *
   * NO dependemos del precio_contado que tenga guardado
   * planesSeleccionados.
   */
  const items =
      Array.isArray(
          detalleLocal.value?.items
      )
          ? detalleLocal.value.items
          : []

  if (!items.length) {
    useUi.notify(
        'El carrito no tiene artículos.',
        'warning'
    )

    return
  }

  /*
   * ==========================================================
   * CONSTRUIR PLANES PARA LA COTIZACIÓN
   * ==========================================================
   */
  const planesCotizacion = lineasCotizadas.value

  const sinPrecioContado =
      planesCotizacion.find(
          (plan: any) => {
            return (
                Number(
                    plan.precio_contado
                    ?? 0
                ) <= 0
            )
          }
      )

  if (sinPrecioContado) {
    console.error(
        'No se encontró precio de contado:',
        {
          plan:
          sinPrecioContado,

          items:
          detalleLocal.value?.items,
        }
    )

    useUi.notify(
        `No se pudo obtener el precio de contado de ${
            sinPrecioContado
                ?.nombre_articulo
            ?? 'uno de los artículos'
        }.`,
        'error'
    )

    return
  }

  try {
    generarCotizacion({
      prospecto: {
        nombre,

        direccion:
            direccion
                ? direccion
                : null,
      },

      carrito: {
        nombre:
            carrito.nombre
            ?? 'Carrito de compra',

        slug:
        carrito.slug,
      },

      planes:
      planesCotizacion,

      total_credito: redondear(planesCotizacion.reduce((total, plan) => total + plan.total_credito, 0)),
    })

    dialogCotizacion.value = false

  } catch (error: any) {
    console.error(
        'Error al generar cotización:',
        error
    )

    useUi.notify(
        error?.message
        ?? 'No se pudo generar la cotización.',
        'error'
    )
  }
}
const tipoAlertaCredito = computed(
    () => {
      if (
          !politicaCredito.value
      ) {
        return 'info'
      }

      if (
          politicaCredito.value.color ===
          'success'
      ) {
        return 'success'
      }

      if (
          politicaCredito.value.color ===
          'error'
      ) {
        return 'error'
      }

      return 'warning'
    }
)

const esTodoContado = computed(
    () => planesTodosContado.value
)
function esContadoSinPlan(item: any) {
  return !planSeleccionadoPorItem(item.id) && !item.planes_activos?.length && precioContadoItem(item) > 0
}

const lineasCotizadas = computed(() => (detalleLocal.value?.items ?? [])
    .flatMap((item: any) => {
    const guardado = planesSeleccionados.value.find(plan => String(plan.cuerpo_carrito_compra_id) === String(item.id))
    if (!guardado && !esContadoSinPlan(item)) return []
    const plan = guardado ?? crearPlanContadoItem(item)
    const cantidad = Number(item.cantidad)
    const precioContado = redondear(precioContadoItem(item))
    // Los dos planes de crédito devuelven prima, cuota y total unitarios.
    // Contado y contado en cuotas ya traen los importes de toda la línea.
    const factor = String(plan.tipo_venta).toUpperCase() === 'CREDITO' ? cantidad : 1
    return [{
      contado_automatico: !guardado,
      ...plan,
      cantidad,
      precio_contado: precioContado,
      total_precio_contado: redondear(precioContado * cantidad),
      prima_cliente: redondear(Number(plan.prima_cliente ?? plan.prima_sugerida ?? 0) * factor),
      cuota: plan.periodo_pago === 'CONTADO' ? 0 : redondear(Number(plan.cuota ?? 0) * factor),
      total_credito: redondear(Number(plan.total_credito ?? 0) * factor),
    }]
  }))

const hayPlanesCotizados = computed(() => lineasCotizadas.value.some(requiereSdc))
const primaCotizada = computed(() => redondear(lineasCotizadas.value
  .filter(requiereSdc).reduce((suma: number, plan: any) => suma + plan.prima_cliente, 0)))
const contadoCotizado = computed(() => redondear(lineasCotizadas.value
  .filter((plan: any) => !requiereSdc(plan)).reduce((suma: number, plan: any) => suma + plan.total_credito, 0)))
const totalCotizado = computed(() => redondear(lineasCotizadas.value
  .reduce((suma: number, plan: any) => suma + plan.total_credito, 0)))

const puedeImprimirCotizacion = computed(() => {
  const items = detalleLocal.value?.items ?? []
  return items.length > 0 && items.every((item) =>
    Number.isSafeInteger(Number(item.cantidad)) && Number(item.cantidad) > 0 &&
    (planSeleccionadoPorItem(item.id) || esContadoSinPlan(item)),
  )
})
const puedeAvanzar = computed(() => {
  return (
      totalArticulos.value > 0 &&
      planesConfigurados.value ===
      totalArticulos.value &&
      infoGuardada.value &&
      cantidadesCubiertas.value &&
      !carritoMixtoInvalido.value
  )
})

const previewCuotas = computed<
    GrupoCuotas[]
>(() => {
  return generarPreviewCuotas()
})

const tituloHeader = computed(() => {
  if (
      vista.value === 'planes' &&
      itemSeleccionado.value
  ) {
    return 'Plan de pago del artículo'
  }

  return detalleLocal.value?.carrito
          ?.nombre
      ?? 'Detalle del carrito'
})

const subtituloHeader = computed(
    () => {
      if (
          vista.value === 'planes' &&
          itemSeleccionado.value
      ) {
        return itemSeleccionado.value
                ?.articulo?.nombre_articulo
            ?? 'Artículo seleccionado'
      }

      return 'Selecciona un artículo para ver sus planes disponibles'
    }
)

watch(
    () => props.detalle,
    (value) => {
      detalleLocal.value = value
      vista.value = 'articulos'
      itemSeleccionado.value = null

      cargarPlanesGuardados(value)

      infoGuardada.value =
          planesSeleccionados.value.length >
          0 &&
          planesSeleccionados.value.length ===
          (
              Array.isArray(value?.items)
                  ? value.items.length
                  : 0
          )
    },
    {
      immediate: true,
    }
)

watch(
    () => props.modelValue,
    (value) => {
      if (!value) {
        cerrarFlujoSecundario()
      }
    }
)

function crearPrecalificacion() {
  emit(
      'crear-precalificacion',
      {
        origen: 'carrito',
        cliente: props.perfil,

        carrito_id:
            detalleLocal.value?.carrito
                ?.id
            ?? null,

        carrito_slug:
            detalleLocal.value?.carrito
                ?.slug
            ?? null,

        monto_credito:
            redondear(
                totalCredito.value
            ),

        prima:
            redondear(
                totalPrima.value
            ),

        modelo_articulo:
            planesSeleccionados.value
                ?.[0]?.codigo_sistema
            ?? '',

        nombre_articulo:
            planesSeleccionados.value
                ?.[0]?.nombre_articulo
            ?? '',

        frecuencia_solicitada:
            frecuenciaPagoMasUsada(),

        planes:
        planesSeleccionados.value,
      }
  )
}

function frecuenciaPagoMasUsada() {
  const frecuencias =
      planesSeleccionados.value
          .filter(
              (plan) => !!plan.id_plan
          )
          .map((plan) => {
            return normalizarFrecuencia(
                plan.periodo_pago
            )
          })
          .filter(Boolean)

  return frecuencias[0] ?? ''
}

function cargarPlanesGuardados(
    detalle: any
) {
  if (!detalle) {
    planesSeleccionados.value = []
    return
  }

  if (
      Array.isArray(
          detalle.planes_guardados_activos
      )
  ) {
    planesSeleccionados.value =
        detalle
            .planes_guardados_activos
            .map((plan: any) => {
              return normalizarPlanSeleccionado(
                  plan
              )
            })

    return
  }

  if (
      Array.isArray(detalle.items)
  ) {
    planesSeleccionados.value =
        detalle.items
            .filter((item: any) => {
              return !!item
                  .plan_guardado_activo
            })
            .map((item: any) => {
              const plan =
                  item.plan_guardado_activo

              return normalizarPlanSeleccionado(
                  {
                    ...plan,

                    cuerpo_carrito_compra_id:
                    item.id,

                    articulo_id:
                    item.articulo_id,

                    nombre_articulo:
                        item.articulo
                            ?.nombre_articulo
                        ?? 'Artículo',

                    codigo_sistema:
                        item.articulo
                            ?.codigo_sistema
                        ?? null,

                    cantidad:
                    item.cantidad,

                    precio_contado:
                        precioContadoItem(
                            item
                        ),
                  }
              )
            })

    return
  }

  planesSeleccionados.value = []
}

function abrirPlanes(item: any) {
  itemSeleccionado.value = item
  vista.value = 'planes'
}

function volverArticulos() {
  vista.value = 'articulos'
  itemSeleccionado.value = null
}

async function aplicarContadoTodos(
    value: boolean
) {
  if (!value) {
    return
  }

  if (
      !Array.isArray(
          detalleLocal.value?.items
      )
  ) {
    return
  }

  planesSeleccionados.value =
      detalleLocal.value.items.map(
          (item: any) => {
            return crearPlanContadoItem(
                item
            )
          }
      )

  await guardarPlanesAutomatico()
}

function crearPlanContadoItem(
    item: any
) {
  const precioContado =
      precioContadoItem(item)

  const cantidad = Number(
      item.cantidad || 1
  )

  return {
    cuerpo_carrito_compra_id:
        Number(item.id),

    articulo_id:
        Number(item.articulo_id),

    nombre_articulo:
        item.articulo
            ?.nombre_articulo
        ?? 'Artículo',

    codigo_sistema:
        item.articulo
            ?.codigo_sistema
        ?? null,

    cantidad,

    nombre_plan:
        'Precio de contado',

    id_plan: null,
    necesario_sdc: 0,

    precio_contado:
        redondear(precioContado),

    total_precio_contado:
        redondear(
            precioContado * cantidad
        ),

    prima_sugerida: 0,
    prima_cliente: 0,
    saldo_financiar: 0,
    plazo_meses: 1,
    cant_meses: 1,
    periodo_pago: 'CONTADO',
    cantidad_cuotas: 1,

    cuota:
        redondear(precioContado),

    total_credito:
        redondear(
            precioContado * cantidad
        ),

    interes_total: 0,
    tasa_interes_anual: 0,
    tipo_venta: 'CONTADO',
    tipo_calculo: 'FIJO',
  }
}

async function registrarPlanArticulo(
    data: any
) {
  if (!data) {
    return
  }

  const nuevo =
      normalizarPlanSeleccionado(
          data
      )

  const index =
      planesSeleccionados.value
          .findIndex((plan) => {
            return Number(
                plan
                    .cuerpo_carrito_compra_id
            ) === Number(
                nuevo
                    .cuerpo_carrito_compra_id
            )
          })

  if (index >= 0) {
    planesSeleccionados.value[
        index
        ] = nuevo
  } else {
    planesSeleccionados.value.push(
        nuevo
    )
  }

  vista.value = 'articulos'
  itemSeleccionado.value = null

  await guardarPlanesAutomatico()
}

function normalizarPlanSeleccionado(
    data: any
) {
  const cantidad = Number(
      data.cantidad || 1
  )

  const precioContado = Number(
      data.precio_contado
      ?? data.precio_actual
          ?.precio_contado
      ?? 0
  )

  return {
    cuerpo_carrito_compra_id:
        Number(
            data
                .cuerpo_carrito_compra_id
        ),

    articulo_id:
        Number(data.articulo_id),

    nombre_articulo:
        data.nombre_articulo
        ?? 'Artículo',

    codigo_sistema:
        data.codigo_sistema
        ?? null,

    cantidad,

    nombre_plan:
        data.nombre_plan
        ?? 'Plan seleccionado',

    id_plan:
        data.id_plan
        ?? data.tk2_precio_plan_id
        ?? null,

    necesario_sdc:
        data.necesario_sdc !== undefined &&
        data.necesario_sdc !== null
            ? Number(data.necesario_sdc)
            : (
                data.tipo_calculo === 'PROMOCION_CONTADO' ||
                !(data.id_plan ?? data.tk2_precio_plan_id)
                    ? 0
                    : 1
            ),

    precio_contado:
        redondear(precioContado),

    total_precio_contado:
        redondear(
            data.total_precio_contado
            ?? precioContado * cantidad
        ),

    prima_sugerida:
        redondear(
            data.prima_sugerida
            ?? 0
        ),

    prima_cliente:
        redondear(
            data.prima_cliente
            ?? 0
        ),

    saldo_financiar:
        redondear(
            data.saldo_financiar
            ?? 0
        ),

    plazo_meses:
        Number(
            data.plazo_meses
            ?? data.cant_meses
            ?? 1
        ),

    cant_meses:
        Number(
            data.cant_meses
            ?? data.plazo_meses
            ?? 1
        ),

    periodo_pago:
        normalizarFrecuencia(
            data.periodo_pago
            ?? 'MENSUAL'
        ),

    cantidad_cuotas:
        Number(
            data.cantidad_cuotas
            ?? 1
        ),

    cuota:
        redondear(
            data.cuota
            ?? 0
        ),

    total_credito:
        redondear(
            data.total_credito
            ?? 0
        ),

    interes_total:
        redondear(
            data.interes_total
            ?? 0
        ),

    tasa_interes_anual:
        Number(
            data.tasa_interes_anual
            ?? 0
        ),

    tipo_venta:
        data.tipo_venta
        ?? null,

    tipo_calculo:
        data.tipo_calculo
        ?? null,
  }
}

async function guardarPlanesAutomatico() {
  const carrito =
      detalleLocal.value?.carrito

  if (!carrito) {
    return
  }

  if (
      planesSeleccionados.value
          .length === 0
  ) {
    return
  }

  if (
      carritoMixtoInvalido.value
  ) {
    infoGuardada.value = false

    useUi.notify(
        'No puedes mezclar artículos de contado con planes de crédito.',
        'warning'
    )

    return
  }

  const slug = carrito.slug

  const payload = {
    carrito_id: carrito.id,
    carrito_slug: slug,

    total_articulos:
    totalArticulos.value,

    planes_configurados:
    planesConfigurados.value,

    total_prima:
        redondear(
            totalPrima.value
        ),

    total_credito:
        redondear(
            totalCredito.value
        ),

    planes:
    planesSeleccionados.value,
  }

  try {
    guardandoPlanes.value = true

    await guardarPlanesCarrito(
        slug,
        payload
    )

    const nuevoDetalle =
        await getDetallesCarrito(
            slug
        )

    detalleLocal.value =
        nuevoDetalle

    cargarPlanesGuardados(
        nuevoDetalle
    )

    infoGuardada.value =
        planesSeleccionados.value
            .length ===
        totalArticulos.value

    emit(
        'guardar-info-carrito',
        payload
    )
  } catch (error: any) {
    infoGuardada.value = false

    console.error(
        'Error al guardar planes:',
        error
    )

    useUi.notify(
        obtenerMensajeError(
            error,
            'No se pudieron guardar los planes del carrito.'
        ),
        'error'
    )
  } finally {
    guardandoPlanes.value = false
  }
}

async function eliminarArticulo(
    item: any
) {
  const carrito =
      detalleLocal.value?.carrito

  if (!carrito) {
    return
  }

  try {
    itemEliminandoId.value =
        Number(item.id)

    loadingInterno.value = true

    await eliminarArticuloCarrito(
        carrito.slug,
        item.id,
        props.slugCliente
    )

    const nuevoDetalle =
        await getDetallesCarrito(
            carrito.slug
        )

    detalleLocal.value =
        nuevoDetalle

    cargarPlanesGuardados(
        nuevoDetalle
    )

    itemSeleccionado.value = null
    vista.value = 'articulos'

    infoGuardada.value =
        totalArticulos.value > 0 &&
        planesSeleccionados.value
            .length ===
        totalArticulos.value
  } catch (error: any) {
    console.error(
        'Error al eliminar artículo:',
        error
    )

    useUi.notify(
        obtenerMensajeError(
            error,
            'No se pudo eliminar el artículo.'
        ),
        'error'
    )
  } finally {
    itemEliminandoId.value = null
    loadingInterno.value = false
  }
}

async function quitarPlanSeleccionadoPorLinea(
    lineaId: number
) {
  const carrito =
      detalleLocal.value?.carrito

  if (!carrito) {
    return
  }

  try {
    loadingInterno.value = true

    await desactivarPlanLineaCarrito(
        carrito.slug,
        lineaId
    )

    const nuevoDetalle =
        await getDetallesCarrito(
            carrito.slug
        )

    detalleLocal.value =
        nuevoDetalle

    cargarPlanesGuardados(
        nuevoDetalle
    )

    infoGuardada.value = false
    vista.value = 'articulos'
    itemSeleccionado.value = null
  } catch (error: any) {
    console.error(
        'Error al quitar plan:',
        error
    )

    useUi.notify(
        obtenerMensajeError(
            error,
            'No se pudo quitar el plan seleccionado.'
        ),
        'error'
    )
  } finally {
    loadingInterno.value = false
  }
}

function siguientePaso() {
  if (carritoSoloLectura.value) {
    useUi.notify('Este carrito ya fue convertido a venta y no puede modificarse.', 'warning')
    return
  }

  if (carritoMixtoInvalido.value) {
    useUi.notify(
        'El carrito debe ser completamente de contado o completamente de crédito.',
        'warning'
    )

    return
  }

  if (!puedeAvanzar.value) {
    useUi.notify(
        'Primero selecciona y guarda un plan para cada artículo.',
        'warning'
    )

    return
  }

  // CONTADO: abrir registro de series sin SDC
  if (planesTodosContado.value) {
    dialogSeriesSinSdc.value = true
    return
  }

  // CRÉDITO: mantener flujo original
  if (planesTodosConPlan.value) {
    if (politicaCredito.value?.requierePrecalificacion) {
      useUi.notify(
          politicaCredito.value.mensaje,
          'warning'
      )

      return
    }

    dialogCuotas.value = true
    return
  }

  useUi.notify(
      'Los planes seleccionados no son válidos.',
      'warning'
  )
}

async function continuarSeriesSinSdc(series: any[]) {
  if (generandoVentaContado.value) return

  const slug = detalleLocal.value?.carrito?.slug

  if (!slug) {
    useUi.notify('No se encontró el carrito.', 'error')
    return
  }

  generandoVentaContado.value = true

  try {
    const respuesta = await carritoService.generarVentaContado(
        slug,
        series
    )

    // El service puede devolver el JSON directamente
    // o la respuesta completa de Axios.


    // Cerrar modal de series
    dialogSeriesSinSdc.value = false

    useUi.notify('Se creo la venta exitosamente', 'success')
    // Cerrar modal principal del carrito
    emit('update:modelValue', false)


  } catch (error: any) {


    useUi.notify('Error al crear la venta', 'error')
  } finally {
    generandoVentaContado.value = false
  }
}

function confirmarSiguiente() {
  if (
      !fechaPrimeraCuota.value
  ) {
    useUi.notify(
        'Selecciona la fecha de la primera cuota.',
        'warning'
    )

    return
  }

  if (
      previewCuotas.value.length === 0
  ) {
    useUi.notify(
        'No se pudieron generar las cuotas.',
        'warning'
    )

    return
  }

  dialogCuotas.value = false
  dialogReferencias.value = true
}

function continuarReferencias(
    referencias: any[]
) {
  if (
      !Array.isArray(referencias) ||
      referencias.length === 0
  ) {
    useUi.notify(
        'Selecciona al menos una referencia.',
        'warning'
    )

    return
  }

  referenciasSeleccionadas.value =
      referencias

  dialogReferencias.value = false
  dialogTerminos.value = true
}

function continuarTerminos(
    data: any
) {
  if (!data) {
    useUi.notify(
        'El cliente debe aceptar los términos y condiciones.',
        'warning'
    )

    return
  }

  terminosAceptados.value = data

  payloadFirma.value = {
    carrito:
    detalleLocal.value?.carrito,

    planes:
        construirPlanesSnapshot(),

    aplica_sdc: true,

    fecha_primera_cuota:
    fechaPrimeraCuota.value,

    preview_cuotas:
    previewCuotas.value,

    referencias:
    referenciasSeleccionadas.value,

    terminos:
    terminosAceptados.value,
  }

  dialogTerminos.value = false
  dialogFirma.value = true
}

async function enviarSolicitudCredito(
    firma: FirmaResultado
) {
  if (guardandoSdc.value) {
    return
  }
  if (carritoSoloLectura.value || !puedeAvanzar.value || planesTodosContado.value) {
    useUi.notify('Verifica que el carrito siga abierto y cada unidad tenga un plan de crédito guardado.', 'warning')
    return
  }

  const carrito =
      detalleLocal.value?.carrito

  const clienteId = Number(
      (props.perfil as any)?.id
      ?? 0
  )

  if (!carrito?.id) {
    useUi.notify(
        'No se encontró el carrito de la solicitud.',
        'error'
    )

    return
  }

  if (!clienteId) {
    useUi.notify(
        'No se encontró el cliente de la solicitud.',
        'error'
    )

    return
  }

  if (
      !firma?.firma_base64
  ) {
    useUi.notify(
        'No se recibió la firma del cliente.',
        'error'
    )

    return
  }

  const planes =
      construirPlanesSnapshot()

  const cuotas =
      obtenerCuotasPlanas()

  if (planes.length === 0) {
    useUi.notify(
        'No se encontraron planes para guardar.',
        'warning'
    )

    return
  }

  if (cuotas.length === 0) {
    useUi.notify(
        'No se encontraron cuotas para guardar.',
        'warning'
    )

    return
  }

  const payload = {
    cliente_id: clienteId,

    carrito_compra_id:
        Number(carrito.id),

    carrito_slug:
        carrito.slug
        ?? null,

    limite_credito_id:
    limiteCreditoId.value,

    limite_credito_snapshot:
        limiteCreditoActual.value
            ? {
              ...limiteCreditoActual.value,
            }
            : null,

    fecha_primera_cuota:
    fechaPrimeraCuota.value,

    frecuencia_pago:
        obtenerFrecuenciaSolicitud(),

    planes,

    cuotas,

    referencias:
    referenciasSeleccionadas.value,

    terminos:
    terminosAceptados.value,

    firma_base64:
    firma.firma_base64,

    firmado_en:
    firma.firmado_en,
  }

  try {
    guardandoSdc.value = true

    const respuesta =
        await crearSolicitudCredito(
            payload
        )

    const solicitud =
        respuesta?.data
        ?? respuesta

    cerrarFlujoSecundario()

    emit(
        'update:modelValue',
        false
    )

    emit(
        'siguiente',
        {
          ...payloadFirma.value,
          sdc: solicitud,
        }
    )

    useUi.notify(
        respuesta?.message
        ?? 'La solicitud de crédito fue enviada correctamente.',
        'success'
    )

    await router.push(
        '/apps/tilk/ventas/perfiles/'
    )
  } catch (error: any) {
    console.error(
        'Error al crear la SDC:',
        error
    )

    useUi.notify(
        obtenerMensajeError(
            error,
            'No se pudo crear la solicitud de crédito.'
        ),
        'error'
    )
  } finally {
    guardandoSdc.value = false
  }
}

function construirPlanesSnapshot() {
  return planesSeleccionados.value
      .filter(
          (plan) => !!plan.id_plan
      )
      .map((plan) => {
        const cantidad = Number(
            plan.cantidad || 1
        )

        const precioContado =
            redondear(
                plan.precio_contado
                ?? 0
            )

        return {
          cuerpo_carrito_compra_id:
              Number(
                  plan
                      .cuerpo_carrito_compra_id
              ),

          articulo_id:
              Number(plan.articulo_id),

          id_plan:
              Number(plan.id_plan),

          nombre_articulo:
              plan.nombre_articulo
              ?? 'Artículo',

          codigo_sistema:
              plan.codigo_sistema
              ?? null,

          nombre_plan:
              plan.nombre_plan
              ?? 'Plan seleccionado',

          cantidad,

          precio_contado:
          precioContado,

          total_precio_contado:
              redondear(
                  plan.total_precio_contado
                  ?? precioContado * cantidad
              ),

          prima_sugerida:
              redondear(
                  plan.prima_sugerida
                  ?? 0
              ),

          prima_cliente:
              redondear(
                  plan.prima_cliente
                  ?? 0
              ),

          saldo_financiar:
              redondear(
                  plan.saldo_financiar
                  ?? 0
              ),

          plazo_meses:
              Number(
                  plan.plazo_meses
                  ?? plan.cant_meses
                  ?? 1
              ),

          cant_meses:
              Number(
                  plan.cant_meses
                  ?? plan.plazo_meses
                  ?? 1
              ),

          periodo_pago:
              normalizarFrecuencia(
                  plan.periodo_pago
              ),

          cantidad_cuotas:
              Number(
                  plan.cantidad_cuotas
                  ?? 1
              ),

          cuota:
              redondear(
                  plan.cuota
                  ?? 0
              ),

          total_credito:
              redondear(
                  plan.total_credito
                  ?? 0
              ),

          interes_total:
              redondear(
                  plan.interes_total
                  ?? 0
              ),

          tasa_interes_anual:
              Number(
                  plan.tasa_interes_anual
                  ?? 0
              ),

          tipo_venta:
              plan.tipo_venta
              ?? null,

          tipo_calculo:
              plan.tipo_calculo
              ?? null,
        }
      })
}

function generarPreviewCuotas():
    GrupoCuotas[] {
  const pagos: PagoCuota[] = []

  planesSeleccionados.value
      .filter(
          (plan) => !!plan.id_plan
      )
      .forEach((plan) => {
        const totalCuotas = Number(
            plan.cantidad_cuotas
            ?? 0
        )

        if (totalCuotas <= 0) {
          return
        }

        const cuota = redondear(
            plan.cuota
            ?? 0
        )

        const prima = redondear(
            plan.prima_cliente
            ?? 0
        )

        const periodo =
            normalizarFrecuencia(
                plan.periodo_pago
            ) as
                | 'SEMANAL'
                | 'QUINCENAL'
                | 'MENSUAL'

        if (prima > 0) {
          pagos.push({
            key:
                `${plan.cuerpo_carrito_compra_id}-prima`,

            fecha_original:
            fechaPrimeraCuota.value,

            fecha:
            fechaPrimeraCuota.value,

            articulo:
                plan.nombre_articulo
                ?? 'Artículo',

            concepto:
                'Prima',

            detalle:
                'Pago inicial',

            numero_cuota:
                0,

            total_cuotas:
            totalCuotas,

            monto:
            prima,

            monto_prima:
            prima,

            monto_cuota:
                0,

            tipo:
                'PAGO_INICIAL',

            periodo,

            cuerpo_carrito_compra_id:
                Number(
                    plan
                        .cuerpo_carrito_compra_id
                ),

            articulo_id:
                Number(
                    plan.articulo_id
                ),
          })
        }

        for (
            let numeroCuota = 1;
            numeroCuota <= totalCuotas;
            numeroCuota++
        ) {
          const fechaCalculada =
              calcularFechaCuota(
                  fechaPrimeraCuota.value,
                  numeroCuota,
                  periodo
              )

          pagos.push({
            key:
                `${plan.cuerpo_carrito_compra_id}-cuota-${numeroCuota}`,

            fecha_original:
            fechaCalculada,

            fecha:
            fechaCalculada,

            articulo:
                plan.nombre_articulo
                ?? 'Artículo',

            concepto:
                `Cuota ${numeroCuota} / ${totalCuotas}`,

            detalle:
            periodo,

            numero_cuota:
            numeroCuota,

            total_cuotas:
            totalCuotas,

            monto:
            cuota,

            monto_prima:
                0,

            monto_cuota:
            cuota,

            tipo:
                'CUOTA',

            periodo,

            cuerpo_carrito_compra_id:
                Number(
                    plan
                        .cuerpo_carrito_compra_id
                ),

            articulo_id:
                Number(
                    plan.articulo_id
                ),
          })
        }
      })

  return agruparPagosPorFecha(
      unirFechasCercanas(
          pagos
      )
  )
}

function obtenerCuotasPlanas() {
  return previewCuotas.value.flatMap(
      (grupo) => {
        return grupo.pagos.map(
            (pago) => {
              return {
                ...pago,
                fecha:
                grupo.fecha,
              }
            }
        )
      }
  )
}

function calcularFechaCuota(
    fechaInicio: string,
    numero: number,
    periodo: string
) {
  const fecha = new Date(
      `${fechaInicio}T00:00:00`
  )

  if (periodo === 'SEMANAL') {
    fecha.setDate(
        fecha.getDate() +
        numero * 7
    )
  } else if (
      periodo === 'QUINCENAL'
  ) {
    fecha.setDate(
        fecha.getDate() +
        numero * 15
    )
  } else {
    fecha.setMonth(
        fecha.getMonth() +
        numero
    )
  }

  return fecha
      .toISOString()
      .slice(0, 10)
}

function obtenerFrecuenciaSolicitud() {
  const frecuencias = Array.from(
      new Set(
          planesSeleccionados.value
              .filter(
                  (plan) => !!plan.id_plan
              )
              .map((plan) => {
                return normalizarFrecuencia(
                    plan.periodo_pago
                )
              })
              .filter(Boolean)
      )
  )

  if (
      frecuencias.length === 1
  ) {
    return frecuencias[0]
  }

  return 'MIXTO'
}

function normalizarFrecuencia(
    value: any
) {
  const frecuencia = String(
      value ?? ''
  )
      .trim()
      .toUpperCase()

  if (
      frecuencia === 'SEMANAL' ||
      frecuencia === 'QUINCENAL' ||
      frecuencia === 'MENSUAL'
  ) {
    return frecuencia
  }

  return 'MENSUAL'
}

function planSeleccionadoPorItem(
    itemId: number
) {
  return planesSeleccionados.value
      .some((plan) => {
        return Number(
            plan
                .cuerpo_carrito_compra_id
        ) === Number(itemId)
      })
}

function precioContadoItem(
    item: any
) {
  if (
      item?.precio_actual
          ?.precio_contado != null
  ) {
    return Number(
        item.precio_actual
            .precio_contado
        ?? 0
    )
  }

  if (
      item?.precio_seleccionado
          ?.precio_contado != null
  ) {
    return Number(
        item.precio_seleccionado
            .precio_contado
        ?? 0
    )
  }

  return 0
}

function money(value: any) {
  return Number(
      value || 0
  ).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
  )
}

function redondear(value: any) {
  return Math.round(
      Number(value || 0) * 100
  ) / 100
}

function unirFechasCercanas(
    pagos: PagoCuota[]
) {
  const ordenados = [...pagos]
      .sort((a, b) => {
        return (
            new Date(a.fecha)
                .getTime() -
            new Date(b.fecha)
                .getTime()
        )
      })

  const fechasBase: string[] = []

  ordenados.forEach((pago) => {
    const fechaPago = new Date(
        `${pago.fecha}T00:00:00`
    )

    const fechaCercana =
        fechasBase.find(
            (fecha) => {
              const fechaBase =
                  new Date(
                      `${fecha}T00:00:00`
                  )

              const diferencia =
                  Math.abs(
                      fechaPago.getTime() -
                      fechaBase.getTime()
                  )

              const dias =
                  diferencia /
                  (
                      1000 *
                      60 *
                      60 *
                      24
                  )

              return dias <= 2
            }
        )

    if (fechaCercana) {
      pago.fecha =
          fechaCercana
    } else {
      fechasBase.push(
          pago.fecha
      )
    }
  })

  return ordenados
}

function agruparPagosPorFecha(
    pagos: PagoCuota[]
): GrupoCuotas[] {
  const grupos: Record<
      string,
      GrupoCuotas
  > = {}

  pagos.forEach((pago) => {
    if (!grupos[pago.fecha]) {
      grupos[pago.fecha] = {
        fecha: pago.fecha,
        total: 0,
        pagos: [],
      }
    }

    grupos[pago.fecha]
        .pagos
        .push(pago)

    grupos[pago.fecha].total =
        redondear(
            grupos[pago.fecha]
                .total +
            Number(pago.monto || 0)
        )
  })

  return Object
      .values(grupos)
      .sort((a, b) => {
        return (
            new Date(a.fecha)
                .getTime() -
            new Date(b.fecha)
                .getTime()
        )
      })
}

function cerrarFlujoSecundario() {
  dialogFirma.value = false
  dialogTerminos.value = false
  dialogReferencias.value = false
  dialogCuotas.value = false

  referenciasSeleccionadas.value = []
  terminosAceptados.value = null
  payloadFirma.value = null
}

function obtenerMensajeError(
    error: any,
    fallback: string
) {
  const erroresValidacion =
      error?.response?.data
          ?.errors

  if (
      erroresValidacion &&
      typeof erroresValidacion ===
      'object'
  ) {
    const primerError =
        Object.values(
            erroresValidacion
        )
            .flat()
            .find(Boolean)

    if (primerError) {
      return String(
          primerError
      )
    }
  }

  return (
      error?.response?.data
          ?.message
      ?? error?.data?.message
      ?? error?.message
      ?? fallback
  )
}
</script>

<style scoped>
/* Estado de solo lectura: aviso compacto y contenido sin interacción */
.cart-readonly-alert {
  flex: 0 0 auto !important;
  min-height: 0 !important;
  height: auto !important;
  font-size: 13px;
  line-height: 1.35;
}
.aviso-unidades {
  flex: none;
  white-space: normal;
}

.detail-body--readonly {
  opacity: .58;
  cursor: not-allowed;
}

/*
|--------------------------------------------------------------------------
| MODAL
|--------------------------------------------------------------------------
*/

.cart-detail-card {
  height: 100vh;
  max-height: 100vh;

  display: flex;
  flex-direction: column;

  border-radius: 0;

  overflow: hidden;

  background:
      rgb(
          var(--v-theme-surface)
      );
}

/*
|--------------------------------------------------------------------------
| HEADER
|--------------------------------------------------------------------------
*/

.detail-header {
  min-height: 82px;

  flex: 0 0 auto;

  padding:
      18px
      28px;

  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 20px;
}

.detail-header-main {
  min-width: 0;
}

.detail-kicker {
  margin-bottom: 2px;

  font-size: 10px;
  font-weight: 800;

  text-transform: uppercase;

  letter-spacing: .07em;

  color:
      rgb(
          var(--v-theme-primary)
      );
}

.detail-title {
  font-size: 22px;

  line-height: 1.2;

  font-weight: 900;

  color:
      rgb(
          var(--v-theme-on-surface)
      );
}

.detail-subtitle {
  margin-top: 5px;

  font-size: 12px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

.close-btn {
  flex: 0 0 auto;
}

/*
|--------------------------------------------------------------------------
| BODY
|--------------------------------------------------------------------------
*/

.detail-body {
  flex: 1;

  min-height: 0;

  padding: 0;

  display: flex;
  flex-direction: column;

  overflow: hidden;
}

/*
|--------------------------------------------------------------------------
| LOADING
|--------------------------------------------------------------------------
*/

.loading-box {
  flex: 1;

  min-height: 0;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  padding: 30px;

  text-align: center;
}

.loading-title {
  margin-top: 13px;

  font-size: 14px;

  font-weight: 900;
}

.loading-subtitle {
  margin-top: 3px;

  max-width: 300px;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

.empty-icon {
  width: 54px;
  height: 54px;

  display: grid;
  place-items: center;

  border-radius: 15px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .45
      );

  background:
      rgba(
          var(--v-theme-surface-variant),
          .18
      );
}

/*
|--------------------------------------------------------------------------
| VIEW
|--------------------------------------------------------------------------
*/

.view-wrap {
  flex: 1;

  min-height: 0;

  overflow: hidden;
}

/*
|--------------------------------------------------------------------------
| PANEL ARTÍCULOS
|--------------------------------------------------------------------------
*/

.items-panel {
  height: 100%;

  overflow-y: auto;

  padding:
      24px
      28px
      30px;

  scrollbar-width: thin;
}

/*
|--------------------------------------------------------------------------
| TOP CONFIG
|--------------------------------------------------------------------------
*/

.top-config {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 22px;

  padding:
      0
      0
      20px;

  margin-bottom: 20px;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.top-config-main {
  display: flex;

  align-items: flex-start;

  gap: 11px;

  min-width: 0;
}

.section-icon {
  width: 36px;
  height: 36px;

  flex: 0 0 auto;

  display: grid;
  place-items: center;

  border-radius: 10px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .08
      );
}

.panel-title {
  font-size: 17px;

  font-weight: 900;
}

.top-config p {
  margin:
      4px
      0
      0;

  max-width: 380px;

  font-size: 11px;

  line-height: 1.45;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

/*
|--------------------------------------------------------------------------
| CONTADO PARA TODOS
|--------------------------------------------------------------------------
*/

.cash-toggle {
  flex: 0 0 auto;

  display: flex;

  align-items: center;

  gap: 4px;

  max-width: 250px;
}

.cash-toggle :deep(.v-selection-control) {
  min-height: auto;
}

.cash-toggle strong {
  display: block;

  font-size: 12px;

  font-weight: 850;
}

.cash-toggle small {
  display: block;

  margin-top: 2px;

  font-size: 9px;

  line-height: 1.35;

  color:
      rgba(
          var(--v-theme-on-surface),
          .46
      );
}

/*
|--------------------------------------------------------------------------
| ALERTA
|--------------------------------------------------------------------------
*/

.status-alert {
  margin-bottom: 18px;

  font-size: 12px;
}

/*
|--------------------------------------------------------------------------
| ESTADO DE CRÉDITO
|--------------------------------------------------------------------------
*/

.credit-status {
  margin-bottom: 22px;

  padding:
      15px
      0
      0;

  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.credit-status-head {
  display: flex;

  align-items: flex-start;

  gap: 10px;
}

.credit-status-icon {
  width: 32px;
  height: 32px;

  flex: 0 0 auto;

  display: grid;
  place-items: center;

  border-radius: 50%;

  background:
      rgba(
          var(--v-theme-primary),
          .08
      );
}

.credit-status.success .credit-status-icon {
  color:
      rgb(
          var(--v-theme-success)
      );

  background:
      rgba(
          var(--v-theme-success),
          .10
      );
}

.credit-status.warning .credit-status-icon {
  color:
      rgb(
          var(--v-theme-warning)
      );

  background:
      rgba(
          var(--v-theme-warning),
          .10
      );
}

.credit-status.error .credit-status-icon {
  color:
      rgb(
          var(--v-theme-error)
      );

  background:
      rgba(
          var(--v-theme-error),
          .10
      );
}

.credit-status-head strong {
  display: block;

  font-size: 14px;

  font-weight: 900;
}

.credit-status.success .credit-status-head strong {
  color:
      rgb(
          var(--v-theme-success)
      );
}

.credit-status.warning .credit-status-head strong {
  color:
      rgb(
          var(--v-theme-warning)
      );
}

.credit-status.error .credit-status-head strong {
  color:
      rgb(
          var(--v-theme-error)
      );
}

.credit-status-head p {
  margin:
      3px
      0
      0;

  font-size: 11px;

  line-height: 1.45;

  color:
      rgba(
          var(--v-theme-on-surface),
          .53
      );
}

/*
|--------------------------------------------------------------------------
| CREDIT META
|--------------------------------------------------------------------------
*/

.credit-meta {
  display: grid;

  grid-template-columns:
      repeat(
          4,
          minmax(
              0,
              1fr
          )
      );

  margin-top: 14px;
}

.credit-meta > div {
  min-width: 0;

  padding:
      11px
      14px
      13px;

  border-left:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.credit-meta > div:first-child {
  padding-left: 42px;

  border-left: 0;
}

.credit-meta span {
  display: block;

  font-size: 8px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .43
      );
}

.credit-meta strong {
  display: block;

  margin-top: 3px;

  font-size: 11px;

  font-weight: 850;

  overflow-wrap: anywhere;
}

/*
|--------------------------------------------------------------------------
| ARTICLES
|--------------------------------------------------------------------------
*/

.articles-section {
  margin-top: 4px;
}

.articles-heading {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 15px;

  margin-bottom: 9px;
}

.articles-heading > div:first-child {
  display: flex;

  align-items: baseline;

  gap: 7px;
}

.articles-heading strong {
  font-size: 13px;

  font-weight: 900;
}

.articles-heading span {
  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .42
      );
}

.saving-state {
  display: flex;

  align-items: center;

  gap: 5px;

  font-size: 9px;

  color:
      rgb(
          var(--v-theme-primary)
      );
}

/*
|--------------------------------------------------------------------------
| LISTA ARTÍCULOS
|--------------------------------------------------------------------------
*/

.articles-list {
  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/*
|--------------------------------------------------------------------------
| ARTÍCULO
|--------------------------------------------------------------------------
*/

.item-row {
  display: grid;

  grid-template-columns:
      46px
      minmax(0, 1fr)
      auto
      24px;

  gap: 13px;

  align-items: center;

  padding:
      16px
      4px;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  cursor: pointer;

  transition:
      background-color
      .15s ease;
}

.item-row:hover {
  background:
      rgba(
          var(--v-theme-primary),
          .025
      );
}

.item-row.selected {
  background:
      rgba(
          var(--v-theme-primary),
          .045
      );
}

/*
|--------------------------------------------------------------------------
| ICONO
|--------------------------------------------------------------------------
*/

.item-icon {
  width: 42px;
  height: 42px;

  display: grid;
  place-items: center;

  border-radius: 12px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .085
      );
}

/*
|--------------------------------------------------------------------------
| INFO
|--------------------------------------------------------------------------
*/

.item-info {
  min-width: 0;
}

.item-name {
  font-size: 14px;

  line-height: 1.35;

  font-weight: 900;
}

.item-code {
  margin-top: 3px;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .46
      );
}

.item-meta {
  display: flex;

  align-items: center;

  flex-wrap: wrap;

  gap: 4px;

  margin-top: 5px;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .50
      );
}

.meta-dot {
  opacity: .5;
}

/*
|--------------------------------------------------------------------------
| ACCIONES
|--------------------------------------------------------------------------
*/

.item-actions {
  display: flex;

  align-items: center;

  flex-wrap: wrap;

  gap: 3px;

  margin-top: 8px;
}

.item-actions :deep(.v-btn) {
  min-width: auto;

  padding:
      0
      6px;

  letter-spacing: 0;

  text-transform: none;

  font-size: 9px;
}

/*
|--------------------------------------------------------------------------
| PRECIO
|--------------------------------------------------------------------------
*/

.item-price {
  min-width: 110px;

  text-align: right;
}

.item-price span {
  display: block;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .43
      );
}

.item-price strong {
  display: block;

  margin-top: 2px;

  font-size: 16px;

  font-weight: 900;

  white-space: nowrap;
}

.item-arrow {
  color:
      rgba(
          var(--v-theme-on-surface),
          .28
      );
}

/*
|--------------------------------------------------------------------------
| PLAN VIEW
|--------------------------------------------------------------------------
*/

.plans-view {
  height: 100%;

  display: flex;
  flex-direction: column;

  min-height: 0;

  overflow: hidden;
}

.plans-toolbar {
  flex: 0 0 auto;

  padding:
      16px
      28px
      10px;
}

.plans-content {
  flex: 1;

  min-height: 0;

  overflow-y: auto;
}

.plans-content :deep(.plans-panel) {
  background: transparent;
}

/*
|--------------------------------------------------------------------------
| FOOTER
|--------------------------------------------------------------------------
*/

.footer-carrito {
  flex: 0 0 auto;

  min-height: 78px;

  padding:
      11px
      28px;

  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 18px;

  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  background:
      rgb(
          var(--v-theme-surface)
      );

  box-shadow:
      0
      -5px
      18px
      rgba(
          0,
          0,
          0,
          .035
      );

  z-index: 5;
}

.footer-info {
  display: flex;

  align-items: stretch;

  gap: 0;

  min-width: 0;
}

.footer-stat {
  min-width: 90px;

  padding:
      0
      16px;
}

.footer-stat:first-child {
  padding-left: 0;
}

.footer-stat span {
  display: block;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .45
      );
}

.footer-stat strong {
  display: block;

  margin-top: 2px;

  font-size: 14px;

  font-weight: 900;

  white-space: nowrap;
}

.footer-divider {
  width: 1px;

  flex: 0 0 1px;

  background:
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/*
|--------------------------------------------------------------------------
| ACCIONES DEL FOOTER
|--------------------------------------------------------------------------
|
| Aquí viven:
|
| Imprimir
| Siguiente / Requiere precalificación
|
|--------------------------------------------------------------------------
*/

.footer-actions {
  flex: 0 0 auto;

  display: flex;

  align-items: center;
  justify-content: flex-end;

  gap: 9px;
}

.footer-action {
  flex: 0 0 auto;

  min-width: 150px;

  text-transform: none;

  font-weight: 850;

  letter-spacing: .02em;
}

/*
|--------------------------------------------------------------------------
| BOTÓN IMPRIMIR
|--------------------------------------------------------------------------
*/

.footer-actions .v-btn {
  white-space: nowrap;
}

/*
|--------------------------------------------------------------------------
| ANCHO MODAL PC
|--------------------------------------------------------------------------
*/

@media (min-width: 961px) {

  :deep(.v-overlay__content) {
    width: 50vw !important;
    max-width: 50vw !important;

    height: 100vh;
    max-height: 100vh;

    margin-left: auto;
    margin-right: 0;
  }
}

/*
|--------------------------------------------------------------------------
| TABLET
|--------------------------------------------------------------------------
*/

@media (
min-width: 601px
) and (
max-width: 960px
) {

  :deep(.v-overlay__content) {
    width: 70vw !important;
    max-width: 70vw !important;

    height: 100vh;
    max-height: 100vh;

    margin-left: auto;
    margin-right: 0;
  }

  .items-panel {
    padding:
        22px
        22px
        28px;
  }

  .detail-header {
    padding:
        17px
        22px;
  }

  .plans-toolbar {
    padding-left: 22px;
    padding-right: 22px;
  }

  .credit-meta {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .credit-meta > div:nth-child(3) {
    border-left: 0;
  }

  .credit-meta > div:first-child,
  .credit-meta > div:nth-child(3) {
    padding-left: 42px;
  }

  /*
  |--------------------------------------------------------------------------
  | FOOTER TABLET
  |--------------------------------------------------------------------------
  */

  .footer-carrito {
    padding:
        11px
        22px;

    gap: 12px;
  }

  .footer-stat {
    min-width: 76px;

    padding:
        0
        10px;
  }

  .footer-stat strong {
    font-size: 13px;
  }

  .footer-actions {
    gap: 7px;
  }

  .footer-action {
    min-width: 125px;

    padding-left: 12px;
    padding-right: 12px;
  }
}

/*
|--------------------------------------------------------------------------
| MOBILE
|--------------------------------------------------------------------------
*/

@media (max-width: 600px) {

  :deep(.v-overlay__content) {
    width: 100vw !important;
    max-width: 100vw !important;

    height: 100vh;
    max-height: 100vh;

    margin: 0;
  }

  /*
  |--------------------------------------------------------------------------
  | HEADER
  |--------------------------------------------------------------------------
  */

  .detail-header {
    min-height: 72px;

    padding:
        14px
        16px;
  }

  .detail-title {
    font-size: 18px;
  }

  .detail-subtitle {
    font-size: 10px;
  }

  /*
  |--------------------------------------------------------------------------
  | PANEL
  |--------------------------------------------------------------------------
  */

  .items-panel {
    padding:
        17px
        16px
        22px;
  }

  /*
  |--------------------------------------------------------------------------
  | CONFIG
  |--------------------------------------------------------------------------
  */

  .top-config {
    align-items: flex-start;

    flex-direction: column;

    gap: 14px;

    padding-bottom: 16px;

    margin-bottom: 16px;
  }

  .panel-title {
    font-size: 15px;
  }

  .cash-toggle {
    max-width: none;

    width: 100%;
  }

  /*
  |--------------------------------------------------------------------------
  | CRÉDITO
  |--------------------------------------------------------------------------
  */

  .credit-meta {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .credit-meta > div {
    padding:
        9px
        8px;
  }

  .credit-meta > div:first-child {
    padding-left: 42px;
  }

  .credit-meta > div:nth-child(3) {
    padding-left: 42px;

    border-left: 0;
  }

  /*
  |--------------------------------------------------------------------------
  | ITEM
  |--------------------------------------------------------------------------
  */

  .item-row {
    grid-template-columns:
        40px
        minmax(
            0,
            1fr
        )
        20px;

    gap: 10px;

    padding:
        14px
        2px;
  }

  .item-icon {
    width: 38px;
    height: 38px;

    border-radius: 11px;
  }

  .item-name {
    font-size: 13px;
  }

  .item-price {
    grid-column:
        2;

    grid-row:
        2;

    min-width: 0;

    text-align: left;

    margin-top: -3px;
  }

  .item-price span {
    display: inline;

    margin-right: 5px;
  }

  .item-price strong {
    display: inline;

    font-size: 13px;
  }

  .item-arrow {
    grid-column:
        3;

    grid-row:
        1;

    align-self: center;
  }

  .item-actions {
    gap: 2px;
  }

  /*
  |--------------------------------------------------------------------------
  | PLAN VIEW
  |--------------------------------------------------------------------------
  */

  .plans-toolbar {
    padding:
        14px
        16px
        8px;
  }

  /*
  |--------------------------------------------------------------------------
  | FOOTER MOBILE
  |--------------------------------------------------------------------------
  */

  .footer-carrito {
    min-height: 0;

    padding:
        10px
        16px
        12px;

    flex-direction: column;

    align-items: stretch;

    gap: 10px;
  }

  .footer-info {
    width: 100%;

    justify-content: space-between;
  }

  .footer-stat {
    flex: 1;

    min-width: 0;

    padding:
        0
        8px;
  }

  .footer-stat:first-child {
    padding-left: 0;
  }

  .footer-stat:last-of-type {
    padding-right: 0;
  }

  .footer-stat span {
    font-size: 8px;
  }

  .footer-stat strong {
    font-size: 12px;
  }

  /*
  |--------------------------------------------------------------------------
  | BOTONES FOOTER MOBILE
  |--------------------------------------------------------------------------
  |
  | Cuando existen los dos:
  |
  | [ Imprimir ] [ Siguiente ]
  |
  | ocupan exactamente la mitad cada uno.
  |
  |--------------------------------------------------------------------------
  */

  .footer-actions {
    width: 100%;

    display: grid;

    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );

    gap: 8px;
  }

  .footer-action {
    width: 100%;

    min-width: 0;

    margin: 0;
  }

  /*
   * Si por alguna razón solamente queda un botón,
   * puede ocupar correctamente su columna.
   */
  .footer-actions .v-btn {
    width: 100%;

    min-width: 0;
  }
}

/*
|--------------------------------------------------------------------------
| MOBILE PEQUEÑO
|--------------------------------------------------------------------------
*/

@media (max-width: 390px) {

  .credit-meta > div:first-child,
  .credit-meta > div:nth-child(3) {
    padding-left: 8px;
  }

  .item-actions :deep(.v-btn) {
    font-size: 8px;
  }

  .footer-stat strong {
    font-size: 11px;
  }

  /*
  |--------------------------------------------------------------------------
  | BOTONES
  |--------------------------------------------------------------------------
  |
  | En teléfonos muy angostos seguimos dejando ambos botones
  | lado a lado, pero más compactos.
  |
  |--------------------------------------------------------------------------
  */

  .footer-actions {
    gap: 6px;
  }

  .footer-action {
    font-size: 11px;

    letter-spacing: 0;
  }
}

/*
|--------------------------------------------------------------------------
| MODALES SECUNDARIOS
|--------------------------------------------------------------------------
*/

.cuotas-card,
.secondary-dialog {
  border-radius: 18px;

  overflow: hidden;
}

.cuotas-header {
  padding:
      20px
      24px;

  display: flex;

  align-items: flex-start;
  justify-content: space-between;

  gap: 16px;
}

.dialog-kicker {
  margin-bottom: 2px;

  font-size: 9px;

  font-weight: 800;

  text-transform: uppercase;

  letter-spacing: .06em;

  color:
      rgb(
          var(--v-theme-primary)
      );
}

.cuotas-header h3 {
  margin: 0;

  font-size: 20px;

  font-weight: 900;
}

.cuotas-header p {
  margin:
      4px
      0
      0;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

/*
|--------------------------------------------------------------------------
| CUOTAS
|--------------------------------------------------------------------------
*/

.cuotas-body {
  padding:
      20px
      24px;
}

.date-config {
  max-width: 370px;

  margin-bottom: 20px;
}

.cuotas-list {
  display: grid;

  gap: 0;

  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.fecha-grupo {
  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.fecha-header {
  padding:
      14px
      0;

  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 15px;
}

.fecha-header strong {
  display: block;

  font-size: 14px;

  font-weight: 900;
}

.fecha-header span {
  display: block;

  margin-top: 2px;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .46
      );
}

.fecha-total {
  flex: 0 0 auto;

  font-size: 17px;

  font-weight: 900;
}

.cuota-row {
  display: grid;

  grid-template-columns:
      minmax(
          0,
          1fr
      )
      120px;

  gap: 14px;

  align-items: center;

  padding:
      11px
      0
      11px
      16px;

  border-top:
      1px dashed
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.cuota-row strong {
  display: block;

  font-size: 12px;

  font-weight: 850;
}

.cuota-row span {
  display: block;

  margin-top: 2px;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .46
      );
}

.cuota-money {
  text-align: right;
}

.cuota-money small {
  display: block;

  font-size: 8px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .43
      );
}

.cuota-money b {
  display: block;

  margin-top: 2px;

  font-size: 12px;
}

.dialog-actions {
  padding:
      12px
      20px;
}

/*
|--------------------------------------------------------------------------
| MODALES SECUNDARIOS MOBILE
|--------------------------------------------------------------------------
*/

@media (max-width: 600px) {

  .cuotas-header {
    padding:
        16px;
  }

  .cuotas-header h3 {
    font-size: 17px;
  }

  .cuotas-body {
    padding:
        16px;
  }

  .date-config {
    max-width: none;
  }

  .cuota-row {
    grid-template-columns:
        1fr;

    padding-left: 0;
  }

  .cuota-money {
    text-align: left;
  }
}
/* ============================================================
   COTIZACIÓN - DIALOG COMPACTO
============================================================ */

:deep(.cotizacion-dialog-content) {
  height: auto !important;
  min-height: 0 !important;
  max-height: none !important;
}


/* CARD */

.cotizacion-modal {
  width: 100% !important;

  height: auto !important;
  min-height: 0 !important;
  max-height: none !important;

  display: block !important;

  border-radius: 14px !important;

  overflow: hidden;
}


/* ============================================================
   HEADER
============================================================ */

.cotizacion-modal-header {
  display: flex;

  align-items: flex-start;
  justify-content: space-between;

  gap: 12px;

  padding:
      16px
      18px
      13px;
}

.cotizacion-modal-heading {
  min-width: 0;
}

.cotizacion-modal-kicker {
  display: block;

  margin-bottom: 3px;

  font-size: 9px;
  line-height: 1;

  font-weight: 850;

  letter-spacing: .08em;

  color:
      rgb(
          var(--v-theme-primary)
      );
}

.cotizacion-modal-heading strong {
  display: block;

  font-size: 18px;
  line-height: 1.2;

  font-weight: 850;

  color:
      rgba(
          var(--v-theme-on-surface),
          .88
      );
}

.cotizacion-modal-heading small {
  display: block;

  margin-top: 4px;

  font-size: 10px;
  line-height: 1.3;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}


/* ============================================================
   BODY
============================================================ */

.cotizacion-modal-body {
  display: flex;

  flex-direction: column;

  gap: 12px;

  padding:
      16px
      18px;
}


/* ============================================================
   CARRITO
============================================================ */

.cotizacion-carrito {
  display: flex;

  align-items: center;

  gap: 10px;

  padding:
      9px
      11px;

  min-height: 56px;

  border-radius: 9px;

  background:
      rgba(
          var(--v-theme-primary),
          .055
      );
}

.cotizacion-carrito-icon {
  flex:
      0
      0
      32px;

  width: 32px;
  height: 32px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 8px;

  background:
      rgba(
          var(--v-theme-primary),
          .10
      );

  color:
      rgb(
          var(--v-theme-primary)
      );
}

.cotizacion-carrito-data {
  min-width: 0;

  flex: 1;
}

.cotizacion-carrito-data span {
  display: block;

  font-size: 8px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .45
      );
}

.cotizacion-carrito-data strong {
  display: block;

  margin-top: 1px;

  font-size: 11px;
  line-height: 1.25;

  font-weight: 850;
}

.cotizacion-carrito-data small {
  display: block;

  margin-top: 3px;

  overflow: hidden;

  text-overflow: ellipsis;

  white-space: nowrap;

  font-size: 8px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .42
      );
}


/* ============================================================
   BOTONES
============================================================ */

.cotizacion-modal-actions {
  display: flex;

  align-items: center;
  justify-content: flex-end;

  gap: 6px;

  padding:
      10px
      14px;
}


/* ============================================================
   MÓVIL
============================================================ */

@media (max-width: 600px) {

  :deep(.cotizacion-dialog-content) {
    width: 100% !important;

    max-width: 100% !important;

    height: 100dvh !important;

    max-height: 100dvh !important;

    margin: 0 !important;
  }

  .cotizacion-modal {
    width: 100% !important;

    height: 100dvh !important;
    min-height: 100dvh !important;
    max-height: 100dvh !important;

    display: flex !important;

    flex-direction: column;

    border-radius: 0 !important;
  }

  .cotizacion-modal-header {
    flex: 0 0 auto;

    padding:
        18px
        16px
        14px;
  }

  .cotizacion-modal-body {
    flex: 1;

    overflow-y: auto;

    padding:
        18px
        16px;

    gap: 14px;
  }

  .cotizacion-modal-actions {
    flex: 0 0 auto;

    padding:
        10px
        12px
        calc(
            10px +
            env(safe-area-inset-bottom)
        );
  }
}
</style>
