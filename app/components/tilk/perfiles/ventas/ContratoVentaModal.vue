<template>
  <v-dialog
      v-model="dialog"
      max-width="1050"
      persistent
      scrollable
  >
    <v-card
        rounded="xl"
        class="contrato-modal"
    >
      <!-- =====================================================
           HEADER
      ====================================================== -->
      <div class="contrato-header">
        <div class="contrato-header-icon">
          <v-icon
              icon="mdi-file-sign"
              size="29"
          />
        </div>

        <div class="contrato-header-info">
          <span class="modal-kicker">
            CONTRATO DE VENTA
          </span>

          <strong>
            {{ tituloModal }}
          </strong>

          <small>
            Venta {{ ventaCod }}
          </small>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            :disabled="guardando || generandoContrato"
            @click="cerrar"
        />
      </div>

      <v-divider />

      <!-- =====================================================
           CONTENIDO
      ====================================================== -->
      <v-card-text class="contrato-content">

        <!-- ===================================================
             PASO: ELEGIR ORIGEN
        ==================================================== -->
        <template v-if="paso === 'ORIGEN'">

          <div class="section-head">
            <span class="section-kicker">
              ORIGEN DEL DOCUMENTO
            </span>

            <h3>
              ¿Cómo deseas trabajar con el contrato?
            </h3>

            <p>
              Puedes subir un PDF, escanear el contrato, cargar el expediente
              completo o generar el contrato para imprimirlo.
            </p>
          </div>

          <div class="origen-grid">

            <!-- =================================================
                 PDF LOCAL
            ================================================== -->
            <button
                type="button"
                class="origen-card"
                @click="seleccionarPdfLocal"
            >
              <div class="origen-icon origen-icon--pdf">
                <v-icon
                    icon="mdi-file-pdf-box"
                    size="35"
                />
              </div>

              <div>
                <strong>
                  Subir archivo
                </strong>

                <span>
                  Seleccionar un documento PDF desde el dispositivo.
                </span>
              </div>

              <v-icon
                  icon="mdi-chevron-right"
                  size="24"
              />
            </button>

            <!-- =================================================
                 ESCANEAR
            ================================================== -->
            <button
                type="button"
                class="origen-card"
                @click="iniciarEscaneo"
            >
              <div class="origen-icon">
                <v-icon
                    icon="mdi-camera-outline"
                    size="35"
                />
              </div>

              <div>
                <strong>
                  Escanear contrato
                </strong>

                <span>
                  Utilizar la cámara y agregar una o varias hojas.
                </span>
              </div>

              <v-icon
                  icon="mdi-chevron-right"
                  size="24"
              />
            </button>

            <!-- =================================================
                 EXPEDIENTE COMPLETO
            ================================================== -->
            <button
                type="button"
                class="origen-card origen-card--expediente"
                @click="subirExpedienteCompleto"
            >
              <div class="origen-icon origen-icon--expediente">
                <v-icon
                    icon="mdi-folder-multiple-outline"
                    size="35"
                />
              </div>

              <div>
                <strong>
                  Subir expediente completo
                </strong>

                <span>
                  Cargar el expediente completo para separar sus documentos
                  por páginas.
                </span>
              </div>

              <v-icon
                  icon="mdi-chevron-right"
                  size="24"
              />
            </button>

            <!-- =================================================
                 IMPRIMIR CONTRATO
            ================================================== -->
            <button
                type="button"
                class="origen-card origen-card--imprimir"
                :disabled="generandoContrato"
                @click="imprimirContrato"
            >
              <div class="origen-icon origen-icon--imprimir">

                <v-progress-circular
                    v-if="generandoContrato"
                    indeterminate
                    size="31"
                    width="3"
                />

                <v-icon
                    v-else
                    icon="mdi-printer-outline"
                    size="35"
                />

              </div>

              <div>
                <strong>
                  {{
                    generandoContrato
                        ? "Generando contrato..."
                        : "Imprimir contrato"
                  }}
                </strong>

                <span>
                  Generar el contrato de la venta y abrirlo en una nueva ventana.
                </span>
              </div>

              <v-icon
                  v-if="!generandoContrato"
                  icon="mdi-open-in-new"
                  size="22"
              />
            </button>

          </div>

          <!-- INPUT PDF -->
          <input
              ref="inputPdf"
              type="file"
              accept="application/pdf"
              class="d-none"
              @change="cargarPdfLocal"
          />

          <!-- INPUT CÁMARA -->
          <input
              ref="inputCamara"
              type="file"
              accept="image/*"
              capture="environment"
              class="d-none"
              @change="capturarImagen"
          />

        </template>

        <!-- ===================================================
             RECORTAR
        ==================================================== -->
        <template v-else-if="paso === 'RECORTAR'">

          <div class="scanner-toolbar">
            <div>
              <span class="section-kicker">
                RECORTAR DOCUMENTO
              </span>

              <h3>
                Ajusta el área de la hoja
              </h3>

              <p>
                Arrastra sobre la imagen para seleccionar el área
                que deseas conservar.
              </p>
            </div>

            <v-chip
                color="primary"
                variant="tonal"
            >
              Hoja {{ paginas.length + 1 }}
            </v-chip>
          </div>

          <div class="crop-container">

            <canvas
                ref="cropCanvas"
                class="crop-canvas"
                @pointerdown="iniciarSeleccion"
                @pointermove="moverSeleccion"
                @pointerup="terminarSeleccion"
                @pointerleave="terminarSeleccion"
            />

          </div>

          <v-alert
              type="info"
              variant="tonal"
              rounded="lg"
              class="mt-4"
          >
            Si no seleccionas manualmente un área, se utilizará
            la imagen completa.
          </v-alert>

          <div class="crop-actions">

            <v-btn
                variant="text"
                prepend-icon="mdi-camera-retake-outline"
                @click="tomarOtraFotoSinGuardar"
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
              Recortar y procesar
            </v-btn>

          </div>

        </template>

        <!-- ===================================================
             PÁGINAS ESCANEADAS
        ==================================================== -->
        <template v-else-if="paso === 'PAGINAS'">

          <div class="scanner-toolbar">
            <div>
              <span class="section-kicker">
                DOCUMENTO ESCANEADO
              </span>

              <h3>
                {{ paginas.length }}
                {{ paginas.length === 1 ? "hoja preparada" : "hojas preparadas" }}
              </h3>

              <p>
                Revisa las páginas antes de convertirlas en PDF.
              </p>
            </div>

            <v-btn
                color="primary"
                variant="tonal"
                prepend-icon="mdi-camera-plus-outline"
                @click="agregarOtraHoja"
            >
              Agregar otra hoja
            </v-btn>
          </div>

          <div class="paginas-grid">

            <article
                v-for="(pagina, index) in paginas"
                :key="pagina.id"
                class="pagina-card"
            >
              <div class="pagina-preview">

                <img
                    :src="pagina.url"
                    :alt="`Hoja ${index + 1}`"
                />

                <div class="pagina-numero">
                  {{ index + 1 }}
                </div>

              </div>

              <div class="pagina-footer">

                <div>
                  <strong>
                    Hoja {{ index + 1 }}
                  </strong>

                  <span>
                    Lista para convertir
                  </span>
                </div>

                <v-btn
                    icon="mdi-delete-outline"
                    color="error"
                    variant="text"
                    @click="eliminarPagina(index)"
                />

              </div>
            </article>

          </div>

          <div class="convertir-box">

            <div>
              <strong>
                Documento listo
              </strong>

              <span>
                Las {{ paginas.length }} páginas serán combinadas
                en un solo archivo PDF.
              </span>
            </div>

            <v-btn
                color="primary"
                variant="flat"
                prepend-icon="mdi-file-pdf-box"
                :disabled="!paginas.length"
                @click="convertirPaginasAPdf"
            >
              Convertir a PDF
            </v-btn>

          </div>

        </template>

        <!-- ===================================================
             PDF LISTO
        ==================================================== -->
        <template v-else-if="paso === 'PDF_LISTO'">

          <div class="archivo-listo">

            <div class="archivo-listo-icon">
              <v-icon
                  icon="mdi-file-check-outline"
                  size="34"
              />
            </div>

            <div class="archivo-listo-info">

              <span class="section-kicker">
                CONTRATO PREPARADO
              </span>

              <strong>
                {{ pdfFile?.name || "contrato.pdf" }}
              </strong>

              <small v-if="pdfFile">
                {{ pesoArchivo(pdfFile.size) }}
              </small>

            </div>

            <v-chip
                color="success"
                variant="tonal"
                prepend-icon="mdi-check-circle-outline"
            >
              Listo para enviar
            </v-chip>

          </div>

          <!-- VISTA PREVIA -->
          <div class="pdf-preview-container">

            <iframe
                v-if="pdfPreviewUrl"
                :src="pdfPreviewUrl"
                class="pdf-preview"
                title="Vista previa del contrato"
            />

          </div>

          <div class="pdf-bottom-actions">

            <v-btn
                variant="text"
                prepend-icon="mdi-arrow-left"
                @click="reiniciar"
            >
              Cambiar documento
            </v-btn>

            <v-spacer />

            <v-btn
                color="success"
                size="large"
                variant="flat"
                prepend-icon="mdi-cloud-upload-outline"
                :loading="guardando"
                :disabled="!pdfFile"
                @click="guardarContrato"
            >
              Enviar contrato
            </v-btn>

          </div>

        </template>

      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">

import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  watch
} from "vue"

import { jsPDF } from "jspdf"

import { VentasService } from "~/services/ventas/ventas.service"
import { DocumentosService } from "~/services/ventas/documentos.service"

import { useUiStore } from "~/store/ui"

import { useGoInOrNew } from "~/composables/useGoInOrNew"

/* ================================================================
   NUXT
================================================================ */

const { $api } = useNuxtApp()

/* ================================================================
   PROPS
================================================================ */

const props = defineProps<{
  modelValue: boolean
  ventaCod: string
  slug: string
}>()

/* ================================================================
   EMITS
================================================================ */

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void
  (e: "guardado", response: any): void
}>()

/* ================================================================
   STORES / SERVICES
================================================================ */

const ui = useUiStore()

const useDocumentos = DocumentosService()

const {
  actualizarContratoVenta
} = VentasService()

const {
  goInOrNew
} = useGoInOrNew()

/* ================================================================
   DIALOG
================================================================ */

const dialog = computed({

  get: () => props.modelValue,

  set: (value: boolean) => {

    emit(
        "update:modelValue",
        value
    )

  }

})

/* ================================================================
   TIPOS
================================================================ */

type Paso =
    | "ORIGEN"
    | "RECORTAR"
    | "PAGINAS"
    | "PDF_LISTO"

type PaginaEscaneada = {
  id: string
  blob: Blob
  url: string
  dataUrl: string
}

/* ================================================================
   ESTADO
================================================================ */

const paso =
    ref<Paso>("ORIGEN")

const paginas =
    ref<PaginaEscaneada[]>([])

const pdfFile =
    ref<File | null>(null)

const pdfPreviewUrl =
    ref<string | null>(null)

const guardando =
    ref(false)

const generandoContrato =
    ref(false)

/* ================================================================
   INPUTS
================================================================ */

const inputPdf =
    ref<HTMLInputElement | null>(null)

const inputCamara =
    ref<HTMLInputElement | null>(null)

/* ================================================================
   CROP
================================================================ */

const cropCanvas =
    ref<HTMLCanvasElement | null>(null)

const imagenOriginal =
    ref<HTMLImageElement | null>(null)

const seleccion = ref({
  x: 0,
  y: 0,
  width: 0,
  height: 0
})

const seleccionando =
    ref(false)

const inicioSeleccion = ref({
  x: 0,
  y: 0
})

/* ================================================================
   COMPUTED
================================================================ */

const tituloModal = computed(() => {

  return pdfFile.value
      ? "Contrato listo para enviar"
      : "Cargar contrato"

})

/* ================================================================
   WATCH
================================================================ */

watch(
    () => props.modelValue,

    value => {

      if (!value) {
        return
      }

      /*
       * Cada apertura comienza limpia.
       */
      reiniciar()

    }
)

/* ================================================================
   EXPEDIENTE COMPLETO
================================================================ */

const subirExpedienteCompleto =
    async () => {

      try {

        const token =
            await ui.solicitarTokenDocumento()

        if (!token) {

          ui.notify(
              "No fue posible generar el token.",
              "error"
          )

          return
        }

        const fullPath =
            `/apps/tilk/ventas/${props.slug}` +
            `/subir_expediente?token=${token}`

        goInOrNew(
            null,
            {
              appKey: "tilk",

              path:
              fullPath,

              title:
                  `Venta Expediente - ${props.ventaCod}`,

              icon:
                  "mdi-cart-check",

              forceNew:
                  true,

              focus:
                  true,

              params: {
                token
              }
            }
        )

      } catch (error) {

        console.error(
            "Error abriendo expediente:",
            error
        )

        ui.notify(
            "No fue posible abrir el expediente.",
            "error"
        )

      }

    }

/* ================================================================
   IMPRIMIR / GENERAR CONTRATO
================================================================ */

const imprimirContrato =
    async () => {

      if (!props.slug) {

        ui.notify(
            "No se pudo identificar la venta.",
            "error"
        )

        return
      }

      /*
       * Abrimos la ventana INMEDIATAMENTE.
       *
       * Esto evita que Chrome / Edge la bloquee
       * después de los await.
       */
      const ventanaPdf =
          window.open(
              "",
              "_blank"
          )

      if (!ventanaPdf) {

        ui.notify(
            "El navegador bloqueó la nueva ventana. Permite ventanas emergentes para imprimir el contrato.",
            "warning"
        )

        return
      }

      try {

        generandoContrato.value =
            true

        ui.setLoadGlobal(
            true
        )

        /*
         * Pantalla temporal.
         */
        ventanaPdf.document.open()

        ventanaPdf.document.write(`
          <!DOCTYPE html>

          <html lang="es">

            <head>

              <meta charset="UTF-8">

              <title>
                Generando contrato...
              </title>

              <style>

                * {
                  box-sizing: border-box;
                }

                body {
                  margin: 0;
                  min-height: 100vh;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-family: Arial, Helvetica, sans-serif;
                  background: #f5f8fa;
                  color: #34434d;
                }

                .box {
                  width: 100%;
                  max-width: 430px;
                  padding: 40px;
                  text-align: center;
                }

                .icon {
                  display: flex;
                  width: 70px;
                  height: 70px;
                  align-items: center;
                  justify-content: center;
                  margin: 0 auto 20px;
                  border-radius: 20px;
                  background: #e1f8fc;
                  color: #00a9d6;
                  font-size: 32px;
                }

                h2 {
                  margin: 0;
                  font-size: 22px;
                  font-weight: 800;
                }

                p {
                  margin: 9px 0 0;
                  color: #84939c;
                  font-size: 14px;
                  line-height: 1.5;
                }

                .loader {
                  width: 34px;
                  height: 34px;
                  margin: 25px auto 0;
                  border: 4px solid #dbe5e9;
                  border-top-color: #00a9d6;
                  border-radius: 50%;
                  animation: spin .8s linear infinite;
                }

                @keyframes spin {

                  to {
                    transform: rotate(360deg);
                  }

                }

              </style>

            </head>

            <body>

              <div class="box">

                <div class="icon">
                  &#128438;
                </div>

                <h2>
                  Generando contrato
                </h2>

                <p>
                  Estamos preparando el contrato de la venta
                  ${props.ventaCod}.
                </p>

                <div class="loader"></div>

              </div>

            </body>

          </html>
        `)

        ventanaPdf.document.close()

        /*
         * 1. SOLICITAR TOKEN.
         */
        const token =
            await ui.solicitarTokenDocumento()

        if (!token) {

          ventanaPdf.close()

          ui.notify(
              "No fue posible generar el token del documento.",
              "error"
          )

          return
        }

        /*
         * 2. SOLICITAR URL DEL CONTRATO.
         *
         * Este es el mismo flujo que ya utilizas
         * en generarDocumento().
         */
        const data =
            await useDocumentos.getUrlDocumentoVenta(
                "contrato",
                props.slug,
                token
            )

        if (!data?.url) {

          throw new Error(
              "El servidor no devolvió la URL del contrato."
          )

        }

        /*
         * 3. DESCARGAR PDF.
         */
        const response =
            await $api.get(
                data.url,
                {
                  responseType:
                      "blob"
                }
            )

        /*
         * 4. CONSTRUIR BLOB PDF.
         */
        const pdfBlob =
            new Blob(
                [
                  response.data
                ],
                {
                  type:
                      "application/pdf"
                }
            )

        /*
         * 5. CREAR URL TEMPORAL.
         */
        const pdfUrl =
            URL.createObjectURL(
                pdfBlob
            )

        /*
         * 6. MOSTRAR PDF.
         */
        ventanaPdf.location.href =
            pdfUrl

        ui.notify(
            "Contrato generado correctamente.",
            "success"
        )

        /*
         * Dejamos tiempo suficiente para que
         * el navegador termine de cargar el PDF.
         */
        setTimeout(
            () => {

              URL.revokeObjectURL(
                  pdfUrl
              )

            },
            60_000
        )

      } catch (error: any) {

        console.error(
            "Error generando contrato:",
            error
        )

        try {

          if (
              ventanaPdf &&
              !ventanaPdf.closed
          ) {

            ventanaPdf.close()

          }

        } catch (_) {
          /*
           * Ignorar error cerrando ventana.
           */
        }

        ui.notify(
            error?.response?.data?.message ??
            error?.response?.data?.mensaje ??
            error?.message ??
            "No fue posible generar el contrato.",
            "error"
        )

      } finally {

        generandoContrato.value =
            false

        ui.setLoadGlobal(
            false
        )

      }

    }

/* ================================================================
   PDF LOCAL
================================================================ */

const seleccionarPdfLocal =
    () => {

      inputPdf.value?.click()

    }

const cargarPdfLocal =
    (
        event: Event
    ) => {

      const input =
          event.target as HTMLInputElement

      const file =
          input.files?.[0] ?? null

      if (!file) {
        return
      }

      /*
       * Solamente PDF.
       */
      if (
          file.type !==
          "application/pdf"
      ) {

        ui.notify(
            "Solamente se permiten documentos PDF.",
            "warning"
        )

        input.value =
            ""

        return
      }

      /*
       * Máximo 25 MB.
       */
      const maxMb =
          25

      if (
          file.size >
          maxMb * 1024 * 1024
      ) {

        ui.notify(
            `El contrato no puede superar ${maxMb} MB.`,
            "warning"
        )

        input.value =
            ""

        return
      }

      asignarPdf(
          file
      )

      input.value =
          ""

    }

/* ================================================================
   ASIGNAR PDF
================================================================ */

const asignarPdf =
    (
        file: File
    ) => {

      limpiarPreviewPdf()

      pdfFile.value =
          file

      pdfPreviewUrl.value =
          URL.createObjectURL(
              file
          )

      paso.value =
          "PDF_LISTO"

    }

/* ================================================================
   INICIAR ESCANEO
================================================================ */

const iniciarEscaneo =
    () => {

      paginas.value =
          []

      inputCamara.value?.click()

    }

/* ================================================================
   CAPTURAR FOTO
================================================================ */

const capturarImagen =
    async (
        event: Event
    ) => {

      const input =
          event.target as HTMLInputElement

      const file =
          input.files?.[0] ?? null

      if (!file) {
        return
      }

      if (
          !file.type.startsWith(
              "image/"
          )
      ) {

        ui.notify(
            "Debe seleccionar una imagen.",
            "warning"
        )

        input.value =
            ""

        return
      }

      const url =
          URL.createObjectURL(
              file
          )

      const img =
          new Image()

      img.onload =
          async () => {

            imagenOriginal.value =
                img

            seleccion.value = {
              x: 0,
              y: 0,
              width: 0,
              height: 0
            }

            paso.value =
                "RECORTAR"

            await nextTick()

            dibujarCanvas()

            /*
             * Ya que la imagen quedó cargada
             * podemos liberar el object URL.
             */
            URL.revokeObjectURL(
                url
            )

          }

      img.onerror =
          () => {

            URL.revokeObjectURL(
                url
            )

            ui.notify(
                "No fue posible cargar la fotografía.",
                "error"
            )

          }

      img.src =
          url

      input.value =
          ""

    }

/* ================================================================
   DIBUJAR CANVAS
================================================================ */

const dibujarCanvas =
    () => {

      const canvas =
          cropCanvas.value

      const image =
          imagenOriginal.value

      if (
          !canvas ||
          !image
      ) {
        return
      }

      const maxWidth =
          Math.min(
              900,
              window.innerWidth - 70
          )

      const scale =
          Math.min(
              1,
              maxWidth /
              image.naturalWidth
          )

      canvas.width =
          Math.round(
              image.naturalWidth *
              scale
          )

      canvas.height =
          Math.round(
              image.naturalHeight *
              scale
          )

      const ctx =
          canvas.getContext(
              "2d"
          )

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
          image,
          0,
          0,
          canvas.width,
          canvas.height
      )

      /*
       * Dibujar selección.
       */
      if (
          seleccion.value.width > 3 &&
          seleccion.value.height > 3
      ) {

        ctx.save()

        ctx.fillStyle =
            "rgba(0,0,0,.42)"

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        )

        ctx.clearRect(
            seleccion.value.x,
            seleccion.value.y,
            seleccion.value.width,
            seleccion.value.height
        )

        ctx.drawImage(
            image,

            seleccion.value.x /
            canvas.width *
            image.naturalWidth,

            seleccion.value.y /
            canvas.height *
            image.naturalHeight,

            seleccion.value.width /
            canvas.width *
            image.naturalWidth,

            seleccion.value.height /
            canvas.height *
            image.naturalHeight,

            seleccion.value.x,
            seleccion.value.y,
            seleccion.value.width,
            seleccion.value.height
        )

        ctx.strokeStyle =
            "#00afd0"

        ctx.lineWidth =
            4

        ctx.strokeRect(
            seleccion.value.x,
            seleccion.value.y,
            seleccion.value.width,
            seleccion.value.height
        )

        ctx.restore()

      }

    }

/* ================================================================
   COORDENADAS POINTER
================================================================ */

const obtenerPunto =
    (
        event: PointerEvent
    ) => {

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

      return {

        x:
            (
                event.clientX -
                rect.left
            ) *
            (
                canvas.width /
                rect.width
            ),

        y:
            (
                event.clientY -
                rect.top
            ) *
            (
                canvas.height /
                rect.height
            )

      }

    }

/* ================================================================
   SELECCIÓN
================================================================ */

const iniciarSeleccion =
    (
        event: PointerEvent
    ) => {

      const punto =
          obtenerPunto(
              event
          )

      inicioSeleccion.value =
          punto

      seleccion.value = {
        x: punto.x,
        y: punto.y,
        width: 0,
        height: 0
      }

      seleccionando.value =
          true

    }

const moverSeleccion =
    (
        event: PointerEvent
    ) => {

      if (
          !seleccionando.value
      ) {
        return
      }

      const punto =
          obtenerPunto(
              event
          )

      const x =
          Math.min(
              inicioSeleccion.value.x,
              punto.x
          )

      const y =
          Math.min(
              inicioSeleccion.value.y,
              punto.y
          )

      const width =
          Math.abs(
              punto.x -
              inicioSeleccion.value.x
          )

      const height =
          Math.abs(
              punto.y -
              inicioSeleccion.value.y
          )

      seleccion.value = {
        x,
        y,
        width,
        height
      }

      dibujarCanvas()

    }

const terminarSeleccion =
    () => {

      seleccionando.value =
          false

    }

/* ================================================================
   PROCESAR RECORTE
================================================================ */

const procesarRecorte =
    async () => {

      const sourceCanvas =
          cropCanvas.value

      if (!sourceCanvas) {
        return
      }

      let sx =
          0

      let sy =
          0

      let sw =
          sourceCanvas.width

      let sh =
          sourceCanvas.height

      if (
          seleccion.value.width > 20 &&
          seleccion.value.height > 20
      ) {

        sx =
            Math.round(
                seleccion.value.x
            )

        sy =
            Math.round(
                seleccion.value.y
            )

        sw =
            Math.round(
                seleccion.value.width
            )

        sh =
            Math.round(
                seleccion.value.height
            )

      }

      const output =
          document.createElement(
              "canvas"
          )

      output.width =
          sw

      output.height =
          sh

      const ctx =
          output.getContext(
              "2d"
          )

      if (!ctx) {
        return
      }

      /*
       * Dibujamos imagen recortada.
       */
      ctx.drawImage(
          sourceCanvas,
          sx,
          sy,
          sw,
          sh,
          0,
          0,
          sw,
          sh
      )

      /*
       * Aplicamos filtro tipo escáner.
       */
      aplicarFiltroDocumento(
          output
      )

      const dataUrl =
          output.toDataURL(
              "image/jpeg",
              0.92
          )

      const blob =
          await canvasToBlob(
              output
          )

      const url =
          URL.createObjectURL(
              blob
          )

      paginas.value.push({

        id:
            `${Date.now()}-${Math.random()}`,

        blob,

        url,

        dataUrl

      })

      paso.value =
          "PAGINAS"

      ui.notify(
          `Hoja ${paginas.value.length} agregada correctamente.`,
          "success"
      )

    }

/* ================================================================
   FILTRO DOCUMENTO
================================================================ */

const aplicarFiltroDocumento =
    (
        canvas: HTMLCanvasElement
    ) => {

      const ctx =
          canvas.getContext(
              "2d",
              {
                willReadFrequently:
                    true
              }
          )

      if (!ctx) {
        return
      }

      const imageData =
          ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height
          )

      const data =
          imageData.data

      const contrast =
          1.25

      for (
          let i = 0;
          i < data.length;
          i += 4
      ) {

        const r =
            data[i]

        const g =
            data[i + 1]

        const b =
            data[i + 2]

        let gray =
            (
                r * 0.299 +
                g * 0.587 +
                b * 0.114
            )

        /*
         * Aclarar fondo.
         */
        gray =
            gray * 1.10 + 5

        /*
         * Contraste.
         */
        gray =
            (
                gray - 128
            ) *
            contrast +
            128

        gray =
            Math.max(
                0,
                Math.min(
                    255,
                    gray
                )
            )

        data[i] =
            gray

        data[i + 1] =
            gray

        data[i + 2] =
            gray

      }

      ctx.putImageData(
          imageData,
          0,
          0
      )

    }

/* ================================================================
   CANVAS -> BLOB
================================================================ */

const canvasToBlob =
    (
        canvas: HTMLCanvasElement
    ): Promise<Blob> => {

      return new Promise(
          (
              resolve,
              reject
          ) => {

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

                  resolve(
                      blob
                  )

                },

                "image/jpeg",

                0.92
            )

          }
      )

    }

/* ================================================================
   OTRA HOJA
================================================================ */

const agregarOtraHoja =
    () => {

      inputCamara.value?.click()

    }

const tomarOtraFotoSinGuardar =
    () => {

      paso.value =
          "PAGINAS"

      inputCamara.value?.click()

    }

/* ================================================================
   ELIMINAR HOJA
================================================================ */

const eliminarPagina =
    (
        index: number
    ) => {

      const pagina =
          paginas.value[index]

      if (
          pagina?.url
      ) {

        URL.revokeObjectURL(
            pagina.url
        )

      }

      paginas.value.splice(
          index,
          1
      )

      if (
          paginas.value.length === 0
      ) {

        paso.value =
            "ORIGEN"

      }

    }

/* ================================================================
   CONVERTIR A PDF
================================================================ */

const convertirPaginasAPdf =
    async () => {

      if (
          !paginas.value.length
      ) {

        ui.notify(
            "No existen páginas para convertir.",
            "warning"
        )

        return

      }

      try {

        ui.setLoadGlobal(
            true
        )

        let pdf:
            jsPDF | null =
            null

        paginas.value.forEach(
            (
                pagina,
                index
            ) => {

              /*
               * Obtener dimensiones reales de la imagen
               * directamente desde jsPDF.
               */
              const propiedadesImagen =
                  new jsPDF()
                      .getImageProperties(
                          pagina.dataUrl
                      )

              const orientation =
                  propiedadesImagen.width >
                  propiedadesImagen.height
                      ? "landscape"
                      : "portrait"

              if (
                  index === 0
              ) {

                pdf =
                    new jsPDF({
                      orientation,
                      unit:
                          "mm",
                      format:
                          "a4"
                    })

              } else {

                pdf!.addPage(
                    "a4",
                    orientation
                )

              }

              const pageWidth =
                  pdf!.internal
                      .pageSize
                      .getWidth()

              const pageHeight =
                  pdf!.internal
                      .pageSize
                      .getHeight()

              const margin =
                  5

              const availableWidth =
                  pageWidth -
                  margin * 2

              const availableHeight =
                  pageHeight -
                  margin * 2

              const propsImagen =
                  pdf!.getImageProperties(
                      pagina.dataUrl
                  )

              const ratio =
                  Math.min(
                      availableWidth /
                      propsImagen.width,

                      availableHeight /
                      propsImagen.height
                  )

              const width =
                  propsImagen.width *
                  ratio

              const height =
                  propsImagen.height *
                  ratio

              const x =
                  (
                      pageWidth -
                      width
                  ) / 2

              const y =
                  (
                      pageHeight -
                      height
                  ) / 2

              pdf!.addImage(
                  pagina.dataUrl,
                  "JPEG",
                  x,
                  y,
                  width,
                  height,
                  undefined,
                  "FAST"
              )

            }
        )

        if (!pdf) {

          throw new Error(
              "No fue posible crear el PDF."
          )

        }

        const blob =
            pdf.output(
                "blob"
            )

        const nombre =
            `Contrato_${props.ventaCod}.pdf`

        const file =
            new File(
                [
                  blob
                ],
                nombre,
                {
                  type:
                      "application/pdf"
                }
            )

        asignarPdf(
            file
        )

        ui.notify(
            "Contrato convertido a PDF correctamente.",
            "success"
        )

      } catch (error: any) {

        console.error(
            "Error convirtiendo PDF:",
            error
        )

        ui.notify(
            error?.message ??
            "No fue posible convertir las imágenes a PDF.",
            "error"
        )

      } finally {

        ui.setLoadGlobal(
            false
        )

      }

    }

/* ================================================================
   GUARDAR CONTRATO
================================================================ */

const guardarContrato =
    async () => {

      if (
          !props.ventaCod
      ) {

        ui.notify(
            "No se pudo identificar la venta.",
            "error"
        )

        return

      }

      if (
          !pdfFile.value
      ) {

        ui.notify(
            "Debe preparar un contrato antes de enviarlo.",
            "warning"
        )

        return

      }

      const formData =
          new FormData()

      formData.append(
          "contrato",
          pdfFile.value,
          pdfFile.value.name
      )

      try {

        guardando.value =
            true

        ui.setLoadGlobal(
            true
        )

        const response =
            await actualizarContratoVenta(
                props.ventaCod,
                formData
            )

        ui.notify(
            response?.mensaje ??
            response?.message ??
            "Contrato guardado correctamente.",
            "success"
        )

        emit(
            "guardado",
            response
        )

        dialog.value =
            false

      } catch (error: any) {

        console.error(
            "Error guardando contrato:",
            error
        )

        ui.notify(
            error?.response?.data?.message ??
            error?.response?.data?.mensaje ??
            "No fue posible guardar el contrato.",
            "error"
        )

      } finally {

        guardando.value =
            false

        ui.setLoadGlobal(
            false
        )

      }

    }

/* ================================================================
   PESO
================================================================ */

const pesoArchivo =
    (
        bytes: number
    ) => {

      if (
          bytes < 1024
      ) {

        return `${bytes} B`

      }

      if (
          bytes <
          1024 * 1024
      ) {

        return `${
            (
                bytes /
                1024
            ).toFixed(1)
        } KB`

      }

      return `${
          (
              bytes /
              1024 /
              1024
          ).toFixed(1)
      } MB`

    }

/* ================================================================
   LIMPIEZA
================================================================ */

const limpiarPreviewPdf =
    () => {

      if (
          pdfPreviewUrl.value
      ) {

        URL.revokeObjectURL(
            pdfPreviewUrl.value
        )

        pdfPreviewUrl.value =
            null

      }

    }

const limpiarPaginas =
    () => {

      paginas.value.forEach(
          pagina => {

            if (
                pagina.url
            ) {

              URL.revokeObjectURL(
                  pagina.url
              )

            }

          }
      )

      paginas.value =
          []

    }

const reiniciar =
    () => {

      limpiarPreviewPdf()

      limpiarPaginas()

      pdfFile.value =
          null

      imagenOriginal.value =
          null

      seleccion.value = {
        x: 0,
        y: 0,
        width: 0,
        height: 0
      }

      paso.value =
          "ORIGEN"

    }

const cerrar =
    () => {

      if (
          guardando.value ||
          generandoContrato.value
      ) {
        return
      }

      dialog.value =
          false

    }

/* ================================================================
   UNMOUNT
================================================================ */

onBeforeUnmount(
    () => {

      limpiarPreviewPdf()

      limpiarPaginas()

    }
)

</script>

<style scoped>

.contrato-modal {
  overflow: hidden;
}

/* ================================================================
   HEADER
================================================================ */

.contrato-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 22px;
}

.contrato-header-icon {
  display: flex;
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.contrato-header-info {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.modal-kicker,
.section-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.68rem;
  font-weight: 850;
  letter-spacing: 0.07em;
}

.contrato-header-info strong {
  margin-top: 2px;
  color: #34434d;
  font-size: 1.08rem;
  font-weight: 850;
}

.contrato-header-info small {
  margin-top: 2px;
  color: #8a969e;
}

/* ================================================================
   CONTENT
================================================================ */

.contrato-content {
  padding: 25px;
}

.section-head {
  max-width: 720px;
  margin-bottom: 22px;
}

.section-head h3,
.scanner-toolbar h3 {
  margin: 4px 0 0;
  color: #33424c;
  font-size: 1.25rem;
}

.section-head p,
.scanner-toolbar p {
  margin: 5px 0 0;
  color: #87949c;
  font-size: 0.8rem;
}

/* ================================================================
   OPCIONES
================================================================ */

.origen-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

.origen-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  min-height: 125px;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border: 1px solid rgba(47, 63, 73, 0.1);
  border-radius: 20px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition:
      border-color .18s ease,
      background .18s ease,
      box-shadow .18s ease;
}

.origen-card:hover:not(:disabled) {
  border-color: rgba(var(--v-theme-primary), .35);
  background: rgba(var(--v-theme-primary), .025);
  box-shadow: 0 7px 20px rgba(35, 50, 60, .06);
}

.origen-card:disabled {
  cursor: wait;
  opacity: .72;
}

.origen-icon {
  display: flex;
  width: 62px;
  height: 62px;
  flex: 0 0 62px;
  align-items: center;
  justify-content: center;
  border-radius: 17px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .09);
}

.origen-icon--pdf {
  color: #c43e3e;
  background: #fdeaea;
}

.origen-icon--expediente {
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .09);
}

.origen-icon--imprimir {
  color: #168e59;
  background: #e4f7ed;
}

.origen-card--imprimir {
  border-color: rgba(22, 142, 89, .17);
}

.origen-card--imprimir:hover:not(:disabled) {
  border-color: rgba(22, 142, 89, .38);
  background: rgba(22, 142, 89, .025);
}

.origen-card > div:nth-child(2) {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.origen-card strong {
  color: #34434d;
  font-size: .92rem;
}

.origen-card span {
  margin-top: 4px;
  color: #87949d;
  font-size: .74rem;
  line-height: 1.45;
}

/* ================================================================
   SCANNER
================================================================ */

.scanner-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 18px;
}

.crop-container {
  display: flex;
  width: 100%;
  min-height: 350px;
  max-height: 68vh;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 15px;
  border-radius: 18px;
  background: #20252a;
}

.crop-canvas {
  display: block;
  max-width: 100%;
  max-height: 64vh;
  cursor: crosshair;
  touch-action: none;
}

.crop-actions {
  display: flex;
  align-items: center;
  margin-top: 16px;
}

/* ================================================================
   PÁGINAS
================================================================ */

.paginas-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
}

.pagina-card {
  overflow: hidden;
  border: 1px solid rgba(47, 63, 73, .1);
  border-radius: 17px;
  background: #fff;
}

.pagina-preview {
  position: relative;
  display: flex;
  height: 250px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #e9edf0;
}

.pagina-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.pagina-numero {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  width: 30px;
  height: 30px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  background: rgba(20, 32, 40, .78);
  font-size: .75rem;
  font-weight: 800;
}

.pagina-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 13px;
}

.pagina-footer > div {
  display: flex;
  flex-direction: column;
}

.pagina-footer strong {
  color: #34434d;
  font-size: .78rem;
}

.pagina-footer span {
  color: #8a969e;
  font-size: .67rem;
}

/* ================================================================
   CONVERTIR
================================================================ */

.convertir-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 17px 18px;
  margin-top: 20px;
  border: 1px solid rgba(var(--v-theme-primary), .13);
  border-radius: 17px;
  background: rgba(var(--v-theme-primary), .035);
}

.convertir-box > div {
  display: flex;
  flex-direction: column;
}

.convertir-box strong {
  color: #34434d;
  font-size: .87rem;
}

.convertir-box span {
  margin-top: 2px;
  color: #85939b;
  font-size: .72rem;
}

/* ================================================================
   PDF LISTO
================================================================ */

.archivo-listo {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px 17px;
  margin-bottom: 17px;
  border: 1px solid rgba(28, 154, 91, .18);
  border-radius: 17px;
  background: #f2fbf6;
}

.archivo-listo-icon {
  display: flex;
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: #168e59;
  background: #ddf7e9;
}

.archivo-listo-info {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.archivo-listo-info strong {
  overflow: hidden;
  margin-top: 2px;
  color: #34434d;
  font-size: .85rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.archivo-listo-info small {
  margin-top: 2px;
  color: #7a9285;
}

.pdf-preview-container {
  width: 100%;
  height: min(62vh, 650px);
  overflow: hidden;
  border: 1px solid rgba(47, 63, 73, .1);
  border-radius: 18px;
  background: #dde2e6;
}

.pdf-preview {
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
}

.pdf-bottom-actions {
  display: flex;
  align-items: center;
  margin-top: 18px;
}

/* ================================================================
   TABLET / MOBILE
================================================================ */

@media (max-width: 760px) {

  .contrato-content {
    padding: 18px 14px;
  }

  .origen-grid {
    grid-template-columns: 1fr;
  }

  .origen-card {
    min-height: 108px;
    padding: 16px;
  }

  .paginas-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .scanner-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .scanner-toolbar .v-btn {
    width: 100%;
  }

  .convertir-box {
    align-items: stretch;
    flex-direction: column;
  }

  .convertir-box .v-btn {
    width: 100%;
  }

  .pdf-preview-container {
    height: 58vh;
  }

}

/* ================================================================
   MOBILE PEQUEÑO
================================================================ */

@media (max-width: 520px) {

  .contrato-header {
    padding: 15px;
  }

  .contrato-header-icon {
    width: 44px;
    height: 44px;
    flex-basis: 44px;
  }

  .contrato-header-info strong {
    font-size: .98rem;
  }

  .origen-card {
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 12px;
    min-height: 98px;
    padding: 14px;
    border-radius: 17px;
  }

  .origen-icon {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
    border-radius: 15px;
  }

  .origen-card strong {
    font-size: .84rem;
  }

  .origen-card span {
    font-size: .68rem;
  }

  .paginas-grid {
    grid-template-columns: 1fr;
  }

  .pagina-preview {
    height: 310px;
  }

  .crop-container {
    min-height: 250px;
    padding: 8px;
  }

  .crop-actions,
  .pdf-bottom-actions {
    align-items: stretch;
    flex-direction: column;
    gap: 8px;
  }

  .crop-actions .v-spacer,
  .pdf-bottom-actions .v-spacer {
    display: none;
  }

  .crop-actions .v-btn,
  .pdf-bottom-actions .v-btn {
    width: 100%;
  }

  .archivo-listo {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .archivo-listo .v-chip {
    margin-left: 62px;
  }

}

</style>
