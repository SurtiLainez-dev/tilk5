<template>
  <v-dialog
      :model-value="modelValue"
      transition="dialog-bottom-transition"
      scrollable
      class="cart-detail-dialog"
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card class="cart-detail-card">
      <div class="detail-header">
        <div>
          <div class="text-h6 font-weight-black">{{ tituloHeader }}</div>
          <div class="text-caption text-medium-emphasis mt-1">{{ subtituloHeader }}</div>
        </div>

        <v-btn icon="mdi-close" variant="text" @click="$emit('update:modelValue', false)" />
      </div>

      <v-divider />

      <v-card-text class="detail-body">
        <div v-if="loading || loadingInterno" class="loading-box">
          <v-progress-circular indeterminate color="primary" size="44" />
          <div class="mt-4 text-medium-emphasis">Cargando detalle del carrito...</div>
        </div>

        <div v-else-if="!detalleLocal" class="loading-box">
          <v-icon icon="mdi-cart-off" size="44" />
          <div class="mt-4 text-medium-emphasis">No se pudo cargar el carrito.</div>
        </div>

        <div v-else class="view-wrap">
          <div v-if="vista === 'articulos'" class="items-panel">
            <div class="top-config">
              <div>
                <div class="panel-title">
                  <v-icon icon="mdi-package-variant-closed" />
                  Artículos del carrito
                </div>
                <p>Selecciona un plan para cada artículo. Se guarda automáticamente.</p>
              </div>

              <v-checkbox
                  :model-value="esTodoContado"
                  label="Seleccionar plan de contado para todos"
                  color="primary"
                  hide-details
                  :disabled="guardandoPlanes"
                  @update:model-value="aplicarContadoTodos"
              />
            </div>

            <v-alert
                v-if="carritoMixtoInvalido"
                type="warning"
                variant="tonal"
                class="mb-4"
            >
              El carrito tiene mezcla incorrecta: si es contado, todos los planes deben ser contado sin plan_id. Si es crédito, todos los artículos deben tener plan de pago.
            </v-alert>

            <v-alert
                v-if="politicaCredito && planesTodosConPlan"
                :type="tipoAlertaCredito"
                variant="tonal"
                rounded="xl"
                class="mb-4 credito-alert"
                :icon="politicaCredito.icon"
            >
              <div>
                <div class="font-weight-black">{{ politicaCredito.titulo }}</div>
                <div class="text-body-2 mt-1">{{ politicaCredito.mensaje }}</div>

                <div class="credito-resumen mt-3">
                  <span>Disponible: <b>L {{ money(creditoDisponible) }}</b></span>
                  <span>Gran total: <b>L {{ money(totalCredito) }}</b></span>
                  <span>Frecuencia aprobada: <b>{{ frecuenciaPagoAprobada || '—' }}</b></span>
                  <span>Sin prima: <b>{{ aplicaSinPrima ? 'Sí' : 'No' }}</b></span>
                </div>
              </div>
            </v-alert>

            <div
                v-for="item in detalleLocal.items"
                :key="item.id"
                class="item-row"
                :class="{ selected: planSeleccionadoPorItem(item.id) }"
                @click="abrirPlanes(item)"
            >
              <div class="item-icon">
                <v-icon icon="mdi-package-variant" />
              </div>

              <div class="item-info">
                <div class="item-name">
                  {{ item.articulo ? item.articulo.nombre_articulo : 'Artículo sin nombre' }}
                </div>

                <div class="item-code">
                  Código: {{ item.articulo ? item.articulo.codigo_sistema : 'N/D' }}
                </div>

                <div class="item-meta">
                  <v-chip size="x-small" variant="tonal">
                    Cantidad: {{ item.cantidad }}
                  </v-chip>

                  <v-chip
                      size="x-small"
                      variant="tonal"
                      :color="item.planes_activos && item.planes_activos.length ? 'success' : 'grey'"
                  >
                    {{ item.planes_activos ? item.planes_activos.length : 0 }} planes
                  </v-chip>

                  <v-chip
                      v-if="planSeleccionadoPorItem(item.id)"
                      size="x-small"
                      color="success"
                      variant="flat"
                      prepend-icon="mdi-check"
                  >
                    Plan guardado
                  </v-chip>

                  <v-btn
                      v-if="planSeleccionadoPorItem(item.id)"
                      icon="mdi-close"
                      size="x-small"
                      color="warning"
                      variant="tonal"
                      @click.stop="quitarPlanSeleccionadoPorLinea(item.id)"
                  />

                  <v-btn
                      icon="mdi-trash-can-outline"
                      size="x-small"
                      color="error"
                      variant="tonal"
                      :loading="itemEliminandoId === item.id"
                      @click.stop="eliminarArticulo(item)"
                  />
                </div>
              </div>

              <div class="item-price">
                <div class="price-label">Contado</div>
                <div class="price-value">L {{ money(precioContadoItem(item)) }}</div>
              </div>
            </div>

            <CarritoResumenPlanesSeleccionados
                :planes="planesSeleccionados"
                :perfil="perfil"
                @quitar-plan="quitarPlanSeleccionadoPorLinea($event.cuerpo_carrito_compra_id)"
            />
          </div>

          <div v-else class="plans-view">
            <div class="plans-toolbar">
              <v-btn
                  variant="tonal"
                  color="primary"
                  prepend-icon="mdi-arrow-left"
                  rounded="lg"
                  @click="volverArticulos"
              >
                Volver a artículos
              </v-btn>
            </div>

            <CarritoPlanesArticulo
                :item="itemSeleccionado"
                @seleccionar-plan="registrarPlanArticulo"
            />
          </div>
        </div>

        <div class="footer-carrito">
          <div class="footer-info">
            <div>
              Configurados:
              <strong>{{ planesConfigurados }}/{{ totalArticulos }}</strong>
            </div>

            <div>
              Prima:
              <strong>L {{ money(totalPrima) }}</strong>
            </div>

            <div>
              Crédito:
              <strong>L {{ money(totalCredito) }}</strong>
            </div>
          </div>

          <v-btn
              v-if="bloqueoPorPrecalificacion"
              color="warning"
              size="large"
              prepend-icon="mdi-file-sign"
              :disabled="!puedeAvanzar || guardandoPlanes"
              @click="crearPrecalificacion"
          >
            Requiere precalificación
          </v-btn>

          <v-btn
              v-else
              color="primary"
              size="large"
              prepend-icon="mdi-arrow-right-bold"
              :disabled="!puedeAvanzar || guardandoPlanes"
              :loading="guardandoPlanes"
              @click="siguientePaso"
          >
            Siguiente
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>

  <v-dialog v-model="dialogCuotas" max-width="900" scrollable>
    <v-card class="cuotas-card">
      <div class="cuotas-header">
        <div>
          <h3>Vista previa de cuotas</h3>
          <p>Revisa las fechas y montos antes de crear la solicitud.</p>
        </div>

        <v-btn icon="mdi-close" variant="text" @click="dialogCuotas = false" />
      </div>

      <v-divider />

      <v-card-text>
        <v-row class="mb-4">
          <v-col cols="12" md="6">
            <v-text-field
                v-model="fechaPrimeraCuota"
                label="Fecha del pago inicial"
                type="date"
                variant="outlined"
                density="comfortable"
            />
          </v-col>
        </v-row>

        <div class="cuotas-list">
          <div
              v-for="grupo in previewCuotas"
              :key="grupo.fecha"
              class="fecha-grupo"
          >
            <div class="fecha-header">
              <div>
                <strong>{{ grupo.fecha }}</strong>
                <span>{{ grupo.pagos.length }} pagos programados</span>
              </div>

              <div class="fecha-total">
                L {{ money(grupo.total) }}
              </div>
            </div>

            <div
                v-for="pago in grupo.pagos"
                :key="pago.key"
                class="cuota-row"
            >
              <div>
                <strong>{{ pago.articulo }}</strong>
                <span>{{ pago.concepto }} · {{ pago.detalle }}</span>
              </div>

              <div>
                <small>Monto</small>
                <b>L {{ money(pago.monto) }}</b>
              </div>
            </div>
          </div>
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="tonal" @click="dialogCuotas = false">Volver</v-btn>
        <v-btn color="primary" prepend-icon="mdi-check" @click="confirmarSiguiente">
          Continuar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="dialogReferencias" max-width="900" scrollable>
    <v-card>
      <div class="cuotas-header">
        <div>
          <h3>Seleccionar referencias</h3>
          <p>Seleccione los contactos que acompañarán la solicitud de crédito.</p>
        </div>

        <v-btn icon="mdi-close" variant="text" @click="dialogReferencias = false" />
      </div>

      <v-divider />

      <v-card-text>
        <CarritoSeleccionReferencias
            :perfil="perfil"
            @volver="dialogReferencias = false; dialogCuotas = true"
            @continuar="continuarReferencias"
        />
      </v-card-text>
    </v-card>
  </v-dialog>

  <v-dialog v-model="dialogTerminos" max-width="900" scrollable>
    <v-card>
      <div class="cuotas-header">
        <div>
          <h3>Términos y condiciones</h3>
          <p>El cliente debe aceptar antes de firmar.</p>
        </div>

        <v-btn icon="mdi-close" variant="text" @click="dialogTerminos = false" />
      </div>

      <v-divider />

      <v-card-text>
        <CarritoTerminosCondiciones
            :perfil="perfil"
            @volver="dialogTerminos = false; dialogReferencias = true"
            @continuar="continuarTerminos"
        />
      </v-card-text>
    </v-card>
  </v-dialog>

  <CarritoFirmaCliente
      v-model="dialogFirma"
      :perfil="perfil"
      :payload="payloadFirma"
      @guardado="enviarSolicitudCredito"
  />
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

import {SdcV2Service} from "~/services/ventas/sdc.service";

import { useUiStore } from '~/store/ui'

type VistaCarrito =
    | 'articulos'
    | 'planes'

type FirmaResultado = {
  firma_base64: string
  firmado_en: string
}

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

const loadingInterno = ref(false)
const guardandoPlanes = ref(false)
const guardandoSdc = ref(false)

const itemEliminandoId = ref<
    number | null
>(null)

const infoGuardada = ref(false)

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

const aplicaSinPrima = computed(
    () => {
      return Number(
          limiteCreditoActual.value
              ?.aplica_sin_prima
          ?? 0
      ) === 1
    }
)

const planesTodosContado = computed(
    () => {
      return (
          totalArticulos.value > 0 &&
          planesConfigurados.value ===
          totalArticulos.value &&
          planesSeleccionados.value.every(
              (plan) => !plan.id_plan
          )
      )
    }
)

const planesTodosConPlan = computed(
    () => {
      return (
          totalArticulos.value > 0 &&
          planesConfigurados.value ===
          totalArticulos.value &&
          planesSeleccionados.value.every(
              (plan) => !!plan.id_plan
          )
      )
    }
)

const carritoMixtoInvalido = computed(
    () => {
      if (
          planesConfigurados.value === 0
      ) {
        return false
      }

      const tieneContado =
          planesSeleccionados.value.some(
              (plan) => !plan.id_plan
          )

      const tieneCredito =
          planesSeleccionados.value.some(
              (plan) => !!plan.id_plan
          )

      return tieneContado &&
          tieneCredito
    }
)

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
            return normalizarFrecuencia(
                    plan.periodo_pago
                ) !==
                frecuenciaPagoAprobada.value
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
              `Hay planes con frecuencia diferente a ${frecuenciaPagoAprobada.value}.`,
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

const puedeAvanzar = computed(() => {
  return (
      totalArticulos.value > 0 &&
      planesConfigurados.value ===
      totalArticulos.value &&
      infoGuardada.value &&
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
  if (
      carritoMixtoInvalido.value
  ) {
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

  if (
      planesTodosContado.value
  ) {
    emit(
        'siguiente',
        {
          carrito:
          detalleLocal.value
              .carrito,

          planes:
          planesSeleccionados.value,

          aplica_sdc: false,
          preview_cuotas: [],
        }
    )

    return
  }

  if (
      planesTodosConPlan.value
  ) {
    if (
        politicaCredito.value
            ?.requierePrecalificacion
    ) {
      useUi.notify(
          politicaCredito.value
              .mensaje,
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

        /*
         * ----------------------------------------------------------
         * PAGO INICIAL = SOLO PRIMA
         * ----------------------------------------------------------
         *
         * La prima NO cuenta como cuota.
         *
         * Ejemplo:
         *
         * Prima: L 1,600
         * Cuotas: 11
         *
         * Pago inicial = L 1,600
         *
         * Después vienen:
         * Cuota 1
         * Cuota 2
         * ...
         * Cuota 11
         */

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

        /*
         * ----------------------------------------------------------
         * CUOTAS
         * ----------------------------------------------------------
         *
         * La cuota 1 comienza DESPUÉS de la prima.
         *
         * Si la primera fecha seleccionada es 2026-09-03
         * y el período es mensual:
         *
         * Prima    -> 2026-09-03
         * Cuota 1  -> 2026-10-03
         * Cuota 2  -> 2026-11-03
         * ...
         */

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
.cart-detail-card {
  height: 100vh;
  max-height: 100vh;
  border-radius: 0;
  overflow: hidden;
}

.detail-header {
  min-height: 74px;
  padding: 18px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.detail-body {
  padding: 0;
  height: calc(100vh - 75px);
  overflow: hidden;
  position: relative;
}

.loading-box {
  height: 100%;
  display: grid;
  place-content: center;
  text-align: center;
}

.view-wrap {
  height: 100%;
  overflow: hidden;
  padding-bottom: 120px;
}

.items-panel {
  height: 100%;
  padding: 26px;
  overflow-y: auto;
  padding-bottom: 170px;
}

.top-config {
  margin-bottom: 24px;
  padding: 20px;
  border-radius: 24px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.top-config p {
  margin: 6px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 900;
  font-size: 22px;
}

.credito-alert {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.credito-resumen {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 13px;
}

.credito-resumen span {
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.65);
}

.item-row {
  display: grid;
  grid-template-columns: 76px 1fr 140px;
  gap: 18px;
  align-items: center;
  padding: 24px;
  border-radius: 26px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  margin-bottom: 18px;
  cursor: pointer;
  transition: 0.15s ease;
}

.item-row:hover,
.item-row.selected {
  border-color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.07);
}

.item-icon {
  width: 76px;
  height: 76px;
  border-radius: 22px;
  display: grid;
  place-items: center;
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
}

.item-name {
  font-weight: 900;
  font-size: 20px;
}

.item-code {
  font-size: 15px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  margin-top: 6px;
}

.item-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.item-price {
  text-align: right;
}

.price-label {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.price-value {
  font-weight: 900;
  font-size: 21px;
}

.plans-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: 120px;
}

.plans-toolbar {
  padding: 18px 22px 0;
}

.plans-view :deep(.plans-panel) {
  flex: 1;
  overflow-y: auto;
  background: transparent;
  padding-bottom: 170px;
}

.footer-carrito {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  min-height: 92px;
  padding: 14px 22px;
  background: rgb(var(--v-theme-surface));
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  z-index: 20;
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.08);
}

.footer-info {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.footer-info strong {
  display: block;
  font-size: 17px;
  color: rgb(var(--v-theme-on-surface));
}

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

@media (min-width: 601px) and (max-width: 960px) {
  :deep(.v-overlay__content) {
    width: 65vw !important;
    max-width: 65vw !important;
    height: 100vh;
    max-height: 100vh;
    margin-left: auto;
    margin-right: 0;
  }
}

@media (max-width: 600px) {
  :deep(.v-overlay__content) {
    width: 100vw !important;
    max-width: 100vw !important;
    height: 100vh;
    max-height: 100vh;
    margin: 0;
  }

  .items-panel {
    padding: 18px;
    padding-bottom: 210px;
  }

  .top-config {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px;
  }

  .panel-title {
    font-size: 18px;
  }

  .item-row {
    grid-template-columns: 52px 1fr;
    padding: 16px;
    border-radius: 20px;
  }

  .item-icon {
    width: 52px;
    height: 52px;
    border-radius: 16px;
  }

  .item-name {
    font-size: 16px;
  }

  .item-price {
    grid-column: 2;
    text-align: left;
  }

  .price-value {
    font-size: 18px;
  }

  .footer-carrito {
    min-height: 150px;
    flex-direction: column;
    align-items: stretch;
  }

  .footer-carrito .v-btn {
    width: 100%;
  }

  .footer-info {
    justify-content: space-between;
  }
}

.cuotas-card {
  border-radius: 22px;
  overflow: hidden;
}

.cuotas-header {
  padding: 18px 22px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.cuotas-header h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
}

.cuotas-header p {
  margin: 5px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.cuotas-list {
  display: grid;
  gap: 10px;
}

.fecha-grupo {
  border-radius: 20px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  overflow: hidden;
  background: rgb(var(--v-theme-surface));
}

.fecha-header {
  padding: 16px;
  background: rgba(var(--v-theme-primary), 0.12);
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.fecha-header strong {
  display: block;
  font-size: 18px;
  font-weight: 900;
}

.fecha-header span {
  display: block;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.fecha-total {
  font-size: 22px;
  font-weight: 900;
}

.cuota-row {
  display: grid;
  grid-template-columns: 1fr 130px;
  gap: 12px;
  align-items: center;
  padding: 14px 16px;
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgba(var(--v-theme-primary), 0.04);
}

.cuota-row strong {
  display: block;
  font-weight: 900;
}

.cuota-row span,
.cuota-row small {
  display: block;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

@media (max-width: 600px) {
  .cuota-row {
    grid-template-columns: 1fr;
  }
}
</style>
