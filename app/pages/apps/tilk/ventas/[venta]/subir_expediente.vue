<template>
  <div class="expediente-page">

    <!-- =========================================================
         HEADER
    ========================================================== -->
    <section class="page-header">
      <div class="page-header__icon">
        <v-icon icon="mdi-folder-multiple-outline" size="31" />
      </div>

      <div class="page-header__info">
        <span class="kicker">EXPEDIENTE DIGITAL</span>
        <h1>Preparar expediente</h1>
        <p>
          Carga el expediente completo y selecciona únicamente las páginas
          que deseas separar y guardar.
        </p>
      </div>

      <div v-if="paginas.length" class="page-header__counter">
        <span>Páginas</span>
        <strong>{{ paginas.length }}</strong>
      </div>
    </section>

    <!-- =========================================================
         ORIGEN
    ========================================================== -->
    <section
        v-if="!paginas.length && paso !== 'RECORTAR'"
        class="panel origen-panel"
    >
      <div class="section-title">
        <span class="kicker">NUEVO EXPEDIENTE</span>
        <h2>¿Cómo deseas cargarlo?</h2>
        <p>
          Puedes seleccionar un expediente PDF desde el dispositivo
          o escanear sus páginas utilizando la cámara.
        </p>
      </div>

      <div class="origen-grid">
        <button
            type="button"
            class="origen-card"
            @click="seleccionarPdf"
        >
          <div class="origen-card__icon origen-card__icon--pdf">
            <v-icon icon="mdi-file-pdf-box" size="39" />
          </div>

          <div class="origen-card__body">
            <strong>Subir expediente</strong>
            <span>
              Seleccionar un documento PDF completo desde el dispositivo.
            </span>
            <small>PDF · máximo 50 MB</small>
          </div>

          <v-icon icon="mdi-chevron-right" size="26" />
        </button>

        <button
            type="button"
            class="origen-card"
            @click="iniciarEscaneo"
        >
          <div class="origen-card__icon">
            <v-icon icon="mdi-camera-outline" size="39" />
          </div>

          <div class="origen-card__body">
            <strong>Escanear con cámara</strong>
            <span>
              Toma fotografías, recorta las hojas y crea el expediente.
            </span>
            <small>Cámara · una o varias páginas</small>
          </div>

          <v-icon icon="mdi-chevron-right" size="26" />
        </button>
      </div>
    </section>

    <!-- =========================================================
         RECORTE
    ========================================================== -->
    <section
        v-if="paso === 'RECORTAR'"
        class="panel"
    >
      <div class="toolbar-head">
        <div>
          <span class="kicker">DIGITALIZAR DOCUMENTO</span>
          <h2>Recorta la hoja</h2>
          <p>
            Marca el área del documento. Si no haces una selección,
            utilizaremos la fotografía completa.
          </p>
        </div>

        <v-chip color="primary" variant="tonal">
          Página {{ paginas.length + 1 }}
        </v-chip>
      </div>

      <div class="crop-workspace">
        <canvas
            ref="cropCanvas"
            class="crop-canvas"
            @pointerdown="iniciarSeleccion"
            @pointermove="moverSeleccion"
            @pointerup="terminarSeleccion"
            @pointerleave="terminarSeleccion"
        />
      </div>

      <div class="crop-help">
        <v-icon icon="mdi-auto-fix" size="19" />
        <span>
          Se aplicará una corrección suave de iluminación y contraste.
          El documento conservará sus colores naturales.
        </span>
      </div>

      <div class="action-row">
        <v-btn
            variant="text"
            prepend-icon="mdi-camera-retake-outline"
            @click="repetirFoto"
        >
          Repetir foto
        </v-btn>

        <v-spacer />

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-crop"
            @click="procesarRecorte"
        >
          Utilizar esta hoja
        </v-btn>
      </div>
    </section>

    <!-- =========================================================
         EXPEDIENTE
    ========================================================== -->
    <template v-if="paginas.length && paso !== 'RECORTAR'">

      <!-- ESTADO -->
      <section class="status-bar">
        <div class="status-bar__info">
          <span>Páginas seleccionadas</span>
          <strong>
            {{ paginasClasificadas }} de {{ paginas.length }} páginas
          </strong>
        </div>

        <v-progress-linear
            :model-value="porcentajeClasificado"
            height="8"
            rounded
            color="primary"
        />

        <div class="status-bar__right">
          <span>{{ Math.round(porcentajeClasificado) }}%</span>
        </div>
      </section>

      <!-- TOOLBAR -->
      <section class="document-toolbar">
        <div>
          <span class="kicker">PÁGINAS DEL EXPEDIENTE</span>
          <h2>Selecciona los documentos que deseas guardar</h2>
          <p>
            No necesitas clasificar todas las páginas. Las que no selecciones
            simplemente permanecerán dentro del expediente original.
          </p>
        </div>

        <div class="document-toolbar__actions">
          <v-btn
              variant="tonal"
              prepend-icon="mdi-file-chart-outline"
              @click="dialogResumen = true"
          >
            Ver selección

            <v-badge
                v-if="paginasClasificadas"
                :content="paginasClasificadas"
                color="primary"
                inline
            />
          </v-btn>

          <v-btn
              color="primary"
              variant="tonal"
              prepend-icon="mdi-camera-plus-outline"
              @click="agregarDesdeCamara"
          >
            Agregar página
          </v-btn>
        </div>
      </section>

      <!-- ERROR DE CONTINUIDAD -->
      <v-alert
          v-if="erroresContinuidad.length"
          type="error"
          variant="tonal"
          rounded="lg"
          class="continuity-alert"
      >
        <div class="continuity-alert__title">
          <strong>Hay documentos con páginas salteadas</strong>
        </div>

        <div
            v-for="error in erroresContinuidad"
            :key="error.tipo"
            class="continuity-error"
        >
          <strong>{{ nombreTipo(error.tipo) }}:</strong>
          páginas {{ error.paginas.join(", ") }}.
          Deben formar un bloque continuo.
        </div>
      </v-alert>

      <!-- =======================================================
           GRID DE PÁGINAS
      ======================================================== -->
      <section class="pages-grid">
        <article
            v-for="(pagina, index) in paginas"
            :key="pagina.id"
            class="page-card"
            :class="{
              'page-card--selected': !!pagina.tipo,
              'page-card--error': paginaTieneError(index + 1)
            }"
        >
          <div class="page-preview">

            <!-- PDF -->
            <img
                v-if="pagina.previewUrl"
                :src="pagina.previewUrl"
                :alt="`Página ${index + 1}`"
                class="page-preview__image"
            />

            <!-- NÚMERO -->
            <div class="page-number">
              {{ index + 1 }}
            </div>

            <!-- BOTONES SIEMPRE VISIBLES -->
            <div class="page-actions">
              <button
                  type="button"
                  class="page-action page-action--view"
                  title="Ver página"
                  @click="abrirPreview(pagina, index)"
              >
                <v-icon icon="mdi-eye-outline" size="20" />
              </button>

              <button
                  type="button"
                  class="page-action page-action--delete"
                  title="Eliminar página"
                  @click="eliminarPagina(index)"
              >
                <v-icon icon="mdi-delete-outline" size="20" />
              </button>
            </div>

            <!-- CLASIFICADA -->
            <div
                v-if="pagina.tipo"
                class="page-classified"
            >
              <v-icon icon="mdi-check-circle" size="17" />
              <span>{{ nombreTipo(pagina.tipo) }}</span>
            </div>
          </div>

          <div class="page-card__body">
            <div class="page-card__title">
              <div>
                <strong>Página {{ index + 1 }}</strong>
                <span>
                  {{
                    pagina.origen === "PDF"
                        ? "Documento PDF"
                        : "Documento escaneado"
                  }}
                </span>
              </div>

              <v-icon
                  v-if="pagina.tipo"
                  icon="mdi-check-decagram"
                  color="success"
                  size="22"
              />
            </div>

            <v-select
                :model-value="pagina.tipo"
                :items="tiposDocumento"
                item-title="nombre"
                item-value="valor"
                label="¿A qué documento pertenece?"
                placeholder="Sin clasificar"
                variant="outlined"
                density="comfortable"
                hide-details
                clearable
                class="page-select"
                @update:model-value="valor => asignarTipo(pagina, valor)"
            />

            <div
                v-if="pagina.tipo"
                class="classification-result"
            >
              <v-icon
                  icon="mdi-check-circle-outline"
                  size="16"
                  color="success"
              />

              <span>Seleccionada como</span>

              <strong>
                {{ nombreTipo(pagina.tipo) }}
              </strong>
            </div>

            <div
                v-else
                class="not-classified"
            >
              No se separará esta página
            </div>
          </div>
        </article>
      </section>

      <!-- =======================================================
           FINAL
      ======================================================== -->
      <section class="final-panel">
        <div class="final-panel__info">
          <div
              class="final-panel__icon"
              :class="{
                'final-panel__icon--ready': puedeEnviar,
                'final-panel__icon--error': erroresContinuidad.length
              }"
          >
            <v-icon
                :icon="
                  erroresContinuidad.length
                    ? 'mdi-alert-outline'
                    : puedeEnviar
                      ? 'mdi-check-circle-outline'
                      : 'mdi-file-search-outline'
                "
                size="27"
            />
          </div>

          <div>
            <strong>
              {{
                erroresContinuidad.length
                    ? "Corrige la selección"
                    : paginasClasificadas
                        ? "Expediente listo para enviar"
                        : "Selecciona al menos un documento"
              }}
            </strong>

            <span v-if="erroresContinuidad.length">
              Hay páginas salteadas dentro de uno o más documentos.
            </span>

            <span v-else-if="paginasClasificadas">
              {{ paginasClasificadas }}
              página{{ paginasClasificadas === 1 ? "" : "s" }}
              será{{ paginasClasificadas === 1 ? "" : "n" }}
              separada{{ paginasClasificadas === 1 ? "" : "s" }}.
              Las demás se conservarán sin clasificar.
            </span>

            <span v-else>
              No es necesario seleccionar todas las páginas.
            </span>
          </div>
        </div>

        <div class="final-panel__actions">
          <v-btn
              variant="text"
              prepend-icon="mdi-file-chart-outline"
              @click="dialogResumen = true"
          >
            Revisar selección
          </v-btn>

          <v-btn
              color="success"
              size="large"
              variant="flat"
              prepend-icon="mdi-cloud-upload-outline"
              :disabled="!puedeEnviar"
              @click="prepararEnvio"
          >
            Enviar expediente
          </v-btn>
        </div>
      </section>
    </template>

    <!-- =========================================================
         INPUT PDF
    ========================================================== -->
    <input
        ref="inputPdf"
        type="file"
        accept="application/pdf"
        class="d-none"
        @change="cargarPdf"
    />

    <!-- =========================================================
         INPUT CÁMARA
    ========================================================== -->
    <input
        ref="inputCamara"
        type="file"
        accept="image/*"
        capture="environment"
        class="d-none"
        @change="capturarImagen"
    />

    <!-- =========================================================
         OTRA HOJA
    ========================================================== -->
    <v-dialog
        v-model="dialogOtraHoja"
        max-width="500"
    >
      <v-card rounded="xl" class="decision-dialog">
        <div class="decision-dialog__icon">
          <v-icon icon="mdi-file-check-outline" size="34" />
        </div>

        <h3>Página agregada</h3>

        <p>
          La hoja fue procesada correctamente.
          ¿Deseas agregar otra página al expediente?
        </p>

        <div class="decision-dialog__actions">
          <v-btn
              variant="text"
              @click="finalizarEscaneo"
          >
            Finalizar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-camera-plus-outline"
              @click="continuarEscaneando"
          >
            Agregar otra hoja
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- =========================================================
         RESUMEN
    ========================================================== -->
    <v-dialog
        v-model="dialogResumen"
        max-width="760"
        scrollable
    >
      <v-card rounded="xl" class="resumen-dialog">
        <div class="dialog-header">
          <div>
            <span class="kicker">CLASIFICACIÓN</span>
            <h3>Documentos seleccionados</h3>
            <p>
              Estas son las páginas que Laravel recibirá para separar.
            </p>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              @click="dialogResumen = false"
          />
        </div>

        <v-divider />

        <v-card-text class="resumen-content">
          <div
              v-for="tipo in tiposDocumento"
              :key="tipo.valor"
              class="summary-row"
          >
            <div class="summary-row__icon">
              <v-icon :icon="tipo.icono" size="22" />
            </div>

            <div class="summary-row__info">
              <strong>{{ tipo.nombre }}</strong>

              <span
                  v-if="paginasPorTipo(tipo.valor).length"
              >
                {{
                  descripcionPaginas(
                      paginasPorTipo(tipo.valor)
                  )
                }}
              </span>

              <span
                  v-else
                  class="summary-row__empty"
              >
                No seleccionado
              </span>

              <small
                  v-if="tipoTieneError(tipo.valor)"
                  class="summary-row__error"
              >
                Las páginas no son consecutivas.
              </small>
            </div>

            <v-chip
                size="small"
                :color="
                  tipoTieneError(tipo.valor)
                    ? 'error'
                    : paginasPorTipo(tipo.valor).length
                      ? 'primary'
                      : undefined
                "
                variant="tonal"
            >
              {{ paginasPorTipo(tipo.valor).length }}
            </v-chip>
          </div>

          <v-alert
              v-if="erroresContinuidad.length"
              type="error"
              variant="tonal"
              rounded="lg"
              class="mt-4"
          >
            Ningún documento puede contener páginas salteadas.
            Corrige la selección antes de enviar.
          </v-alert>

          <v-alert
              v-else-if="!paginasClasificadas"
              type="info"
              variant="tonal"
              rounded="lg"
              class="mt-4"
          >
            Selecciona al menos una página para poder enviar el expediente.
          </v-alert>

          <div
              v-if="paginasClasificadas"
              class="payload-preview"
          >
            <span>ÍNDICES PARA LARAVEL</span>

            <code>{{ JSON.stringify(mapaDocumentos, null, 2) }}</code>
          </div>
        </v-card-text>

        <v-divider />

        <v-card-actions class="dialog-actions">
          <v-spacer />

          <v-btn
              color="primary"
              variant="flat"
              @click="dialogResumen = false"
          >
            Continuar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- =========================================================
         PREVIEW DE PÁGINA
    ========================================================== -->
    <v-dialog
        v-model="dialogPreview"
        max-width="1050"
        scrollable
    >
      <v-card rounded="xl" class="preview-dialog">
        <div class="dialog-header preview-dialog__header">
          <div>
            <span class="kicker">VISTA PREVIA</span>
            <h3>Página {{ previewIndex + 1 }}</h3>

            <p v-if="previewPagina?.tipo">
              Seleccionada como
              <strong>{{ nombreTipo(previewPagina.tipo) }}</strong>
            </p>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              @click="cerrarPreview"
          />
        </div>

        <v-divider />

        <div class="preview-dialog__body">
          <div
              v-if="cargandoPreview"
              class="preview-loading"
          >
            <v-progress-circular
                indeterminate
                color="primary"
                size="42"
            />

            <span>Cargando página...</span>
          </div>

          <img
              v-else-if="previewGrandeUrl"
              :src="previewGrandeUrl"
              :alt="`Página ${previewIndex + 1}`"
              class="preview-large-image"
          />

          <div
              v-else
              class="preview-error"
          >
            <v-icon
                icon="mdi-file-alert-outline"
                size="44"
            />

            <strong>No fue posible mostrar la página</strong>
          </div>
        </div>

        <v-divider />

        <div class="preview-dialog__footer">
          <div>
            <span>Página {{ previewIndex + 1 }}</span>

            <strong v-if="previewPagina?.tipo">
              {{ nombreTipo(previewPagina.tipo) }}
            </strong>

            <small v-else>
              Sin clasificar
            </small>
          </div>

          <v-btn
              variant="text"
              @click="cerrarPreview"
          >
            Cerrar
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script lang="ts" setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref
} from "vue"

import { jsPDF } from "jspdf"
import * as pdfjsLib from "pdfjs-dist"

import { useRoute } from "vue-router"
import { useUiStore } from "~/store/ui"
import { useTabsStore } from "@/store/tabs.store"

const { $api } = useNuxtApp()

const route = useRoute()
const useUi = useUiStore()
const tabsStore = useTabsStore()
const tabs = useTabsStore()

/* ================================================================
   PDF.JS
================================================================ */

if (process.client) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url
  ).toString()
}

/* ================================================================
   TIPOS
================================================================ */

type OrigenPagina = "PDF" | "CAMARA"

type TipoDocumento =
    | "sdc"
    | "contrato"
    | "pagare"
    | "hoja_garantia"
    | "tarjeta_fisica"

interface PaginaExpediente {
  id: string
  numeroOriginal: number
  origen: OrigenPagina
  tipo: TipoDocumento | null

  /*
   * Miniatura que vemos en el grid.
   */
  previewUrl: string

  /*
   * Para páginas provenientes de cámara guardamos
   * la imagen procesada.
   */
  imagenBlob?: Blob | null
}

interface ErrorContinuidad {
  tipo: TipoDocumento
  paginas: number[]
}

interface SeleccionRecorte {
  inicioX: number
  inicioY: number
  finX: number
  finY: number
  activo: boolean
}

/* ================================================================
   ROUTE
================================================================ */

const tabId = computed(() => {
  return String(route.query.tabId ?? "")
})

const ventaCod = computed(() => {
  return String(route.params.venta ?? "")
})

const token = computed(() => {
  return String(route.query.token ?? "")
})

/* ================================================================
   CONFIGURACIÓN
================================================================ */

const MAX_PDF_MB = 50

const tiposDocumento = [
  {
    nombre: "SDC",
    valor: "sdc" as TipoDocumento,
    icono: "mdi-file-document-edit-outline"
  },
  {
    nombre: "Contrato",
    valor: "contrato" as TipoDocumento,
    icono: "mdi-file-sign"
  },
  {
    nombre: "Pagaré",
    valor: "pagare" as TipoDocumento,
    icono: "mdi-cash-check"
  },
  {
    nombre: "Hoja de garantía",
    valor: "hoja_garantia" as TipoDocumento,
    icono: "mdi-shield-check-outline"
  },
  {
    nombre: "Tarjeta física",
    valor: "tarjeta_fisica" as TipoDocumento,
    icono: "mdi-card-account-details-outline"
  }
]

/* ================================================================
   ESTADO GENERAL
================================================================ */

const paginas = ref<PaginaExpediente[]>([])

const archivoPdfOriginal = ref<File | null>(null)

const paso = ref<
    "ORIGEN" |
    "EXPEDIENTE" |
    "RECORTAR"
>("ORIGEN")

const guardandoExpediente = ref(false)

const mensajeGuardado = ref(
    "Preparando expediente..."
)

/* ================================================================
   INPUTS
================================================================ */

const inputPdf = ref<HTMLInputElement | null>(null)
const inputCamara = ref<HTMLInputElement | null>(null)

/* ================================================================
   PDF
================================================================ */

const pdfDocumento = ref<any>(null)

/* ================================================================
   DIÁLOGOS
================================================================ */

const dialogOtraHoja = ref(false)
const dialogResumen = ref(false)
const dialogPreview = ref(false)

/* ================================================================
   PREVIEW GRANDE
================================================================ */

const previewPagina = ref<PaginaExpediente | null>(null)
const previewIndex = ref(-1)
const previewGrandeUrl = ref("")
const cargandoPreview = ref(false)

/* ================================================================
   CÁMARA / RECORTE
================================================================ */

const cropCanvas = ref<HTMLCanvasElement | null>(null)

const imagenOriginal = ref<HTMLImageElement | null>(null)

const imagenCapturadaUrl = ref("")

const seleccionRecorte = ref<SeleccionRecorte>({
  inicioX: 0,
  inicioY: 0,
  finX: 0,
  finY: 0,
  activo: false
})

const tieneSeleccionRecorte = ref(false)

/* ================================================================
   COMPUTED
================================================================ */

const paginasClasificadas = computed(() => {
  return paginas.value.filter(
      pagina => !!pagina.tipo
  ).length
})

const porcentajeClasificado = computed(() => {
  if (!paginas.value.length) {
    return 0
  }

  return (
      paginasClasificadas.value /
      paginas.value.length
  ) * 100
})

/* ================================================================
   PÁGINAS POR TIPO
================================================================ */

function paginasPorTipo(
    tipo: TipoDocumento
): number[] {
  return paginas.value
      .map((pagina, index) => ({
        pagina,
        numero: index + 1
      }))
      .filter(item => item.pagina.tipo === tipo)
      .map(item => item.numero)
}

/* ================================================================
   VALIDACIÓN CONTINUIDAD
================================================================ */

const erroresContinuidad = computed<
    ErrorContinuidad[]
>(() => {
  const errores: ErrorContinuidad[] = []

  for (const tipo of tiposDocumento) {
    const seleccionadas =
        paginasPorTipo(tipo.valor)

    if (seleccionadas.length <= 1) {
      continue
    }

    const minimo = Math.min(...seleccionadas)
    const maximo = Math.max(...seleccionadas)

    /*
     * Ejemplo válido:
     *
     * 6,7,8,9
     *
     * max - min + 1 = cantidad
     */

    const esContinuo =
        maximo - minimo + 1 ===
        seleccionadas.length

    if (!esContinuo) {
      errores.push({
        tipo: tipo.valor,
        paginas: seleccionadas
      })
    }
  }

  return errores
})

const puedeEnviar = computed(() => {
  return (
      paginas.value.length > 0 &&
      paginasClasificadas.value > 0 &&
      erroresContinuidad.value.length === 0 &&
      !guardandoExpediente.value
  )
})

/* ================================================================
   MAPA PARA LARAVEL
================================================================ */

const mapaDocumentos = computed(() => {
  const resultado: Record<
      string,
      number | string
  > = {}

  for (const tipo of tiposDocumento) {
    const numeros =
        paginasPorTipo(tipo.valor)

    if (!numeros.length) {
      continue
    }

    /*
     * Una página:
     *
     * pagare: 4
     *
     * Varias:
     *
     * sdc: "1-3"
     */

    if (numeros.length === 1) {
      resultado[tipo.valor] =
          numeros[0]
    } else {
      resultado[tipo.valor] =
          `${numeros[0]}-${numeros[numeros.length - 1]}`
    }
  }

  return resultado
})

/* ================================================================
   NOMBRES
================================================================ */

function nombreTipo(
    tipo?: TipoDocumento | null
): string {
  if (!tipo) {
    return "Sin clasificar"
  }

  return (
      tiposDocumento.find(
          item => item.valor === tipo
      )?.nombre ?? tipo
  )
}

/* ================================================================
   ASIGNACIÓN
================================================================ */

function asignarTipo(
    pagina: PaginaExpediente,
    valor: TipoDocumento | null
) {
  pagina.tipo = valor || null
}

/* ================================================================
   ERROR POR PÁGINA
================================================================ */

function paginaTieneError(
    numeroPagina: number
): boolean {
  return erroresContinuidad.value.some(
      error =>
          error.paginas.includes(numeroPagina)
  )
}

function tipoTieneError(
    tipo: TipoDocumento
): boolean {
  return erroresContinuidad.value.some(
      error => error.tipo === tipo
  )
}

/* ================================================================
   DESCRIPCIÓN DE PÁGINAS
================================================================ */

function descripcionPaginas(
    numeros: number[]
): string {
  if (!numeros.length) {
    return "No seleccionado"
  }

  if (numeros.length === 1) {
    return `Página ${numeros[0]}`
  }

  return (
      `Páginas ${numeros[0]} - ` +
      `${numeros[numeros.length - 1]}`
  )
}

/* ================================================================
   SELECCIONAR PDF
================================================================ */

function seleccionarPdf() {
  if (!inputPdf.value) {
    return
  }

  inputPdf.value.value = ""
  inputPdf.value.click()
}

/* ================================================================
   CARGAR PDF
================================================================ */

async function cargarPdf(
    event: Event
) {
  const input =
      event.target as HTMLInputElement

  const archivo =
      input.files?.[0]

  if (!archivo) {
    return
  }

  if (
      archivo.type !==
      "application/pdf"
  ) {
    useUi.notify(
        "Debes seleccionar un archivo PDF.",
        "error"
    )

    input.value = ""
    return
  }

  const limite =
      MAX_PDF_MB * 1024 * 1024

  if (archivo.size > limite) {
    useUi.notify(
        `El expediente no puede superar ${MAX_PDF_MB} MB.`,
        "error"
    )

    input.value = ""
    return
  }

  useUi.setLoadGlobal(true)

  try {
    limpiarExpediente()

    archivoPdfOriginal.value =
        archivo

    const arrayBuffer =
        await archivo.arrayBuffer()

    const loadingTask =
        pdfjsLib.getDocument({
          data: arrayBuffer
        })

    const pdf =
        await loadingTask.promise

    pdfDocumento.value = pdf

    /*
     * Primero generamos las miniaturas.
     *
     * No convertimos todo el PDF a imágenes
     * grandes porque con expedientes de 30,
     * 40 o 50 páginas consumiríamos mucha RAM.
     */

    for (
        let numero = 1;
        numero <= pdf.numPages;
        numero++
    ) {
      const preview =
          await renderizarPaginaPdf(
              pdf,
              numero,
              0.55,
              1100
          )

      paginas.value.push({
        id: generarId(),
        numeroOriginal: numero,
        origen: "PDF",
        tipo: null,
        previewUrl: preview,
        imagenBlob: null
      })
    }

    paso.value = "EXPEDIENTE"

    useUi.notify(
        `Expediente cargado: ${pdf.numPages} páginas.`,
        "success"
    )
  } catch (error) {
    console.error(
        "Error cargando PDF:",
        error
    )

    limpiarExpediente()

    useUi.notify(
        "No fue posible procesar el expediente PDF.",
        "error"
    )
  } finally {
    useUi.setLoadGlobal(false)
    input.value = ""
  }
}

/* ================================================================
   RENDERIZAR PÁGINA PDF
================================================================ */

async function renderizarPaginaPdf(
    pdf: any,
    numeroPagina: number,
    escalaInicial = 1,
    anchoMaximo = 1600
): Promise<string> {
  const page =
      await pdf.getPage(numeroPagina)

  let viewport =
      page.getViewport({
        scale: escalaInicial
      })

  /*
   * Evitamos generar canvases gigantes.
   */

  if (viewport.width > anchoMaximo) {
    const ajuste =
        anchoMaximo /
        viewport.width

    viewport =
        page.getViewport({
          scale:
              escalaInicial *
              ajuste
        })
  }

  const canvas =
      document.createElement("canvas")

  const context =
      canvas.getContext(
          "2d",
          {
            alpha: false
          }
      )

  if (!context) {
    throw new Error(
        "No se pudo crear el canvas."
    )
  }

  canvas.width =
      Math.ceil(viewport.width)

  canvas.height =
      Math.ceil(viewport.height)

  context.fillStyle = "#ffffff"

  context.fillRect(
      0,
      0,
      canvas.width,
      canvas.height
  )

  await page.render({
    canvasContext: context,
    viewport
  }).promise

  return canvas.toDataURL(
      "image/jpeg",
      0.88
  )
}

/* ================================================================
   PREVIEW
================================================================ */

async function abrirPreview(
    pagina: PaginaExpediente,
    index: number
) {
  previewPagina.value =
      pagina

  previewIndex.value =
      index

  previewGrandeUrl.value =
      ""

  cargandoPreview.value =
      true

  dialogPreview.value =
      true

  try {
    /*
     * PDF:
     * renderizamos nuevamente a buena
     * resolución.
     */

    if (
        pagina.origen === "PDF" &&
        pdfDocumento.value
    ) {
      previewGrandeUrl.value =
          await renderizarPaginaPdf(
              pdfDocumento.value,
              pagina.numeroOriginal,
              1.35,
              1800
          )

      return
    }

    /*
     * Cámara:
     * ya tenemos la imagen procesada.
     */

    previewGrandeUrl.value =
        pagina.previewUrl
  } catch (error) {
    console.error(
        "Error mostrando preview:",
        error
    )

    previewGrandeUrl.value =
        ""
  } finally {
    cargandoPreview.value =
        false
  }
}

function cerrarPreview() {
  dialogPreview.value = false

  setTimeout(() => {
    previewPagina.value = null
    previewIndex.value = -1
    previewGrandeUrl.value = ""
  }, 200)
}

/* ================================================================
   ELIMINAR PÁGINA
================================================================ */

function eliminarPagina(
    index: number
) {
  const pagina =
      paginas.value[index]

  if (!pagina) {
    return
  }

  /*
   * IMPORTANTE:
   *
   * Si viene del PDF original NO modificamos
   * físicamente el PDF.
   *
   * Como Laravel recibirá el PDF original,
   * eliminar una página PDF cambiaría los
   * índices y sería incorrecto.
   *
   * Por eso solamente permitimos eliminar
   * páginas de cámara.
   */

  if (
      pagina.origen === "PDF"
  ) {
    useUi.notify(
        "Las páginas del PDF original no pueden eliminarse porque sus números son utilizados para separar el expediente en Laravel.",
        "warning"
    )

    return
  }

  if (
      pagina.previewUrl.startsWith(
          "blob:"
      )
  ) {
    URL.revokeObjectURL(
        pagina.previewUrl
    )
  }

  paginas.value.splice(
      index,
      1
  )

  if (!paginas.value.length) {
    paso.value = "ORIGEN"
  }
}

/* ================================================================
   INICIAR ESCANEO
================================================================ */

function iniciarEscaneo() {
  if (!inputCamara.value) {
    return
  }

  inputCamara.value.value = ""
  inputCamara.value.click()
}

function agregarDesdeCamara() {
  iniciarEscaneo()
}

/* ================================================================
   CAPTURAR IMAGEN
================================================================ */

async function capturarImagen(
    event: Event
) {
  const input =
      event.target as HTMLInputElement

  const archivo =
      input.files?.[0]

  if (!archivo) {
    return
  }

  if (
      !archivo.type.startsWith(
          "image/"
      )
  ) {
    useUi.notify(
        "Debes seleccionar una imagen.",
        "error"
    )

    input.value = ""
    return
  }

  try {
    limpiarImagenCapturada()

    const url =
        URL.createObjectURL(
            archivo
        )

    imagenCapturadaUrl.value =
        url

    const img =
        new Image()

    await new Promise<void>(
        (resolve, reject) => {
          img.onload = () =>
              resolve()

          img.onerror = () =>
              reject(
                  new Error(
                      "No se pudo leer la imagen."
                  )
              )

          img.src = url
        }
    )

    imagenOriginal.value =
        img

    paso.value =
        "RECORTAR"

    await nextTick()

    dibujarImagenCrop()
  } catch (error) {
    console.error(
        "Error capturando imagen:",
        error
    )

    useUi.notify(
        "No fue posible procesar la fotografía.",
        "error"
    )
  } finally {
    input.value = ""
  }
}

/* ================================================================
   CANVAS DE RECORTE
================================================================ */

function dibujarImagenCrop() {
  const canvas =
      cropCanvas.value

  const img =
      imagenOriginal.value

  if (
      !canvas ||
      !img
  ) {
    return
  }

  /*
   * Reducimos visualmente el canvas,
   * pero el recorte final se calcula
   * proporcionalmente contra la imagen
   * original.
   */

  const anchoMaximo = 1200
  const altoMaximo = 1500

  const escala =
      Math.min(
          anchoMaximo / img.naturalWidth,
          altoMaximo / img.naturalHeight,
          1
      )

  canvas.width =
      Math.round(
          img.naturalWidth *
          escala
      )

  canvas.height =
      Math.round(
          img.naturalHeight *
          escala
      )

  dibujarCropActual()
}

function dibujarCropActual() {
  const canvas =
      cropCanvas.value

  const img =
      imagenOriginal.value

  if (
      !canvas ||
      !img
  ) {
    return
  }

  const ctx =
      canvas.getContext("2d")

  if (!ctx) {
    return
  }

  ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
  )

  ctx.drawImage(
      img,
      0,
      0,
      canvas.width,
      canvas.height
  )

  if (
      !tieneSeleccionRecorte.value &&
      !seleccionRecorte.value.activo
  ) {
    return
  }

  const rect =
      obtenerRectanguloSeleccion()

  if (
      rect.width < 2 ||
      rect.height < 2
  ) {
    return
  }

  /*
   * Oscurecemos el exterior.
   */

  ctx.save()

  ctx.fillStyle =
      "rgba(0, 0, 0, .42)"

  ctx.beginPath()

  ctx.rect(
      0,
      0,
      canvas.width,
      canvas.height
  )

  ctx.rect(
      rect.x,
      rect.y,
      rect.width,
      rect.height
  )

  ctx.fill("evenodd")

  /*
   * Marco.
   */

  ctx.strokeStyle =
      "#20b5d1"

  ctx.lineWidth = 3

  ctx.strokeRect(
      rect.x,
      rect.y,
      rect.width,
      rect.height
  )

  ctx.restore()
}

/* ================================================================
   POSICIÓN POINTER
================================================================ */

function obtenerPosicionPointer(
    event: PointerEvent
) {
  const canvas =
      cropCanvas.value

  if (!canvas) {
    return {
      x: 0,
      y: 0
    }
  }

  const rect =
      canvas.getBoundingClientRect()

  const escalaX =
      canvas.width /
      rect.width

  const escalaY =
      canvas.height /
      rect.height

  return {
    x:
        (event.clientX - rect.left) *
        escalaX,

    y:
        (event.clientY - rect.top) *
        escalaY
  }
}

/* ================================================================
   SELECCIÓN
================================================================ */

function iniciarSeleccion(
    event: PointerEvent
) {
  const canvas =
      cropCanvas.value

  if (!canvas) {
    return
  }

  canvas.setPointerCapture?.(
      event.pointerId
  )

  const posicion =
      obtenerPosicionPointer(
          event
      )

  seleccionRecorte.value = {
    inicioX: posicion.x,
    inicioY: posicion.y,
    finX: posicion.x,
    finY: posicion.y,
    activo: true
  }

  tieneSeleccionRecorte.value =
      false

  dibujarCropActual()
}

function moverSeleccion(
    event: PointerEvent
) {
  if (
      !seleccionRecorte.value.activo
  ) {
    return
  }

  const posicion =
      obtenerPosicionPointer(
          event
      )

  seleccionRecorte.value.finX =
      posicion.x

  seleccionRecorte.value.finY =
      posicion.y

  dibujarCropActual()
}

function terminarSeleccion(
    event?: PointerEvent
) {
  if (
      !seleccionRecorte.value.activo
  ) {
    return
  }

  if (event) {
    const posicion =
        obtenerPosicionPointer(
            event
        )

    seleccionRecorte.value.finX =
        posicion.x

    seleccionRecorte.value.finY =
        posicion.y
  }

  seleccionRecorte.value.activo =
      false

  const rect =
      obtenerRectanguloSeleccion()

  tieneSeleccionRecorte.value =
      rect.width > 30 &&
      rect.height > 30

  dibujarCropActual()
}

function obtenerRectanguloSeleccion() {
  const s =
      seleccionRecorte.value

  const x =
      Math.min(
          s.inicioX,
          s.finX
      )

  const y =
      Math.min(
          s.inicioY,
          s.finY
      )

  const width =
      Math.abs(
          s.finX -
          s.inicioX
      )

  const height =
      Math.abs(
          s.finY -
          s.inicioY
      )

  return {
    x,
    y,
    width,
    height
  }
}

/* ================================================================
   PROCESAR RECORTE
================================================================ */

async function procesarRecorte() {
  const canvas =
      cropCanvas.value

  const img =
      imagenOriginal.value

  if (
      !canvas ||
      !img
  ) {
    return
  }

  useUi.setLoadGlobal(true)

  try {
    /*
     * Si el usuario no seleccionó nada,
     * usamos la imagen completa.
     */

    let origenX = 0
    let origenY = 0
    let origenWidth =
        img.naturalWidth

    let origenHeight =
        img.naturalHeight

    if (
        tieneSeleccionRecorte.value
    ) {
      const rect =
          obtenerRectanguloSeleccion()

      const ratioX =
          img.naturalWidth /
          canvas.width

      const ratioY =
          img.naturalHeight /
          canvas.height

      origenX =
          Math.round(
              rect.x *
              ratioX
          )

      origenY =
          Math.round(
              rect.y *
              ratioY
          )

      origenWidth =
          Math.round(
              rect.width *
              ratioX
          )

      origenHeight =
          Math.round(
              rect.height *
              ratioY
          )
    }

    /*
     * Limitamos resolución final.
     *
     * 2000 px es suficiente para documentos
     * y evita generar PDFs gigantes.
     */

    const maxDimension =
        2200

    const factor =
        Math.min(
            maxDimension /
            origenWidth,
            maxDimension /
            origenHeight,
            1
        )

    const salidaWidth =
        Math.max(
            1,
            Math.round(
                origenWidth *
                factor
            )
        )

    const salidaHeight =
        Math.max(
            1,
            Math.round(
                origenHeight *
                factor
            )
        )

    const salida =
        document.createElement(
            "canvas"
        )

    salida.width =
        salidaWidth

    salida.height =
        salidaHeight

    const ctx =
        salida.getContext(
            "2d",
            {
              alpha: false,
              willReadFrequently: true
            }
        )

    if (!ctx) {
      throw new Error(
          "No fue posible procesar la imagen."
      )
    }

    ctx.fillStyle =
        "#ffffff"

    ctx.fillRect(
        0,
        0,
        salida.width,
        salida.height
    )

    ctx.drawImage(
        img,
        origenX,
        origenY,
        origenWidth,
        origenHeight,
        0,
        0,
        salidaWidth,
        salidaHeight
    )

    /*
     * Filtro suave.
     *
     * No hacemos blanco y negro.
     * No quemamos el documento.
     */

    aplicarFiltroSuave(
        ctx,
        salida.width,
        salida.height
    )

    const blob =
        await canvasToBlob(
            salida,
            "image/jpeg",
            0.9
        )

    const previewUrl =
        URL.createObjectURL(
            blob
        )

    paginas.value.push({
      id: generarId(),
      numeroOriginal:
          paginas.value.length + 1,
      origen: "CAMARA",
      tipo: null,
      previewUrl,
      imagenBlob: blob
    })

    paso.value =
        "EXPEDIENTE"

    limpiarImagenCapturada()

    dialogOtraHoja.value =
        true
  } catch (error) {
    console.error(
        "Error procesando recorte:",
        error
    )

    useUi.notify(
        "No fue posible procesar la hoja.",
        "error"
    )
  } finally {
    useUi.setLoadGlobal(false)
  }
}

/* ================================================================
   FILTRO SUAVE
================================================================ */

function aplicarFiltroSuave(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
) {
  /*
   * No procesamos imágenes gigantes pixel
   * por pixel porque en teléfonos puede
   * congelar la interfaz.
   */

  const totalPixeles =
      width * height

  if (
      totalPixeles >
      5_500_000
  ) {
    return
  }

  const imageData =
      ctx.getImageData(
          0,
          0,
          width,
          height
      )

  const data =
      imageData.data

  /*
   * Corrección MUY suave:
   *
   * - +3% contraste
   * - +3 luminosidad
   *
   * Conservamos colores.
   */

  const contraste =
      1.035

  const brillo =
      3

  for (
      let i = 0;
      i < data.length;
      i += 4
  ) {
    data[i] =
        limitarColor(
            (data[i] - 128) *
            contraste +
            128 +
            brillo
        )

    data[i + 1] =
        limitarColor(
            (data[i + 1] - 128) *
            contraste +
            128 +
            brillo
        )

    data[i + 2] =
        limitarColor(
            (data[i + 2] - 128) *
            contraste +
            128 +
            brillo
        )
  }

  ctx.putImageData(
      imageData,
      0,
      0
  )
}

function limitarColor(
    valor: number
) {
  return Math.max(
      0,
      Math.min(
          255,
          Math.round(valor)
      )
  )
}

/* ================================================================
   CANVAS -> BLOB
================================================================ */

function canvasToBlob(
    canvas: HTMLCanvasElement,
    type: string,
    quality: number
): Promise<Blob> {
  return new Promise(
      (resolve, reject) => {
        canvas.toBlob(
            blob => {
              if (!blob) {
                reject(
                    new Error(
                        "No se pudo generar la imagen."
                    )
                )

                return
              }

              resolve(blob)
            },
            type,
            quality
        )
      }
  )
}

/* ================================================================
   REPETIR FOTO
================================================================ */

function repetirFoto() {
  limpiarImagenCapturada()

  paso.value =
      paginas.value.length
          ? "EXPEDIENTE"
          : "ORIGEN"

  setTimeout(() => {
    iniciarEscaneo()
  }, 50)
}

/* ================================================================
   OTRA HOJA
================================================================ */

function continuarEscaneando() {
  dialogOtraHoja.value =
      false

  setTimeout(() => {
    iniciarEscaneo()
  }, 100)
}

function finalizarEscaneo() {
  dialogOtraHoja.value =
      false

  paso.value =
      "EXPEDIENTE"
}

/* ================================================================
   GENERAR PDF DESDE CÁMARA
================================================================ */

async function generarPdfCamara(): Promise<Blob> {
  const paginasCamara =
      paginas.value.filter(
          pagina =>
              pagina.origen ===
              "CAMARA"
      )

  if (!paginasCamara.length) {
    throw new Error(
        "No existen páginas escaneadas."
    )
  }

  let pdf: jsPDF | null =
      null

  for (
      let i = 0;
      i < paginasCamara.length;
      i++
  ) {
    const pagina =
        paginasCamara[i]

    if (!pagina.imagenBlob) {
      continue
    }

    const dataUrl =
        await blobToDataUrl(
            pagina.imagenBlob
        )

    const dimensiones =
        await obtenerDimensionesImagen(
            dataUrl
        )

    const horizontal =
        dimensiones.width >
        dimensiones.height

    const orientacion =
        horizontal
            ? "landscape"
            : "portrait"

    if (!pdf) {
      pdf = new jsPDF({
        orientation: orientacion,
        unit: "mm",
        format: "a4",
        compress: true
      })
    } else {
      pdf.addPage(
          "a4",
          orientacion
      )
    }

    const anchoPagina =
        horizontal
            ? 297
            : 210

    const altoPagina =
        horizontal
            ? 210
            : 297

    const margen = 5

    const anchoDisponible =
        anchoPagina -
        margen * 2

    const altoDisponible =
        altoPagina -
        margen * 2

    const ratioImagen =
        dimensiones.width /
        dimensiones.height

    const ratioPagina =
        anchoDisponible /
        altoDisponible

    let anchoFinal:
        number

    let altoFinal:
        number

    if (
        ratioImagen >
        ratioPagina
    ) {
      anchoFinal =
          anchoDisponible

      altoFinal =
          anchoDisponible /
          ratioImagen
    } else {
      altoFinal =
          altoDisponible

      anchoFinal =
          altoDisponible *
          ratioImagen
    }

    const x =
        (anchoPagina -
            anchoFinal) /
        2

    const y =
        (altoPagina -
            altoFinal) /
        2

    pdf.addImage(
        dataUrl,
        "JPEG",
        x,
        y,
        anchoFinal,
        altoFinal,
        undefined,
        "FAST"
    )
  }

  if (!pdf) {
    throw new Error(
        "No fue posible generar el PDF."
    )
  }

  return pdf.output(
      "blob"
  )
}

/* ================================================================
   BLOB -> DATA URL
================================================================ */

function blobToDataUrl(
    blob: Blob
): Promise<string> {
  return new Promise(
      (resolve, reject) => {
        const reader =
            new FileReader()

        reader.onload = () =>
            resolve(
                String(
                    reader.result ?? ""
                )
            )

        reader.onerror = () =>
            reject(
                reader.error
            )

        reader.readAsDataURL(
            blob
        )
      }
  )
}

/* ================================================================
   DIMENSIONES IMAGEN
================================================================ */

function obtenerDimensionesImagen(
    src: string
): Promise<{
  width: number
  height: number
}> {
  return new Promise(
      (resolve, reject) => {
        const img =
            new Image()

        img.onload = () => {
          resolve({
            width:
            img.naturalWidth,
            height:
            img.naturalHeight
          })
        }

        img.onerror =
            reject

        img.src = src
      }
  )
}

/* ================================================================
   PREPARAR ENVÍO
================================================================ */

async function prepararEnvio() {
  if (
      guardandoExpediente.value
  ) {
    return
  }

  if (
      !paginasClasificadas.value
  ) {
    useUi.notify(
        "Selecciona al menos una página del expediente.",
        "warning"
    )

    return
  }

  if (
      erroresContinuidad.value.length
  ) {
    useUi.notify(
        "Hay documentos con páginas salteadas. Corrige la selección antes de continuar.",
        "error"
    )

    return
  }

  if (!token.value) {
    useUi.notify(
        "No se encontró el token de autorización.",
        "error"
    )

    return
  }

  if (!ventaCod.value) {
    useUi.notify(
        "No fue posible identificar la venta.",
        "error"
    )

    return
  }

  guardandoExpediente.value =
      true

  mensajeGuardado.value =
      "Preparando expediente..."

  useUi.setLoadGlobal(true)

  try {
    let archivoExpediente:
        Blob | File

    let nombreArchivo:
        string

    /*
     * PDF cargado desde computadora.
     */

    if (
        archivoPdfOriginal.value
    ) {
      archivoExpediente =
          archivoPdfOriginal.value

      nombreArchivo =
          archivoPdfOriginal.value.name
    }

    /*
     * Expediente creado completamente
     * con cámara.
     */
    else {
      mensajeGuardado.value =
          "Generando expediente PDF..."

      archivoExpediente =
          await generarPdfCamara()

      nombreArchivo =
          `expediente_${ventaCod.value}.pdf`
    }

    const formData =
        new FormData()

    /*
     * Solo enviamos:
     *
     * - expediente completo
     * - token
     * - índices
     *
     * Laravel hará los cortes.
     */

    formData.append(
        "token",
        token.value
    )

    formData.append(
        "expediente",
        archivoExpediente,
        nombreArchivo
    )

    formData.append(
        "documentos",
        JSON.stringify(
            mapaDocumentos.value
        )
    )

    /*
     * También enviamos cada documento
     * individualmente por si Laravel
     * prefiere:
     *
     * documentos[sdc] = 1-3
     *
     * en lugar de decodificar JSON.
     */

    Object.entries(
        mapaDocumentos.value
    ).forEach(
        ([tipo, rango]) => {
          formData.append(
              `indices[${tipo}]`,
              String(rango)
          )
        }
    )

    mensajeGuardado.value =
        "Enviando expediente..."

    /*
     * ============================================================
     * ENDPOINT
     * ============================================================
     *
     * Si tu endpoint final tiene otro nombre,
     * solamente cambia ESTA línea.
     */

    const url =
        `venta/${encodeURIComponent(
            ventaCod.value
        )}/cargar_expediente`

    const response = await $api.post(
            url,
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data"
            }
        }

    )

    useUi.notify(
        response?.data?.mensaje ||
        "Expediente guardado correctamente.",
        "success"
    )

    const tabsStore = useTabsStore();
    const tabId = tabs.activeId
    tabsStore.closeTab(tabId);


  } catch (error: any) {
    console.error(
        "Error guardando expediente:",
        error
    )

    const mensaje =
        error?.response?.data?.message ||
        error?.response?.data?.mensaje ||
        error?.response?.data?.error ||
        "No fue posible guardar el expediente."

    useUi.notify(
        mensaje,
        "error"
    )
  } finally {
    guardandoExpediente.value =
        false

    mensajeGuardado.value =
        "Preparando expediente..."

    useUi.setLoadGlobal(false)
  }
}

/* ================================================================
   LIMPIAR IMAGEN CAPTURADA
================================================================ */

function limpiarImagenCapturada() {
  if (
      imagenCapturadaUrl.value
  ) {
    URL.revokeObjectURL(
        imagenCapturadaUrl.value
    )
  }

  imagenCapturadaUrl.value =
      ""

  imagenOriginal.value =
      null

  tieneSeleccionRecorte.value =
      false

  seleccionRecorte.value = {
    inicioX: 0,
    inicioY: 0,
    finX: 0,
    finY: 0,
    activo: false
  }
}

/* ================================================================
   LIMPIAR EXPEDIENTE
================================================================ */

function limpiarExpediente() {
  for (
      const pagina of paginas.value
      ) {
    if (
        pagina.previewUrl.startsWith(
            "blob:"
        )
    ) {
      URL.revokeObjectURL(
          pagina.previewUrl
      )
    }
  }

  paginas.value = []

  archivoPdfOriginal.value =
      null

  pdfDocumento.value =
      null

  previewPagina.value =
      null

  previewIndex.value =
      -1

  previewGrandeUrl.value =
      ""

  paso.value =
      "ORIGEN"
}

/* ================================================================
   ID
================================================================ */

function generarId(): string {
  if (
      typeof crypto !==
      "undefined" &&
      "randomUUID" in crypto
  ) {
    return crypto.randomUUID()
  }

  return (
      Date.now().toString(36) +
      Math.random()
          .toString(36)
          .substring(2)
  )
}

/* ================================================================
   CLEANUP
================================================================ */

onBeforeUnmount(() => {
  limpiarImagenCapturada()

  for (
      const pagina of paginas.value
      ) {
    if (
        pagina.previewUrl.startsWith(
            "blob:"
        )
    ) {
      URL.revokeObjectURL(
          pagina.previewUrl
      )
    }
  }

  previewGrandeUrl.value =
      ""

  pdfDocumento.value =
      null
})
</script>

<style scoped>
.expediente-page {
  width: min(1420px, calc(100% - 40px));
  margin: 32px auto 70px;
  color: #34434d;
}

/* ================================================================
   HEADER
================================================================ */

.page-header {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 24px 27px;
  margin-bottom: 20px;
  border: 1px solid rgba(var(--v-theme-primary), .11);
  border-radius: 24px;
  background:
      linear-gradient(
          110deg,
          rgba(var(--v-theme-primary), .10),
          rgba(var(--v-theme-primary), .025)
      );
}

.page-header__icon {
  display: flex;
  width: 62px;
  height: 62px;
  flex: 0 0 62px;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: #fff;
}

.page-header__info {
  min-width: 0;
  flex: 1;
}

.kicker {
  color: rgb(var(--v-theme-primary));
  font-size: .67rem;
  font-weight: 850;
  letter-spacing: .08em;
}

.page-header h1,
.section-title h2,
.toolbar-head h2,
.document-toolbar h2 {
  margin: 3px 0 0;
  color: #31414b;
  font-weight: 850;
}

.page-header h1 {
  font-size: 1.55rem;
}

.page-header p,
.section-title p,
.toolbar-head p,
.document-toolbar p {
  margin: 4px 0 0;
  color: #84919a;
  font-size: .76rem;
  line-height: 1.5;
}

.page-header__counter {
  display: flex;
  min-width: 92px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 12px 17px;
  border-radius: 17px;
  background: rgba(var(--v-theme-primary), .08);
}

.page-header__counter span {
  color: #7f8e97;
  font-size: .65rem;
}

.page-header__counter strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1.4rem;
}

/* ================================================================
   PANEL / ORIGEN
================================================================ */

.panel {
  padding: 25px;
  border: 1px solid rgba(47, 63, 73, .09);
  border-radius: 24px;
  background: #fff;
}

.origen-panel {
  max-width: 1050px;
  margin: 0 auto;
}

.section-title {
  max-width: 680px;
  margin-bottom: 22px;
}

.section-title h2,
.toolbar-head h2,
.document-toolbar h2 {
  font-size: 1.18rem;
}

.origen-grid {
  display: grid;
  grid-template-columns:
      repeat(2, minmax(0, 1fr));
  gap: 15px;
}

.origen-card {
  display: grid;
  grid-template-columns:
      auto minmax(0, 1fr) auto;
  min-height: 150px;
  align-items: center;
  gap: 17px;
  padding: 22px;
  border: 1px solid rgba(47, 63, 73, .11);
  border-radius: 20px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: .18s ease;
}

.origen-card:hover {
  border-color:
      rgba(var(--v-theme-primary), .4);
  background:
      rgba(var(--v-theme-primary), .025);
  transform: translateY(-2px);
}

.origen-card__icon {
  display: flex;
  width: 67px;
  height: 67px;
  align-items: center;
  justify-content: center;
  border-radius: 19px;
  color: rgb(var(--v-theme-primary));
  background:
      rgba(var(--v-theme-primary), .09);
}

.origen-card__icon--pdf {
  color: #c74747;
  background: #fceaea;
}

.origen-card__body {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.origen-card__body strong {
  color: #34434d;
  font-size: .95rem;
}

.origen-card__body span {
  margin-top: 4px;
  color: #84919a;
  font-size: .73rem;
  line-height: 1.45;
}

.origen-card__body small {
  margin-top: 8px;
  color: #a0abb2;
  font-size: .63rem;
}

/* ================================================================
   CROP
================================================================ */

.toolbar-head,
.document-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
}

.crop-workspace {
  display: flex;
  width: 100%;
  min-height: 420px;
  max-height: 68vh;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 16px;
  margin-top: 20px;
  border-radius: 19px;
  background: #20272c;
}

.crop-canvas {
  display: block;
  max-width: 100%;
  max-height: 64vh;
  cursor: crosshair;
  touch-action: none;
}

.crop-help {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px;
  margin-top: 13px;
  border-radius: 12px;
  color: #667780;
  background: #f3f7f8;
  font-size: .7rem;
}

.action-row {
  display: flex;
  align-items: center;
  margin-top: 17px;
}

/* ================================================================
   STATUS
================================================================ */

.status-bar {
  display: grid;
  grid-template-columns:
      210px minmax(100px, 1fr) 45px;
  align-items: center;
  gap: 18px;
  padding: 14px 18px;
  margin-bottom: 16px;
  border: 1px solid rgba(47, 63, 73, .08);
  border-radius: 16px;
  background: #fff;
}

.status-bar__info {
  display: flex;
  flex-direction: column;
}

.status-bar span {
  color: #87949c;
  font-size: .65rem;
}

.status-bar strong {
  color: #40505a;
  font-size: .76rem;
}

.status-bar__right {
  text-align: right;
}

.status-bar__right span {
  color: rgb(var(--v-theme-primary));
  font-weight: 800;
}

/* ================================================================
   TOOLBAR
================================================================ */

.document-toolbar {
  align-items: center;
  padding: 18px 20px;
  margin-bottom: 16px;
  border: 1px solid rgba(47, 63, 73, .08);
  border-radius: 18px;
  background: #fff;
}

.document-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 9px;
}

.continuity-alert {
  margin-bottom: 16px;
}

.continuity-alert__title {
  margin-bottom: 5px;
}

.continuity-error {
  margin-top: 3px;
  font-size: .72rem;
}

/* ================================================================
   GRID
================================================================ */

.pages-grid {
  display: grid;
  grid-template-columns:
      repeat(4, minmax(0, 1fr));
  gap: 15px;
}

/* ================================================================
   CARD
================================================================ */

.page-card {
  overflow: hidden;
  border: 1px solid rgba(47, 63, 73, .11);
  border-radius: 18px;
  background: #fff;
  transition: .18s ease;
}

.page-card--selected {
  border:
      2px solid
      rgba(var(--v-theme-primary), .65);

  box-shadow:
      0 5px 20px
      rgba(var(--v-theme-primary), .08);
}

.page-card--error {
  border-color:
      rgba(211, 69, 69, .7);
}

/* ================================================================
   PREVIEW CARD
================================================================ */

.page-preview {
  position: relative;
  display: flex;
  height: 330px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #edf1f3;
}

.page-preview__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* ================================================================
   NÚMERO
================================================================ */

.page-number {
  position: absolute;
  top: 11px;
  left: 11px;
  z-index: 4;
  display: flex;
  min-width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  padding: 0 9px;
  border-radius: 11px;
  color: #fff;
  background: #35434b;
  box-shadow:
      0 3px 9px
      rgba(0, 0, 0, .16);
  font-size: .73rem;
  font-weight: 850;
}

/* ================================================================
   ACCIONES
================================================================ */

.page-actions {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 6;
  display: flex;
  gap: 7px;
}

.page-action {
  display: flex;
  width: 39px;
  height: 39px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 12px;
  box-shadow:
      0 3px 10px
      rgba(30, 41, 47, .16);
  cursor: pointer;
  transition: .15s ease;
}

.page-action:hover {
  transform: translateY(-1px);
}

.page-action--view {
  color: #33434c;
  background: rgba(255, 255, 255, .97);
}

.page-action--delete {
  color: #fff;
  background: #e84949;
}

.page-action--delete:hover {
  background: #d83d3d;
}

/* ================================================================
   CLASIFICADA
================================================================ */

.page-classified {
  position: absolute;
  right: 10px;
  bottom: 10px;
  left: 10px;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 10px;
  overflow: hidden;
  border-radius: 10px;
  color: #087d4b;
  background: rgba(230, 250, 240, .96);
  box-shadow:
      0 2px 9px
      rgba(28, 74, 50, .09);
  font-size: .65rem;
  font-weight: 850;
}

.page-classified span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ================================================================
   BODY CARD
================================================================ */

.page-card__body {
  padding: 14px;
}

.page-card__title {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.page-card__title > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.page-card__title strong {
  color: #35454f;
  font-size: .78rem;
}

.page-card__title span {
  margin-top: 1px;
  color: #929da4;
  font-size: .62rem;
}

.page-select :deep(.v-field) {
  border-radius: 11px;
  font-size: .72rem;
}

.classification-result {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 8px 9px;
  margin-top: 9px;
  border-radius: 9px;
  color: #6f7d85;
  background: #f1f8f5;
  font-size: .62rem;
}

.classification-result strong {
  color: #237a53;
}

.not-classified {
  padding-top: 8px;
  color: #a0abb1;
  font-size: .61rem;
}

/* ================================================================
   FINAL
================================================================ */

.final-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 17px 19px;
  margin-top: 20px;
  border: 1px solid rgba(47, 63, 73, .09);
  border-radius: 18px;
  background: #fff;
}

.final-panel__info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.final-panel__icon {
  display: flex;
  width: 45px;
  height: 45px;
  flex: 0 0 45px;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  color: #60717a;
  background: #edf2f4;
}

.final-panel__icon--ready {
  color: #168a57;
  background: #e2f7ec;
}

.final-panel__icon--error {
  color: #c74848;
  background: #fdeaea;
}

.final-panel__info > div:last-child {
  display: flex;
  flex-direction: column;
}

.final-panel__info strong {
  color: #34434d;
  font-size: .82rem;
}

.final-panel__info span {
  margin-top: 2px;
  color: #87949c;
  font-size: .67rem;
}

.final-panel__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ================================================================
   DIALOG DECISION
================================================================ */

.decision-dialog {
  padding: 28px;
  text-align: center;
}

.decision-dialog__icon {
  display: flex;
  width: 64px;
  height: 64px;
  align-items: center;
  justify-content: center;
  margin: 0 auto 13px;
  border-radius: 18px;
  color: #178d5a;
  background: #e4f8ed;
}

.decision-dialog h3 {
  margin: 0;
  color: #34434d;
}

.decision-dialog p {
  max-width: 390px;
  margin: 7px auto 20px;
  color: #84919a;
  font-size: .75rem;
  line-height: 1.55;
}

.decision-dialog__actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}

/* ================================================================
   DIALOG
================================================================ */

.dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding: 20px 22px;
}

.dialog-header h3 {
  margin: 3px 0 0;
  color: #34434d;
}

.dialog-header p {
  margin: 3px 0 0;
  color: #89969e;
  font-size: .7rem;
}

.resumen-content {
  padding: 18px 22px;
}

.summary-row {
  display: grid;
  grid-template-columns:
      auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom:
      1px solid
      rgba(47, 63, 73, .07);
}

.summary-row:last-child {
  border-bottom: 0;
}

.summary-row__icon {
  display: flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  color: rgb(var(--v-theme-primary));
  background:
      rgba(var(--v-theme-primary), .08);
}

.summary-row__info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.summary-row__info strong {
  color: #394952;
  font-size: .78rem;
}

.summary-row__info span {
  margin-top: 2px;
  color: #788891;
  font-size: .68rem;
}

.summary-row__empty {
  color: #abb3b8 !important;
}

.summary-row__error {
  margin-top: 3px;
  color: #d14343;
  font-size: .62rem;
}

/* ================================================================
   PAYLOAD
================================================================ */

.payload-preview {
  margin-top: 17px;
  padding: 14px;
  border-radius: 13px;
  background: #20272d;
}

.payload-preview > span {
  display: block;
  margin-bottom: 8px;
  color: #88d7e8;
  font-size: .6rem;
  font-weight: 800;
  letter-spacing: .06em;
}

.payload-preview code {
  display: block;
  overflow: auto;
  color: #e8eff2;
  font-size: .7rem;
  white-space: pre-wrap;
}

.dialog-actions {
  padding: 11px 18px;
}

/* ================================================================
   PREVIEW GRANDE
================================================================ */

.preview-dialog {
  overflow: hidden;
}

.preview-dialog__header strong {
  color: rgb(var(--v-theme-primary));
}

.preview-dialog__body {
  display: flex;
  min-height: 500px;
  max-height: 78vh;
  align-items: flex-start;
  justify-content: center;
  overflow: auto;
  padding: 18px;
  background: #dfe4e7;
}

.preview-large-image {
  display: block;
  width: auto;
  max-width: 100%;
  height: auto;
  background: #fff;
  box-shadow:
      0 5px 22px
      rgba(31, 42, 49, .18);
}

.preview-loading,
.preview-error {
  display: flex;
  min-height: 450px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 12px;
  color: #73828b;
}

.preview-loading span {
  font-size: .72rem;
}

.preview-error strong {
  color: #4a5962;
}

.preview-dialog__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 17px;
}

.preview-dialog__footer > div {
  display: flex;
  flex-direction: column;
}

.preview-dialog__footer span {
  color: #87949c;
  font-size: .61rem;
}

.preview-dialog__footer strong {
  color: #26835b;
  font-size: .72rem;
}

.preview-dialog__footer small {
  color: #9ba5aa;
}

/* ================================================================
   TABLET
================================================================ */

@media (max-width: 1100px) {
  .pages-grid {
    grid-template-columns:
        repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 850px) {
  .expediente-page {
    width: calc(100% - 24px);
    margin-top: 18px;
  }

  .origen-grid {
    grid-template-columns: 1fr;
  }

  .pages-grid {
    grid-template-columns:
        repeat(2, minmax(0, 1fr));
  }

  .document-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .document-toolbar__actions {
    width: 100%;
  }

  .document-toolbar__actions .v-btn {
    flex: 1;
  }

  .status-bar {
    grid-template-columns:
        160px minmax(80px, 1fr) 40px;
  }
}

/* ================================================================
   MOBILE
================================================================ */

@media (max-width: 600px) {
  .expediente-page {
    width: calc(100% - 16px);
    margin: 10px auto 35px;
  }

  .page-header {
    align-items: flex-start;
    padding: 16px;
    border-radius: 18px;
  }

  .page-header__icon {
    width: 48px;
    height: 48px;
    flex-basis: 48px;
    border-radius: 14px;
  }

  .page-header h1 {
    font-size: 1.2rem;
  }

  .page-header__counter {
    display: none;
  }

  .panel {
    padding: 15px;
    border-radius: 18px;
  }

  .origen-card {
    min-height: 125px;
    padding: 16px;
  }

  .origen-card__icon {
    width: 53px;
    height: 53px;
    border-radius: 15px;
  }

  .pages-grid {
    grid-template-columns: 1fr;
  }

  .page-preview {
    height: 470px;
  }

  /*
   * En móvil los botones siguen siempre visibles.
   */
  .page-actions {
    top: 9px;
    right: 9px;
  }

  .page-action {
    width: 42px;
    height: 42px;
  }

  .status-bar {
    grid-template-columns:
        1fr 48px;
    gap: 10px;
  }

  .status-bar .v-progress-linear {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .document-toolbar__actions {
    align-items: stretch;
    flex-direction: column;
  }

  .document-toolbar__actions .v-btn {
    width: 100%;
  }

  .final-panel {
    align-items: stretch;
    flex-direction: column;
  }

  .final-panel__actions {
    align-items: stretch;
    flex-direction: column;
  }

  .final-panel__actions .v-btn {
    width: 100%;
  }

  .crop-workspace {
    min-height: 300px;
    padding: 8px;
  }

  .toolbar-head {
    align-items: stretch;
    flex-direction: column;
  }

  .action-row {
    align-items: stretch;
    flex-direction: column-reverse;
    gap: 8px;
  }

  .action-row .v-spacer {
    display: none;
  }

  .action-row .v-btn {
    width: 100%;
  }

  .decision-dialog__actions {
    align-items: stretch;
    flex-direction: column-reverse;
  }

  .preview-dialog__body {
    min-height: 350px;
    max-height: 74vh;
    padding: 8px;
  }
}
</style>
