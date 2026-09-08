<template>
  <section class="cliente-sdc">

    <!-- ============================================================
         ENCABEZADO
    ============================================================ -->

    <div class="sdc-header">
      <div>
        <div class="sdc-kicker">
          Solicitudes de crédito
        </div>

        <h2 class="sdc-title">
          SDC del cliente
        </h2>

        <p class="sdc-description">
          Historial de solicitudes enviadas a revisión.
        </p>
      </div>

      <v-chip
          v-if="solicitudesNormalizadas.length"
          color="primary"
          variant="tonal"
          size="small"
          class="font-weight-bold"
      >
        {{ solicitudesNormalizadas.length }}
      </v-chip>
    </div>

    <!-- ============================================================
         SIN DATOS
    ============================================================ -->

    <v-card
        v-if="!solicitudesNormalizadas.length"
        variant="outlined"
        rounded="xl"
        class="sdc-empty"
    >
      <div class="empty-icon">
        <v-icon
            icon="mdi-file-sign"
            size="32"
        />
      </div>

      <div>
        <div class="empty-title">
          No hay solicitudes de crédito
        </div>

        <div class="empty-description">
          El cliente todavía no tiene solicitudes SDC registradas.
        </div>
      </div>
    </v-card>

    <!-- ============================================================
         LISTADO
    ============================================================ -->

    <div
        v-else
        class="sdc-list"
    >
      <v-card
          v-for="solicitud in solicitudesNormalizadas"
          :key="solicitud.id"
          variant="outlined"
          rounded="xl"
          class="sdc-item"
          @click="abrirDetalle(solicitud)"
      >
        <div class="sdc-item-content">

          <div
              class="sdc-status-icon"
              :class="`sdc-status-icon--${estadoConfiguracion(solicitud.estado_revision).className}`"
          >
            <v-icon
                :icon="estadoConfiguracion(solicitud.estado_revision).icon"
                size="24"
            />
          </div>

          <div class="sdc-item-main">

            <div class="sdc-item-top">

              <div class="min-width-0">

                <div class="sdc-code">
                  {{ solicitud.codigo || `SDC #${solicitud.id}` }}
                </div>

                <div class="sdc-date">
                  Enviada:
                  {{ formatearFecha(solicitud.fecha_enviado_revision) }}
                </div>

              </div>

              <v-chip
                  :color="estadoConfiguracion(solicitud.estado_revision).color"
                  variant="tonal"
                  size="small"
                  class="status-chip"
              >
                <v-icon
                    start
                    size="15"
                    :icon="estadoConfiguracion(solicitud.estado_revision).icon"
                />

                {{ estadoConfiguracion(solicitud.estado_revision).label }}
              </v-chip>

            </div>

            <div class="sdc-info-grid">

              <div class="sdc-info-item">
                <span>Total</span>

                <strong class="sdc-total">
                  {{ formatearMoneda(solicitud.total_credito) }}
                </strong>
              </div>

              <div class="sdc-info-item">
                <span>Fecha de decisión</span>

                <strong>
                  {{
                    formatearFecha(
                        obtenerFechaDecision(solicitud)
                    )
                  }}
                </strong>
              </div>

              <div class="sdc-info-item">
                <span>Comentarios</span>

                <strong>
                  {{ solicitud.comentarios?.length || 0 }}
                </strong>
              </div>

              <div class="sdc-info-item">
                <span>Revisión</span>

                <strong>
                  #{{ solicitud.numero_revision || 1 }}
                </strong>
              </div>

            </div>
          </div>

          <div class="sdc-item-arrow">
            <v-icon
                icon="mdi-chevron-right"
                color="primary"
            />
          </div>

        </div>
      </v-card>
    </div>

    <!-- ============================================================
         MODAL DETALLE SDC
    ============================================================ -->

    <v-dialog
        v-model="dialogDetalle"
        max-width="820"
        scrollable
        :fullscreen="smAndDown"
    >
      <v-card
          v-if="solicitudSeleccionada"
          rounded="xl"
          class="detail-card"
      >

        <!-- HEADER -->
        <v-card-title class="detail-header">

          <div class="detail-heading">
            <div
                class="detail-icon"
                :class="`sdc-status-icon--${estadoConfiguracion(
                  solicitudSeleccionada.estado_revision
                ).className}`"
            >
              <v-icon
                  :icon="estadoConfiguracion(
                    solicitudSeleccionada.estado_revision
                  ).icon"
                  size="23"
              />
            </div>

            <div class="min-width-0">

              <div class="detail-kicker">
                Solicitud de crédito
              </div>

              <div class="detail-title">
                {{
                  solicitudSeleccionada.codigo ||
                  `SDC #${solicitudSeleccionada.id}`
                }}
              </div>

            </div>

          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="cerrarDetalle"
          />

        </v-card-title>

        <v-divider />

        <v-card-text class="detail-body">

          <!-- ========================================================
               RESUMEN
          ========================================================= -->

          <div class="detail-summary">

            <div class="summary-top">

              <span class="summary-label">
                Estado actual
              </span>

              <v-chip
                  :color="estadoConfiguracion(
                    solicitudSeleccionada.estado_revision
                  ).color"
                  variant="tonal"
                  size="small"
                  class="font-weight-bold"
              >
                <v-icon
                    start
                    size="15"
                    :icon="estadoConfiguracion(
                      solicitudSeleccionada.estado_revision
                    ).icon"
                />

                {{
                  estadoConfiguracion(
                      solicitudSeleccionada.estado_revision
                  ).label
                }}
              </v-chip>

            </div>

            <div class="summary-grid">

              <div class="summary-item">
                <span>Total del crédito</span>

                <strong class="summary-total">
                  {{
                    formatearMoneda(
                        solicitudSeleccionada.total_credito
                    )
                  }}
                </strong>
              </div>

              <div class="summary-item">
                <span>Fecha de envío</span>

                <strong>
                  {{
                    formatearFecha(
                        solicitudSeleccionada.fecha_enviado_revision
                    )
                  }}
                </strong>
              </div>

              <div class="summary-item">
                <span>Fecha de decisión</span>

                <strong>
                  {{
                    formatearFecha(
                        obtenerFechaDecision(
                            solicitudSeleccionada
                        )
                    )
                  }}
                </strong>
              </div>

              <div class="summary-item">
                <span>Número de revisión</span>

                <strong>
                  #{{ solicitudSeleccionada.numero_revision || 1 }}
                </strong>
              </div>

            </div>
          </div>

          <!-- ========================================================
               DOCUMENTO FIRMADO
          ========================================================= -->

          <div class="signed-document-section">

            <div class="signed-document-head">

              <div class="signed-document-icon">
                <v-icon
                    icon="mdi-file-sign"
                    size="21"
                />
              </div>

              <div class="signed-document-heading">
                <strong>
                  Documento firmado
                </strong>

                <span>
                  {{
                    solicitudSeleccionada.file
                        ? 'La SDC tiene un PDF firmado registrado.'
                        : 'Todavía no se ha adjuntado el documento firmado.'
                  }}
                </span>
              </div>

              <v-chip
                  :color="solicitudSeleccionada.file ? 'success' : 'warning'"
                  size="small"
                  variant="tonal"
                  class="signed-status"
              >
                {{
                  solicitudSeleccionada.file
                      ? 'Registrado'
                      : 'Pendiente'
                }}
              </v-chip>

            </div>

            <div class="signed-document-actions">

              <template v-if="solicitudSeleccionada.file">

                <v-btn
                    color="primary"
                    variant="tonal"
                    prepend-icon="mdi-file-eye-outline"
                    class="text-none font-weight-bold"
                    @click="verPdfFirmado"
                >
                  Ver PDF firmado
                </v-btn>

                <v-btn
                    color="warning"
                    variant="tonal"
                    prepend-icon="mdi-file-replace-outline"
                    class="text-none font-weight-bold"
                    @click="abrirDocumentoFirmado(true)"
                >
                  Reemplazar PDF firmado
                </v-btn>

              </template>

              <v-btn
                  v-else
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-file-upload-outline"
                  class="text-none font-weight-bold"
                  @click="abrirDocumentoFirmado(false)"
              >
                Subir PDF firmado
              </v-btn>

            </div>

          </div>

          <!-- ========================================================
               COMENTARIOS
          ========================================================= -->

          <div class="comments-section">

            <div class="comments-header">

              <div>

                <div class="comments-title">
                  Comentarios
                </div>

                <div class="comments-subtitle">
                  Historial de observaciones de la solicitud.
                </div>

              </div>

              <v-chip
                  color="primary"
                  variant="tonal"
                  size="x-small"
              >
                {{ solicitudSeleccionada.comentarios?.length || 0 }}
              </v-chip>

            </div>

            <div
                v-if="solicitudSeleccionada.comentarios?.length"
                class="comments-list"
            >
              <div
                  v-for="comentario in solicitudSeleccionada.comentarios"
                  :key="comentario.id"
                  class="comment-item"
              >

                <div
                    class="comment-icon"
                    :class="`comment-icon--${comentarioConfiguracion(
                      comentario.tipo
                    ).className}`"
                >
                  <v-icon
                      :icon="comentarioConfiguracion(comentario.tipo).icon"
                      size="17"
                  />
                </div>

                <div class="comment-card">

                  <div class="comment-top">

                    <div>

                      <div class="comment-type">
                        {{
                          comentarioConfiguracion(
                              comentario.tipo
                          ).label
                        }}
                      </div>

                      <div class="comment-user">
                        {{ obtenerUsuario(comentario) }}
                      </div>

                    </div>

                    <span class="comment-date">
                      {{ formatearFechaHora(comentario.created_at) }}
                    </span>

                  </div>

                  <p class="comment-text">
                    {{ comentario.comentario }}
                  </p>

                </div>

              </div>
            </div>

            <div
                v-else
                class="comments-empty"
            >
              <v-icon
                  icon="mdi-comment-text-outline"
                  size="28"
              />

              <span>
                Esta solicitud no contiene comentarios.
              </span>
            </div>

          </div>

        </v-card-text>

        <v-divider />

        <!-- ==========================================================
             ACCIONES DETALLE
        =========================================================== -->

        <v-card-actions class="detail-actions">

          <v-btn
              color="primary"
              variant="tonal"
              prepend-icon="mdi-file-pdf-box"
              :loading="cargandoPdf"
              @click="verPdf"
          >
            Ver PDF
          </v-btn>

          <v-spacer />

          <v-btn
              variant="text"
              @click="cerrarDetalle"
          >
            Cerrar
          </v-btn>

          <v-btn
              v-if="puedeReenviar"
              color="primary"
              variant="flat"
              prepend-icon="mdi-send-outline"
              @click="dialogConfirmarReenvio = true"
          >
            Volver a mandar
          </v-btn>

          <v-btn
              v-if="puedeGenerarVenta"
              color="success"
              variant="flat"
              prepend-icon="mdi-cart-check"
              @click="generarVenta"
          >
            Generar venta
          </v-btn>

        </v-card-actions>

      </v-card>
    </v-dialog>

    <!-- ============================================================
         MODAL DOCUMENTO FIRMADO
    ============================================================ -->

    <v-dialog
        v-model="dialogDocumentoFirmado"
        fullscreen
        persistent
    >
      <v-card class="document-modal">

        <!-- HEADER -->
        <header class="document-header">

          <div class="document-header-main">

            <div class="document-header-icon">
              <v-icon
                  icon="mdi-file-sign"
                  size="26"
              />
            </div>

            <div class="min-width-0">

              <div class="document-kicker">
                Documento firmado
              </div>

              <h2 class="document-title">
                {{
                  reemplazandoDocumento
                      ? 'Reemplazar PDF firmado'
                      : 'Agregar PDF firmado'
                }}
              </h2>

              <div class="document-subtitle">
                {{
                  solicitudSeleccionada?.codigo ||
                  'Solicitud SDC'
                }}
              </div>

            </div>

          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              @click="cerrarDocumentoFirmado"
          />

        </header>

        <v-divider />

        <!-- ==========================================================
             ELEGIR MÉTODO
        =========================================================== -->

        <div
            v-if="modoDocumento === 'INICIO'"
            class="document-content"
        >

          <div class="document-intro">

            <div class="document-intro-icon">
              <v-icon
                  icon="mdi-file-document-check-outline"
                  size="32"
              />
            </div>

            <div>

              <h3>
                Agregar documento firmado
              </h3>

              <p>
                Seleccione un PDF existente o escanee las hojas
                directamente utilizando la cámara.
              </p>

            </div>

          </div>

          <div class="document-methods">

            <!-- PDF -->
            <button
                type="button"
                class="document-method"
                @click="seleccionarPdf"
            >

              <div class="method-icon method-icon--pdf">
                <v-icon
                    icon="mdi-file-pdf-box"
                    size="34"
                />
              </div>

              <div class="method-text">

                <strong>
                  Subir archivo PDF
                </strong>

                <span>
                  Seleccionar un documento firmado guardado en el dispositivo.
                </span>

                <small>
                  Solo archivos PDF
                </small>

              </div>

              <v-icon
                  icon="mdi-chevron-right"
                  class="method-arrow"
              />

            </button>

            <!-- CAMARA -->
            <button
                type="button"
                class="document-method"
                @click="iniciarEscaneo"
            >

              <div class="method-icon method-icon--camera">
                <v-icon
                    icon="mdi-camera-outline"
                    size="34"
                />
              </div>

              <div class="method-text">

                <strong>
                  Escanear desde cámara
                </strong>

                <span>
                  Capture una o varias hojas y conviértalas en un solo PDF.
                </span>

                <small>
                  Incluye recorte y filtro tipo escáner
                </small>

              </div>

              <v-icon
                  icon="mdi-chevron-right"
                  class="method-arrow"
              />

            </button>

          </div>

          <input
              ref="inputPdfRef"
              type="file"
              accept=".pdf,application/pdf"
              hidden
              @change="archivoPdfSeleccionado"
          />

        </div>

        <!-- ==========================================================
             PDF SELECCIONADO
        =========================================================== -->

        <div
            v-else-if="modoDocumento === 'PDF_SELECCIONADO'"
            class="document-content"
        >

          <div class="document-section-heading">

            <div>

              <div class="document-kicker">
                Archivo seleccionado
              </div>

              <h3>
                Vista previa
              </h3>

            </div>

            <v-btn
                variant="text"
                prepend-icon="mdi-arrow-left"
                class="text-none"
                @click="volverSeleccionDocumento"
            >
              Cambiar archivo
            </v-btn>

          </div>

          <div class="selected-pdf">

            <div class="selected-pdf-icon">
              <v-icon
                  icon="mdi-file-pdf-box"
                  size="30"
              />
            </div>

            <div class="selected-pdf-info">

              <strong>
                {{ documentoPdfFile?.name }}
              </strong>

              <span>
                {{ formatearTamano(documentoPdfFile?.size) }}
              </span>

            </div>

          </div>

          <div class="pdf-preview">

            <iframe
                v-if="documentoPdfUrl"
                :src="`${documentoPdfUrl}#page=1&zoom=page-width&toolbar=0`"
                class="pdf-frame"
                title="Vista previa del PDF"
            />

          </div>

          <div class="document-footer-actions">

            <v-btn
                variant="text"
                class="text-none"
                @click="volverSeleccionDocumento"
            >
              Volver
            </v-btn>

            <v-spacer />

            <v-btn
                color="primary"
                variant="flat"
                rounded="xl"
                prepend-icon="mdi-content-save"
                class="text-none font-weight-bold"
                @click="guardarDocumentoFirmado"
            >
              Guardar PDF firmado
            </v-btn>

          </div>

        </div>

        <!-- ==========================================================
             CAMARA
        =========================================================== -->

        <div
            v-else-if="modoDocumento === 'CAMARA'"
            class="scanner-content"
        >

          <div class="scanner-title-row">

            <div>

              <div class="document-kicker">
                Escaneo
              </div>

              <h3>
                Capturar página {{ paginasEscaneadas.length + 1 }}
              </h3>

              <p>
                Coloque el documento frente a la cámara y capture la hoja completa.
              </p>

            </div>

            <v-btn
                variant="text"
                prepend-icon="mdi-arrow-left"
                class="text-none"
                @click="cancelarEscaneo"
            >
              Volver
            </v-btn>

          </div>

          <!-- SIN GUIA -->
          <div class="camera-box">

            <video
                ref="videoRef"
                autoplay
                muted
                playsinline
                class="camera-video"
            />

          </div>

          <v-btn
              color="primary"
              variant="flat"
              size="large"
              rounded="xl"
              block
              prepend-icon="mdi-camera"
              class="text-none font-weight-bold capture-button"
              @click="tomarFotoTemporal"
          >
            Capturar página
          </v-btn>

          <canvas
              ref="captureCanvasRef"
              class="hidden-canvas"
          />

        </div>

        <!-- ==========================================================
             RECORTE
        =========================================================== -->

        <div
            v-else-if="modoDocumento === 'RECORTE'"
            class="scanner-content"
        >

          <div class="scanner-title-row">

            <div>

              <div class="document-kicker">
                Ajustar documento
              </div>

              <h3>
                Recortar página
              </h3>

              <p>
                Ajuste el marco verde para conservar únicamente el documento.
              </p>

            </div>

          </div>

          <div
              ref="cropAreaRef"
              class="crop-area"
              @pointermove="moverMarco"
              @pointerup="terminarMover"
              @pointerleave="terminarMover"
              @pointercancel="terminarMover"
          >

            <img
                v-if="fotoTemporalPreview"
                :src="fotoTemporalPreview"
                class="crop-image"
                alt="Documento capturado"
            />

            <div
                class="manual-crop-box"
                :style="cropBoxStyle"
                @pointerdown.stop="iniciarMover"
            >

              <div
                  class="crop-handle handle-tl"
                  @pointerdown.stop="iniciarResize('TL', $event)"
              />

              <div
                  class="crop-handle handle-tr"
                  @pointerdown.stop="iniciarResize('TR', $event)"
              />

              <div
                  class="crop-handle handle-bl"
                  @pointerdown.stop="iniciarResize('BL', $event)"
              />

              <div
                  class="crop-handle handle-br"
                  @pointerdown.stop="iniciarResize('BR', $event)"
              />

            </div>

          </div>

          <div class="crop-buttons">

            <v-btn
                color="grey-darken-1"
                variant="tonal"
                prepend-icon="mdi-camera-retake-outline"
                class="text-none font-weight-bold"
                @click="repetirFoto"
            >
              Repetir
            </v-btn>

            <v-btn
                color="primary"
                variant="flat"
                prepend-icon="mdi-content-cut"
                class="text-none font-weight-bold"
                @click="usarRecorte"
            >
              Usar recorte
            </v-btn>

          </div>

          <canvas
              ref="workCanvasRef"
              class="hidden-canvas"
          />

        </div>

        <!-- ==========================================================
             PREGUNTAR OTRA
        =========================================================== -->

        <div
            v-else-if="modoDocumento === 'PREGUNTAR_OTRA'"
            class="document-content"
        >

          <div class="scan-completed">

            <div class="scan-completed-icon">
              <v-icon
                  icon="mdi-check"
                  size="28"
              />
            </div>

            <div>

              <h3>
                Página {{ paginasEscaneadas.length }} escaneada
              </h3>

              <p>
                ¿Desea escanear otra hoja?
              </p>

            </div>

          </div>

          <!-- PREVIEWS -->
          <div class="pages-title">

            <strong>
              Páginas capturadas
            </strong>

            <v-chip
                size="small"
                color="primary"
                variant="tonal"
            >
              {{ paginasEscaneadas.length }}
            </v-chip>

          </div>

          <div class="pages-grid">

            <div
                v-for="(pagina, index) in paginasEscaneadas"
                :key="pagina.id"
                class="page-card"
            >

              <button
                  type="button"
                  class="page-image-button"
                  @click="verPaginaEscaneada(index)"
              >
                <img
                    :src="pagina.preview"
                    class="page-image"
                    alt="Página escaneada"
                />
              </button>

              <div class="page-footer">

                <span>
                  Página {{ index + 1 }}
                </span>

                <v-btn
                    icon="mdi-delete-outline"
                    size="x-small"
                    color="error"
                    variant="text"
                    @click="eliminarPagina(index)"
                />

              </div>

            </div>

          </div>

          <div class="scan-choice">

            <v-btn
                color="primary"
                variant="tonal"
                rounded="xl"
                prepend-icon="mdi-camera-plus-outline"
                class="text-none font-weight-bold"
                @click="escanearOtraPagina"
            >
              Sí, escanear otra
            </v-btn>

            <v-btn
                color="success"
                variant="flat"
                rounded="xl"
                prepend-icon="mdi-file-pdf-box"
                class="text-none font-weight-bold"
                @click="procesarPaginasAPdf"
            >
              No, procesar a PDF
            </v-btn>

          </div>

        </div>

        <!-- ==========================================================
             PDF GENERADO DESDE CÁMARA
        =========================================================== -->

        <div
            v-else-if="modoDocumento === 'PDF_GENERADO'"
            class="document-content"
        >

          <div class="pdf-success">

            <div class="pdf-success-icon">
              <v-icon
                  icon="mdi-file-pdf-box"
                  size="34"
              />
            </div>

            <div>

              <div class="document-kicker">
                Documento preparado
              </div>

              <h3>
                PDF generado correctamente
              </h3>

              <p>
                {{
                  paginasEscaneadas.length
                }}
                página{{ paginasEscaneadas.length === 1 ? '' : 's' }}
                incluida{{ paginasEscaneadas.length === 1 ? '' : 's' }}.
              </p>

            </div>

          </div>

          <!-- PAGINAS -->
          <div class="pages-title">

            <strong>
              Páginas del documento
            </strong>

            <v-chip
                color="primary"
                variant="tonal"
                size="small"
            >
              {{ paginasEscaneadas.length }}
            </v-chip>

          </div>

          <div class="pages-grid">

            <div
                v-for="(pagina, index) in paginasEscaneadas"
                :key="pagina.id"
                class="page-card"
            >

              <button
                  type="button"
                  class="page-image-button"
                  @click="verPaginaEscaneada(index)"
              >
                <img
                    :src="pagina.preview"
                    class="page-image"
                    alt="Página escaneada"
                />
              </button>

              <div class="page-footer">
                <span>
                  Página {{ index + 1 }}
                </span>
              </div>

            </div>

          </div>

          <!-- PDF -->
          <div class="generated-pdf">

            <div class="generated-pdf-head">

              <div>

                <strong>
                  Documento PDF
                </strong>

                <span>
                  {{ documentoPdfFile?.name }}
                </span>

              </div>

              <v-btn
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-open-in-new"
                  class="text-none"
                  @click="abrirPdfTemporal"
              >
                Ver archivo
              </v-btn>

            </div>

            <iframe
                v-if="documentoPdfUrl"
                :src="`${documentoPdfUrl}#page=1&zoom=page-width&toolbar=0`"
                class="pdf-frame"
                title="PDF generado"
            />

          </div>

          <div class="document-footer-actions">

            <v-btn
                variant="text"
                class="text-none"
                @click="volverAPaginasEscaneadas"
            >
              Volver
            </v-btn>

            <v-spacer />

            <v-btn
                color="primary"
                variant="flat"
                prepend-icon="mdi-content-save"
                rounded="xl"
                class="text-none font-weight-bold"
                @click="guardarDocumentoFirmado"
            >
              Guardar PDF firmado
            </v-btn>

          </div>

        </div>

      </v-card>
    </v-dialog>

    <!-- ============================================================
         VISOR IMAGEN ESCANEADA
    ============================================================ -->

    <v-dialog
        v-model="dialogPagina"
        fullscreen
    >
      <v-card class="image-viewer">

        <v-toolbar>

          <v-btn
              icon="mdi-close"
              @click="dialogPagina = false"
          />

          <v-toolbar-title>
            Página {{ paginaVisualizada + 1 }}
          </v-toolbar-title>

        </v-toolbar>

        <div class="image-viewer-body">

          <img
              v-if="paginaActualPreview"
              :src="paginaActualPreview"
              class="image-viewer-image"
              alt="Página escaneada"
          />

        </div>

      </v-card>
    </v-dialog>

    <!-- ============================================================
         CONFIRMACION REENVIO
    ============================================================ -->

    <v-dialog
        v-model="dialogConfirmarReenvio"
        max-width="500"
        persistent
    >
      <v-card rounded="xl">

        <v-card-title class="confirm-title">

          <div class="confirm-icon">
            <v-icon
                icon="mdi-send-outline"
                size="25"
            />
          </div>

          <div>

            <div class="confirm-heading">
              Volver a mandar SDC
            </div>

            <div class="confirm-subheading">
              La solicitud regresará al área de revisión.
            </div>

          </div>

        </v-card-title>

        <v-card-text>

          <v-alert
              type="warning"
              variant="tonal"
              rounded="lg"
              class="mb-4"
          >
            La decisión anterior quedará registrada en el historial y la
            solicitud volverá al estado
            <strong>En revisión</strong>.
          </v-alert>

          <v-textarea
              v-model="comentarioReenvio"
              label="Comentario"
              variant="outlined"
              rows="3"
              auto-grow
              counter="2000"
              maxlength="2000"
          />

        </v-card-text>

        <v-card-actions class="px-4 pb-4">

          <v-spacer />

          <v-btn
              variant="text"
              :disabled="guardandoReenvio"
              @click="dialogConfirmarReenvio = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-send"
              :loading="guardandoReenvio"
              :disabled="!comentarioReenvio.trim()"
              @click="reenviarSdc"
          >
            Enviar a revisión
          </v-btn>

        </v-card-actions>

      </v-card>
    </v-dialog>
    <!-- ============================================================
     VISOR PDF FIRMADO
============================================================ -->

    <v-dialog
        v-model="dialogPdfFirmado"
        fullscreen
        transition="dialog-bottom-transition"
    >
      <v-card class="pdf-viewer-dialog">

        <!-- HEADER -->
        <v-toolbar
            flat
            class="pdf-viewer-toolbar"
        >

          <div class="pdf-viewer-title-wrap">

            <div class="pdf-viewer-icon">
              <v-icon
                  icon="mdi-file-pdf-box"
                  size="25"
              />
            </div>

            <div class="min-width-0">

              <div class="pdf-viewer-kicker">
                Documento firmado
              </div>

              <div class="pdf-viewer-title">
                {{
                  solicitudSeleccionada?.codigo ||
                  'PDF firmado'
                }}
              </div>

            </div>

          </div>

          <v-spacer />

          <!-- abrir en nueva pestaña -->
          <v-btn
              v-if="urlPdfFirmado"
              icon="mdi-open-in-new"
              variant="text"
              @click="window.open(urlPdfFirmado, '_blank')"
          />

          <v-btn
              icon="mdi-close"
              variant="text"
              @click="cerrarPdfFirmado"
          />

        </v-toolbar>

        <v-divider />

        <!-- CONTENIDO -->
        <div class="pdf-viewer-body">

          <div
              v-if="!urlPdfFirmado"
              class="pdf-viewer-loading"
          >
            <v-progress-circular
                indeterminate
                color="primary"
                size="45"
            />

            <span>
          Cargando documento...
        </span>
          </div>

          <iframe
              v-else
              :src="urlPdfFirmado"
              class="pdf-viewer-frame"
              title="PDF firmado"
          />

        </div>

      </v-card>
    </v-dialog>

  </section>
</template>

<script setup lang="ts">

import {
  computed,
  nextTick,
  onBeforeUnmount,
  reactive,
  ref
} from "vue"

import {
  useRouter
} from "vue-router"

import {
  useDisplay
} from "vuetify"

import {
  PDFDocument
} from "pdf-lib"

import {
  useUiStore
} from "~/store/ui"

import {
  SdcV2Service
} from "~/services/ventas/sdc.service"

import {
  useGoInOrNew
} from "~/composables/useGoInOrNew"
import { useTabsStore } from "@/store/tabs.store";

const tabs = useTabsStore()
const useUI = useUiStore()
const dialogPdfFirmado = ref(false)
const urlPdfFirmado = ref<string | null>(null)
const cargandoPdfFirmado = ref(false)
/* ================================================================
   TYPES
================================================================ */

type UsuarioComentario = {
  id?: number
  usuario?: string | null
}

type ComentarioSdc = {
  id: number
  solicitud_credito_id?: number
  user_id?: number | null
  tipo?: string | null
  comentario: string
  numero_revision?: number
  created_at?: string | null
  usuario?: UsuarioComentario | null
}

type SolicitudCreditoCliente = {
  id: number
  codigo?: string | null
  estado_revision?: string | null
  total_credito?: number | string | null
  numero_revision?: number | null

  fecha_enviado_revision?: string | null
  fecha_revision?: string | null
  fecha_aprobacion?: string | null
  fecha_rechazo?: string | null

  comentarios?: ComentarioSdc[]

  /*
   * NUEVO:
   * ruta del PDF firmado.
   */
  file?: string | null
}

type PaginaEscaneada = {
  id: string
  file: File
  preview: string
}

/* ================================================================
   PROPS / EMITS
================================================================ */

const props = withDefaults(
    defineProps<{
      clienteId: string
      solicitudes?: SolicitudCreditoCliente[]
    }>(),
    {
      solicitudes: () => []
    }
)

const emit = defineEmits<{
  actualizado: [data: any]
}>()

/* ================================================================
   DEPENDENCIAS
================================================================ */

const router = useRouter()

const useUi = useUiStore()

const {
  smAndDown
} = useDisplay()

const {
  goInOrNew
} = useGoInOrNew()

const {
  printSdc,
  reenviarRevision,
  guardarDocumentoFirmado: guardarDocumentoFirmadoService,
  abrirDocumentoFirmado: abrirDocumentoFirmadoService
} = SdcV2Service()

/* ================================================================
   MODAL DETALLE
================================================================ */

const dialogDetalle =
    ref(false)

const dialogConfirmarReenvio =
    ref(false)

const solicitudSeleccionada =
    ref<SolicitudCreditoCliente | null>(
        null
    )

const cargandoPdf =
    ref(false)

const guardandoReenvio =
    ref(false)

const comentarioReenvio =
    ref(
        "SDC reenviada de parte de ventas a revisión."
    )

/* ================================================================
   SOLICITUDES
================================================================ */
function cerrarPdfFirmado() {
  dialogPdfFirmado.value = false

  /*
   * Damos tiempo a que termine la animación
   * antes de limpiar la URL.
   */
  setTimeout(() => {
    urlPdfFirmado.value = null
  }, 250)
}
const solicitudesNormalizadas =
    computed(() => {
      return Array.isArray(
          props.solicitudes
      )
          ? props.solicitudes
          : []
    })

const puedeReenviar =
    computed(() => {

      const estado =
          String(
              solicitudSeleccionada
                  .value
                  ?.estado_revision
              || ""
          )
              .toUpperCase()

      return estado ===
          "DEVUELTO"
    })

const puedeGenerarVenta =
    computed(() => {

      return String(
              solicitudSeleccionada
                  .value
                  ?.estado_revision
              || ""
          )
              .toUpperCase()
          === "APROBADO"
    })

function abrirDetalle(
    solicitud: SolicitudCreditoCliente
) {

  solicitudSeleccionada.value =
      solicitud

  dialogDetalle.value =
      true
}

function cerrarDetalle() {

  dialogDetalle.value =
      false

  dialogConfirmarReenvio.value =
      false

  window.setTimeout(
      () => {
        solicitudSeleccionada.value =
            null
      },
      200
  )
}

/* ================================================================
   PDF NORMAL SDC
================================================================ */

const verPdf =
    async () => {

      const codigo =
          solicitudSeleccionada
              .value
              ?.codigo

      if (!codigo) {

        useUi.notify(
            "No se encontró el código de la solicitud.",
            "error"
        )

        return
      }

      cargandoPdf.value =
          true

      try {

        const token =
            await useUi
                .solicitarTokenDocumento()

        if (!token) {
          return
        }

        await printSdc(
            token,
            codigo
        )

      } catch (error: any) {

        console.error(
            "Error abriendo PDF:",
            error
        )

        useUi.notify(
            error?.response?.data?.mensaje ||
            error?.message ||
            "No fue posible abrir el PDF de la SDC.",
            "error"
        )

      } finally {

        cargandoPdf.value =
            false
      }
    }

/* ================================================================
   REENVIAR
================================================================ */

async function reenviarSdc() {

  const codigo =
      solicitudSeleccionada
          .value
          ?.codigo

  if (!codigo) {

    useUi.notify(
        "No se encontró el código de la solicitud.",
        "error"
    )

    return
  }

  if (
      !comentarioReenvio
          .value
          .trim()
  ) {

    useUi.notify(
        "Debe ingresar el comentario del reenvío.",
        "warning"
    )

    return
  }

  guardandoReenvio.value =
      true

  useUi.setLoadGlobal(
      true
  )

  try {

    const respuesta =
        await reenviarRevision(
            codigo,
            comentarioReenvio
                .value
                .trim()
        )

    dialogConfirmarReenvio.value =
        false

    dialogDetalle.value =
        false

    emit(
        "actualizado",
        respuesta?.data ||
        respuesta
    )

    useUi.notify(
        respuesta?.mensaje ||
        "La SDC fue reenviada correctamente a revisión.",
        "success"
    )

    await router.push(
        "/apps/tilk/ventas/perfiles"
    )

  } catch (error: any) {

    console.error(
        "Error reenviando SDC:",
        error
    )

    const mensaje =
        error?.response?.data?.message ||
        error?.response?.data?.mensaje ||
        obtenerPrimerErrorValidacion(
            error?.response?.data?.errors
        ) ||
        "No fue posible reenviar la SDC a revisión."

    useUi.notify(
        mensaje,
        "error"
    )

  } finally {

    guardandoReenvio.value =
        false

    useUi.setLoadGlobal(
        false
    )
  }
}

/* ================================================================
   GENERAR VENTA
================================================================ */

const generarVenta =
    async () => {

      const codigo =
          solicitudSeleccionada
              .value
              ?.codigo

      if (!codigo) {

        useUi.notify(
            "No se encontró el código de la solicitud.",
            "error"
        )

        return
      }

      const token =
          await useUi
              .solicitarTokenDocumento()

      if (!token) {
        return
      }

      const clienteId =
          props.clienteId

      const fullPath =
          `/apps/tilk/ventas/perfiles/perfil/${clienteId}` +
          `/sdc/${codigo}` +
          `/venta_nueva?token=${token}`

      goInOrNew(
          null,
          {
            appKey:
                "tilk",

            path:
            fullPath,

            title:
                `Venta Nueva SDC - ${codigo}`,

            icon:
                "mdi-cart-check",

            forceNew:
                true,

            focus:
                true,

            params: {
              clienteId,
              codigo,
              token
            }
          }
      )

      dialogDetalle.value =
          false
    }

/* ================================================================
   DOCUMENTO FIRMADO
================================================================ */

const dialogDocumentoFirmado =
    ref(false)

const reemplazandoDocumento =
    ref(false)

type ModoDocumento =
    | "INICIO"
    | "PDF_SELECCIONADO"
    | "CAMARA"
    | "RECORTE"
    | "PREGUNTAR_OTRA"
    | "PDF_GENERADO"

const modoDocumento =
    ref<ModoDocumento>(
        "INICIO"
    )

const inputPdfRef =
    ref<HTMLInputElement | null>(
        null
    )

const documentoPdfFile =
    ref<File | null>(
        null
    )

const documentoPdfUrl =
    ref<string | null>(
        null
    )

function abrirDocumentoFirmado(
    reemplazar = false
) {

  reemplazandoDocumento.value =
      reemplazar

  limpiarDocumentoTemporal()

  modoDocumento.value =
      "INICIO"

  dialogDocumentoFirmado.value =
      true
}

function cerrarDocumentoFirmado() {

  detenerCamara()

  limpiarFotoTemporal()

  limpiarPaginas()

  limpiarPdfTemporal()

  modoDocumento.value =
      "INICIO"

  dialogDocumentoFirmado.value =
      false
}

function volverSeleccionDocumento() {

  limpiarPdfTemporal()

  modoDocumento.value =
      "INICIO"
}

/* ================================================================
   SELECCION PDF
================================================================ */

function seleccionarPdf() {

  if (!inputPdfRef.value) {
    return
  }

  inputPdfRef.value.value =
      ""

  inputPdfRef.value.click()
}

function archivoPdfSeleccionado(
    event: Event
) {

  const input =
      event.target as HTMLInputElement

  const file =
      input.files?.[0]

  if (!file) {
    return
  }

  const esPdfMime =
      file.type ===
      "application/pdf"

  const esPdfExtension =
      file.name
          .toLowerCase()
          .endsWith(
              ".pdf"
          )

  if (
      !esPdfMime ||
      !esPdfExtension
  ) {

    useUi.notify(
        "Solo se permiten documentos PDF.",
        "error"
    )

    input.value =
        ""

    return
  }

  /*
   * 30 MB máximo.
   */
  const maxBytes =
      30 *
      1024 *
      1024

  if (
      file.size >
      maxBytes
  ) {

    useUi.notify(
        "El PDF no puede superar los 30 MB.",
        "error"
    )

    input.value =
        ""

    return
  }

  limpiarPdfTemporal()

  documentoPdfFile.value =
      file

  documentoPdfUrl.value =
      URL.createObjectURL(
          file
      )

  modoDocumento.value =
      "PDF_SELECCIONADO"
}

/* ================================================================
   ABRIR PDF TEMPORAL
================================================================ */

function abrirPdfTemporal() {

  if (
      !documentoPdfUrl.value
  ) {
    return
  }

  window.open(
      documentoPdfUrl.value,
      "_blank"
  )
}

/* ================================================================
   GUARDAR PDF FIRMADO
================================================================ */

async function guardarDocumentoFirmado() {

  const solicitud = solicitudSeleccionada.value

  const codigo = solicitud?.codigo

  if (
      !codigo
  ) {

    useUi.notify(
        "No se encontró el código de la solicitud.",
        "error"
    )

    return
  }

  if (
      !documentoPdfFile.value
  ) {

    useUi.notify(
        "Debe seleccionar o generar el documento PDF.",
        "error"
    )

    return
  }

  useUi.setLoadGlobal(
      true
  )

  try {

    const formData = new FormData()

    formData.append("codigo", codigo)

    formData.append("file", documentoPdfFile.value)

    const respuesta =
        await guardarDocumentoFirmadoService(
            formData,
            codigo
        )

    if (solicitudSeleccionada.value) {
      solicitudSeleccionada
          .value
          .file =
          respuesta?.data?.file ||
          respuesta?.file ||
          "DOCUMENTO_REGISTRADO"
    }

    emit(
        "actualizado",
        respuesta?.data ||
        respuesta
    )

    cerrarDocumentoFirmado()

    useUi.notify(
        reemplazandoDocumento.value
            ? "El PDF firmado fue reemplazado exitosamente."
            : "El PDF firmado fue guardado exitosamente.",
        "success"
    )

    const tabsStore = useTabsStore();
    const tabId = tabs.activeId
    tabsStore.closeTab(tabId);

  } catch (error: any) {

    console.error(
        "Error guardando PDF firmado:",
        error
    )

    const mensaje =
        error?.response?.data?.message ||
        error?.response?.data?.mensaje ||
        obtenerPrimerErrorValidacion(
            error?.response?.data?.errors
        ) ||
        "No fue posible guardar el PDF firmado."

    useUi.notify(
        mensaje,
        "error"
    )

  } finally {

    useUi.setLoadGlobal(
        false
    )
  }
}

/* ================================================================
   VER PDF FIRMADO GUARDADO
================================================================ */

const verPdfFirmado = async () => {

  const file = solicitudSeleccionada.value?.file

  if (!file) {
    useUi.notify(
        'Esta solicitud no tiene un PDF firmado registrado.',
        'warning'
    )

    return
  }

  cargandoPdfFirmado.value = true
  useUi.setLoadGlobal(true)

  try {

    console.log('SOLICITUD', solicitudSeleccionada.value)
    console.log('FILE PDF', file)

    /*
     * leerDocumentoS3() ya retorna directamente
     * la URL del documento.
     */
    const url = await useUi.leerDocumentoS3(file)

    console.log('URL PDF FIRMADO', url)

    if (!url || typeof url !== 'string') {
      throw new Error(
          'No fue posible obtener la URL del documento firmado.'
      )
    }

    urlPdfFirmado.value = url
    dialogPdfFirmado.value = true

  } catch (error: any) {

    console.error(
        'Error abriendo PDF firmado:',
        error
    )

    useUi.notify(
        error?.response?.data?.message ??
        error?.message ??
        'No fue posible abrir el PDF firmado.',
        'error'
    )

  } finally {

    cargandoPdfFirmado.value = false
    useUi.setLoadGlobal(false)
  }
}

/* ================================================================
   CAMARA
================================================================ */

const videoRef =
    ref<HTMLVideoElement | null>(
        null
    )

const captureCanvasRef =
    ref<HTMLCanvasElement | null>(
        null
    )

const workCanvasRef =
    ref<HTMLCanvasElement | null>(
        null
    )

const cropAreaRef =
    ref<HTMLElement | null>(
        null
    )

const cameraStream =
    ref<MediaStream | null>(
        null
    )

async function iniciarEscaneo() {

  limpiarPdfTemporal()

  modoDocumento.value =
      "CAMARA"

  await nextTick()

  /*
   * Dar tiempo al dialog para
   * pintar el video.
   */
  window.setTimeout(
      async () => {
        await iniciarCamara()
      },
      100
  )
}

async function iniciarCamara() {

  try {

    detenerCamara()

    if (
        !navigator.mediaDevices
            ?.getUserMedia
    ) {

      useUi.notify(
          "La cámara requiere HTTPS o localhost.",
          "error"
      )

      return
    }

    cameraStream.value =
        await navigator
            .mediaDevices
            .getUserMedia({
              video: {
                facingMode: {
                  ideal:
                      "environment"
                },

                width: {
                  ideal:
                      1920
                },

                height: {
                  ideal:
                      1080
                }
              },

              audio:
                  false
            })

    if (!videoRef.value) {
      return
    }

    videoRef.value.srcObject =
        cameraStream.value

    videoRef.value.muted =
        true

    videoRef.value.setAttribute(
        "playsinline",
        "true"
    )

    await videoRef.value.play()

  } catch (error: any) {

    console.error(
        "Error cámara:",
        error
    )

    useUi.notify(
        error?.message ||
        "No fue posible acceder a la cámara.",
        "error"
    )
  }
}

function detenerCamara() {

  if (
      cameraStream.value
  ) {

    cameraStream.value
        .getTracks()
        .forEach(
            track => {
              track.stop()
            }
        )

    cameraStream.value =
        null
  }

  if (
      videoRef.value
  ) {

    videoRef.value.srcObject =
        null
  }
}

function cancelarEscaneo() {

  detenerCamara()

  modoDocumento.value =
      paginasEscaneadas.value.length
          ? "PREGUNTAR_OTRA"
          : "INICIO"
}

/* ================================================================
   FOTO TEMPORAL
================================================================ */

const fotoTemporalFile =
    ref<File | null>(
        null
    )

const fotoTemporalPreview =
    ref<string | null>(
        null
    )

async function tomarFotoTemporal() {

  const video =
      videoRef.value

  const canvas =
      captureCanvasRef.value

  if (
      !video ||
      !canvas
  ) {

    useUi.notify(
        "La cámara todavía no está lista.",
        "error"
    )

    return
  }

  if (
      video.videoWidth <= 0 ||
      video.videoHeight <= 0
  ) {

    useUi.notify(
        "Espere un momento mientras inicia la cámara.",
        "warning"
    )

    return
  }

  try {

    canvas.width =
        video.videoWidth

    canvas.height =
        video.videoHeight

    const ctx =
        canvas.getContext(
            "2d"
        )

    if (!ctx) {
      return
    }

    ctx.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    )

    const blob =
        await canvasAblob(
            canvas,
            "image/jpeg",
            0.95
        )

    limpiarFotoTemporal()

    fotoTemporalFile.value =
        new File(
            [blob],
            `captura_${Date.now()}.jpg`,
            {
              type:
                  "image/jpeg"
            }
        )

    fotoTemporalPreview.value =
        URL.createObjectURL(
            fotoTemporalFile.value
        )

    detenerCamara()

    resetCropBox()

    modoDocumento.value =
        "RECORTE"

  } catch (error: any) {

    console.error(
        error
    )

    useUi.notify(
        "No fue posible capturar la fotografía.",
        "error"
    )
  }
}

async function repetirFoto() {

  limpiarFotoTemporal()

  modoDocumento.value =
      "CAMARA"

  await nextTick()

  window.setTimeout(
      iniciarCamara,
      100
  )
}

/* ================================================================
   RECORTE
================================================================ */

const cropBox =
    reactive({
      x: 7,
      y: 7,
      w: 86,
      h: 86
    })

const dragState =
    reactive<{
      active: boolean
      resizing: false | "TL" | "TR" | "BL" | "BR"
      startX: number
      startY: number
      startBox: any
    }>({
      active:
          false,

      resizing:
          false,

      startX:
          0,

      startY:
          0,

      startBox:
          null
    })

const cropBoxStyle =
    computed(() => ({
      left:
          `${cropBox.x}%`,

      top:
          `${cropBox.y}%`,

      width:
          `${cropBox.w}%`,

      height:
          `${cropBox.h}%`
    }))

function resetCropBox() {

  cropBox.x =
      7

  cropBox.y =
      7

  cropBox.w =
      86

  cropBox.h =
      86
}

function iniciarMover(
    e: PointerEvent
) {

  dragState.active =
      true

  dragState.resizing =
      false

  dragState.startX =
      e.clientX

  dragState.startY =
      e.clientY

  dragState.startBox =
      {
        ...cropBox
      }
}

function iniciarResize(
    tipo:
        | "TL"
        | "TR"
        | "BL"
        | "BR",
    e: PointerEvent
) {

  dragState.active =
      true

  dragState.resizing =
      tipo

  dragState.startX =
      e.clientX

  dragState.startY =
      e.clientY

  dragState.startBox =
      {
        ...cropBox
      }
}

function moverMarco(
    e: PointerEvent
) {

  if (
      !dragState.active ||
      !cropAreaRef.value ||
      !dragState.startBox
  ) {
    return
  }

  const rect =
      cropAreaRef.value
          .getBoundingClientRect()

  const dx =
      (
          (
              e.clientX -
              dragState.startX
          ) /
          rect.width
      ) *
      100

  const dy =
      (
          (
              e.clientY -
              dragState.startY
          ) /
          rect.height
      ) *
      100

  const start =
      dragState.startBox

  if (
      !dragState.resizing
  ) {

    cropBox.x =
        clamp(
            start.x + dx,
            0,
            100 - start.w
        )

    cropBox.y =
        clamp(
            start.y + dy,
            0,
            100 - start.h
        )

    return
  }

  let left =
      start.x

  let top =
      start.y

  let right =
      start.x +
      start.w

  let bottom =
      start.y +
      start.h

  if (
      dragState.resizing
          .includes(
              "L"
          )
  ) {

    left =
        clamp(
            start.x + dx,
            0,
            right - 15
        )
  }

  if (
      dragState.resizing
          .includes(
              "R"
          )
  ) {

    right =
        clamp(
            start.x +
            start.w +
            dx,
            left + 15,
            100
        )
  }

  if (
      dragState.resizing
          .includes(
              "T"
          )
  ) {

    top =
        clamp(
            start.y + dy,
            0,
            bottom - 15
        )
  }

  if (
      dragState.resizing
          .includes(
              "B"
          )
  ) {

    bottom =
        clamp(
            start.y +
            start.h +
            dy,
            top + 15,
            100
        )
  }

  cropBox.x =
      left

  cropBox.y =
      top

  cropBox.w =
      right - left

  cropBox.h =
      bottom - top
}

function terminarMover() {

  dragState.active =
      false

  dragState.resizing =
      false
}

function clamp(
    value: number,
    min: number,
    max: number
) {

  return Math.max(
      min,
      Math.min(
          max,
          value
      )
  )
}

/* ================================================================
   CREAR PAGINA RECORTADA
================================================================ */

async function usarRecorte() {

  try {

    const pagina =
        await crearPaginaRecortada()

    const preview =
        URL.createObjectURL(
            pagina
        )

    paginasEscaneadas
        .value
        .push({
          id:
              `${Date.now()}-${Math.random()}`,

          file:
          pagina,

          preview
        })

    limpiarFotoTemporal()

    modoDocumento.value =
        "PREGUNTAR_OTRA"

  } catch (error: any) {

    console.error(
        "Error recortando:",
        error
    )

    useUi.notify(
        error?.message ||
        "No fue posible procesar el recorte.",
        "error"
    )
  }
}

async function crearPaginaRecortada():
    Promise<File> {

  if (
      !fotoTemporalPreview.value ||
      !cropAreaRef.value ||
      !workCanvasRef.value
  ) {
    throw new Error(
        "No existe una fotografía para recortar."
    )
  }

  const img =
      await cargarImagen(
          fotoTemporalPreview.value
      )

  const area =
      cropAreaRef.value
          .getBoundingClientRect()

  const imgRatio =
      img.naturalWidth /
      img.naturalHeight

  const areaRatio =
      area.width /
      area.height

  let displayedWidth =
      0

  let displayedHeight =
      0

  let offsetX =
      0

  let offsetY =
      0

  /*
   * La imagen usa object-fit: contain.
   */
  if (
      imgRatio >
      areaRatio
  ) {

    displayedWidth =
        area.width

    displayedHeight =
        area.width /
        imgRatio

    offsetY =
        (
            area.height -
            displayedHeight
        ) /
        2

  } else {

    displayedHeight =
        area.height

    displayedWidth =
        area.height *
        imgRatio

    offsetX =
        (
            area.width -
            displayedWidth
        ) /
        2
  }

  const boxX =
      area.width *
      (
          cropBox.x /
          100
      )

  const boxY =
      area.height *
      (
          cropBox.y /
          100
      )

  const boxW =
      area.width *
      (
          cropBox.w /
          100
      )

  const boxH =
      area.height *
      (
          cropBox.h /
          100
      )

  const sx =
      (
          (
              boxX -
              offsetX
          ) /
          displayedWidth
      ) *
      img.naturalWidth

  const sy =
      (
          (
              boxY -
              offsetY
          ) /
          displayedHeight
      ) *
      img.naturalHeight

  const sw =
      (
          boxW /
          displayedWidth
      ) *
      img.naturalWidth

  const sh =
      (
          boxH /
          displayedHeight
      ) *
      img.naturalHeight

  const finalSx =
      Math.max(
          0,
          sx
      )

  const finalSy =
      Math.max(
          0,
          sy
      )

  const finalSw =
      Math.min(
          img.naturalWidth -
          finalSx,
          sw
      )

  const finalSh =
      Math.min(
          img.naturalHeight -
          finalSy,
          sh
      )

  /*
   * Limitamos resolución para que PDF
   * no sea gigantesco en celulares.
   */
  const maxDimension =
      2200

  const scale =
      Math.min(
          1,
          maxDimension /
          Math.max(
              finalSw,
              finalSh
          )
      )

  const width =
      Math.max(
          1,
          Math.round(
              finalSw *
              scale
          )
      )

  const height =
      Math.max(
          1,
          Math.round(
              finalSh *
              scale
          )
      )

  const canvas =
      workCanvasRef.value

  canvas.width =
      width

  canvas.height =
      height

  const ctx =
      canvas.getContext(
          "2d",
          {
            willReadFrequently:
                true
          }
      )

  if (!ctx) {
    throw new Error(
        "No se pudo procesar la imagen."
    )
  }

  ctx.fillStyle =
      "#ffffff"

  ctx.fillRect(
      0,
      0,
      width,
      height
  )

  ctx.drawImage(
      img,
      finalSx,
      finalSy,
      finalSw,
      finalSh,
      0,
      0,
      width,
      height
  )

  /*
   * FILTRO TIPO ESCÁNER.
   */
  aplicarFiltroEscaner(
      ctx,
      width,
      height
  )

  const blob =
      await canvasAblob(
          canvas,
          "image/jpeg",
          0.92
      )

  return new File(
      [blob],
      `pagina_${paginasEscaneadas.value.length + 1}.jpg`,
      {
        type:
            "image/jpeg"
      }
  )
}

/* ================================================================
   FILTRO ESCANER
================================================================ */

function aplicarFiltroEscaner(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
) {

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
   * Contraste suficiente para dar
   * apariencia de escáner sin destruir
   * firmas ni sellos.
   */
  const contraste =
      1.30

  const brillo =
      12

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

    /*
     * Escala de grises perceptual.
     */
    let gris =
        (
            r * 0.299
        ) +
        (
            g * 0.587
        ) +
        (
            b * 0.114
        )

    /*
     * Contraste.
     */
    gris =
        128 +
        contraste *
        (
            gris -
            128
        )

    /*
     * Aclarar papel.
     */
    gris +=
        brillo

    /*
     * Blanquear ligeramente fondos
     * muy claros.
     */
    if (
        gris > 215
    ) {

      gris =
          gris +
          (
              255 -
              gris
          ) *
          0.55
    }

    /*
     * Oscurecer texto.
     */
    if (
        gris < 105
    ) {

      gris *=
          0.88
    }

    const valor =
        Math.max(
            0,
            Math.min(
                255,
                Math.round(
                    gris
                )
            )
        )

    data[i] =
        valor

    data[i + 1] =
        valor

    data[i + 2] =
        valor
  }

  ctx.putImageData(
      imageData,
      0,
      0
  )
}

/* ================================================================
   PAGINAS
================================================================ */

const paginasEscaneadas =
    ref<PaginaEscaneada[]>(
        []
    )

function escanearOtraPagina() {

  modoDocumento.value =
      "CAMARA"

  nextTick(
      () => {

        window.setTimeout(
            iniciarCamara,
            100
        )
      }
  )
}

function eliminarPagina(
    index: number
) {

  const pagina =
      paginasEscaneadas
          .value[index]

  if (
      pagina?.preview
  ) {

    URL.revokeObjectURL(
        pagina.preview
    )
  }

  paginasEscaneadas
      .value
      .splice(
          index,
          1
      )

  limpiarPdfTemporal()

  if (
      !paginasEscaneadas
          .value
          .length
  ) {

    modoDocumento.value =
        "INICIO"
  }
}

/* ================================================================
   VISOR PAGINA
================================================================ */

const dialogPagina =
    ref(false)

const paginaVisualizada =
    ref(0)

const paginaActualPreview =
    computed(() => {

      return paginasEscaneadas
              .value[
              paginaVisualizada.value
              ]
              ?.preview ||
          null
    })

function verPaginaEscaneada(
    index: number
) {

  paginaVisualizada.value =
      index

  dialogPagina.value =
      true
}

/* ================================================================
   CONVERTIR PAGINAS A PDF
================================================================ */

async function procesarPaginasAPdf() {

  if (
      !paginasEscaneadas
          .value
          .length
  ) {

    useUi.notify(
        "Debe escanear al menos una página.",
        "warning"
    )

    return
  }

  useUi.setLoadGlobal(
      true
  )

  try {

    const pdfDoc =
        await PDFDocument
            .create()

    /*
     * A4 en puntos.
     */
    const pageWidth =
        595.28

    const pageHeight =
        841.89

    const margin =
        18

    for (
        const pagina
        of paginasEscaneadas.value
        ) {

      const bytes =
          await pagina
              .file
              .arrayBuffer()

      const image =
          await pdfDoc
              .embedJpg(
                  bytes
              )

      const pdfPage =
          pdfDoc.addPage([
            pageWidth,
            pageHeight
          ])

      const maxWidth =
          pageWidth -
          margin *
          2

      const maxHeight =
          pageHeight -
          margin *
          2

      const ratio =
          Math.min(
              maxWidth /
              image.width,

              maxHeight /
              image.height
          )

      const width =
          image.width *
          ratio

      const height =
          image.height *
          ratio

      pdfPage.drawImage(
          image,
          {
            x:
                (
                    pageWidth -
                    width
                ) /
                2,

            y:
                (
                    pageHeight -
                    height
                ) /
                2,

            width,

            height
          }
      )
    }

    const bytes =
        await pdfDoc.save()

    /*
     * Copia a ArrayBuffer normal para
     * evitar incompatibilidades de Blob.
     */
    const data =
        new Uint8Array(
            bytes.length
        )

    data.set(
        bytes
    )

    const blob =
        new Blob(
            [data],
            {
              type:
                  "application/pdf"
            }
        )

    limpiarPdfTemporal()

    const codigo =
        solicitudSeleccionada
            .value
            ?.codigo ||
        "sdc"

    documentoPdfFile.value =
        new File(
            [blob],
            `${codigo}_firmado.pdf`,
            {
              type:
                  "application/pdf"
            }
        )

    documentoPdfUrl.value =
        URL.createObjectURL(
            documentoPdfFile.value
        )

    modoDocumento.value =
        "PDF_GENERADO"

  } catch (error: any) {

    console.error(
        "Error creando PDF:",
        error
    )

    useUi.notify(
        error?.message ||
        "No fue posible generar el documento PDF.",
        "error"
    )

  } finally {

    useUi.setLoadGlobal(
        false
    )
  }
}

function volverAPaginasEscaneadas() {

  limpiarPdfTemporal()

  modoDocumento.value =
      "PREGUNTAR_OTRA"
}

/* ================================================================
   LIMPIEZA
================================================================ */

function limpiarFotoTemporal() {

  if (
      fotoTemporalPreview.value
  ) {

    URL.revokeObjectURL(
        fotoTemporalPreview.value
    )
  }

  fotoTemporalPreview.value =
      null

  fotoTemporalFile.value =
      null
}

function limpiarPaginas() {

  paginasEscaneadas
      .value
      .forEach(
          pagina => {

            if (
                pagina.preview
            ) {

              URL.revokeObjectURL(
                  pagina.preview
              )
            }
          }
      )

  paginasEscaneadas.value =
      []
}

function limpiarPdfTemporal() {

  if (
      documentoPdfUrl.value
  ) {

    URL.revokeObjectURL(
        documentoPdfUrl.value
    )
  }

  documentoPdfUrl.value =
      null

  documentoPdfFile.value =
      null
}

function limpiarDocumentoTemporal() {

  detenerCamara()

  limpiarFotoTemporal()

  limpiarPaginas()

  limpiarPdfTemporal()

  resetCropBox()
}

/* ================================================================
   HELPERS IMAGEN
================================================================ */

function cargarImagen(
    src: string
): Promise<HTMLImageElement> {

  return new Promise(
      (
          resolve,
          reject
      ) => {

        const img =
            new Image()

        img.onload =
            () => resolve(
                img
            )

        img.onerror =
            reject

        img.src =
            src
      }
  )
}

function canvasAblob(
    canvas: HTMLCanvasElement,
    type = "image/jpeg",
    quality = 0.92
): Promise<Blob> {

  return new Promise(
      (
          resolve,
          reject
      ) => {

        canvas.toBlob(
            blob => {

              if (
                  !blob
              ) {

                reject(
                    new Error(
                        "No se pudo procesar la imagen."
                    )
                )

                return
              }

              resolve(
                  blob
              )
            },

            type,

            quality
        )
      }
  )
}

function formatearTamano(
    bytes?: number
) {

  if (
      !bytes
  ) {
    return "0 KB"
  }

  if (
      bytes <
      1024 *
      1024
  ) {

    return `${(
        bytes /
        1024
    ).toFixed(1)} KB`
  }

  return `${(
      bytes /
      1024 /
      1024
  ).toFixed(2)} MB`
}

/* ================================================================
   VALIDACIONES
================================================================ */

function obtenerPrimerErrorValidacion(
    errors:
        Record<
            string,
            string[]
        > |
        undefined
) {

  if (!errors) {
    return null
  }

  const primerGrupo =
      Object.values(
          errors
      )[0]

  if (
      !Array.isArray(
          primerGrupo
      )
  ) {
    return null
  }

  return primerGrupo[0] ||
      null
}

/* ================================================================
   FECHA DECISION
================================================================ */

function obtenerFechaDecision(
    solicitud:
        SolicitudCreditoCliente
) {

  const estado =
      String(
          solicitud.estado_revision ||
          ""
      )
          .toUpperCase()

  if (
      estado ===
      "APROBADO"
  ) {

    return (
        solicitud.fecha_aprobacion ||
        solicitud.fecha_revision
    )
  }

  if (
      estado ===
      "RECHAZADO"
  ) {

    return (
        solicitud.fecha_rechazo ||
        solicitud.fecha_revision
    )
  }

  return solicitud
          .fecha_revision ||
      null
}

/* ================================================================
   MONEDA
================================================================ */

function formatearMoneda(
    valor:
        number |
        string |
        null |
        undefined
) {

  const numero =
      Number(
          valor ||
          0
      )

  return new Intl
      .NumberFormat(
          "es-HN",
          {
            style:
                "currency",

            currency:
                "HNL",

            minimumFractionDigits:
                2,

            maximumFractionDigits:
                2
          }
      )
      .format(
          Number.isFinite(
              numero
          )
              ? numero
              : 0
      )
}

/* ================================================================
   FECHAS
================================================================ */

function convertirFecha(
    fecha?:
        string |
        null
): Date | null {

  if (!fecha) {
    return null
  }

  const valor =
      String(
          fecha
      )

  const normalizada =
      /^\d{4}-\d{2}-\d{2}$/
          .test(
              valor
          )
          ? `${valor}T00:00:00`
          : valor

  const resultado =
      new Date(
          normalizada
      )

  return Number.isNaN(
      resultado.getTime()
  )
      ? null
      : resultado
}

function formatearFecha(
    fecha?:
        string |
        null
) {

  const resultado =
      convertirFecha(
          fecha
      )

  if (!resultado) {
    return "Pendiente"
  }

  return new Intl
      .DateTimeFormat(
          "es-HN",
          {
            day:
                "2-digit",

            month:
                "short",

            year:
                "numeric"
          }
      )
      .format(
          resultado
      )
}

function formatearFechaHora(
    fecha?:
        string |
        null
) {

  const resultado =
      convertirFecha(
          fecha
      )

  if (!resultado) {

    return "Fecha no disponible"
  }

  return new Intl
      .DateTimeFormat(
          "es-HN",
          {
            day:
                "2-digit",

            month:
                "short",

            year:
                "numeric",

            hour:
                "2-digit",

            minute:
                "2-digit"
          }
      )
      .format(
          resultado
      )
}

/* ================================================================
   USUARIO
================================================================ */

function obtenerUsuario(
    comentario:
        ComentarioSdc
) {

  return (
      comentario.usuario?.usuario ||
      "Sistema"
  )
}

/* ================================================================
   ESTADOS
================================================================ */

function estadoConfiguracion(
    estado?:
        string |
        null
) {

  const estados:
      Record<
          string,
          {
            label: string
            color: string
            icon: string
            className: string
          }
      > = {

    BORRADOR: {
      label:
          "Borrador",

      color:
          "grey",

      icon:
          "mdi-file-edit-outline",

      className:
          "draft"
    },

    EN_REVISION: {
      label:
          "En revisión",

      color:
          "warning",

      icon:
          "mdi-clock-outline",

      className:
          "review"
    },

    APROBADO: {
      label:
          "Aprobada",

      color:
          "success",

      icon:
          "mdi-check-decagram-outline",

      className:
          "approved"
    },

    RECHAZADO: {
      label:
          "Rechazada",

      color:
          "error",

      icon:
          "mdi-close-circle-outline",

      className:
          "rejected"
    },

    DEVUELTO: {
      label:
          "Devuelta",

      color:
          "warning",

      icon:
          "mdi-arrow-u-left-top",

      className:
          "review"
    },

    CANCELADO: {
      label:
          "Cancelada",

      color:
          "grey",

      icon:
          "mdi-cancel",

      className:
          "cancelled"
    },

    CONVERTIDO_VENTA: {
      label:
          "Convertida en venta",

      color:
          "primary",

      icon:
          "mdi-cart-check",

      className:
          "converted"
    }
  }

  const clave =
      String(
          estado ||
          "BORRADOR"
      )
          .toUpperCase()

  return estados[clave] || {
    label:
        clave.replaceAll(
            "_",
            " "
        ),

    color:
        "grey",

    icon:
        "mdi-file-document-outline",

    className:
        "draft"
  }
}

/* ================================================================
   COMENTARIOS
================================================================ */

function comentarioConfiguracion(
    tipo?:
        string |
        null
) {

  const tipos:
      Record<
          string,
          {
            label: string
            icon: string
            className: string
          }
      > = {

    COMENTARIO: {
      label:
          "Comentario",

      icon:
          "mdi-comment-text-outline",

      className:
          "comment"
    },

    REVISION: {
      label:
          "Revisión",

      icon:
          "mdi-magnify",

      className:
          "review"
    },

    RECHAZO: {
      label:
          "Rechazo",

      icon:
          "mdi-close-circle-outline",

      className:
          "rejected"
    },

    APROBACION: {
      label:
          "Aprobación",

      icon:
          "mdi-check-circle-outline",

      className:
          "approved"
    },

    FACTURACION: {
      label:
          "Facturación",

      icon:
          "mdi-receipt-text-check-outline",

      className:
          "billing"
    }
  }

  const clave =
      String(
          tipo ||
          "COMENTARIO"
      )
          .toUpperCase()

  return tipos[clave] || {
    label:
        clave.replaceAll(
            "_",
            " "
        ),

    icon:
        "mdi-comment-outline",

    className:
        "comment"
  }
}

/* ================================================================
   DESTROY
================================================================ */

onBeforeUnmount(
    () => {

      detenerCamara()

      limpiarFotoTemporal()

      limpiarPaginas()

      limpiarPdfTemporal()
    }
)

</script>

<style scoped>

/* ================================================================
   BASE
================================================================ */

.cliente-sdc {
  width: 100%;
}

.min-width-0 {
  min-width: 0;
}

/* ================================================================
   HEADER
================================================================ */

.sdc-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 22px;
}

.sdc-kicker,
.detail-kicker,
.document-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: .73rem;
  font-weight: 800;
  letter-spacing: .08em;
  text-transform: uppercase;
}

.sdc-title {
  margin: 4px 0;
  color: #27343d;
  font-size: clamp(1.25rem, 2vw, 1.6rem);
  font-weight: 800;
}

.sdc-description {
  margin: 0;
  color: #7b8790;
  font-size: .9rem;
}

/* ================================================================
   SDC LIST
================================================================ */

.sdc-list {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.sdc-item {
  cursor: pointer;
  overflow: hidden;
  border-color: rgba(31, 45, 58, .1);
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}

.sdc-item:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--v-theme-primary), .25);
  box-shadow: 0 12px 28px rgba(31, 45, 58, .08);
}

.sdc-item-content {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 19px;
}

.sdc-status-icon,
.detail-icon {
  display: flex;
  width: 49px;
  height: 49px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 16px;
}

.sdc-status-icon--draft,
.sdc-status-icon--cancelled {
  color: #697782;
  background: #edf1f4;
}

.sdc-status-icon--review {
  color: #a86f00;
  background: #fff2cf;
}

.sdc-status-icon--approved {
  color: #178052;
  background: #ddf6e9;
}

.sdc-status-icon--rejected {
  color: #c43f4f;
  background: #fde6e9;
}

.sdc-status-icon--converted {
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .11);
}

.sdc-item-main {
  min-width: 0;
}

.sdc-item-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
}

.sdc-code {
  overflow: hidden;
  color: #2c3943;
  font-size: 1rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sdc-date {
  margin-top: 4px;
  color: #808b94;
  font-size: .78rem;
}

.status-chip {
  flex: 0 0 auto;
  font-weight: 700;
}

.sdc-info-grid {
  display: grid;
  grid-template-columns:
      minmax(130px, 1fr)
      minmax(150px, 1fr)
      minmax(90px, .55fr)
      minmax(75px, .45fr);
  gap: 16px;
  margin-top: 17px;
}

.sdc-info-item {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.sdc-info-item span {
  color: #9099a0;
  font-size: .71rem;
  font-weight: 600;
}

.sdc-info-item strong {
  color: #394650;
  font-size: .87rem;
}

.sdc-total,
.summary-total {
  color: rgb(var(--v-theme-primary)) !important;
}

.sdc-item-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ================================================================
   EMPTY
================================================================ */

.sdc-empty {
  display: flex;
  min-height: 120px;
  align-items: center;
  gap: 16px;
  padding: 26px;
  border-style: dashed;
  border-color: rgba(var(--v-theme-primary), .22);
}

.empty-icon {
  display: flex;
  width: 58px;
  height: 58px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .1);
}

.empty-title {
  color: #34414b;
  font-weight: 800;
}

.empty-description {
  margin-top: 4px;
  color: #7e8992;
  font-size: .86rem;
}

/* ================================================================
   DETAIL
================================================================ */

.detail-card {
  overflow: hidden;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 19px 22px;
}

.detail-heading {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 13px;
}

.detail-title {
  overflow: hidden;
  color: #2b3943;
  font-size: 1.12rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-body {
  padding: 22px;
}

.detail-summary {
  padding: 19px;
  border: 1px solid rgba(40, 55, 67, .08);
  border-radius: 18px;
  background: #f8fafb;
}

.summary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 13px;
  margin-bottom: 18px;
}

.summary-label {
  color: #64717b;
  font-size: .82rem;
  font-weight: 700;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 17px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-item span {
  color: #8c969e;
  font-size: .72rem;
}

.summary-item strong {
  color: #34414b;
  font-size: .9rem;
}

/* ================================================================
   SIGNED DOC
================================================================ */

.signed-document-section {
  margin-top: 18px;
  padding: 16px;
  border: 1px solid rgba(var(--v-theme-primary), .12);
  border-radius: 17px;
  background: rgba(var(--v-theme-primary), .035);
}

.signed-document-head {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
}

.signed-document-icon {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 13px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .1);
}

.signed-document-heading strong {
  display: block;
  color: #34414b;
  font-size: .86rem;
}

.signed-document-heading span {
  display: block;
  margin-top: 2px;
  color: #808b94;
  font-size: .72rem;
}

.signed-document-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 13px;
}

/* ================================================================
   COMMENTS
================================================================ */

.comments-section {
  margin-top: 25px;
}

.comments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 13px;
  margin-bottom: 17px;
}

.comments-title {
  color: #303e48;
  font-size: 1rem;
  font-weight: 800;
}

.comments-subtitle {
  margin-top: 2px;
  color: #8b949c;
  font-size: .78rem;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: flex-start;
  gap: 12px;
}

.comment-icon {
  display: flex;
  width: 35px;
  height: 35px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: #66747f;
  background: #edf1f4;
}

.comment-icon--review {
  color: #a76e00;
  background: #fff2cf;
}

.comment-icon--approved {
  color: #168052;
  background: #ddf6e9;
}

.comment-icon--rejected {
  color: #c43e4e;
  background: #fde6e9;
}

.comment-icon--billing {
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .11);
}

.comment-card {
  min-width: 0;
  padding: 14px 15px;
  border: 1px solid rgba(42, 57, 69, .08);
  border-radius: 15px;
  background: #fff;
}

.comment-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.comment-type {
  color: #33414b;
  font-size: .83rem;
  font-weight: 800;
}

.comment-user {
  margin-top: 2px;
  color: #89939b;
  font-size: .71rem;
}

.comment-date {
  color: #9aa2a8;
  font-size: .68rem;
  white-space: nowrap;
}

.comment-text {
  margin: 10px 0 0;
  color: #56636d;
  font-size: .86rem;
  line-height: 1.55;
  white-space: pre-line;
}

.comments-empty {
  display: flex;
  min-height: 130px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border: 1px dashed rgba(43, 58, 70, .14);
  border-radius: 17px;
  color: #8a949c;
  background: #fafbfc;
  font-size: .83rem;
}

.detail-actions {
  padding: 14px 20px;
  gap: 8px;
}

/* ================================================================
   DOCUMENT MODAL
================================================================ */

.document-modal {
  min-height: 100dvh;
  background: #f8fafb;
}

.document-header {
  display: flex;
  min-height: 80px;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 14px 22px;
  background: #fff;
}

.document-header-main {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 13px;
}

.document-header-icon {
  display: grid;
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  place-items: center;
  border-radius: 14px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .1);
}

.document-title {
  margin: 2px 0 0;
  color: #283640;
  font-size: 1.18rem;
  font-weight: 850;
}

.document-subtitle {
  margin-top: 2px;
  color: #87919a;
  font-size: .72rem;
}

.document-content,
.scanner-content {
  width: min(920px, calc(100% - 32px));
  margin: 0 auto;
  padding: 34px 0 42px;
}

.document-intro {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 28px;
}

.document-intro-icon {
  display: grid;
  width: 58px;
  height: 58px;
  flex: 0 0 58px;
  place-items: center;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .1);
}

.document-intro h3,
.scanner-title-row h3,
.document-section-heading h3,
.scan-completed h3,
.pdf-success h3 {
  margin: 0;
  color: #2e3b45;
  font-size: 1.3rem;
  font-weight: 850;
}

.document-intro p,
.scanner-title-row p,
.scan-completed p,
.pdf-success p {
  margin: 4px 0 0;
  color: #7d8891;
  font-size: .85rem;
}

.document-methods {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.document-method {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
  padding: 20px;
  border: 1px solid rgba(42, 57, 69, .1);
  border-radius: 20px;
  color: inherit;
  background: #fff;
  cursor: pointer;
  text-align: left;
  font: inherit;
  transition: .2s ease;
}

.document-method:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--v-theme-primary), .25);
  box-shadow: 0 12px 26px rgba(31, 45, 58, .07);
}

.method-icon {
  display: grid;
  width: 56px;
  height: 56px;
  flex: 0 0 56px;
  place-items: center;
  border-radius: 17px;
}

.method-icon--pdf {
  color: #d44747;
  background: #fdeaea;
}

.method-icon--camera {
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .1);
}

.method-text {
  min-width: 0;
}

.method-text strong,
.method-text span,
.method-text small {
  display: block;
}

.method-text strong {
  color: #34414b;
  font-size: .94rem;
}

.method-text span {
  margin-top: 5px;
  color: #7d8891;
  font-size: .79rem;
  line-height: 1.45;
}

.method-text small {
  margin-top: 8px;
  color: #9aa2a8;
  font-size: .67rem;
}

.method-arrow {
  color: #a1a9af;
}

/* ================================================================
   SELECTED PDF
================================================================ */

.document-section-heading,
.scanner-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.selected-pdf {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px;
  border: 1px solid rgba(42, 57, 69, .09);
  border-radius: 15px;
  background: #fff;
}

.selected-pdf-icon {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  border-radius: 13px;
  color: #d44747;
  background: #fdeaea;
}

.selected-pdf-info {
  min-width: 0;
}

.selected-pdf-info strong {
  display: block;
  overflow: hidden;
  color: #34414b;
  font-size: .83rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selected-pdf-info span {
  display: block;
  margin-top: 3px;
  color: #9099a0;
  font-size: .7rem;
}

.pdf-preview,
.generated-pdf {
  margin-top: 15px;
  overflow: hidden;
  border: 1px solid rgba(42, 57, 69, .1);
  border-radius: 18px;
  background: #e9edf0;
}

.pdf-frame {
  display: block;
  width: 100%;
  height: min(620px, 62vh);
  border: 0;
  background: #e5e7eb;
}

/* ================================================================
   CAMERA
================================================================ */

.camera-box {
  position: relative;
  width: 100%;
  max-height: calc(100dvh - 260px);
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 20px;
  background: #111827;
  box-shadow: 0 16px 38px rgba(15, 23, 42, .16);
}

.camera-video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #111827;
}

.capture-button {
  margin-top: 18px;
}

.hidden-canvas {
  display: none;
}

/* ================================================================
   CROP
================================================================ */

.crop-area {
  position: relative;
  width: 100%;
  max-height: calc(100dvh - 260px);
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 20px;
  background: #dfe4e8;
  box-shadow: 0 16px 38px rgba(15, 23, 42, .15);
  touch-action: none;
}

.crop-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.manual-crop-box {
  position: absolute;
  border: 3px solid #22c55e;
  border-radius: 8px;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, .34);
  cursor: move;
  touch-action: none;
}

.crop-handle {
  position: absolute;
  width: 24px;
  height: 24px;
  border: 3px solid #fff;
  border-radius: 50%;
  background: #22c55e;
}

.handle-tl {
  top: -12px;
  left: -12px;
}

.handle-tr {
  top: -12px;
  right: -12px;
}

.handle-bl {
  bottom: -12px;
  left: -12px;
}

.handle-br {
  right: -12px;
  bottom: -12px;
}

.crop-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

/* ================================================================
   SCAN COMPLETE
================================================================ */

.scan-completed,
.pdf-success {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 25px;
}

.scan-completed-icon {
  display: grid;
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  place-items: center;
  border-radius: 50%;
  color: #178052;
  background: #ddf6e9;
}

.pdf-success-icon {
  display: grid;
  width: 55px;
  height: 55px;
  flex: 0 0 55px;
  place-items: center;
  border-radius: 17px;
  color: #d44747;
  background: #fdeaea;
}

/* ================================================================
   PAGES
================================================================ */

.pages-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 18px 0 12px;
}

.pages-title strong {
  color: #3a4750;
  font-size: .88rem;
}

.pages-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.page-card {
  overflow: hidden;
  border: 1px solid rgba(42, 57, 69, .09);
  border-radius: 14px;
  background: #fff;
}

.page-image-button {
  display: block;
  width: 100%;
  height: 170px;
  padding: 0;
  border: 0;
  background: #eef1f3;
  cursor: pointer;
}

.page-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.page-footer {
  display: flex;
  min-height: 42px;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 7px 9px;
}

.page-footer span {
  color: #56636d;
  font-size: .72rem;
  font-weight: 700;
}

.scan-choice {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

.generated-pdf-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 15px;
  background: #fff;
}

.generated-pdf-head strong,
.generated-pdf-head span {
  display: block;
}

.generated-pdf-head strong {
  color: #34414b;
  font-size: .8rem;
}

.generated-pdf-head span {
  margin-top: 2px;
  color: #9099a0;
  font-size: .68rem;
}

.document-footer-actions {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 20px;
}

/* ================================================================
   IMAGE VIEWER
================================================================ */

.image-viewer {
  background: #111827;
}

.image-viewer-body {
  display: grid;
  height: calc(100dvh - 64px);
  place-items: center;
  padding: 18px;
  overflow: auto;
}

.image-viewer-image {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

/* ================================================================
   CONFIRM
================================================================ */

.confirm-title {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 20px;
}

.confirm-icon {
  display: flex;
  width: 47px;
  height: 47px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 15px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .11);
}

.confirm-heading {
  color: #2f3c46;
  font-size: 1rem;
  font-weight: 800;
}

.confirm-subheading {
  margin-top: 2px;
  color: #838e97;
  font-size: .78rem;
}

/* ================================================================
   TABLET
================================================================ */

@media (max-width: 850px) {

  .sdc-info-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pages-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .document-methods {
    grid-template-columns: 1fr;
  }

  .document-content,
  .scanner-content {
    width: min(720px, calc(100% - 28px));
    padding-top: 24px;
  }
}

/* ================================================================
   MOBILE
================================================================ */

@media (max-width: 600px) {

  .sdc-description {
    display: none;
  }

  .sdc-item-content {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: flex-start;
    gap: 12px;
    padding: 15px;
  }

  .sdc-status-icon {
    width: 43px;
    height: 43px;
    border-radius: 14px;
  }

  .sdc-item-top {
    flex-direction: column;
    gap: 9px;
  }

  .sdc-code {
    white-space: normal;
  }

  .sdc-info-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 9px;
    margin-top: 14px;
  }

  .sdc-item-arrow {
    display: none;
  }

  .detail-card {
    border-radius: 0 !important;
  }

  .detail-header {
    padding: 15px;
  }

  .detail-icon {
    width: 43px;
    height: 43px;
    border-radius: 14px;
  }

  .detail-body {
    padding: 16px;
  }

  .detail-summary {
    padding: 15px;
  }

  .summary-top {
    align-items: flex-start;
    flex-direction: column;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 13px;
  }

  .signed-document-head {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .signed-status {
    grid-column: 2;
    justify-self: flex-start;
  }

  .signed-document-actions {
    display: grid;
    grid-template-columns: 1fr;
  }

  .signed-document-actions .v-btn {
    width: 100%;
  }

  .comment-top {
    flex-direction: column;
    gap: 5px;
  }

  .comment-date {
    white-space: normal;
  }

  .detail-actions {
    display: grid;
    grid-template-columns: 1fr;
    padding: 12px;
  }

  .detail-actions .v-spacer {
    display: none;
  }

  /* DOCUMENTOS */

  .document-header {
    min-height: 68px;
    padding: 10px 14px;
  }

  .document-header-icon {
    width: 40px;
    height: 40px;
    flex-basis: 40px;
  }

  .document-title {
    font-size: .98rem;
  }

  .document-content,
  .scanner-content {
    width: calc(100% - 24px);
    padding: 20px 0 30px;
  }

  .document-intro {
    align-items: flex-start;
  }

  .document-intro-icon {
    width: 46px;
    height: 46px;
    flex-basis: 46px;
  }

  .document-intro h3,
  .scanner-title-row h3,
  .document-section-heading h3,
  .scan-completed h3,
  .pdf-success h3 {
    font-size: 1.06rem;
  }

  .document-method {
    padding: 15px;
  }

  .method-icon {
    width: 46px;
    height: 46px;
  }

  .scanner-title-row,
  .document-section-heading {
    flex-direction: column;
  }

  .camera-box,
  .crop-area {
    max-height: none;
    aspect-ratio: 3 / 4;
    border-radius: 16px;
  }

  .camera-video {
    object-fit: cover;
  }

  .crop-buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .pages-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .page-image-button {
    height: 150px;
  }

  .scan-choice {
    display: grid;
    grid-template-columns: 1fr;
  }

  .document-footer-actions {
    display: grid;
    grid-template-columns: 1fr;
  }

  .document-footer-actions .v-spacer {
    display: none;
  }

  .document-footer-actions .v-btn {
    width: 100%;
  }

  .pdf-frame {
    height: 54vh;
  }

  .generated-pdf-head {
    align-items: flex-start;
    flex-direction: column;
  }
}

/* ================================================================
   MOBILE MUY PEQUEÑO
================================================================ */

@media (max-width: 390px) {

  .sdc-info-grid {
    grid-template-columns: 1fr;
  }

  .pages-grid {
    grid-template-columns: 1fr;
  }

  .page-image-button {
    height: 210px;
  }

  .crop-buttons {
    grid-template-columns: 1fr;
  }
}

/* ================================================================
   VISOR PDF FIRMADO
================================================================ */

.pdf-viewer-dialog {
  height: 100dvh;
  background: #eef1f4;
}

.pdf-viewer-toolbar {
  flex: 0 0 auto;
  min-height: 70px;
  padding: 0 14px;
  background: rgb(var(--v-theme-surface));
}

.pdf-viewer-title-wrap {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 12px;
}

.pdf-viewer-icon {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border-radius: 13px;
  color: #d44747;
  background: #fdeaea;
}

.pdf-viewer-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .07em;
  text-transform: uppercase;
}

.pdf-viewer-title {
  overflow: hidden;
  margin-top: 2px;
  color: rgb(var(--v-theme-on-surface));
  font-size: 16px;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pdf-viewer-body {
  position: relative;
  display: flex;
  width: 100%;
  height: calc(100dvh - 71px);
  overflow: hidden;
  background: #dfe3e7;
}

.pdf-viewer-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
}

.pdf-viewer-loading {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 14px;
  color: rgba(var(--v-theme-on-surface), .65);
}

/* TABLET */
@media (max-width: 960px) {
  .pdf-viewer-toolbar {
    min-height: 64px;
  }

  .pdf-viewer-body {
    height: calc(100dvh - 65px);
  }
}

/* MOBILE */
@media (max-width: 600px) {
  .pdf-viewer-toolbar {
    min-height: 60px;
    padding: 0 8px;
  }

  .pdf-viewer-icon {
    width: 38px;
    height: 38px;
    flex-basis: 38px;
    border-radius: 11px;
  }

  .pdf-viewer-kicker {
    font-size: 9px;
  }

  .pdf-viewer-title {
    max-width: 200px;
    font-size: 14px;
  }

  .pdf-viewer-body {
    height: calc(100dvh - 61px);
  }
}
</style>
