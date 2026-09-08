<template>
  <div class="sdc-detail-page">
    <div class="sdc-container">

      <!-- =========================================================
           HEADER
      ========================================================== -->
      <div class="page-header">
        <div class="header-left">
          <v-btn
              v-if="mostrarBotonVolver"
              icon="mdi-arrow-left"
              variant="tonal"
              color="primary"
              @click="emit('volver')"
          />

          <div>
            <div class="page-kicker">
              Solicitud de crédito
            </div>

            <h1>
              {{ detalle?.sdc?.codigo || 'Cargando SDC...' }}
            </h1>

            <p>
              {{ detalle?.cliente?.nombre_completo || 'Cliente' }}
            </p>
          </div>
        </div>

        <div class="header-actions">

          <div class="header-status">
            <v-chip
                v-if="detalle?.sdc"
                :color="colorEstado"
                variant="tonal"
                size="large"
            >
              {{ textoEstado }}
            </v-chip>
          </div>

          <div class="header-buttons">

            <!-- ==============================================
                 PDF ORIGINAL DE LA SDC
            =============================================== -->
            <v-btn
                color="red-darken-2"
                variant="flat"
                prepend-icon="mdi-file-pdf-box"
                @click="verPdf"
            >
              Ver PDF
            </v-btn>

            <!-- ==============================================
                 PDF FIRMADO
            =============================================== -->
            <v-btn
                v-if="tienePdfFirmado"
                color="success"
                variant="flat"
                prepend-icon="mdi-file-sign"
                :loading="loadingPdfFirmado"
                @click="verPdfFirmado"
            >
              PDF firmado
            </v-btn>

            <v-btn
                v-else
                color="grey"
                variant="tonal"
                prepend-icon="mdi-file-document-alert-outline"
                disabled
            >
              PDF firmado no cargado
            </v-btn>

            <!-- ==============================================
                 RECARGAR
            =============================================== -->
            <v-btn
                variant="tonal"
                color="primary"
                prepend-icon="mdi-refresh"
                :loading="loading"
                @click="cargar"
            >
              Recargar
            </v-btn>

            <!-- ==============================================
                 DECISION
            =============================================== -->
            <v-btn
                v-if="puedeDecidir"
                color="primary"
                prepend-icon="mdi-gavel"
                @click="dialogDecision = true"
            >
              Tomar decisión
            </v-btn>

          </div>
        </div>
      </div>

      <!-- =========================================================
           LOADING
      ========================================================== -->
      <div
          v-if="loading && !detalle"
          class="state-box"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="52"
        />

        <span>
          Cargando solicitud de crédito...
        </span>
      </div>

      <!-- =========================================================
           ERROR
      ========================================================== -->
      <div
          v-else-if="error"
          class="state-box"
      >
        <v-icon
            icon="mdi-alert-circle-outline"
            size="58"
            color="error"
        />

        <strong>
          No se pudo cargar la solicitud
        </strong>

        <span>
          {{ error }}
        </span>

        <v-btn
            color="primary"
            @click="cargar"
        >
          Intentar nuevamente
        </v-btn>
      </div>

      <!-- =========================================================
           CONTENIDO
      ========================================================== -->
      <template v-else-if="detalle">

        <SdcAlertasCredito
            :alertas="detalle.alertas"
        />

        <SdcResumen
            :sdc="detalle.sdc"
            :vendedor="detalle.vendedor"
            :sucursal="detalle.sucursal"
        />

        <!-- =======================================================
             TABS
        ======================================================== -->
        <v-tabs
            v-model="tab"
            color="primary"
            class="detail-tabs"
            show-arrows
        >
          <v-tab value="cliente">
            Cliente
          </v-tab>

          <v-tab value="compra">
            Compra y plan
          </v-tab>

          <v-tab value="documentos">
            Documentos
          </v-tab>

          <v-tab value="comentarios">
            Comentarios
          </v-tab>
        </v-tabs>

        <!-- =======================================================
             WINDOWS
        ======================================================== -->
        <v-window
            v-model="tab"
            class="detail-window"
        >

          <!-- =====================================================
               CLIENTE
          ====================================================== -->
          <v-window-item value="cliente">
            <div class="sections-grid">

              <SdcLimiteCredito
                  :limite="detalle.limite_credito_actual"
                  :snapshot="detalle.limite_credito_snapshot"
                  :sdc="detalle.sdc"
              />

              <SdcDatosCliente
                  :cliente="detalle.cliente"
              />

              <SdcReferencias
                  :referencias="detalle.referencias"
              />

              <SdcDirecciones
                  :direcciones="detalle.direcciones"
              />

            </div>
          </v-window-item>

          <!-- =====================================================
               COMPRA
          ====================================================== -->
          <v-window-item value="compra">
            <div class="sections-stack">

              <SdcArticulosPlanes
                  :planes="detalle.planes"
              />

              <SdcCalendarioCuotas
                  :cuotas="detalle.cuotas"
              />

            </div>
          </v-window-item>

          <!-- =====================================================
               DOCUMENTOS
          ====================================================== -->
          <v-window-item value="documentos">
            <SdcDocumentos
                :documentos="detalle.documentos"
            />
          </v-window-item>

          <!-- =====================================================
               COMENTARIOS
          ====================================================== -->
          <v-window-item value="comentarios">
            <SdcComentarios
                :codigo="codigo"
                :comentarios="detalle.comentarios"
                @guardado="comentarioGuardado"
            />
          </v-window-item>

        </v-window>

        <!-- =======================================================
             MODAL DECISION
        ======================================================== -->
        <SdcDecisionModal
            v-model="dialogDecision"
            :codigo="codigo"
            :sdc="detalle.sdc"
            @guardado="decisionGuardada"
        />

      </template>
    </div>

    <!-- ===========================================================
         VISOR PDF FIRMADO
    ============================================================ -->
    <v-dialog
        v-model="dialogPdfFirmado"
        fullscreen
        transition="dialog-bottom-transition"
    >
      <v-card class="pdf-viewer-dialog">

        <!-- =======================================================
             TOOLBAR
        ======================================================== -->
        <v-toolbar
            flat
            class="pdf-viewer-toolbar"
        >

          <div class="pdf-viewer-heading">

            <div class="pdf-viewer-icon">
              <v-icon
                  icon="mdi-file-sign"
                  size="24"
              />
            </div>

            <div class="pdf-viewer-heading-text">

              <div class="pdf-viewer-kicker">
                Documento firmado
              </div>

              <div class="pdf-viewer-title">
                {{ detalle?.sdc?.codigo || 'PDF firmado' }}
              </div>

              <div
                  v-if="detalle?.cliente?.nombre_completo"
                  class="pdf-viewer-client"
              >
                {{ detalle.cliente.nombre_completo }}
              </div>

            </div>

          </div>

          <v-spacer />

          <div class="pdf-viewer-actions">

            <!-- abrir aparte -->
            <v-btn
                v-if="urlPdfFirmado"
                icon="mdi-open-in-new"
                variant="text"
                title="Abrir en otra pestaña"
                @click="abrirPdfFirmadoNuevaVentana"
            />

            <!-- cerrar -->
            <v-btn
                icon="mdi-close"
                variant="text"
                title="Cerrar"
                @click="cerrarPdfFirmado"
            />

          </div>

        </v-toolbar>

        <v-divider />

        <!-- =======================================================
             CUERPO
        ======================================================== -->
        <div class="pdf-viewer-body">

          <!-- cargando -->
          <div
              v-if="loadingPdfFirmado"
              class="pdf-viewer-loading"
          >
            <v-progress-circular
                indeterminate
                color="primary"
                size="50"
                width="5"
            />

            <strong>
              Cargando PDF firmado
            </strong>

            <span>
              Espere un momento...
            </span>
          </div>

          <!-- PDF -->
          <iframe
              v-else-if="urlPdfFirmado"
              :src="urlPdfFirmado"
              class="pdf-viewer-frame"
              title="PDF firmado de la solicitud"
          />

          <!-- sin URL -->
          <div
              v-else
              class="pdf-viewer-loading"
          >
            <v-icon
                icon="mdi-file-document-alert-outline"
                size="55"
                color="warning"
            />

            <strong>
              No se pudo cargar el documento
            </strong>

            <span>
              No existe una URL disponible para mostrar.
            </span>
          </div>

        </div>

      </v-card>
    </v-dialog>

  </div>
</template>

<script setup lang="ts">

import {
  computed,
  onMounted,
  ref,
  watch
} from 'vue'

import {
  SdcV2Service
} from '~/services/ventas/sdc.service'

import SdcAlertasCredito
  from './SdcAlertasCredito.vue'

import SdcResumen
  from './SdcResumen.vue'

import SdcLimiteCredito
  from './SdcLimiteCredito.vue'

import SdcDatosCliente
  from './SdcDatosCliente.vue'

import SdcReferencias
  from './SdcReferencias.vue'

import SdcDirecciones
  from './SdcDirecciones.vue'

import SdcDocumentos
  from './SdcDocumentos.vue'

import SdcArticulosPlanes
  from './SdcArticulosPlanes.vue'

import SdcCalendarioCuotas
  from './SdcCalendarioCuotas.vue'

import SdcComentarios
  from './SdcComentarios.vue'

import SdcDecisionModal
  from './SdcDecisionModal.vue'

import {
  useUiStore
} from "~/store/ui"

/* ================================================================
   PROPS
================================================================ */

const props = withDefaults(
    defineProps<{
      codigo: string
      contexto?: 'FACTURACION' | 'TK'
      mostrarBotonVolver?: boolean
    }>(),
    {
      contexto: 'FACTURACION',
      mostrarBotonVolver: true,
    }
)

/* ================================================================
   UI STORE

   AQUÍ VIENE useUi.
================================================================ */

const useUi = useUiStore()

/* ================================================================
   EMITS
================================================================ */

const emit = defineEmits<{
  (e: 'volver'): void
  (e: 'actualizado', data: any): void
}>()

/* ================================================================
   SERVICE
================================================================ */

const {
  obtenerSdcPorCodigo,
  printSdc
} = SdcV2Service()

/* ================================================================
   ESTADO
================================================================ */

const detalle = ref<any>(null)

const loading = ref(false)

const error = ref('')

const tab = ref('cliente')

const dialogDecision = ref(false)

/* ================================================================
   PDF FIRMADO
================================================================ */

const dialogPdfFirmado =
    ref(false)

const urlPdfFirmado =
    ref<string | null>(
        null
    )

const loadingPdfFirmado =
    ref(false)

/* ================================================================
   COMPUTED PDF FIRMADO

   detalle.sdc.file es el campo donde viene la ruta.
================================================================ */

const tienePdfFirmado =
    computed(() => {

      const file =
          detalle.value
              ?.sdc
              ?.file

      return (
          typeof file === 'string' &&
          file.trim().length > 0
      )
    })

/* ================================================================
   DECISION
================================================================ */

const puedeDecidir =
    computed(() => {

      return (
          detalle.value
              ?.sdc
              ?.estado_revision
          ===
          'EN_REVISION'
      )
    })

/* ================================================================
   COLOR ESTADO
================================================================ */

const colorEstado =
    computed(() => {

      const estado =
          detalle.value
              ?.sdc
              ?.estado_revision

      if (
          estado ===
          'APROBADO'
      ) {
        return 'success'
      }

      if (
          estado ===
          'RECHAZADO'
      ) {
        return 'error'
      }

      if (
          estado ===
          'DEVUELTO'
      ) {
        return 'warning'
      }

      return 'info'
    })

/* ================================================================
   TEXTO ESTADO
================================================================ */

const textoEstado =
    computed(() => {

      const estado =
          detalle.value
              ?.sdc
              ?.estado_revision

      const textos:
          Record<
              string,
              string
          > = {

        EN_REVISION:
            'Pendiente de revisión',

        APROBADO:
            'Aprobada',

        RECHAZADO:
            'Rechazada',

        DEVUELTO:
            'Devuelta para corrección',

        CANCELADO:
            'Cancelada',

        CONVERTIDO_VENTA:
            'Convertida en venta',
      }

      return (
          textos[estado] ??
          estado ??
          'Sin estado'
      )
    })

/* ================================================================
   WATCH
================================================================ */

watch(
    () => props.codigo,
    () => {

      /*
       * Si cambia de SDC,
       * limpiar PDF anterior.
       */
      cerrarPdfFirmado()

      cargar()
    }
)

/* ================================================================
   MOUNT
================================================================ */

onMounted(
    () => cargar()
)

/* ================================================================
   COMENTARIO GUARDADO
================================================================ */

function comentarioGuardado(
    comentario: any
) {

  if (
      !detalle.value
  ) {
    return
  }

  if (
      !Array.isArray(
          detalle.value.comentarios
      )
  ) {

    detalle.value.comentarios =
        []
  }

  const yaExiste =
      detalle.value
          .comentarios
          .some(
              (item: any) => {

                return (
                    Number(item.id)
                    ===
                    Number(comentario.id)
                )
              }
          )

  if (
      !yaExiste
  ) {

    detalle.value
        .comentarios
        .unshift(
            comentario
        )
  }

  emit(
      'actualizado',
      {
        tipo:
            'COMENTARIO',

        data:
        comentario,
      }
  )
}

/* ================================================================
   CARGAR SDC
================================================================ */

async function cargar() {

  if (
      !props.codigo
  ) {
    return
  }

  try {

    loading.value =
        true

    error.value =
        ''

    const response =
        await obtenerSdcPorCodigo(
            props.codigo
        )

    detalle.value =
        response.data

  } catch (
      exception: any
      ) {

    error.value =
        exception
            ?.response
            ?.data
            ?.message
        ??
        'No se pudo cargar la solicitud.'

  } finally {

    loading.value =
        false
  }
}

/* ================================================================
   DECISION GUARDADA
================================================================ */

async function decisionGuardada(
    data: any
) {

  dialogDecision.value =
      false

  await cargar()

  emit(
      'actualizado',
      data
  )
}

/* ================================================================
   PDF ORIGINAL SDC
================================================================ */

const verPdf =
    async () => {

      try {

        const token =
            await useUi
                .solicitarTokenDocumento()

        if (
            !token
        ) {
          return
        }

        await printSdc(
            token,
            props.codigo
        )

      } catch (
          error: any
          ) {

        console.error(
            'Error abriendo PDF SDC:',
            error
        )

        useUi.notify(
            error
                ?.response
                ?.data
                ?.message
            ??
            'No fue posible abrir el PDF.',
            'error'
        )
      }
    }

/* ================================================================
   VER PDF FIRMADO

   file -> leerDocumentoS3 -> URL -> iframe
================================================================ */

const verPdfFirmado =
    async () => {

      const file =
          detalle.value
              ?.sdc
              ?.file

      if (
          !file
      ) {

        useUi.notify(
            'Esta solicitud no tiene un PDF firmado cargado.',
            'warning'
        )

        return
      }

      /*
       * Abrimos primero el diálogo.
       * Se mostrará el loading.
       */
      dialogPdfFirmado.value =
          true

      loadingPdfFirmado.value =
          true

      urlPdfFirmado.value =
          null

      try {

        console.log(
            'ARCHIVO PDF FIRMADO:',
            file
        )

        /*
         * Ya sabemos que este método
         * retorna directamente la URL.
         */
        const url =
            await useUi
                .leerDocumentoS3(
                    file
                )

        console.log(
            'URL PDF FIRMADO:',
            url
        )

        if (
            !url ||
            typeof url !== 'string'
        ) {

          throw new Error(
              'No fue posible obtener la URL del documento firmado.'
          )
        }

        urlPdfFirmado.value =
            url

      } catch (
          error: any
          ) {

        console.error(
            'Error abriendo PDF firmado:',
            error
        )

        useUi.notify(
            error
                ?.response
                ?.data
                ?.message
            ??
            error
                ?.message
            ??
            'No fue posible abrir el PDF firmado.',
            'error'
        )

        /*
         * Si falla completamente,
         * cerrar el dialog.
         */
        dialogPdfFirmado.value =
            false

      } finally {

        loadingPdfFirmado.value =
            false
      }
    }

/* ================================================================
   CERRAR PDF FIRMADO
================================================================ */

function cerrarPdfFirmado() {

  dialogPdfFirmado.value =
      false

  /*
   * No necesitamos revokeObjectURL porque
   * esta URL viene de S3, no de
   * URL.createObjectURL().
   */
  setTimeout(
      () => {

        urlPdfFirmado.value =
            null

        loadingPdfFirmado.value =
            false

      },
      200
  )
}

/* ================================================================
   ABRIR PDF EN NUEVA PESTAÑA
================================================================ */

function abrirPdfFirmadoNuevaVentana() {

  if (
      !urlPdfFirmado.value
  ) {

    useUi.notify(
        'No hay un documento disponible para abrir.',
        'warning'
    )

    return
  }

  window.open(
      urlPdfFirmado.value,
      '_blank',
      'noopener,noreferrer'
  )
}

</script>

<style scoped>

/* ================================================================
   PAGINA
================================================================ */

.sdc-detail-page {
  min-height: 100%;
  padding: 24px;
  background: rgb(var(--v-theme-background));
}

.sdc-container {
  width: min(1280px, 100%);
  margin: 0 auto;
}

/* ================================================================
   HEADER
================================================================ */

.page-header,
.header-left,
.header-actions {
  display: flex;
  align-items: center;
}

.page-header {
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.header-left,
.header-actions {
  gap: 14px;
}

.header-left {
  min-width: 0;
}

.header-left > div {
  min-width: 0;
}

.header-left h1 {
  margin: 0;
  font-size: clamp(24px, 4vw, 38px);
  line-height: 1.1;
}

.header-left p {
  margin: 4px 0 0;
  color: rgba(
      var(--v-theme-on-background),
      0.6
  );
}

.page-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

/* ================================================================
   HEADER ACTIONS
================================================================ */

.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
  margin-top: 20px;
}

.header-status {
  flex: 1;
  min-width: 220px;
}

.header-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.header-buttons .v-btn {
  min-width: 150px;
}

/* ================================================================
   TABS
================================================================ */

.detail-tabs {
  margin-top: 22px;
  border: 1px solid rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
  border-radius: 18px;
  background: rgb(var(--v-theme-surface));
}

.detail-window {
  margin-top: 18px;
}

/* ================================================================
   SECCIONES
================================================================ */

.sections-grid {
  display: grid;
  grid-template-columns:
      repeat(
          2,
          minmax(0, 1fr)
      );
  gap: 18px;
}

.sections-stack {
  display: grid;
  gap: 18px;
}

/* ================================================================
   STATE
================================================================ */

.state-box {
  min-height: 460px;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  text-align: center;
}

/* ================================================================
   PDF VIEWER
================================================================ */

.pdf-viewer-dialog {
  height: 100dvh;
  overflow: hidden;
  background: #e9edf0;
}

.pdf-viewer-toolbar {
  flex: 0 0 auto;
  min-height: 70px;
  padding: 0 14px;
  background: rgb(var(--v-theme-surface));
}

.pdf-viewer-heading {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 12px;
}

.pdf-viewer-icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border-radius: 14px;

  color: #c93838;
  background: #fdeaea;
}

.pdf-viewer-heading-text {
  min-width: 0;
}

.pdf-viewer-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 10px;
  font-weight: 900;
  letter-spacing: .08em;
  text-transform: uppercase;
}

.pdf-viewer-title {
  overflow: hidden;
  margin-top: 1px;

  color: rgb(var(--v-theme-on-surface));
  font-size: 16px;
  font-weight: 850;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.pdf-viewer-client {
  overflow: hidden;
  margin-top: 1px;

  color: rgba(
      var(--v-theme-on-surface),
      .55
  );

  font-size: 11px;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.pdf-viewer-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

/* ================================================================
   PDF BODY
================================================================ */

.pdf-viewer-body {
  position: relative;

  width: 100%;
  height: calc(100dvh - 71px);

  overflow: hidden;

  background: #d9dee2;
}

/* ================================================================
   PDF IFRAME
================================================================ */

.pdf-viewer-frame {
  display: block;

  width: 100%;
  height: 100%;

  border: 0;

  background: #fff;
}

/* ================================================================
   PDF LOADING
================================================================ */

.pdf-viewer-loading {
  display: flex;

  width: 100%;
  height: 100%;

  align-items: center;
  justify-content: center;
  flex-direction: column;

  gap: 10px;

  padding: 24px;

  text-align: center;

  background: rgb(var(--v-theme-surface));
}

.pdf-viewer-loading strong {
  margin-top: 5px;

  color: rgb(
      var(--v-theme-on-surface)
  );

  font-size: 16px;
}

.pdf-viewer-loading span {
  color: rgba(
      var(--v-theme-on-surface),
      .55
  );

  font-size: 13px;
}

/* ================================================================
   TABLET
================================================================ */

@media (max-width: 900px) {

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .header-status {
    width: 100%;
    flex: none;
    min-width: 0;
  }

  .header-buttons {
    width: 100%;
    justify-content: flex-start;
  }

  .sections-grid {
    grid-template-columns: 1fr;
  }

  .pdf-viewer-toolbar {
    min-height: 64px;
  }

  .pdf-viewer-body {
    height: calc(100dvh - 65px);
  }
}

/* ================================================================
   MOBILE
================================================================ */

@media (max-width: 600px) {

  .sdc-detail-page {
    padding: 12px;
  }

  .page-header {
    gap: 14px;
  }

  .header-left {
    width: 100%;
    align-items: flex-start;
  }

  .header-left h1 {
    font-size: 25px;
    word-break: break-word;
  }

  .header-actions {
    margin-top: 4px;
    gap: 10px;
  }

  .header-buttons {
    display: grid;
    grid-template-columns:
        repeat(
            2,
            minmax(0, 1fr)
        );

    width: 100%;
    gap: 8px;
  }

  .header-buttons .v-btn {
    width: 100%;
    min-width: 0;

    font-size: 11px;
  }

  /* PDF */

  .pdf-viewer-toolbar {
    min-height: 60px;
    padding: 0 7px;
  }

  .pdf-viewer-heading {
    gap: 8px;
  }

  .pdf-viewer-icon {
    width: 38px;
    height: 38px;
    flex-basis: 38px;
    border-radius: 11px;
  }

  .pdf-viewer-kicker {
    font-size: 8px;
  }

  .pdf-viewer-title {
    max-width: 180px;
    font-size: 13px;
  }

  .pdf-viewer-client {
    display: none;
  }

  .pdf-viewer-body {
    height: calc(100dvh - 61px);
  }
}

/* ================================================================
   MOVIL PEQUEÑO
================================================================ */

@media (max-width: 390px) {

  .header-buttons {
    grid-template-columns: 1fr;
  }

  .pdf-viewer-title {
    max-width: 140px;
  }
}

</style>
