<template>
  <div class="revision-page">
    <template v-if="venta">
      <section class="revision-hero">
        <div class="hero-main">
          <div class="hero-icon">
            <v-icon icon="mdi-file-document-check-outline" size="32" />
          </div>

          <div class="hero-info">
            <span class="hero-kicker">REVISIÓN DE DOCUMENTACIÓN</span>
            <h1>{{ venta.cod }}</h1>

            <div class="hero-cliente">
              <span>{{ nombreCliente }}</span>

              <span
                  v-if="venta.cliente?.identidad"
                  class="hero-separator"
              >
                ·
              </span>

              <span v-if="venta.cliente?.identidad">
                {{ venta.cliente.identidad }}
              </span>
            </div>
          </div>
        </div>

        <div class="hero-status">
          <v-chip
              color="warning"
              variant="tonal"
              prepend-icon="mdi-file-clock-outline"
              size="large"
          >
            Pendiente de papeleo
          </v-chip>
        </div>

        <div class="hero-resumen">
          <div class="hero-dato">
            <span>Total</span>
            <strong>{{ moneda(venta.total) }}</strong>
          </div>

          <div class="hero-dato">
            <span>Pagos</span>
            <strong>{{ venta.num_cuotas || 0 }}</strong>
          </div>

          <div class="hero-dato">
            <span>Frecuencia</span>
            <strong>{{ frecuenciaTexto(venta.forma_pago) }}</strong>
          </div>

          <div class="hero-dato">
            <span>Vencimiento</span>
            <strong>{{ fechaBonita(venta.fecha_vencimiento) }}</strong>
          </div>

          <div class="hero-dato">
            <span>Sucursal</span>
            <strong>{{ venta.sucursal?.nombre || "No definida" }}</strong>
          </div>
        </div>
      </section>

      <v-expansion-panels
          v-model="paneles"
          multiple
          class="revision-panels"
      >
        <v-expansion-panel
            value="regalias"
            rounded="xl"
        >
          <v-expansion-panel-title>
            <div class="panel-title">
              <div
                  class="panel-number"
                  :class="{ completo: regalias.length > 0 }"
              >
                <v-icon
                    v-if="regalias.length > 0"
                    icon="mdi-check"
                />

                <span v-else>1</span>
              </div>

              <div class="panel-title-info">
                <strong>Regalías</strong>
                <span>Agrega productos entregados sin costo al cliente</span>
              </div>

              <v-chip
                  v-if="regalias.length"
                  size="small"
                  color="primary"
                  variant="tonal"
                  class="panel-chip"
              >
                {{ regalias.length }}
                {{ regalias.length === 1 ? "regalía" : "regalías" }}
              </v-chip>
            </div>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <div class="regalias-toolbar">
              <div>
                <strong>Artículos de cortesía</strong>
                <span>
                  Estos artículos se asociarán a la venta sin aumentar el saldo del cliente.
                </span>
              </div>

              <v-btn
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-gift-outline"
                  @click="abrirBuscadorRegalias"
              >
                Agregar regalía
              </v-btn>
            </div>

            <div
                v-if="regalias.length"
                class="regalias-grid"
            >
              <article
                  v-for="(regalia, index) in regalias"
                  :key="regalia.key"
                  class="regalia-card"
              >
                <div class="regalia-icon">
                  <v-icon
                      icon="mdi-gift-outline"
                      size="25"
                  />
                </div>

                <div class="regalia-info">
                  <strong>
                    {{ nombreArticulo(regalia.articulo) }}
                  </strong>

                  <span>
                    {{ codigoArticulo(regalia.articulo) }}
                  </span>

                  <div class="regalia-meta">
                    <span>Cantidad</span>
                    <strong>{{ regalia.cantidad }}</strong>
                  </div>
                </div>

                <v-tooltip
                    text="Eliminar regalía"
                    location="top"
                >
                  <template #activator="{ props: tooltipProps }">
                    <v-btn
                        v-bind="tooltipProps"
                        icon="mdi-delete-outline"
                        color="error"
                        variant="text"
                        @click="eliminarRegalia(index)"
                    />
                  </template>
                </v-tooltip>
              </article>
            </div>

            <div
                v-else
                class="regalias-empty"
            >
              <div class="regalias-empty-icon">
                <v-icon
                    icon="mdi-gift-outline"
                    size="29"
                />
              </div>

              <div>
                <strong>No hay regalías agregadas</strong>
                <span>
                  Puedes continuar sin agregar regalías si esta venta no incluye artículos de cortesía.
                </span>
              </div>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel value="documentos" rounded="xl">
          <v-expansion-panel-title>
            <div class="panel-title">
              <div class="panel-number" :class="{ completo: documentosCompletos }">
                <v-icon v-if="documentosCompletos" icon="mdi-check"/>

                <span v-else>2</span>
              </div>

              <div class="panel-title-info">
                <strong>Documentos de la venta</strong>
                <span>Genera y carga la documentación requerida</span>
              </div>

              <v-chip size="small"
                  :color="documentosCompletos ? 'success' : 'primary'"
                  variant="tonal"
                  class="panel-chip"
              >
                {{ cantidadDocumentosCargados }}/{{ documentos.length }}
              </v-chip>
            </div>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <v-alert type="info" variant="tonal" rounded="lg" class="mb-5">
              Descarga cada documento generado, completa las firmas correspondientes y vuelve a subirlo al expediente.
            </v-alert>

            <div class="documentos-grid">
              <article v-for="documento in documentos"
                  :key="documento.tipo"
                  class="documento-card"
                  :class="{ cargado: documento.archivo }">
                <div class="documento-top">
                  <div class="documento-icon"
                      :class="{ cargado: documento.archivo }">
                    <v-icon
                        :icon="documento.archivo ? 'mdi-check' : documento.icon"
                        size="27"/>
                  </div>

                  <div class="documento-info">
                    <strong>{{ documento.nombre }}</strong>
                    <span>{{ documento.descripcion }}</span>
                  </div>
                </div>

                <div v-if="documento.archivo" class="documento-archivo">
                  <v-icon icon="mdi-file-check-outline"
                      color="success"
                      size="20"/>

                  <div>
                    <strong>{{ documento.archivo.name }}</strong>
                    <span>{{ pesoArchivo(documento.archivo.size) }}</span>
                  </div>
                </div>

                <div v-else class="documento-pendiente">
                  <v-icon icon="mdi-clock-outline" size="18"/>

                  <span>Pendiente de subir</span>
                </div>

                <div class="documento-actions">
                  <v-btn color="primary"
                      variant="tonal"
                      prepend-icon="mdi-download-outline"
                      :loading="documento.tipo === 'GARANTIA' && garantiaProcesando"
                      @click="generarDocumento(documento)">
                    {{ documento.tipo === 'GARANTIA' ? 'Ver e imprimir' : 'Descargar' }}
                  </v-btn>

                  <v-btn v-if="!documento.archivo"
                      color="primary"
                      variant="outlined"
                      prepend-icon="mdi-upload-outline"
                      @click="seleccionarArchivoDocumento(documento.tipo)">
                    Subir
                  </v-btn>

                  <v-btn v-else
                      color="success"
                      variant="outlined"
                      prepend-icon="mdi-file-replace-outline"
                      @click="seleccionarArchivoDocumento(documento.tipo)"
                  >Reemplazar</v-btn>

                  <input :ref="el => asignarInputDocumento(documento.tipo, el)"
                      type="file"
                      accept="application/pdf,image/jpeg,image/png,image/webp"
                      class="d-none"
                      @change="event => cargarDocumento(documento.tipo, event)">
                </div>
              </article>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel
            value="expediente"
            rounded="xl"
        >
          <v-expansion-panel-title>
            <div class="panel-title">
              <div class="panel-number">
                <span>3</span>
              </div>

              <div class="panel-title-info">
                <strong>Estado del expediente</strong>
                <span>Revisa la documentación antes de continuar</span>
              </div>
            </div>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <div class="expediente-card">
              <div class="expediente-head">
                <div>
                  <span class="expediente-kicker">EXPEDIENTE</span>

                  <strong>Progreso de documentación</strong>

                  <small>
                    {{ cantidadDocumentosCargados }} de {{ documentos.length }} documentos cargados
                  </small>
                </div>

                <div class="expediente-percent">
                  {{ porcentajeDocumentos }}%
                </div>
              </div>

              <v-progress-linear
                  :model-value="porcentajeDocumentos"
                  :color="documentosCompletos ? 'success' : 'primary'"
                  rounded
                  height="9"
                  class="mt-4"
              />

              <div class="expediente-lista">
                <div class="expediente-row">
                  <div>
                    <v-icon
                        icon="mdi-gift-outline"
                        size="20"
                    />

                    <span>Regalías</span>
                  </div>

                  <strong>
                    {{ regalias.length }}
                    {{ regalias.length === 1 ? "agregada" : "agregadas" }}
                  </strong>
                </div>

                <div
                    v-for="documento in documentos"
                    :key="`resumen-${documento.tipo}`"
                    class="expediente-row"
                >
                  <div>
                    <v-icon
                        :icon="documento.archivo ? 'mdi-check-circle-outline' : 'mdi-clock-outline'"
                        :color="documento.archivo ? 'success' : undefined"
                        size="20"
                    />

                    <span>{{ documento.nombre }}</span>
                  </div>

                  <strong
                      :class="{ 'text-success': documento.archivo }"
                  >
                    {{ documento.archivo ? "Cargado" : "Pendiente" }}
                  </strong>
                </div>
              </div>

              <v-divider class="my-5" />

              <div class="expediente-actions">
                <div>
                  <strong>Expediente completo</strong>
                  <span>Esta opción estará disponible próximamente.</span>
                </div>

                <v-btn
                    color="primary"
                    size="large"
                    variant="flat"
                    prepend-icon="mdi-folder-upload-outline"
                    disabled
                >
                  Subir expediente completo
                </v-btn>
              </div>

              <v-divider class="my-5" />

              <div class="cerrar-venta-section">
                <div class="cerrar-venta-info">
                  <div class="cerrar-venta-icon">
                    <v-icon
                        icon="mdi-file-send-outline"
                        size="27"
                    />
                  </div>

                  <div>
                    <strong>Finalizar papeleo de la venta</strong>
                    <span>
        Envía la venta a Facturación para completar la salida de inventario y facturarla.
      </span>
                  </div>
                </div>

                <v-btn
                    color="success"
                    size="large"
                    variant="flat"
                    prepend-icon="mdi-check-decagram-outline"
                    @click="abrirCerrarVenta"
                >
                  Cerrar venta
                </v-btn>
              </div>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </template>

    <div v-else class="revision-loading">
      <v-progress-circular
          indeterminate
          color="primary"
          size="45"
      />

      <span>Cargando información de la venta...</span>
    </div>

    <v-dialog v-model="modalRegalia" max-width="900" scrollable>
      <v-card rounded="xl" class="regalia-modal">
        <v-card-title class="regalia-modal-header">
          <div>
            <span class="modal-kicker">INVENTARIO</span>
            <strong>Agregar regalía</strong>
            <small>Selecciona un artículo para agregarlo como cortesía.</small>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              @click="modalRegalia = false"
          />
        </v-card-title>

        <v-divider />

        <v-card-text class="regalia-modal-content">
          <v-text-field
              v-model="buscarInventario"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-magnify"
              placeholder="Buscar por nombre, descripción, modelo, código, marca o familia..."
              hide-details
              clearable
              autofocus
              class="mb-4"
          />

          <div
              v-if="InventarioFiltrado.length"
              class="inventario-lista"
          >
            <article
                v-for="item in InventarioFiltrado"
                :key="item.id"
                class="inventario-item"
            >
              <div class="inventario-item-icon">
                <v-icon
                    icon="mdi-package-variant-closed"
                    size="25"
                />
              </div>

              <div class="inventario-item-info">
                <strong>
                  {{ item.nombre_articulo || item.descripcion_corta || "Artículo" }}
                </strong>

                <div class="inventario-item-sub">
                  <span v-if="item.codigo_sistema">
                    {{ item.codigo_sistema }}
                  </span>

                  <span v-if="item.marca">
                    · {{ obtenerNombre(item.marca) }}
                  </span>

                  <span v-if="item.modelo">
                    · {{ obtenerNombre(item.modelo) }}
                  </span>
                </div>

                <div
                    v-if="item.familia || item.fam"
                    class="inventario-item-meta"
                >
                  <span>
                    {{ obtenerNombre(item.familia || item.fam) }}
                  </span>
                </div>
              </div>

              <v-btn
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-gift-outline"
                  @click="agregarRegalia(item)"
              >
                Agregar
              </v-btn>
            </article>
          </div>

          <div
              v-else
              class="inventario-empty"
          >
            <div class="inventario-empty-icon">
              <v-icon
                  icon="mdi-package-variant"
                  size="33"
              />
            </div>

            <strong>No se encontraron artículos</strong>
            <span>Intenta realizar la búsqueda con otro término.</span>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog
        v-model="modalCerrarVenta"
        max-width="760"
        persistent
    >
      <v-card
          rounded="xl"
          class="cerrar-venta-modal"
      >
        <div class="cerrar-modal-header">
          <div class="cerrar-modal-icon">
            <v-icon
                icon="mdi-file-send-outline"
                size="30"
            />
          </div>

          <div class="cerrar-modal-title">
        <span class="modal-kicker">
          FINALIZAR PAPELEO
        </span>

            <strong>
              Cerrar venta
            </strong>

            <small>
              Revisa la información antes de enviar esta venta a Facturación.
            </small>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              :disabled="cerrandoVenta"
              @click="modalCerrarVenta = false"
          />
        </div>

        <v-divider />

        <v-card-text class="cerrar-modal-content">
          <v-alert
              type="info"
              variant="tonal"
              rounded="lg"
              class="mb-4"
          >
            Al cerrar esta etapa, la venta será enviada a Facturación para realizar la salida de inventario y completar la facturación. Después de continuar ya no podrás agregar, eliminar o modificar regalías desde esta pantalla. Los documentos pendientes podrán incorporarse posteriormente al expediente.
          </v-alert>

          <v-alert
              :type="regalias.length ? 'warning' : 'info'"
              variant="tonal"
              rounded="lg"
              class="mb-4"
          >
            <template v-if="regalias.length">
              Estás cargando
              <strong>
                {{ cantidadTotalRegalias }}
                {{ cantidadTotalRegalias === 1 ? "regalía" : "regalías" }}
              </strong>
              a esta venta. Después de cerrarla no podrás agregar más regalías.
            </template>

            <template v-else>
              Esta venta será cerrada sin regalías.
            </template>
          </v-alert>

          <div class="cerrar-resumen">
            <div class="cerrar-resumen-item">
              <span>Venta</span>
              <strong>{{ venta?.cod }}</strong>
            </div>

            <div class="cerrar-resumen-item">
              <span>Regalías</span>
              <strong>{{ cantidadTotalRegalias }}</strong>
            </div>

            <div class="cerrar-resumen-item">
              <span>Contrato</span>

              <v-chip
                  size="small"
                  :color="contratoCargado ? 'success' : 'warning'"
                  variant="tonal"
              >
                {{ contratoCargado ? "Adjunto" : "Pendiente" }}
              </v-chip>
            </div>

            <div class="cerrar-resumen-item">
              <span>Hoja de garantía</span>

              <v-chip
                  size="small"
                  :color="garantiaCargada ? 'success' : 'warning'"
                  variant="tonal"
              >
                {{ garantiaCargada ? "Adjunta" : "Pendiente" }}
              </v-chip>
            </div>
          </div>

          <template v-if="!contratoCargado">
            <v-alert
                type="warning"
                variant="tonal"
                rounded="lg"
                class="mt-5 mb-4"
            >
              El contrato no ha sido cargado. Puedes continuar, pero debes indicar por qué no se incorpora en este momento.
            </v-alert>

            <v-textarea
                v-model="observacionCierre"
                label="Motivo por el que no se carga el contrato"
                placeholder="Ejemplo: El cliente firmará el contrato al momento de recibir los artículos."
                variant="outlined"
                rows="3"
                auto-grow
                counter="500"
                :error-messages="errorObservacionCierre"
            />

            <v-checkbox
                v-model="aceptaContratoPendiente"
                color="warning"
                hide-details
                class="aceptar-pendiente"
            >
              <template #label>
            <span>
              Confirmo que estoy cerrando esta etapa sin cargar el contrato y entiendo que deberá incorporarse posteriormente al expediente.
            </span>
              </template>
            </v-checkbox>
          </template>

          <div
              v-if="contratoCargado"
              class="documento-ok-cierre"
          >
            <v-icon
                icon="mdi-check-circle-outline"
                color="success"
                size="22"
            />

            <div>
              <strong>Contrato listo</strong>
              <span>El contrato será enviado junto con el cierre de la venta.</span>
            </div>
          </div>
        </v-card-text>

        <v-divider />

        <v-card-actions class="cerrar-modal-actions">
          <v-btn
              variant="text"
              :disabled="cerrandoVenta"
              @click="modalCerrarVenta = false"
          >
            Cancelar
          </v-btn>

          <v-spacer />

          <v-btn
              color="success"
              variant="flat"
              size="large"
              prepend-icon="mdi-check-decagram-outline"
              :loading="cerrandoVenta"
              :disabled="!puedeCerrarVenta"
              @click="cerrarVenta"
          >
            Confirmar y enviar a Facturación
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
  <v-dialog v-model="garantiaAdvertencia" max-width="580">
    <v-card title="Políticas pendientes de verificar">
      <v-card-text>
        <p>Confirma la política de estos artículos con SAC. Su cobertura está pendiente de verificar.</p>
        <ul class="pl-5 mt-3">
          <li v-for="(item, indice) in garantiaPendientes" :key="indice">
            {{ item.codigo }} · {{ item.articulo }}{{ item.serie ? ` · Serie ${item.serie}` : '' }}
          </li>
        </ul>
      </v-card-text>
      <v-card-actions class="flex-wrap">
        <v-btn @click="garantiaAdvertencia = false">Cerrar</v-btn>
        <v-btn v-if="garantiaPuedeEmitir" color="primary" :loading="garantiaProcesando" @click="emitirGarantia(true)">
          Generar con políticas verificadas
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <v-dialog v-model="garantiaVista" max-width="1040" @after-leave="liberarGarantiaPdf">
    <v-card title="Certificado de garantía">
      <v-card-text>
        <iframe v-if="garantiaPdf" :src="garantiaPdf" title="Vista previa del certificado de garantía PDF"
          style="display: block; width: 100%; height: 65dvh; border: 0" />
      </v-card-text>
      <v-card-actions class="flex-wrap">
        <v-btn @click="garantiaVista = false">Cerrar</v-btn>
        <v-btn v-if="garantiaPdf" :href="garantiaPdf" target="_blank" rel="noopener" color="primary" prepend-icon="mdi-printer-outline">Abrir PDF para imprimir</v-btn>
        <v-btn v-if="garantiaPdf" :href="garantiaPdf" download="certificado-garantia.pdf">Descargar PDF</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from "vue"
import { useRoute } from "vue-router"
import { useTabsStore } from "~/store/tabs.store"
import { useTilkPestanasStore } from "~/store/tilk.store"
import { useUiStore } from "~/store/ui"
import { useInventarioStore } from "~/store/inventario.store"
import {DocumentosService} from "~/services/ventas/documentos.service";
import type { GetInventarioType } from "@apptypes/api/inventario/ArticuloType"
import { VentasService } from "~/services/ventas/ventas.service"

type DocumentoTipo =
    | "CONTRATO"
    | "GARANTIA"

type DocumentoVenta = {
  tipo: DocumentoTipo
  nombre: string
  descripcion: string
  icon: string
  archivo: File | null
  name: 'contrato'  | 'garantia'
}

type Regalia = {
  key: string
  articulo: any
  cantidad: number
}

const { $api, $api2 } = useNuxtApp()
const route = useRoute()
const tabs = useTabsStore()
const tilk = useTilkPestanasStore()
const ui = useUiStore()
const useDocumentos = DocumentosService();
const useVentas = VentasService()
const useInventario = useInventarioStore()

const tabId = String(tabs.activeId || "")
const token = String(route.query.token || "")
const ventaSlug = String(route.params.venta || "")

const paneles = ref([
  "regalias",
  "documentos",
  "expediente"
])

const modalRegalia = ref(false)
const buscarInventario = ref("")
const regalias = ref<Regalia[]>([])
const modalCerrarVenta = ref(false)
const cerrandoVenta = ref(false)
const observacionCierre = ref("")
const aceptaContratoPendiente = ref(false)

const documentoInputs = ref<
    Partial<Record<DocumentoTipo, HTMLInputElement>>
>({})

const documentos = ref<DocumentoVenta[]>([
  {
    tipo: "CONTRATO",
    name: "contrato",
    nombre: "Contrato",
    descripcion: "Documento contractual de la venta",
    icon: "mdi-file-document-outline",
    archivo: null
  },
  {
    tipo: "GARANTIA",
    name: "garantia",
    nombre: "Hoja de garantía",
    descripcion: "Detalle de artículos y cobertura",
    icon: "mdi-shield-check-outline",
    archivo: null
  }
])

const payload = {
  id: ventaSlug,
  token
}

const st = computed(() => tilk.getState(
        tabId,
        "venta_id",
        payload
    ))

const datos = computed(() => st.value?.data?.data ??
    st.value?.data ??
    null)

const venta = computed(() => {
  return (
      datos.value?.venta ??
      datos.value ??
      null
  )
})
const contratoDocumento = computed(() => {
  return documentos.value.find(
      documento => documento.tipo === "CONTRATO"
  ) ?? null
})

const garantiaDocumento = computed(() => {
  return documentos.value.find(
      documento => documento.tipo === "GARANTIA"
  ) ?? null
})

const contratoCargado = computed(() => {
  return Boolean(
      contratoDocumento.value?.archivo
  )
})

const garantiaCargada = computed(() => {
  return Boolean(
      garantiaDocumento.value?.archivo
  )
})

const cantidadTotalRegalias = computed(() => {
  return regalias.value.reduce(
      (total, regalia) =>
          total + Number(regalia.cantidad || 0),
      0
  )
})

const errorObservacionCierre = computed(() => {
  if (contratoCargado.value) {
    return []
  }

  if (!observacionCierre.value.trim()) {
    return [
      "Debes explicar por qué el contrato no se carga en este momento."
    ]
  }

  if (
      observacionCierre.value.trim().length < 10
  ) {
    return [
      "La observación debe contener al menos 10 caracteres."
    ]
  }

  return []
})

const puedeCerrarVenta = computed(() => {
  if (cerrandoVenta.value) {
    return false
  }

  if (contratoCargado.value) {
    return true
  }

  return (
      errorObservacionCierre.value.length === 0 &&
      aceptaContratoPendiente.value
  )
})
const Inventario = computed<GetInventarioType>(() => {
  return useInventario.INVENTARIO
})

const obtenerNombre = (valor: any) => {
  if (!valor) return ""

  if (typeof valor === "string") {
    return valor
  }

  return (
      valor.nombre ??
      valor.descripcion ??
      valor.modelo ??
      valor.codigo ??
      ""
  )
}

const InventarioFiltrado = computed(() => {
  const q = buscarInventario.value
      ?.toLowerCase()
      .trim()

  const lista = Inventario.value || []

  if (!q) {
    return lista.slice(0, 50)
  }

  return lista
      .filter((item: any) => {
        return [
          item.nombre_articulo,
          item.descripcion_corta,
          obtenerNombre(item.modelo),
          item.codigo_sistema,
          obtenerNombre(item.marca),
          obtenerNombre(item.familia),
          obtenerNombre(item.fam)
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(q)
      })
      .slice(0, 50)
})

const nombreCliente = computed(() => {
  if (!venta.value?.cliente) {
    return "Cliente"
  }

  return [
    venta.value.cliente.nombres,
    venta.value.cliente.apellidos
  ]
      .filter(Boolean)
      .join(" ")
})

const cantidadDocumentosCargados = computed(() => {
  return documentos.value.filter(
      documento => documento.archivo
  ).length
})

const documentosCompletos = computed(() => {
  return (
      cantidadDocumentosCargados.value ===
      documentos.value.length
  )
})

const porcentajeDocumentos = computed(() => {
  if (!documentos.value.length) {
    return 0
  }

  return Math.round(
      (
          cantidadDocumentosCargados.value /
          documentos.value.length
      ) * 100
  )
})

const moneda = (valor: number | string | null | undefined) => {
  return new Intl.NumberFormat("es-HN", {
    style: "currency",
    currency: "HNL",
    minimumFractionDigits: 2
  }).format(Number(valor || 0))
}

const frecuenciaTexto = (formaPago: number | string | null | undefined) => {
  switch (Number(formaPago)) {
    case 1:
      return "Semanal"

    case 2:
      return "Quincenal"

    case 3:
      return "Mensual"

    default:
      return "No definida"
  }
}

const fechaBonita = (fecha: string | null | undefined) => {
  if (!fecha) {
    return "No definida"
  }

  const date = new Date(
      `${String(fecha).substring(0, 10)}T12:00:00`
  )

  if (Number.isNaN(date.getTime())) {
    return String(fecha)
  }

  return new Intl.DateTimeFormat(
      "es-HN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
  ).format(date)
}

const nombreArticulo = (articulo: any) => {
  return (
      articulo?.nombre_articulo ??
      articulo?.nombre ??
      articulo?.descripcion_corta ??
      articulo?.descripcion ??
      "Artículo"
  )
}

const codigoArticulo = (articulo: any) => {
  return (
      articulo?.codigo_sistema ??
      articulo?.codigo ??
      articulo?.codigo_barras ??
      obtenerNombre(articulo?.modelo) ??
      "Sin código"
  )
}

const abrirBuscadorRegalias = () => {
  buscarInventario.value = ""
  modalRegalia.value = true
}

const agregarRegalia = (articulo: any) => {
  const existente = regalias.value.find(
      item =>
          Number(item.articulo.id) ===
          Number(articulo.id)
  )

  if (existente) {
    existente.cantidad += 1

    ui.notify(
        "Se aumentó la cantidad de la regalía.",
        "success"
    )

    modalRegalia.value = false
    return
  }

  regalias.value.push({
    key: `${articulo.id}-${Date.now()}`,
    articulo,
    cantidad: 1
  })

  ui.notify(
      "Regalía agregada correctamente.",
      "success"
  )

  modalRegalia.value = false
}

const eliminarRegalia = (index: number) => {
  regalias.value.splice(index, 1)

  ui.notify(
      "Regalía eliminada.",
      "success"
  )
}

const asignarInputDocumento = (tipo: DocumentoTipo, element: any) => {
  if (!element) {
    return
  }

  documentoInputs.value[tipo] =
      element as HTMLInputElement
}

const seleccionarArchivoDocumento = (tipo: DocumentoTipo) => {
  documentoInputs.value[tipo]?.click()
}

const cargarDocumento = (tipo: DocumentoTipo, event: Event) => {
  const input =
      event.target as HTMLInputElement

  const archivo =
      input.files?.[0] ?? null

  if (!archivo) {
    return
  }

  const maxMb = 15

  if (
      archivo.size >
      maxMb * 1024 * 1024
  ) {
    ui.notify(
        `El archivo no puede superar ${maxMb} MB.`,
        "warning"
    )

    input.value = ""
    return
  }

  const documento =
      documentos.value.find(
          item => item.tipo === tipo
      )

  if (!documento) {
    return
  }

  documento.archivo = archivo

  ui.notify(
      `${documento.nombre} agregado correctamente.`,
      "success"
  )

  input.value = ""
}

type PendienteGarantia = { codigo: string; articulo: string; serie: string | null }
const garantiaPendientes = ref<PendienteGarantia[]>([])
const garantiaPuedeEmitir = ref(false)
const garantiaProcesando = ref(false)
const garantiaAdvertencia = ref(false)
const garantiaVista = ref(false)
const garantiaPdf = ref('')

function liberarGarantiaPdf() {
  if (garantiaPdf.value) URL.revokeObjectURL(garantiaPdf.value)
  garantiaPdf.value = ''
}
onBeforeUnmount(liberarGarantiaPdf)

const rutaGarantia = () => `/ventas/${encodeURIComponent(venta.value.slug)}/garantia`

async function emitirGarantia(aceptarPendientes: boolean) {
  garantiaProcesando.value = true
  try {
    const { data } = await $api2.get<Blob>(`${rutaGarantia()}/pdf`, {
      responseType: 'blob',
      params: { aceptarPendientes: aceptarPendientes ? '1' : undefined },
    })
    liberarGarantiaPdf()
    garantiaPdf.value = URL.createObjectURL(data)
    garantiaAdvertencia.value = false
    garantiaVista.value = true
  } catch (error: any) {
    let mensaje = 'No fue posible generar el certificado de garantía.'
    if (error.response?.data instanceof Blob) {
      const detalle = await error.response.data.text().then(JSON.parse).catch(() => null)
      if (typeof detalle?.message === 'string') mensaje = detalle.message
    }
    ui.notify(mensaje, 'error')
  } finally {
    garantiaProcesando.value = false
  }
}

async function revisarGarantia() {
  if (!venta.value?.slug || garantiaProcesando.value) return
  garantiaProcesando.value = true
  try {
    const { data } = await $api2.get<{ total: number; pendientes: PendienteGarantia[] }>(`${rutaGarantia()}/revision`)
    if (!data.total) {
      ui.notify('La venta no tiene artículos para incluir en el certificado.', 'warning')
    } else if (data.pendientes.length) {
      garantiaPendientes.value = data.pendientes
      garantiaPuedeEmitir.value = data.pendientes.length < data.total
      garantiaAdvertencia.value = true
    } else {
      await emitirGarantia(false)
    }
  } catch (error: any) {
    ui.notify(error.response?.data?.message || 'No fue posible consultar las políticas de garantía.', 'error')
  } finally {
    garantiaProcesando.value = false
  }
}

const generarDocumento = async (documento: DocumentoVenta) => {
  if (documento.tipo === 'GARANTIA') return revisarGarantia()
  try {
    const token = await ui.solicitarTokenDocumento()
    ui.notify(
        `Token generado`,
        "info"
    )
    const data = await useDocumentos.getUrlDocumentoVenta(documento.name,venta.value.slug,token);
    const response = await $api.get(
        data.url,
        {
          responseType: "blob"
        }
    )

    const pdfUrl = URL.createObjectURL(
        new Blob(
            [response.data],
            { type: "application/pdf" }
        )
    )

    window.open(
        pdfUrl,
        "_blank",
        "noopener,noreferrer"
    )
  }catch (e) {
    ui.notify(
        `La generación de ${documento.nombre.toLowerCase()} tuvo un problema al cargar.`,
        "error"
    )
  }finally {
    ui.notify(
        `La generación de ${documento.nombre.toLowerCase()} se va abrir en otra pagina`,
        "success"
    )
  }
}

const pesoArchivo = (bytes: number) => {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(
        bytes / 1024
    ).toFixed(1)} KB`
  }

  return `${(
      bytes /
      1024 /
      1024
  ).toFixed(1)} MB`
}

onMounted(async () => {
  if (
      !tabId ||
      !ventaSlug ||
      !token
  ) {
    ui.notify(
        "No se pudo identificar la venta o el token de acceso.",
        "error"
    )

    return
  }

  try {
    ui.setLoadGlobal(true)

    await Promise.all([
      tilk.fetchData(
          tabId,
          "venta_id",
          payload,
          {
            force: true
          }
      ),
      useInventario.getInventario()
    ])

    if (!venta.value) {
      ui.notify(
          "No fue posible cargar la información de la venta.",
          "error"
      )

      return
    }

    tabs.updateTitle(
        tabId,
        `Papeleo ${venta.value.cod}`
    )
  } catch (error: any) {
    ui.notify(
        error?.response?.data?.message ??
        error?.message ??
        "Ocurrió un error al cargar la revisión de documentos.",
        "error"
    )
  } finally {
    ui.setLoadGlobal(false)
  }
})

const abrirCerrarVenta = () => {
  observacionCierre.value = ""
  aceptaContratoPendiente.value = false
  modalCerrarVenta.value = true
}

const cerrarVenta = async () => {
  if (!venta.value?.slug) {
    ui.notify(
        "No se pudo identificar la venta.",
        "error"
    )
    return
  }

  if (!puedeCerrarVenta.value) {
    ui.notify(
        "Revisa la información requerida antes de continuar.",
        "warning"
    )
    return
  }

  const formData = new FormData()

  formData.append("venta", String(venta.value.slug))
  formData.append("token", token)
  formData.append("acepta_contrato_pendiente", contratoCargado.value ? "0" : "1")
  formData.append("observacion", contratoCargado.value ? "" : observacionCierre.value.trim())

  /*
   * Documentos.
   */
  if (
      contratoDocumento.value?.archivo
  ) {
    formData.append(
        "contrato",
        contratoDocumento.value.archivo
    )
  }

  if (
      garantiaDocumento.value?.archivo
  ) {
    formData.append(
        "garantia",
        garantiaDocumento.value.archivo
    )
  }

  /*
   * Regalías.
   *
   * Mandamos únicamente lo necesario.
   */
  regalias.value.forEach((regalia: any, index: number) => {
    const articuloId = regalia?.articulo.articulo

    if (!articuloId) {
      console.error(
          "No se pudo obtener articulo_id de la regalía:",
          regalia
      )

      return
    }

    formData.append(
        `regalias[${index}][articulo_id]`,
        String(articuloId)
    )

    formData.append(
        `regalias[${index}][cantidad]`,
        String(regalia?.cantidad ?? 1)
    )
  })


  try {
    cerrandoVenta.value = true
    ui.setLoadGlobal(true)

    const response =
        await useVentas.cerrarPapeleoVenta(
            venta.value.slug,
            formData
        )

    modalCerrarVenta.value = false

    ui.notify(
        response?.mensaje ??
        "La venta fue enviada a Facturación correctamente.",
        "success"
    )

    /*
     * Refrescamos la venta para que revision_documentos
     * llegue actualizado.
     */
    tabs.closeTab(tabId)

  } catch (error: any) {
    ui.notify(
        error?.response?.data?.message ??
        error?.response?.data?.mensaje ??
        "No fue posible cerrar la venta.",
        "error"
    )
  } finally {
    cerrandoVenta.value = false
    ui.setLoadGlobal(false)
  }
}
</script>

<style scoped>
.revision-page {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  padding: 28px 30px 55px;
}

.revision-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 20px;
  padding: 28px 32px;
  margin-bottom: 22px;
  border: 1px solid rgba(var(--v-theme-primary), 0.06);
  border-radius: 28px;
  background: linear-gradient(
      110deg,
      rgba(var(--v-theme-primary), 0.12),
      rgba(var(--v-theme-primary), 0.035)
  );
}

.hero-main {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.hero-icon {
  display: flex;
  width: 72px;
  height: 72px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 22px;
  color: rgb(var(--v-theme-primary));
  background: #fff;
}

.hero-info {
  min-width: 0;
}

.hero-kicker {
  display: block;
  margin-bottom: 5px;
  color: rgb(var(--v-theme-primary));
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.07em;
}

.hero-info h1 {
  margin: 0;
  color: #303f49;
  font-size: 1.7rem;
  font-weight: 850;
  line-height: 1.15;
}

.hero-cliente {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 8px;
  color: #76848e;
  font-size: 0.87rem;
  font-weight: 500;
}

.hero-status {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
}

.hero-resumen {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  padding-top: 20px;
  border-top: 1px solid rgba(48, 63, 73, 0.08);
}

.hero-dato {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.hero-dato span {
  color: #89969f;
  font-size: 0.71rem;
  font-weight: 600;
}

.hero-dato strong {
  overflow: hidden;
  color: #36454f;
  font-size: 0.87rem;
  font-weight: 800;
  text-overflow: ellipsis;
}

.revision-panels {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

:deep(.revision-panels .v-expansion-panel) {
  overflow: hidden;
  border: 1px solid rgba(47, 63, 73, 0.09);
  background: #f9fbfc;
}

:deep(.revision-panels .v-expansion-panel-title) {
  min-height: 82px;
  padding: 19px 25px;
}

:deep(.revision-panels .v-expansion-panel-text__wrapper) {
  padding: 10px 25px 28px;
}

.panel-title {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  gap: 15px;
}

.panel-number {
  display: flex;
  width: 47px;
  height: 47px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: #78858e;
  background: #edf2f5;
  font-weight: 800;
}

.panel-number.completo {
  color: #168e59;
  background: #ddf7e9;
}

.panel-title-info {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.panel-title-info strong {
  color: #32414b;
  font-size: 0.98rem;
  font-weight: 800;
}

.panel-title-info span {
  color: #87949d;
  font-size: 0.78rem;
}

.panel-chip {
  margin-right: 18px;
}

.regalias-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 18px 20px;
  margin-bottom: 18px;
  border: 1px solid rgba(47, 63, 73, 0.08);
  border-radius: 18px;
  background: #fff;
}

.regalias-toolbar > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.regalias-toolbar strong {
  color: #35434d;
  font-size: 0.91rem;
}

.regalias-toolbar span {
  color: #87949d;
  font-size: 0.76rem;
}

.regalias-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.regalia-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 13px;
  padding: 15px;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 17px;
  background: #fff;
}

.regalia-icon {
  display: flex;
  width: 47px;
  height: 47px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.regalia-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.regalia-info > strong {
  overflow: hidden;
  color: #35434d;
  font-size: 0.85rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.regalia-info > span {
  margin-top: 2px;
  color: #89959e;
  font-size: 0.72rem;
}

.regalia-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 6px;
  font-size: 0.72rem;
}

.regalia-meta span {
  color: #89959e;
}

.regalia-meta strong {
  color: #35434d;
}

.regalias-empty {
  display: flex;
  min-height: 130px;
  align-items: center;
  justify-content: center;
  gap: 15px;
  padding: 20px;
  border: 1px dashed rgba(47, 63, 73, 0.15);
  border-radius: 18px;
  background: #fff;
}

.regalias-empty-icon {
  display: flex;
  width: 54px;
  height: 54px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.08);
}

.regalias-empty > div:last-child {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.regalias-empty strong {
  color: #35434d;
  font-size: 0.86rem;
}

.regalias-empty span {
  color: #89959e;
  font-size: 0.75rem;
}

.documentos-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
}

.documento-card {
  display: flex;
  min-height: 245px;
  flex-direction: column;
  padding: 20px;
  border: 1px solid rgba(47, 63, 73, 0.1);
  border-radius: 20px;
  background: #fff;
}

.documento-card.cargado {
  border-color: rgba(30, 155, 96, 0.28);
  background: #fbfffd;
}

.documento-top {
  display: flex;
  gap: 13px;
}

.documento-icon {
  display: flex;
  width: 49px;
  height: 49px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.documento-icon.cargado {
  color: #168e59;
  background: #ddf7e9;
}

.documento-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.documento-info strong {
  color: #33424c;
  font-size: 0.91rem;
  font-weight: 800;
}

.documento-info span {
  margin-top: 3px;
  color: #8a969e;
  font-size: 0.73rem;
  line-height: 1.35;
}

.documento-pendiente,
.documento-archivo {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 54px;
  padding: 11px 13px;
  margin: 18px 0;
  border-radius: 13px;
  background: #f5f7f8;
}

.documento-pendiente {
  color: #88949c;
  font-size: 0.73rem;
}

.documento-archivo {
  background: #edf9f3;
}

.documento-archivo > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.documento-archivo strong {
  overflow: hidden;
  color: #387257;
  font-size: 0.73rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.documento-archivo span {
  color: #79a08b;
  font-size: 0.67rem;
}

.documento-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: auto;
}

.expediente-card {
  padding: 21px;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 20px;
  background: #fff;
}

.expediente-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
}

.expediente-head > div:first-child {
  display: flex;
  flex-direction: column;
}

.expediente-kicker {
  margin-bottom: 3px;
  color: rgb(var(--v-theme-primary));
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.expediente-head strong {
  color: #34434d;
  font-size: 0.98rem;
}

.expediente-head small {
  margin-top: 3px;
  color: #87949c;
  font-size: 0.72rem;
}

.expediente-percent {
  color: rgb(var(--v-theme-primary));
  font-size: 1.5rem;
  font-weight: 850;
}

.expediente-lista {
  margin-top: 22px;
  border-top: 1px solid rgba(47, 63, 73, 0.07);
}

.expediente-row {
  display: flex;
  min-height: 55px;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border-bottom: 1px solid rgba(47, 63, 73, 0.07);
}

.expediente-row > div {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #53616a;
}

.expediente-row span,
.expediente-row strong {
  font-size: 0.78rem;
}

.expediente-row strong {
  color: #35434c;
}

.expediente-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
}

.expediente-actions > div {
  display: flex;
  flex-direction: column;
}

.expediente-actions strong {
  color: #35434d;
  font-size: 0.86rem;
}

.expediente-actions span {
  margin-top: 2px;
  color: #89959d;
  font-size: 0.72rem;
}

.revision-loading {
  display: flex;
  min-height: 60vh;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 15px;
  color: #80909a;
}

.regalia-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 22px 24px;
}

.regalia-modal-header > div:first-child {
  display: flex;
  flex-direction: column;
}

.modal-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.regalia-modal-header strong {
  margin-top: 2px;
  color: #35434d;
  font-size: 1.15rem;
}

.regalia-modal-header small {
  margin-top: 2px;
  color: #87949d;
  font-size: 0.75rem;
}

.regalia-modal-content {
  padding: 22px 24px;
}

.inventario-lista {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.inventario-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 13px;
  padding: 14px;
  border: 1px solid rgba(47, 63, 73, 0.1);
  border-radius: 16px;
  background: #fff;
}

.inventario-item:hover {
  border-color: rgba(var(--v-theme-primary), 0.3);
  background: rgba(var(--v-theme-primary), 0.02);
}

.inventario-item-icon {
  display: flex;
  width: 48px;
  height: 48px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.inventario-item-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.inventario-item-info > strong {
  overflow: hidden;
  color: #35434d;
  font-size: 0.84rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.inventario-item-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 3px;
  color: #7f8d96;
  font-size: 0.71rem;
}

.inventario-item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 5px;
  color: #8b979f;
  font-size: 0.68rem;
}

.inventario-empty {
  display: flex;
  min-height: 250px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 5px;
  color: #87949c;
  text-align: center;
}

.inventario-empty-icon {
  display: flex;
  width: 62px;
  height: 62px;
  align-items: center;
  justify-content: center;
  margin-bottom: 5px;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.08);
}

.inventario-empty strong {
  color: #43515a;
}

.inventario-empty span {
  font-size: 0.75rem;
}

@media (max-width: 1050px) {
  .documentos-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hero-resumen {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .revision-page {
    padding: 18px 13px 45px;
  }

  .revision-hero {
    grid-template-columns: 1fr;
    padding: 21px 18px;
    border-radius: 22px;
  }

  .hero-main {
    align-items: flex-start;
  }

  .hero-icon {
    width: 57px;
    height: 57px;
    border-radius: 17px;
  }

  .hero-info h1 {
    font-size: 1.35rem;
  }

  .hero-status {
    justify-content: flex-start;
  }

  .hero-resumen {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  :deep(.revision-panels .v-expansion-panel-title) {
    padding: 16px 14px;
  }

  :deep(.revision-panels .v-expansion-panel-text__wrapper) {
    padding: 7px 14px 20px;
  }

  .panel-number {
    width: 42px;
    height: 42px;
  }

  .panel-chip {
    display: none;
  }

  .regalias-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .regalias-toolbar .v-btn {
    width: 100%;
  }

  .regalias-grid,
  .documentos-grid {
    grid-template-columns: 1fr;
  }

  .documento-card {
    min-height: auto;
  }

  .expediente-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .expediente-actions .v-btn {
    width: 100%;
  }
}

@media (max-width: 500px) {
  .hero-resumen {
    grid-template-columns: 1fr 1fr;
  }

  .hero-cliente {
    font-size: 0.76rem;
  }

  .documento-actions {
    grid-template-columns: 1fr;
  }

  .regalias-empty {
    align-items: flex-start;
    justify-content: flex-start;
  }

  .inventario-item {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .inventario-item > .v-btn {
    grid-column: 1 / -1;
    width: 100%;
  }

  .expediente-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
    padding: 11px 0;
  }
}

.cerrar-venta-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 20px;
  border: 1px solid rgba(28, 154, 91, 0.16);
  border-radius: 18px;
  background: rgba(28, 154, 91, 0.035);
}

.cerrar-venta-info {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 14px;
}

.cerrar-venta-icon {
  display: flex;
  width: 51px;
  height: 51px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  color: #168e59;
  background: #ddf7e9;
}

.cerrar-venta-info > div:last-child {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.cerrar-venta-info strong {
  color: #33434d;
  font-size: 0.9rem;
  font-weight: 800;
}

.cerrar-venta-info span {
  margin-top: 3px;
  color: #86939c;
  font-size: 0.74rem;
  line-height: 1.4;
}

.cerrar-venta-modal {
  overflow: hidden;
}

.cerrar-modal-header {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 22px 24px;
}

.cerrar-modal-icon {
  display: flex;
  width: 53px;
  height: 53px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  color: #168e59;
  background: #ddf7e9;
}

.cerrar-modal-title {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.cerrar-modal-title strong {
  margin-top: 2px;
  color: #33434d;
  font-size: 1.15rem;
  font-weight: 850;
}

.cerrar-modal-title small {
  margin-top: 3px;
  color: #87949c;
  font-size: 0.75rem;
}

.cerrar-modal-content {
  padding: 22px 24px;
}

.cerrar-resumen {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.cerrar-resumen-item {
  display: flex;
  min-height: 74px;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 12px 14px;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 14px;
  background: #f8fafb;
}

.cerrar-resumen-item > span {
  color: #89959d;
  font-size: 0.69rem;
  font-weight: 600;
}

.cerrar-resumen-item > strong {
  color: #34434d;
  font-size: 0.84rem;
}

.aceptar-pendiente {
  margin-top: 3px;
}

:deep(.aceptar-pendiente .v-label) {
  opacity: 1;
  color: #5f6c75;
  font-size: 0.77rem;
  line-height: 1.45;
}

.documento-ok-cierre {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px 15px;
  margin-top: 18px;
  border: 1px solid rgba(28, 154, 91, 0.15);
  border-radius: 14px;
  background: #f0faf5;
}

.documento-ok-cierre > div {
  display: flex;
  flex-direction: column;
}

.documento-ok-cierre strong {
  color: #37775a;
  font-size: 0.79rem;
}

.documento-ok-cierre span {
  margin-top: 1px;
  color: #759686;
  font-size: 0.7rem;
}

.cerrar-modal-actions {
  padding: 15px 24px 19px;
}

@media (max-width: 760px) {
  .cerrar-venta-section {
    align-items: stretch;
    flex-direction: column;
  }

  .cerrar-venta-section > .v-btn {
    width: 100%;
  }

  .cerrar-resumen {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cerrar-modal-actions {
    align-items: stretch;
    flex-direction: column-reverse;
  }

  .cerrar-modal-actions .v-btn {
    width: 100%;
  }

  .cerrar-modal-actions .v-spacer {
    display: none;
  }
}

@media (max-width: 480px) {
  .cerrar-resumen {
    grid-template-columns: 1fr;
  }
}
</style>
