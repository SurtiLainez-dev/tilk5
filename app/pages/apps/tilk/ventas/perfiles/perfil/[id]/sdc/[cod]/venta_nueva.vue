<template>
  <div class="venta-page">
    <div v-if="st.loading" class="loading-container">
      <v-progress-circular indeterminate color="primary" size="42" />
      <span>Cargando información de la SDC...</span>
    </div>

    <v-alert
        v-else-if="st.error"
        type="error"
        variant="tonal"
        rounded="xl"
    >
      {{ st.error }}
    </v-alert>

    <template v-else-if="datos">
      <v-card class="venta-header" rounded="xl" variant="flat">
        <div class="header-icon">
          <v-icon icon="mdi-cart-check" size="30" />
        </div>

        <div class="header-info">
          <span class="header-kicker">Generar venta</span>
          <h1>{{ datos.solicitud.codigo }}</h1>
          <p>{{ nombreCliente }} · {{ datos.cliente.identidad }}</p>
        </div>

        <v-chip
            color="success"
            variant="tonal"
            prepend-icon="mdi-check-decagram"
        >
          {{ datos.solicitud.estado_revision }}
        </v-chip>
      </v-card>

      <v-expansion-panels
          v-model="panelActivo"
          variant="accordion"
          class="venta-panels"
      >
        <!-- ARTÍCULOS -->
        <v-expansion-panel value="articulos" rounded="xl">
          <v-expansion-panel-title>
            <div class="panel-title">
              <div
                  class="panel-number"
                  :class="{ completo: articulosValidos }"
              >
                <v-icon
                    v-if="articulosValidos"
                    icon="mdi-check"
                />
                <span v-else>1</span>
              </div>

              <div>
                <strong>Artículos y datos de inventario</strong>
                <span>
                  {{
                    articulosValidos
                        ? "Información completa"
                        : "Ingresa serie, color y fotografía"
                  }}
                </span>
              </div>
            </div>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <div class="articulos-lista">
              <v-card
                  v-for="(articulo, index) in articulos"
                  :key="`${articulo.detalle_id}-${index}`"
                  variant="outlined"
                  rounded="xl"
                  class="articulo-compacto"
              >
                <div class="articulo-compacto__top">
                  <div class="articulo-identidad">
                    <div class="articulo-indice">
                      {{ index + 1 }}
                    </div>

                    <div class="articulo-datos">
                      <div class="articulo-nombre">
                        {{ articulo.nombre }}
                      </div>

                      <div class="articulo-meta">
                        <span v-if="articulo.marca">
                          {{ articulo.marca }}
                        </span>

                        <span v-if="articulo.modelo">
                          {{ articulo.modelo }}
                        </span>

                        <span
                            v-if="Number(articulo.is_motocicleta) === 1"
                            class="articulo-tipo"
                        >
                          <v-icon icon="mdi-motorbike" size="14" />
                          Motocicleta
                        </span>
                      </div>
                    </div>
                  </div>

                  <v-icon
                      v-if="articuloCompleto(articulo)"
                      icon="mdi-check-circle"
                      color="success"
                      size="26"
                  />
                </div>

                <div class="articulo-compacto__acciones">
                  <v-btn
                      v-if="Number(articulo.is_motocicleta) === 1"
                      color="primary"
                      variant="tonal"
                      size="small"
                      prepend-icon="mdi-motorbike"
                      @click.stop="buscarMotocicleta(articulo, index)"
                  >
                    Buscar motocicleta
                  </v-btn>

                  <v-btn
                      color="primary"
                      variant="outlined"
                      size="small"
                      prepend-icon="mdi-barcode-scan"
                      @click.stop="buscarArticuloConSerie(articulo, index)"
                  >
                    Buscar artículo con serie
                  </v-btn>

                  <v-btn
                      color="secondary"
                      variant="outlined"
                      size="small"
                      prepend-icon="mdi-barcode-plus"
                      :loading="indiceGenerandoSerie === index"
                      :disabled="indiceGenerandoSerie !== null"
                      @click.stop="generarSerieArticulo(articulo, index)"
                  >
                    Generar serie
                  </v-btn>

                  <v-btn
                      :color="articulo.foto_serie ? 'success' : 'primary'"
                      :variant="articulo.foto_serie ? 'tonal' : 'outlined'"
                      size="small"
                      :prepend-icon="
                      articulo.foto_serie
                        ? 'mdi-check-circle'
                        : 'mdi-camera-plus-outline'
                    "
                      @click.stop="abrirFotoSerie(articulo, index)"
                  >
                    {{
                      articulo.foto_serie
                          ? "Foto de serie agregada"
                          : "Agregar foto de la serie"
                    }}
                  </v-btn>

                  <v-btn
                      v-if="articulo.inventario_seleccionado"
                      color="error"
                      variant="text"
                      size="small"
                      prepend-icon="mdi-close-circle-outline"
                      @click.stop="quitarArticuloSeleccionado(articulo)"
                  >
                    Quitar
                  </v-btn>
                </div>

                <div
                    v-if="articulo.inventario_seleccionado"
                    class="inventario-seleccionado"
                >
                  <v-icon icon="mdi-check-circle-outline" size="17" />

                  <div>
                    <strong>Artículo seleccionado del inventario</strong>
                    <span>
                      {{
                        articulo.inventario_seleccionado.descripcion ||
                        articulo.captura.serie_fabricante
                      }}
                    </span>
                  </div>
                </div>

                <div
                    v-if="articulo.foto_serie"
                    class="foto-serie-agregada"
                >
                  <div class="foto-serie-agregada__icono">
                    <v-icon icon="mdi-check-circle" size="19" />
                  </div>

                  <div>
                    <strong>Foto de serie agregada</strong>
                    <span>{{ articulo.foto_serie.nombre }}</span>
                  </div>

                  <v-btn
                      icon="mdi-eye-outline"
                      size="x-small"
                      variant="text"
                      color="success"
                      @click.stop="verFotoSerie(articulo)"
                  />
                </div>

                <div class="articulo-campos">
                  <v-text-field
                      v-model.trim="articulo.captura.serie_fabricante"
                      label="Serie del fabricante"
                      variant="outlined"
                      density="compact"
                      prepend-inner-icon="mdi-barcode"
                      :readonly="!!articulo.inventario_seleccionado"
                      :rules="[requerido]"
                      hide-details="auto"
                  />

                  <v-text-field
                      v-model.trim="articulo.captura.color"
                      label="Color"
                      variant="outlined"
                      density="compact"
                      prepend-inner-icon="mdi-palette-outline"
                      :readonly="!!articulo.inventario_seleccionado"
                      :rules="[requerido]"
                      hide-details="auto"
                  />

                  <template
                      v-if="Number(articulo.is_motocicleta) === 1"
                  >
                    <v-text-field
                        v-model.trim="articulo.captura.chasis"
                        label="Chasis"
                        variant="outlined"
                        density="compact"
                        prepend-inner-icon="mdi-car-info"
                        :readonly="!!articulo.inventario_seleccionado"
                        :rules="[requerido]"
                        hide-details="auto"
                    />

                    <v-text-field
                        v-model.trim="articulo.captura.motor"
                        label="Motor"
                        variant="outlined"
                        density="compact"
                        prepend-inner-icon="mdi-engine-outline"
                        :readonly="!!articulo.inventario_seleccionado"
                        :rules="[requerido]"
                        hide-details="auto"
                    />
                  </template>
                </div>
              </v-card>
            </div>

            <div class="panel-actions">
              <v-btn
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-check"
                  :disabled="!articulosValidos"
                  @click="completarArticulos"
              >
                Continuar al plan de pagos
              </v-btn>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>

        <!-- PLAN DE PAGOS -->
        <v-expansion-panel
            value="cuotas"
            rounded="xl"
            :disabled="!articulosValidos"
        >
          <v-expansion-panel-title>
            <div class="panel-title panel-title-pagos">
              <div
                  class="panel-number"
                  :class="{ completo: cuotasValidas }"
              >
                <v-icon
                    v-if="cuotasValidas"
                    icon="mdi-check"
                />
                <span v-else>2</span>
              </div>

              <div>
                <strong>Plan de pagos</strong>
                <span>
                  {{ cuotas.length }}
                  {{
                    cuotas.length === 1
                        ? "pago programado"
                        : "pagos programados"
                  }}
                  · Fechas definidas por el plan aprobado
                </span>
              </div>
            </div>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <div class="pagos-toolbar">
              <div>
                <strong>Visualización del plan</strong>
                <span>Selecciona cómo quieres revisar los pagos.</span>
              </div>

              <v-btn-toggle
                  v-model="vistaPagos"
                  mandatory
                  color="primary"
                  variant="outlined"
                  density="comfortable"
                  class="pagos-vista-toggle"
              >
                <v-btn
                    value="compacta"
                    prepend-icon="mdi-view-list-outline"
                >
                  Compacta
                </v-btn>

                <v-btn
                    value="plan"
                    prepend-icon="mdi-file-document-outline"
                >
                  Plan completo
                </v-btn>
              </v-btn-toggle>
            </div>

            <v-alert
                type="info"
                variant="tonal"
                rounded="lg"
                class="mb-4"
            >
              Las fechas corresponden al plan aprobado y no pueden
              modificarse desde esta pantalla.
            </v-alert>

            <!-- VISTA COMPACTA -->
            <div
                v-if="vistaPagos === 'compacta'"
                class="pagos-compactos"
            >
              <v-card
                  v-for="(pago, index) in cuotas"
                  :key="pagoKey(pago, index)"
                  variant="outlined"
                  rounded="xl"
                  class="pago-compacto"
                  :class="{
                  'pago-compacto--error': !!erroresFechas[index]
                }"
              >
                <div class="pago-compacto__cabecera">
                  <div class="pago-compacto__identidad">
                    <div class="pago-indice">
                      {{ pago.numero_pago || index + 1 }}
                    </div>

                    <div>
                      <strong>{{ nombrePago(pago, index) }}</strong>
                      <span>
                        {{ pago.detalle?.length || 0 }}
                        {{
                          pago.detalle?.length === 1
                              ? "artículo"
                              : "artículos"
                        }}
                      </span>
                    </div>
                  </div>

                  <div class="pago-compacto__total">
                    <span>Total</span>
                    <strong>{{ moneda(pago.total) }}</strong>
                  </div>

                  <div class="pago-fecha-lectura">
                    <v-icon
                        icon="mdi-calendar-outline"
                        size="20"
                    />

                    <div>
                      <span>Fecha de pago</span>
                      <strong>
                        {{ fechaBonita(pago.fecha_pago) }}
                      </strong>
                    </div>
                  </div>
                </div>

                <div
                    v-if="erroresFechas[index]"
                    class="pago-error-mobile"
                >
                  {{ erroresFechas[index] }}
                </div>

                <div class="pago-compacto__detalle">
                  <div
                      v-for="(detalle, detalleIndex) in pago.detalle || []"
                      :key="
                      `${pagoKey(pago, index)}-${
                        detalle.cuota_id || detalleIndex
                      }`
                    "
                      class="pago-articulo-compacto"
                  >
                    <div class="pago-articulo-icono">
                      <v-icon
                          :icon="
                          esDetallePrima(detalle)
                            ? 'mdi-cash-plus'
                            : 'mdi-package-variant-closed'
                        "
                          size="17"
                      />
                    </div>

                    <div class="pago-articulo-info">
                      <strong>
                        {{ nombreDetallePago(detalle, detalleIndex) }}
                      </strong>

                      <span>
                        {{ metaArticulo(detalle) }}
                      </span>

                      <small>
                        {{ descripcionCuota(detalle, pago, index) }}
                      </small>
                    </div>

                    <strong class="pago-articulo-monto">
                      {{ moneda(montoDetalle(detalle)) }}
                    </strong>
                  </div>
                </div>
              </v-card>
            </div>

            <!-- VISTA PLAN COMPLETO -->
            <v-card
                v-else
                variant="outlined"
                rounded="xl"
                class="plan-pagos-hoja"
            >
              <div class="plan-pagos-hoja__encabezado">
                <div>
                  <span>Plan de pagos</span>
                  <strong>{{ datos?.solicitud?.codigo }}</strong>
                </div>

                <div>
                  <span>Cliente</span>
                  <strong>{{ nombreCliente }}</strong>
                </div>
              </div>

              <div class="plan-pagos-listado">
                <section
                    v-for="(pago, index) in cuotas"
                    :key="`plan-${pagoKey(pago, index)}`"
                    class="plan-pago"
                >
                  <div class="plan-pago__cabecera">
                    <div class="plan-pago__numero">
                      <span>Pago</span>
                      <strong>
                        #{{ pago.numero_pago || index + 1 }}
                      </strong>
                    </div>

                    <div
                        class="plan-pago__fecha plan-pago__fecha--lectura"
                    >
                      <v-icon
                          icon="mdi-calendar-outline"
                          size="17"
                      />

                      <div>
                        <span>Fecha de pago</span>
                        <strong>
                          {{ fechaBonita(pago.fecha_pago) }}
                        </strong>
                      </div>
                    </div>

                    <div class="plan-pago__total">
                      <span>Total</span>
                      <strong>{{ moneda(pago.total) }}</strong>
                    </div>
                  </div>

                  <div class="plan-pago__articulos">
                    <div
                        v-for="(detalle, detalleIndex) in pago.detalle || []"
                        :key="
                        `plan-detalle-${
                          detalle.cuota_id || detalleIndex
                        }`
                      "
                        class="plan-pago__articulo"
                    >
                      <div>
                        <strong>
                          {{ nombreDetallePago(detalle, detalleIndex) }}
                        </strong>

                        <span>{{ metaArticulo(detalle) }}</span>

                        <small>
                          {{ descripcionCuota(detalle, pago, index) }}
                        </small>
                      </div>

                      <strong>
                        {{ moneda(montoDetalle(detalle)) }}
                      </strong>
                    </div>
                  </div>

                  <div
                      v-if="erroresFechas[index]"
                      class="plan-pago__error"
                  >
                    <v-icon
                        icon="mdi-alert-circle-outline"
                        size="16"
                    />
                    {{ erroresFechas[index] }}
                  </div>
                </section>
              </div>

              <div class="plan-pagos-hoja__total">
                <span>Total general del plan</span>
                <strong>{{ moneda(totalPlanPagos) }}</strong>
              </div>
            </v-card>

            <v-alert
                v-if="!cuotas.length"
                type="warning"
                variant="tonal"
                rounded="lg"
            >
              La solicitud no contiene pagos programados.
            </v-alert>

            <div class="panel-actions">
              <v-btn
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-check"
                  :disabled="!cuotasValidas"
                  @click="completarCuotas"
              >
                Continuar al resumen
              </v-btn>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>

        <!-- RESUMEN -->
        <v-expansion-panel
            value="resumen"
            rounded="xl"
            :disabled="!articulosValidos || !cuotasValidas"
        >
          <v-expansion-panel-title>
            <div class="panel-title">
              <div class="panel-number">
                <span>3</span>
              </div>

              <div>
                <strong>Resumen de la venta</strong>
                <span>
                  Confirma la información antes de generar la venta
                </span>
              </div>
            </div>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <div class="resumen-grid">
              <div class="resumen-item">
                <span>Prima</span>
                <strong>
                  {{ moneda(datos.solicitud.prima_total) }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>Total financiado</span>
                <strong>
                  {{ moneda(datos.solicitud.saldo_financiar) }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>Cantidad de pagos</span>
                <strong>{{ cuotas.length }}</strong>
              </div>

              <div class="resumen-item">
                <span>Fecha de vencimiento</span>
                <strong>
                  {{ fechaBonita(fechaVencimiento) }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>Frecuencia de pago</span>
                <strong>
                  <pre>{{datos.solicitud.frecuencia_pago}}</pre>
                </strong>
              </div>

              <div class="resumen-item principal">
                <span>Total del crédito</span>
                <strong>
                  {{ moneda(datos.solicitud.total_credito) }}
                </strong>
              </div>
            </div>

            <div class="distribucion-cuotas">
              <div class="distribucion-cuotas__header">
                <div>
                  <span class="distribucion-kicker">
                    Plan consolidado
                  </span>

                  <strong>Distribución de cuotas</strong>

                  <small>
                    Resumen de pagos agrupados por el mismo monto.
                  </small>
                </div>

                <v-chip
                    color="primary"
                    variant="tonal"
                    prepend-icon="mdi-calendar-multiple-check"
                >
                  {{ cuotas.length }}
                  {{ cuotas.length === 1 ? "pago" : "pagos" }}
                </v-chip>
              </div>

              <div
                  v-if="resumenCuotas.length"
                  class="distribucion-cuotas__lista"
              >
                <div
                    v-for="(grupo, index) in resumenCuotas"
                    :key="`${grupo.monto}-${index}`"
                    class="distribucion-cuota"
                >
                  <div class="distribucion-cuota__numero">
                    {{ index + 1 }}
                  </div>

                  <div class="distribucion-cuota__descripcion">
                    <strong>
                      {{ grupo.cantidad }}
                      {{
                        grupo.cantidad === 1
                            ? "cuota"
                            : "cuotas"
                      }}
                      de {{ moneda(grupo.monto) }}
                    </strong>

                    <span>
                      Subtotal: {{ moneda(grupo.total) }}
                    </span>
                  </div>

                  <div class="distribucion-cuota__monto">
                    <span>
                      {{ grupo.cantidad }} ×
                      {{ moneda(grupo.monto) }}
                    </span>

                    <strong>
                      {{ moneda(grupo.total) }}
                    </strong>
                  </div>
                </div>
              </div>

              <div
                  v-else
                  class="distribucion-cuotas__vacio"
              >
                No hay cuotas disponibles para resumir.
              </div>

              <div class="distribucion-cuotas__total">
                <span>Total del plan de pagos</span>
                <strong>
                  {{ moneda(totalResumenCuotas) }}
                </strong>
              </div>
            </div>

            <v-alert
                v-if="
                Math.abs(
                  totalResumenCuotas -
                  Number(datos.solicitud.total_credito || 0)
                ) > 0.01
              "
                type="warning"
                variant="tonal"
                rounded="lg"
                class="mt-4"
            >
              El total del plan de pagos es
              <strong>{{ moneda(totalResumenCuotas) }}</strong>
              y no coincide con el total del crédito de
              <strong>
                {{ moneda(datos.solicitud.total_credito) }}
              </strong>.
            </v-alert>

            <v-divider class="my-5" />

            <div class="confirmacion">
              <v-checkbox
                  v-model="confirmado"
                  label="Confirmo que revisé los artículos, series y fechas del plan de pagos."
                  hide-details
              />

              <v-btn
                  color="success"
                  size="large"
                  variant="flat"
                  prepend-icon="mdi-cart-check"
                  :disabled="!puedeGenerar"
                  @click="generarVenta"
              >
                Generar venta
              </v-btn>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>

      <!-- MODAL FOTO DE SERIE -->
      <v-dialog
          v-model="dialogFotoSerie"
          max-width="520"
          persistent
      >
        <v-card rounded="xl" class="foto-serie-dialog">
          <v-card-title class="foto-serie-dialog__title">
            <div class="foto-serie-dialog__icono">
              <v-icon icon="mdi-camera-plus-outline" />
            </div>

            <div>
              <strong>Agregar foto de la serie</strong>
              <span>
                {{
                  articuloFotoSeleccionado?.nombre ||
                  "Artículo"
                }}
              </span>
            </div>

            <v-spacer />

            <v-btn
                icon="mdi-close"
                variant="text"
                @click="cerrarFotoSerie"
            />
          </v-card-title>

          <v-divider />

          <v-card-text class="foto-serie-dialog__contenido">
            <div
                v-if="previewFotoSerie"
                class="foto-serie-preview"
            >
              <img
                  :src="previewFotoSerie"
                  alt="Vista previa de la serie"
              />

              <v-btn
                  color="error"
                  variant="tonal"
                  size="small"
                  prepend-icon="mdi-delete-outline"
                  @click="limpiarFotoTemporal"
              >
                Cambiar imagen
              </v-btn>
            </div>

            <v-file-input
                v-else
                v-model="archivoFotoSerie"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                label="Seleccionar foto"
                variant="outlined"
                prepend-inner-icon="mdi-image-outline"
                prepend-icon=""
                show-size
                :rules="[validarFotoSerie]"
                @update:model-value="procesarFotoSerie"
            />

            <v-alert
                type="info"
                variant="tonal"
                density="compact"
                rounded="lg"
                class="mt-3"
            >
              Toma una fotografía clara donde la serie del
              fabricante pueda leerse completamente.
            </v-alert>
          </v-card-text>
        </v-card>
      </v-dialog>

      <!-- MODAL VER FOTO -->
      <v-dialog
          v-model="dialogVerFotoSerie"
          max-width="760"
      >
        <v-card rounded="xl">
          <v-card-title class="d-flex align-center">
            <span>Foto de la serie</span>

            <v-spacer />

            <v-btn
                icon="mdi-close"
                variant="text"
                @click="dialogVerFotoSerie = false"
            />
          </v-card-title>

          <v-card-text>
            <img
                v-if="fotoSerieVisualizando"
                :src="fotoSerieVisualizando"
                class="foto-serie-grande"
                alt="Foto de la serie"
            />
          </v-card-text>
        </v-card>
      </v-dialog>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue"
import { useRoute } from "vue-router"
import { useTabsStore } from "~/store/tabs.store"
import { useTilkPestanasStore } from "~/store/tilk.store"
import { useUiStore } from "~/store/ui"
import {SdcV2Service} from "~/services/ventas/sdc.service";


const indiceGenerandoSerie = ref<number | null>(null)

type FotoSerieSeleccionada = {
  archivo: File
  nombre: string
  tipo: string
  tamanio: number
  preview: string
}

const route = useRoute()
const tabs = useTabsStore()
const tilk = useTilkPestanasStore()
const ui = useUiStore()
const { generarVentaSdc, generarSerieGenerica } = SdcV2Service()

const tabId = String(tabs.activeId || "")
const sdcCod = String(route.params.cod || "")
const clienteSlug = String(route.params.id || "")
const token = String(route.query.token || "")

const panelActivo = ref("articulos")
const confirmado = ref(false)
const articulos = ref<any[]>([])
const cuotas = ref<any[]>([])
const erroresFechas = ref<Record<number, string>>({})
const vistaPagos = ref<"compacta" | "plan">("compacta")

const dialogFotoSerie = ref(false)
const dialogVerFotoSerie = ref(false)
const articuloFotoSeleccionado = ref<any | null>(null)
const indiceArticuloFoto = ref(-1)
const archivoFotoSerie = ref<File | File[] | null>(null)
const previewFotoSerie = ref("")
const fotoSerieVisualizando = ref("")

const payload = {
  id_sdc: sdcCod,
  id_cliente: clienteSlug,
  token
}

const st = computed(() =>
    tilk.getState(
        tabId,
        "venta_nueva_from_sdc_and_perfil",
        payload
    )
)

const datos = computed(() =>
    st.value?.data?.data ??
    st.value?.data ??
    null
)

const generarSerieArticulo = async (
    articulo: any,
    index: number
) => {

  if (!articulo?.articulo_id) {
    ui.notify(
        "No se pudo identificar el artículo.",
        "error"
    )
    return
  }

  /*
   * Si ya tiene una serie podemos permitir
   * regenerarla, pero dejamos evidencia visual
   * únicamente reemplazando el campo.
   */

  try {

    indiceGenerandoSerie.value = index

    ui.setLoadGlobal(true)

    const response =
        await generarSerieGenerica(
            articulo.articulo_id
        )

    if (
        !response?.estado ||
        !response?.serie
    ) {

      ui.notify(
          response?.mensaje ??
          "No se pudo generar la serie.",
          "error"
      )

      return
    }

    /*
     * Nos aseguramos de que captura exista.
     */
    if (!articulo.captura) {
      articulo.captura = {}
    }

    /*
     * IMPORTANTE:
     * Solo afecta al artículo sobre el cual
     * se presionó Generar serie.
     */
    articulo.captura.serie_fabricante =
        String(response.serie)

    ui.notify(
        `Serie generada: ${response.serie}`,
        "success"
    )

  } catch (error: any) {

    console.error(
        "Error generando serie:",
        error
    )

    ui.notify(
        error?.response?.data?.message ??
        error?.response?.data?.mensaje ??
        "Ocurrió un error al generar la serie.",
        "error"
    )

  } finally {

    indiceGenerandoSerie.value = null

    ui.setLoadGlobal(false)
  }
}

const nombreCliente = computed(() =>
    [
      datos.value?.cliente?.nombres,
      datos.value?.cliente?.apellidos
    ]
        .filter(Boolean)
        .join(" ")
)

const requerido = (value: any) =>
    !!String(value || "").trim() ||
    "Este campo es obligatorio"

const resumenCuotas = computed(() => {
  const grupos = new Map<
      string,
      {
        monto: number
        cantidad: number
        total: number
      }
  >()

  cuotas.value.forEach((pago: any) => {
    const monto = redondearMonto(pago.total)

    if (monto <= 0) return

    const clave = monto.toFixed(2)
    const grupo = grupos.get(clave)

    if (grupo) {
      grupo.cantidad++
      grupo.total = redondearMonto(
          grupo.total + monto
      )
      return
    }

    grupos.set(clave, {
      monto,
      cantidad: 1,
      total: monto
    })
  })

  return Array.from(grupos.values()).sort(
      (a, b) => {
        const primerIndiceA =
            cuotas.value.findIndex(
                (pago: any) =>
                    redondearMonto(pago.total) ===
                    a.monto
            )

        const primerIndiceB =
            cuotas.value.findIndex(
                (pago: any) =>
                    redondearMonto(pago.total) ===
                    b.monto
            )

        return primerIndiceA - primerIndiceB
      }
  )
})

const totalResumenCuotas = computed(() =>
    redondearMonto(
        resumenCuotas.value.reduce(
            (total, grupo) =>
                total + grupo.total,
            0
        )
    )
)

const articulosValidos = computed(() => {
  return (
      articulos.value.length > 0 &&
      articulos.value.every((articulo) => {
        const serie = String(
            articulo.captura?.serie_fabricante || ""
        ).trim()

        const color = String(
            articulo.captura?.color || ""
        ).trim()


        if (!serie || !color) {
          return false
        }

        if (
            Number(articulo.is_motocicleta) === 1
        ) {
          const chasis = String(
              articulo.captura?.chasis || ""
          ).trim()

          const motor = String(
              articulo.captura?.motor || ""
          ).trim()

          return !!chasis && !!motor
        }

        return true
      })
  )
})

const cuotasValidas = computed(() => {
  return (
      cuotas.value.length > 0 &&
      cuotas.value.every(
          (pago) => !!pago.fecha_pago
      ) &&
      Object.keys(erroresFechas.value)
          .length === 0
  )
})

const fechaVencimiento = computed(() => {
  return (
      cuotas.value
          .map((pago) => pago.fecha_pago)
          .filter(Boolean)
          .sort()
          .at(-1) || null
  )
})

const puedeGenerar = computed(() => {
  return (
      articulosValidos.value &&
      cuotasValidas.value &&
      confirmado.value
  )
})

const totalPlanPagos = computed(() => {
  return cuotas.value.reduce(
      (total, pago) =>
          total + Number(pago.total || 0),
      0
  )
})

function redondearMonto(valor: any) {
  return (
      Math.round(
          (
              Number(valor || 0) +
              Number.EPSILON
          ) * 100
      ) / 100
  )
}

function articuloCompleto(articulo: any) {
  const serie = String(
      articulo.captura?.serie_fabricante || ""
  ).trim()

  const color = String(
      articulo.captura?.color || ""
  ).trim()


  if (!serie || !color) {
    return false
  }

  if (
      Number(articulo.is_motocicleta) === 1
  ) {
    const chasis = String(
        articulo.captura?.chasis || ""
    ).trim()

    const motor = String(
        articulo.captura?.motor || ""
    ).trim()

    return !!chasis && !!motor
  }

  return true
}

onMounted(async () => {
  if (
      !tabId ||
      !sdcCod ||
      !clienteSlug ||
      !token
  ) {
    ui.notify(
        "No se pudo identificar la SDC o el token de acceso.",
        "error"
    )
    return
  }

  await tilk.fetchData(
      tabId,
      "venta_nueva_from_sdc_and_perfil",
      payload,
      {
        force: true
      }
  )

  if (!datos.value) return

  articulos.value = JSON.parse(
      JSON.stringify(
          datos.value.articulos || []
      )
  )

  cuotas.value = JSON.parse(
      JSON.stringify(
          datos.value.pagos ||
          datos.value.cuotas ||
          []
      )
  )

  validarFechas()

  if (nombreCliente.value) {
    tabs.updateTitle(
        tabId,
        `Venta Nueva ${nombreCliente.value}`
    )
  }
})

onBeforeUnmount(() => {
  articulos.value.forEach((articulo) => {
    const preview =
        articulo.foto_serie?.preview

    if (
        typeof preview === "string" &&
        preview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(preview)
    }
  })
})

function completarArticulos() {
  if (!articulosValidos.value) {
    ui.notify(
        "Completa la serie, color y fotografía de todos los artículos.",
        "warning"
    )
    return
  }

  panelActivo.value = "cuotas"
}

function completarCuotas() {
  validarFechas()

  if (!cuotasValidas.value) {
    ui.notify(
        "El plan de pagos contiene fechas inválidas.",
        "warning"
    )
    return
  }

  panelActivo.value = "resumen"
}

function buscarMotocicleta(articulo: any, index: number) {
  console.log(
      "Buscar motocicleta",
      articulo,
      index
  )
}

function buscarArticuloConSerie(articulo: any, index: number) {
  console.log(
      "Buscar artículo con serie",
      articulo,
      index
  )
}

function quitarArticuloSeleccionado(articulo: any) {
  articulo.inventario_seleccionado = null
  articulo.captura.serie_fabricante = ""
  articulo.captura.color = ""
  articulo.captura.chasis = ""
  articulo.captura.motor = ""
}

function abrirFotoSerie(articulo: any, index: number) {
  articuloFotoSeleccionado.value =
      articulo

  indiceArticuloFoto.value = index
  archivoFotoSerie.value = null

  previewFotoSerie.value =
      articulo.foto_serie?.preview || ""

  dialogFotoSerie.value = true
}

function cerrarFotoSerie() {
  dialogFotoSerie.value = false
  articuloFotoSeleccionado.value = null
  indiceArticuloFoto.value = -1
  archivoFotoSerie.value = null
  previewFotoSerie.value = ""
}

function obtenerArchivoFoto(value: File | File[] | null): File | null {
  if (!value) return null

  if (Array.isArray(value)) {
    return value[0] || null
  }

  return value
}

function validarFotoSerie(value: File | File[] | null) {
  const archivo =
      obtenerArchivoFoto(value)

  if (!archivo) {
    return "Debes seleccionar una imagen."
  }

  const tiposPermitidos = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
  ]

  if (
      !tiposPermitidos.includes(
          archivo.type
      )
  ) {
    return "Solo se permiten imágenes JPG, PNG o WEBP."
  }

  const maximoBytes =
      8 * 1024 * 1024

  if (archivo.size > maximoBytes) {
    return "La fotografía no puede superar los 8 MB."
  }

  return true
}

function procesarFotoSerie(value: File | File[] | null) {
  const archivo =
      obtenerArchivoFoto(value)

  const validacion =
      validarFotoSerie(value)

  if (
      !archivo ||
      validacion !== true ||
      indiceArticuloFoto.value < 0
  ) {
    return
  }

  const articulo =
      articulos.value[
          indiceArticuloFoto.value
          ]

  if (!articulo) return

  const previewAnterior =
      articulo.foto_serie?.preview

  if (
      typeof previewAnterior === "string" &&
      previewAnterior.startsWith("blob:")
  ) {
    URL.revokeObjectURL(
        previewAnterior
    )
  }

  const preview =
      URL.createObjectURL(archivo)

  articulo.foto_serie = {
    archivo,
    nombre: archivo.name,
    tipo: archivo.type,
    tamanio: archivo.size,
    preview
  } satisfies FotoSerieSeleccionada

  ui.notify(
      "Se ha agregado la foto de la serie exitosamente.",
      "success"
  )

  cerrarFotoSerie()
}

function limpiarFotoTemporal() {
  archivoFotoSerie.value = null
  previewFotoSerie.value = ""
}

function verFotoSerie(articulo: any) {
  const preview =
      articulo.foto_serie?.preview

  if (!preview) {
    ui.notify(
        "Este artículo no tiene una foto de serie.",
        "warning"
    )
    return
  }

  fotoSerieVisualizando.value =
      preview

  dialogVerFotoSerie.value = true
}

function moneda(valor: any) {
  return new Intl.NumberFormat(
      "es-HN",
      {
        style: "currency",
        currency: "HNL"
      }
  ).format(Number(valor || 0))
}

function fechaBonita(fecha: string | null) {
  if (!fecha) return "Pendiente"

  return new Intl.DateTimeFormat(
      "es-HN",
      {
        day: "2-digit",
        month: "long",
        year: "numeric"
      }
  ).format(
      new Date(
          `${fecha}T00:00:00`
      )
  )
}

function pagoKey(pago: any, index: number) {
  return (
      pago.numero_pago ||
      pago.id ||
      `pago-${index}`
  )
}

function nombrePago(pago: any, index: number) {
  if (esPagoPrima(pago)) {
    return "Pago inicial"
  }

  return `Pago #${
      pago.numero_pago ||
      index + 1
  }`
}

function esPagoPrima(pago: any) {
  const detalles =
      pago.detalle || []

  return (
      detalles.length > 0 &&
      detalles.every(
          (detalle: any) =>
              esDetallePrima(detalle)
      )
  )
}

function esDetallePrima(detalle: any) {
  const tipo = String(
      detalle.tipo ||
      detalle.tipo_pago ||
      ""
  ).toUpperCase()

  return (
      tipo.includes("PRIMA") ||
      tipo.includes("PAGO_INICIAL")
  )
}

function nombreDetallePago(detalle: any, index: number) {
  return (
      detalle.nombre ||
      detalle.nombre_articulo ||
      detalle.articulo ||
      `Artículo ${index + 1}`
  )
}

function metaArticulo(detalle: any) {
  const datosArticulo = [
    detalle.marca,
    detalle.modelo
  ].filter(Boolean)

  return datosArticulo.length
      ? datosArticulo.join(" · ")
      : "Sin marca o modelo registrado"
}

function descripcionCuota(detalle: any, pago: any, index: number) {
  if (esDetallePrima(detalle)) {
    const numero =
        detalle.numero_cuota ||
        pago.numero_pago ||
        index + 1

    return detalle.total_cuotas
        ? `Pago inicial + cuota ${numero} de ${detalle.total_cuotas}`
        : "Pago inicial"
  }

  const numero =
      detalle.numero_cuota ||
      pago.numero_pago ||
      index + 1

  return detalle.total_cuotas
      ? `Cuota ${numero} de ${detalle.total_cuotas}`
      : `Cuota ${numero}`
}

function montoDetalle(detalle: any) {
  return Number(
      detalle.monto ??
      detalle.monto_cuota ??
      detalle.monto_prima ??
      0
  )
}

function validarFechas() {
  const errores: Record<
      number,
      string
  > = {}

  cuotas.value.forEach(
      (pago, index) => {
        if (!pago.fecha_pago) {
          errores[index] =
              "La fecha es obligatoria."
          return
        }

        const fechaActual =
            crearFechaPago(
                pago.fecha_pago
            )

        if (!fechaActual) {
          errores[index] =
              "La fecha no es válida."
          return
        }

        if (index > 0) {
          const fechaAnterior =
              crearFechaPago(
                  cuotas.value[
                  index - 1
                      ]?.fecha_pago
              )

          if (
              fechaAnterior &&
              fechaActual.getTime() <=
              fechaAnterior.getTime()
          ) {
            errores[index] =
                "La fecha debe ser posterior al pago anterior."
          }
        }
      }
  )

  erroresFechas.value = errores
}

function crearFechaPago(fecha: string | null | undefined) {
  if (!fecha) return null

  const resultado = new Date(
      `${fecha}T00:00:00`
  )

  return Number.isNaN(
      resultado.getTime()
  )
      ? null
      : resultado
}

const generarVenta = async () => {
  validarFechas()

  if (!puedeGenerar.value) {
    ui.notify(
        "Completa y valida toda la información antes de generar la venta.",
        "warning"
    )
    return
  }

  try {
    ui.setLoadGlobal(true)

    const formData = new FormData()

    formData.append("token", token)
    formData.append("tipo_venta", "2")
    formData.append("sucursal_id", String(datos.value.solicitud.sucursal_id))
    formData.append("cliente_id",  String(datos.value.cliente.id))

    articulos.value.forEach((articulo, index) => {
      formData.append(
          `articulos[${index}][detalle_id]`,
          String(articulo.detalle_id)
      )

      formData.append(
          `articulos[${index}][articulo_id]`,
          String(articulo.articulo_id)
      )

      formData.append(
          `articulos[${index}][cantidad]`,
          "1"
      )

      formData.append(
          `articulos[${index}][serie_fabricante]`,
          String(articulo.captura?.serie_fabricante || "")
      )

      formData.append(
          `articulos[${index}][color]`,
          String(articulo.captura?.color || "")
      )

      if (Number(articulo.is_motocicleta) === 1) {
        formData.append(
            `articulos[${index}][chasis]`,
            String(articulo.captura?.chasis || "")
        )

        formData.append(
            `articulos[${index}][motor]`,
            String(articulo.captura?.motor || "")
        )
      }

      if (articulo.inventario_seleccionado?.id) {
        formData.append(
            `articulos[${index}][inventario_id]`,
            String(articulo.inventario_seleccionado.id)
        )
      }

      if (articulo.foto_serie?.archivo instanceof File) {
        formData.append(
            `articulos[${index}][foto_serie]`,
            articulo.foto_serie.archivo
        )
      }
    })

    cuotas.value.forEach((pago, index) => {
      formData.append(
          `pagos[${index}][numero_pago]`,
          String(pago.numero_pago || index + 1)
      )

      formData.append(
          `pagos[${index}][fecha_pago]`,
          String(pago.fecha_pago || "")
      )
    })


    const response = await generarVentaSdc(
        sdcCod,
        clienteSlug,
        formData
    )

    if (!response?.estado) {
      ui.notify(
          response?.mensaje || "No fue posible generar la venta.",
          "error"
      )
      return
    }

    ui.notify(
        response?.mensaje || "La venta fue generada correctamente.",
        "success"
    )

    const tabIdActual = tabs.activeId

    if (tabIdActual) {
      tabs.closeTab(tabIdActual)
    }else{
      await navigateTo("/apps/tilk/ventas/perfiles")
    }
  } catch (error: any) {
    const response = error?.response?.data

    let mensaje =
        response?.mensaje ||
        response?.message ||
        "Ocurrió un error al generar la venta."

    if (response?.errors) {
      const primerError = Object.values(response.errors)?.[0]

      if (Array.isArray(primerError) && primerError.length) {
        mensaje = String(primerError[0])
      }
    }

    ui.notify(
        mensaje,
        "error"
    )
  } finally {
    ui.setLoadGlobal(false)
  }
}
</script>

<style scoped>
.venta-page {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px;
}

.loading-container {
  display: flex;
  min-height: 360px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 14px;
  color: #71808c;
}

.venta-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
  padding: 22px;
  background: linear-gradient(
      135deg,
      #e6faff,
      #f8fcfd
  );
}

.header-icon {
  display: flex;
  width: 58px;
  height: 58px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: #fff;
}

.header-info {
  min-width: 0;
  flex: 1;
}

.header-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.header-info h1 {
  margin: 3px 0;
  color: #2d3b45;
  font-size: 1.25rem;
}

.header-info p {
  margin: 0;
  color: #74818b;
  font-size: 0.85rem;
}

.venta-panels {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 13px;
}

.panel-title-pagos {
  width: 100%;
}

.panel-title > div:last-child {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.panel-title strong {
  color: #34424c;
}

.panel-title span {
  color: #85919a;
  font-size: 0.78rem;
}

.panel-number {
  display: flex;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 12px;
  color: #62717d;
  background: #edf1f4;
  font-weight: 800;
}

.panel-number.completo {
  color: #158052;
  background: #ddf6e9;
}

.articulos-lista {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.articulo-compacto {
  padding: 16px;
  border-color: rgba(42, 57, 69, 0.13);
  background: #fff;
}

.articulo-compacto__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.articulo-identidad {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 12px;
}

.articulo-indice {
  display: flex;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 12px;
  color: rgb(var(--v-theme-primary));
  background: rgba(
      var(--v-theme-primary),
      0.1
  );
  font-weight: 800;
}

.articulo-datos {
  min-width: 0;
}

.articulo-nombre {
  overflow: hidden;
  color: #34414b;
  font-size: 0.98rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.articulo-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 3px;
  color: #7d8992;
  font-size: 0.78rem;
}

.articulo-meta
> span:not(:last-child)::after {
  margin-left: 6px;
  color: #b1bac0;
  content: "•";
}

.articulo-tipo {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border-radius: 8px;
  color: rgb(var(--v-theme-primary));
  background: rgba(
      var(--v-theme-primary),
      0.09
  );
  font-weight: 700;
}

.articulo-tipo::after {
  display: none;
}

.articulo-compacto__acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 13px;
  padding: 9px;
  border-radius: 12px;
  background: #f7f9fa;
}

.inventario-seleccionado {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid #c8ead9;
  border-radius: 12px;
  color: #16794e;
  background: #ecfaf3;
}

.inventario-seleccionado div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.inventario-seleccionado strong {
  font-size: 0.79rem;
}

.inventario-seleccionado span {
  overflow: hidden;
  font-size: 0.74rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.foto-serie-agregada {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid #c8ead9;
  border-radius: 12px;
  color: #16794e;
  background: #ecfaf3;
}

.foto-serie-agregada__icono {
  display: flex;
  width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 10px;
  background: #d9f4e7;
}

.foto-serie-agregada
> div:nth-child(2) {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.foto-serie-agregada strong {
  font-size: 0.78rem;
}

.foto-serie-agregada span {
  overflow: hidden;
  color: #568070;
  font-size: 0.7rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.articulo-campos {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.panel-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
}

.foto-serie-dialog {
  overflow: hidden;
}

.foto-serie-dialog__title {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px;
}

.foto-serie-dialog__icono {
  display: flex;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 13px;
  color: rgb(var(--v-theme-primary));
  background: rgba(
      var(--v-theme-primary),
      0.1
  );
}

.foto-serie-dialog__title
> div:nth-child(2) {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.foto-serie-dialog__title strong {
  color: #34424c;
  font-size: 0.96rem;
}

.foto-serie-dialog__title span {
  overflow: hidden;
  color: #87929a;
  font-size: 0.72rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.foto-serie-dialog__contenido {
  padding: 20px;
}

.foto-serie-preview {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 14px;
}

.foto-serie-preview img {
  display: block;
  width: 100%;
  max-height: 340px;
  object-fit: contain;
  border: 1px solid
  rgba(38, 53, 65, 0.1);
  border-radius: 14px;
  background: #f7f9fa;
}

.foto-serie-grande {
  display: block;
  width: 100%;
  max-height: 72vh;
  object-fit: contain;
  border-radius: 12px;
  background: #f4f6f7;
}

.pagos-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
  padding: 13px 15px;
  border: 1px solid
  rgba(38, 53, 65, 0.08);
  border-radius: 14px;
  background: #f8fafb;
}

.pagos-toolbar > div:first-child {
  display: flex;
  flex-direction: column;
}

.pagos-toolbar strong {
  color: #34424c;
  font-size: 0.86rem;
}

.pagos-toolbar span {
  color: #849099;
  font-size: 0.73rem;
}

.pagos-vista-toggle {
  flex: 0 0 auto;
}

.pagos-compactos {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pago-compacto {
  overflow: hidden;
  border-color: rgba(
      38,
      53,
      65,
      0.11
  );
  background: #fff;
}

.pago-compacto--error {
  border-color: rgba(
      var(--v-theme-error),
      0.5
  );
}

.pago-compacto__cabecera {
  display: grid;
  grid-template-columns:
    minmax(210px, 1fr)
    minmax(130px, 0.45fr)
    minmax(240px, 0.85fr);
  align-items: center;
  gap: 16px;
  padding: 13px 15px;
}

.pago-compacto__identidad {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 11px;
}

.pago-indice {
  display: flex;
  width: 39px;
  height: 39px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 12px;
  color: #52636f;
  background: #edf3f6;
  font-weight: 800;
}

.pago-compacto__identidad
> div:last-child {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.pago-compacto__identidad strong {
  color: #34424c;
  font-size: 0.88rem;
}

.pago-compacto__identidad span {
  color: #87929a;
  font-size: 0.71rem;
}

.pago-compacto__total {
  display: flex;
  flex-direction: column;
}

.pago-compacto__total span {
  color: #8a959d;
  font-size: 0.7rem;
}

.pago-compacto__total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 0.98rem;
}

.pago-fecha-lectura {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 10px;
  padding: 9px 12px;
  border: 1px solid
  rgba(38, 53, 65, 0.1);
  border-radius: 11px;
  color: #687680;
  background: #f7f9fa;
}

.pago-fecha-lectura > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.pago-fecha-lectura span {
  color: #8a959d;
  font-size: 0.67rem;
}

.pago-fecha-lectura strong {
  color: #46545e;
  font-size: 0.79rem;
}

.pago-error-mobile {
  padding: 0 15px 10px;
  color: rgb(var(--v-theme-error));
  font-size: 0.72rem;
}

.pago-compacto__detalle {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 7px;
  padding: 10px 15px 13px;
  border-top: 1px solid
  rgba(38, 53, 65, 0.07);
  background: #fafcfd;
}

.pago-articulo-compacto {
  display: grid;
  grid-template-columns:
    auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  border: 1px solid
  rgba(38, 53, 65, 0.08);
  border-radius: 11px;
  background: #fff;
}

.pago-articulo-icono {
  display: flex;
  width: 31px;
  height: 31px;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  color: rgb(var(--v-theme-primary));
  background: rgba(
      var(--v-theme-primary),
      0.09
  );
}

.pago-articulo-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.pago-articulo-info strong {
  overflow: hidden;
  color: #394750;
  font-size: 0.76rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pago-articulo-info span,
.pago-articulo-info small {
  overflow: hidden;
  color: #88939b;
  font-size: 0.65rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pago-articulo-monto {
  color: #34424c;
  font-size: 0.77rem;
  white-space: nowrap;
}

.plan-pagos-hoja {
  overflow: hidden;
  border-color: rgba(
      38,
      53,
      65,
      0.12
  );
  background: #fff;
}

.plan-pagos-hoja__encabezado {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 18px;
  padding: 18px 20px;
  border-bottom: 1px solid
  rgba(38, 53, 65, 0.09);
  background: #f8fafb;
}

.plan-pagos-hoja__encabezado
> div {
  display: flex;
  flex-direction: column;
}

.plan-pagos-hoja__encabezado span {
  color: #8a959d;
  font-size: 0.7rem;
  text-transform: uppercase;
}

.plan-pagos-hoja__encabezado strong {
  color: #34424c;
  font-size: 0.88rem;
}

.plan-pagos-listado {
  padding: 5px 20px;
}

.plan-pago {
  padding: 17px 0;
  border-bottom: 1px dashed
  rgba(38, 53, 65, 0.22);
}

.plan-pago:last-child {
  border-bottom: 0;
}

.plan-pago__cabecera {
  display: grid;
  grid-template-columns:
    minmax(130px, 0.5fr)
    minmax(190px, 1fr)
    minmax(130px, 0.45fr);
  align-items: center;
  gap: 16px;
}

.plan-pago__numero,
.plan-pago__total {
  display: flex;
  flex-direction: column;
}

.plan-pago__numero span,
.plan-pago__total span {
  color: #8a959d;
  font-size: 0.68rem;
}

.plan-pago__numero strong {
  color: #34424c;
  font-size: 1.02rem;
}

.plan-pago__total {
  align-items: flex-end;
}

.plan-pago__total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 0.95rem;
}

.plan-pago__fecha {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 7px;
  padding: 7px 10px;
  border-radius: 9px;
  color: #51616c;
  background: #f3f6f8;
}

.plan-pago__fecha > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.plan-pago__fecha span {
  color: #8a959d;
  font-size: 0.65rem;
}

.plan-pago__fecha strong {
  font-size: 0.78rem;
}

.plan-pago__fecha--lectura {
  cursor: default;
}

.plan-pago__articulos {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 12px;
  padding-left: 16px;
}

.plan-pago__articulo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 6px 10px;
  border-left: 2px solid
  rgba(
      var(--v-theme-primary),
      0.25
  );
}

.plan-pago__articulo > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.plan-pago__articulo strong {
  color: #3a4751;
  font-size: 0.76rem;
}

.plan-pago__articulo span,
.plan-pago__articulo small {
  color: #87929a;
  font-size: 0.64rem;
}

.plan-pago__articulo > strong {
  white-space: nowrap;
}

.plan-pago__error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 9px;
  color: rgb(var(--v-theme-error));
  font-size: 0.7rem;
}

.plan-pagos-hoja__total {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 18px;
  padding: 17px 20px;
  border-top: 1px solid
  rgba(38, 53, 65, 0.1);
  background: #f8fafb;
}

.plan-pagos-hoja__total span {
  color: #687680;
  font-size: 0.78rem;
  font-weight: 700;
}

.plan-pagos-hoja__total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1.12rem;
}

.resumen-grid {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 13px;
}

.resumen-item {
  display: flex;
  flex-direction: column;
  padding: 17px;
  border: 1px solid
  rgba(40, 55, 67, 0.09);
  border-radius: 15px;
  background: #f8fafb;
}

.resumen-item span {
  color: #88939c;
  font-size: 0.73rem;
}

.resumen-item strong {
  color: #34424c;
  font-size: 1rem;
}

.resumen-item.principal {
  background: rgba(
      var(--v-theme-primary),
      0.08
  );
}

.resumen-item.principal strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1.15rem;
}

.distribucion-cuotas {
  margin-top: 20px;
  overflow: hidden;
  border: 1px solid
  rgba(37, 53, 65, 0.1);
  border-radius: 18px;
  background: #fff;
}

.distribucion-cuotas__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 17px 19px;
  border-bottom: 1px solid
  rgba(37, 53, 65, 0.08);
  background: #f8fafb;
}

.distribucion-cuotas__header
> div:first-child {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.distribucion-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.distribucion-cuotas__header strong {
  margin-top: 2px;
  color: #34424c;
  font-size: 0.95rem;
}

.distribucion-cuotas__header small {
  margin-top: 2px;
  color: #87929a;
  font-size: 0.72rem;
}

.distribucion-cuotas__lista {
  display: flex;
  flex-direction: column;
  padding: 7px 18px;
}

.distribucion-cuota {
  display: grid;
  grid-template-columns:
    auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 13px;
  padding: 13px 0;
  border-bottom: 1px dashed
  rgba(37, 53, 65, 0.15);
}

.distribucion-cuota:last-child {
  border-bottom: 0;
}

.distribucion-cuota__numero {
  display: flex;
  width: 37px;
  height: 37px;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  color: rgb(var(--v-theme-primary));
  background: rgba(
      var(--v-theme-primary),
      0.1
  );
  font-size: 0.8rem;
  font-weight: 800;
}

.distribucion-cuota__descripcion {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.distribucion-cuota__descripcion strong {
  color: #36444e;
  font-size: 0.86rem;
}

.distribucion-cuota__descripcion span {
  margin-top: 2px;
  color: #89949c;
  font-size: 0.7rem;
}

.distribucion-cuota__monto {
  display: flex;
  align-items: flex-end;
  flex-direction: column;
  white-space: nowrap;
}

.distribucion-cuota__monto span {
  color: #8b969e;
  font-size: 0.67rem;
}

.distribucion-cuota__monto strong {
  margin-top: 2px;
  color: #34424c;
  font-size: 0.88rem;
}

.distribucion-cuotas__total {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 18px;
  padding: 14px 19px;
  border-top: 1px solid
  rgba(37, 53, 65, 0.09);
  background: rgba(
      var(--v-theme-primary),
      0.06
  );
}

.distribucion-cuotas__total span {
  color: #687680;
  font-size: 0.76rem;
  font-weight: 700;
}

.distribucion-cuotas__total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1.05rem;
}

.distribucion-cuotas__vacio {
  padding: 24px;
  color: #849099;
  font-size: 0.8rem;
  text-align: center;
}

.confirmacion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

@media (min-width: 1050px) {
  .articulo-campos:has(
      .v-input:nth-child(4)
    ) {
    grid-template-columns:
      repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .pago-compacto__cabecera {
    grid-template-columns:
      minmax(190px, 1fr)
      minmax(120px, 0.5fr);
  }

  .pago-fecha-lectura {
    grid-column: 1 / -1;
  }

  .pago-compacto__detalle {
    grid-template-columns: 1fr;
  }

  .resumen-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .venta-page {
    padding: 10px;
  }

  .venta-header {
    align-items: flex-start;
    padding: 16px;
  }

  .venta-header > .v-chip {
    display: none;
  }

  .header-icon {
    width: 47px;
    height: 47px;
    border-radius: 14px;
  }

  .articulo-compacto {
    padding: 13px;
  }

  .articulo-nombre {
    white-space: normal;
  }

  .articulo-compacto__acciones {
    display: grid;
    grid-template-columns: 1fr;
  }

  .articulo-compacto__acciones
  .v-btn {
    width: 100%;
  }

  .articulo-campos {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .pagos-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .pagos-vista-toggle {
    display: grid;
    width: 100%;
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .pagos-vista-toggle .v-btn {
    width: 100%;
    min-width: 0;
    padding-inline: 8px;
    font-size: 0.72rem;
  }

  .pago-compacto__cabecera {
    grid-template-columns:
      minmax(0, 1fr) auto;
    gap: 10px;
    padding: 11px 12px;
  }

  .pago-compacto__total {
    align-items: flex-end;
  }

  .pago-fecha-lectura {
    grid-column: 1 / -1;
  }

  .pago-compacto__detalle {
    padding: 9px 12px 11px;
  }

  .pago-articulo-compacto {
    grid-template-columns:
      auto minmax(0, 1fr);
  }

  .pago-articulo-monto {
    grid-column: 2;
  }

  .pago-articulo-info strong,
  .pago-articulo-info span,
  .pago-articulo-info small {
    white-space: normal;
  }

  .plan-pagos-hoja__encabezado {
    grid-template-columns: 1fr;
    gap: 9px;
    padding: 14px;
  }

  .plan-pagos-listado {
    padding: 3px 14px;
  }

  .plan-pago {
    padding: 14px 0;
  }

  .plan-pago__cabecera {
    grid-template-columns: 1fr auto;
    gap: 9px;
  }

  .plan-pago__fecha {
    grid-column: 1 / -1;
  }

  .plan-pago__total {
    align-items: flex-end;
  }

  .plan-pago__articulos {
    padding-left: 5px;
  }

  .plan-pago__articulo {
    align-items: flex-start;
  }

  .plan-pago__articulo > strong {
    font-size: 0.72rem;
  }

  .plan-pagos-hoja__total {
    align-items: flex-end;
    flex-direction: column;
    gap: 3px;
    padding: 14px;
  }

  .resumen-grid {
    grid-template-columns: 1fr;
  }

  .confirmacion {
    align-items: stretch;
    flex-direction: column;
  }

  .confirmacion .v-btn,
  .panel-actions .v-btn {
    width: 100%;
  }

  .foto-serie-dialog__contenido {
    padding: 15px;
  }

  .distribucion-cuotas__header {
    align-items: flex-start;
    padding: 14px;
  }

  .distribucion-cuotas__lista {
    padding: 5px 13px;
  }

  .distribucion-cuota {
    grid-template-columns:
      auto minmax(0, 1fr);
    gap: 10px;
    padding: 12px 0;
  }

  .distribucion-cuota__monto {
    grid-column: 2;
    align-items: flex-start;
  }

  .distribucion-cuota__monto span {
    display: none;
  }

  .distribucion-cuotas__total {
    align-items: flex-end;
    flex-direction: column;
    gap: 3px;
    padding: 13px 14px;
  }
}

@media (max-width: 420px) {
  .venta-header {
    gap: 11px;
  }

  .header-info h1 {
    font-size: 1rem;
    word-break: break-word;
  }

  .header-info p {
    font-size: 0.76rem;
  }

  .articulo-compacto__top {
    align-items: flex-start;
  }

  .articulo-identidad {
    align-items: flex-start;
  }

  .articulo-meta {
    align-items: flex-start;
    flex-direction: column;
    gap: 3px;
  }

  .articulo-meta
  > span::after {
    display: none;
  }

  .panel-title {
    align-items: flex-start;
  }

  .pago-compacto__cabecera {
    grid-template-columns: 1fr;
  }

  .pago-compacto__total {
    align-items: flex-start;
    padding-left: 50px;
  }

  .pago-fecha-lectura {
    grid-column: auto;
  }

  .plan-pago__cabecera {
    grid-template-columns: 1fr;
  }

  .plan-pago__total {
    align-items: flex-start;
  }

  .plan-pago__fecha {
    grid-column: auto;
  }

  .distribucion-cuotas__header {
    flex-direction: column;
  }

  .distribucion-cuotas__header
  .v-chip {
    align-self: flex-start;
  }
}
</style>
