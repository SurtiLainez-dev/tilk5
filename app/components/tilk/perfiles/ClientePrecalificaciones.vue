<!-- components/tilk/perfiles/ClientePrecalificaciones.vue -->

<template>
  <div class="precalificaciones-wrap">

    <!-- ============================================================
         CONTENIDO PRINCIPAL
    ============================================================ -->

    <v-card
        v-if="!soloModal"
        class="pre-card"
        rounded="xl"
        elevation="1"
    >
      <!-- HEADER -->
      <div class="pre-header">
        <div class="pre-header-info">
          <div class="pre-header-icon">
            <v-icon
                icon="mdi-credit-card-search-outline"
                size="26"
            />
          </div>

          <div>
            <div class="pre-title">
              Precalificaciones
            </div>

            <div class="pre-subtitle">
              Historial de precalificaciones del cliente
            </div>
          </div>
        </div>

        <v-btn
            color="primary"
            variant="flat"
            rounded="xl"
            class="text-none font-weight-bold nueva-btn"
            prepend-icon="mdi-plus-circle-outline"
            @click="abrirNuevaPrecalificacion()"
        >
          Nueva precalificación
        </v-btn>
      </div>

      <v-divider />

      <!-- ============================================================
           RESUMEN
      ============================================================ -->

      <div
          v-if="precalificaciones.length"
          class="pre-resumen"
      >
        <div class="resumen-item">
          <div class="resumen-icon">
            <v-icon icon="mdi-file-document-multiple-outline" />
          </div>

          <div>
            <span>Total</span>

            <strong>
              {{ precalificaciones.length }}
            </strong>
          </div>
        </div>

        <div class="resumen-item">
          <div class="resumen-icon aprobado">
            <v-icon icon="mdi-check-circle-outline" />
          </div>

          <div>
            <span>Aprobadas</span>

            <strong>
              {{ totalAprobadas }}
            </strong>
          </div>
        </div>

        <div class="resumen-item">
          <div class="resumen-icon pendiente">
            <v-icon icon="mdi-clock-outline" />
          </div>

          <div>
            <span>Pendientes</span>

            <strong>
              {{ totalPendientes }}
            </strong>
          </div>
        </div>

        <div class="resumen-item">
          <div class="resumen-icon limite">
            <v-icon icon="mdi-credit-card-check-outline" />
          </div>

          <div>
            <span>Con límite vinculado</span>

            <strong>
              {{ totalConLimite }}
            </strong>
          </div>
        </div>
      </div>

      <!-- ============================================================
           BODY
      ============================================================ -->

      <v-card-text class="pre-body">

        <!-- VACÍO -->
        <div
            v-if="!precalificaciones.length"
            class="empty-state"
        >
          <div class="empty-icon">
            <v-icon
                icon="mdi-credit-card-off-outline"
                size="42"
            />
          </div>

          <div class="empty-title">
            Sin precalificaciones
          </div>

          <div class="empty-subtitle">
            Este cliente aún no tiene precalificaciones registradas.
          </div>

          <v-btn
              color="primary"
              rounded="xl"
              variant="tonal"
              class="text-none font-weight-bold mt-4"
              prepend-icon="mdi-plus"
              @click="abrirNuevaPrecalificacion()"
          >
            Crear primera precalificación
          </v-btn>
        </div>

        <!-- ==========================================================
             LISTADO
        =========================================================== -->

        <div
            v-else
            class="pre-grid"
        >
          <article
              v-for="pre in precalificacionesOrdenadas"
              :key="pre.id"
              class="pre-item"
          >

            <!-- HEADER ITEM -->
            <div class="pre-item-head">

              <div class="pre-item-code">

                <div class="code-icon">
                  <v-icon
                      icon="mdi-file-document-outline"
                      size="20"
                  />
                </div>

                <div class="code-content">

                  <div class="code-label">
                    Precalificación
                  </div>

                  <div class="code-value">
                    {{ pre.cod ?? `#${pre.id}` }}
                  </div>

                </div>

              </div>

              <v-chip
                  size="small"
                  rounded="xl"
                  variant="tonal"
                  :color="estadoInfo(pre).color"
                  class="font-weight-bold"
              >
                <v-icon
                    start
                    :icon="estadoInfo(pre).icon"
                    size="16"
                />

                {{ estadoInfo(pre).text }}
              </v-chip>

            </div>

            <!-- FECHA -->
            <div class="pre-date">
              <v-icon
                  icon="mdi-calendar-outline"
                  size="16"
              />

              {{ formatDateTime(pre.created_at) }}
            </div>

            <v-divider class="my-4" />

            <!-- ======================================================
                 MONTOS
            ======================================================= -->

            <div class="money-grid">

              <div class="money-box">
                <span>
                  Solicitado
                </span>

                <strong>
                  {{ money(pre.limite_solicitado ?? 0) }}
                </strong>
              </div>

              <div
                  class="money-box"
                  :class="{
                    aprobado:
                      Number(pre.limite_aprobado || 0) > 0
                  }"
              >
                <span>
                  Aprobado
                </span>

                <strong>
                  {{
                    Number(pre.limite_aprobado || 0) > 0
                        ? money(pre.limite_aprobado)
                        : 'Pendiente'
                  }}
                </strong>
              </div>

            </div>

            <!-- ======================================================
                 LÍMITE VINCULADO
            ======================================================= -->

            <button
                v-if="pre.limite_credito"
                type="button"
                class="limite-vinculado"
                @click="abrirDetalle(pre)"
            >
              <div class="limite-vinculado-icon">
                <v-icon
                    icon="mdi-link-variant"
                    size="22"
                />
              </div>

              <div class="limite-vinculado-info">

                <div class="limite-vinculado-title">
                  Límite de crédito vinculado
                </div>

                <div class="limite-vinculado-subtitle">
                  {{ money(pre.limite_credito.monto_aprobado ?? 0) }}
                  ·
                  {{ pre.limite_credito.estado ?? '—' }}
                </div>

              </div>

              <v-icon
                  icon="mdi-chevron-right"
                  size="22"
                  class="limite-vinculado-arrow"
              />

            </button>

            <div
                v-else
                class="sin-limite"
            >
              <v-icon
                  icon="mdi-link-variant-off"
                  size="18"
              />

              Sin límite de crédito vinculado
            </div>

            <!-- ======================================================
                 DETALLES
            ======================================================= -->

            <div class="details-list">

              <div class="detail-row">

                <div class="detail-label">
                  <v-icon
                      icon="mdi-calendar-sync-outline"
                      size="17"
                  />

                  Forma de pago
                </div>

                <div class="detail-value">
                  {{ formaPagoPre(pre) }}
                </div>

              </div>

              <div class="detail-row">

                <div class="detail-label">
                  <v-icon
                      icon="mdi-cash-minus"
                      size="17"
                  />

                  Sin prima
                </div>

                <div class="detail-value">
                  {{
                    booleanLabel(
                        pre.limite_credito?.aplica_sin_prima
                        ?? pre.sin_prima_aprobado
                        ?? pre.sin_prima_solicitado
                    )
                  }}
                </div>

              </div>

              <div class="detail-row">

                <div class="detail-label">
                  <v-icon
                      icon="mdi-signature-freehand"
                      size="17"
                  />

                  Firma
                </div>

                <div class="detail-value">

                  <v-chip
                      size="x-small"
                      rounded="xl"
                      :color="pre.firma_path ? 'success' : 'grey'"
                      variant="tonal"
                  >
                    {{
                      pre.firma_path
                          ? 'Registrada'
                          : 'Sin firma'
                    }}
                  </v-chip>

                </div>

              </div>

              <div
                  v-if="pre.fecha_cerrado"
                  class="detail-row"
              >
                <div class="detail-label">
                  <v-icon
                      icon="mdi-calendar-check-outline"
                      size="17"
                  />

                  Fecha de cierre
                </div>

                <div class="detail-value">
                  {{ formatDate(pre.fecha_cerrado) }}
                </div>
              </div>

            </div>

            <!-- COMENTARIO -->
            <div
                v-if="pre.comentario"
                class="pre-comment"
            >
              <div class="comment-title">
                <v-icon
                    icon="mdi-comment-text-outline"
                    size="16"
                />

                Comentario
              </div>

              <div class="comment-text">
                {{ pre.comentario }}
              </div>
            </div>

            <!-- BOTÓN DETALLE -->
            <v-btn
                variant="tonal"
                color="primary"
                rounded="xl"
                block
                size="small"
                class="text-none font-weight-bold mt-4"
                prepend-icon="mdi-eye-outline"
                @click="abrirDetalle(pre)"
            >
              Ver detalle
            </v-btn>

            <!-- FOOTER -->
            <div class="pre-item-footer">

              <span>
                ID #{{ pre.id }}
              </span>

              <span
                  v-if="pre.updated_at"
              >
                Actualizado {{ formatDate(pre.updated_at) }}
              </span>

            </div>

          </article>
        </div>

      </v-card-text>
    </v-card>

    <!-- ============================================================
         MODAL DETALLE
    ============================================================ -->

    <v-dialog
        v-model="dialogDetalle"
        :fullscreen="mobile"
        max-width="960"
        scrollable
    >
      <v-card class="detalle-modal-card">

        <!-- HEADER -->
        <div class="detalle-modal-header">

          <div class="detalle-modal-header-main">

            <div class="detalle-modal-icon">
              <v-icon
                  icon="mdi-credit-card-search-outline"
                  size="28"
              />
            </div>

            <div>

              <div class="detalle-modal-kicker">
                Precalificación
              </div>

              <div class="detalle-modal-title">
                {{
                  precalificacionSeleccionada?.cod
                  ?? `#${precalificacionSeleccionada?.id ?? ''}`
                }}
              </div>

              <div class="detalle-modal-subtitle">
                {{ nombreCliente }}
              </div>

            </div>

          </div>

          <div class="detalle-modal-header-actions">

            <v-chip
                v-if="precalificacionSeleccionada"
                rounded="xl"
                variant="tonal"
                :color="estadoInfo(precalificacionSeleccionada).color"
                class="font-weight-bold"
            >
              <v-icon
                  start
                  :icon="estadoInfo(precalificacionSeleccionada).icon"
              />

              {{ estadoInfo(precalificacionSeleccionada).text }}
            </v-chip>

            <v-btn
                icon="mdi-close"
                variant="text"
                @click="cerrarDetalle"
            />

          </div>

        </div>

        <v-divider />

        <v-card-text class="detalle-modal-body">

          <!-- ========================================================
               DATOS PRECALIFICACIÓN
          ========================================================= -->

          <section class="detalle-section">

            <div class="section-header">

              <div class="section-icon">
                <v-icon icon="mdi-file-document-outline" />
              </div>

              <div>

                <div class="section-title">
                  Datos de la precalificación
                </div>

                <div class="section-subtitle">
                  Información registrada originalmente
                </div>

              </div>

            </div>

            <div class="detalle-grid">

              <div class="detalle-box">
                <span>Código</span>

                <strong>
                  {{ precalificacionSeleccionada?.cod ?? '—' }}
                </strong>
              </div>

              <div class="detalle-box">
                <span>Fecha</span>

                <strong>
                  {{
                    formatDateTime(
                        precalificacionSeleccionada?.created_at
                    )
                  }}
                </strong>
              </div>

              <div class="detalle-box money-highlight">
                <span>Límite solicitado</span>

                <strong>
                  {{
                    money(
                        precalificacionSeleccionada?.limite_solicitado
                        ?? 0
                    )
                  }}
                </strong>
              </div>

              <div class="detalle-box success-highlight">
                <span>Límite aprobado</span>

                <strong>
                  {{
                    Number(
                        precalificacionSeleccionada?.limite_aprobado
                        ?? 0
                    ) > 0
                        ? money(
                            precalificacionSeleccionada?.limite_aprobado
                        )
                        : 'Pendiente'
                  }}
                </strong>
              </div>

              <div class="detalle-box">
                <span>Forma de pago solicitada</span>

                <strong>
                  {{
                    precalificacionSeleccionada?.forma_pago_solicitado
                    ?? '—'
                  }}
                </strong>
              </div>

              <div class="detalle-box">
                <span>Forma de pago aprobada</span>

                <strong>
                  {{
                    precalificacionSeleccionada?.forma_pago_aprobado
                    ?? limiteSeleccionado?.forma_pago_aprobado
                    ?? '—'
                  }}
                </strong>
              </div>

              <div class="detalle-box">
                <span>Sin prima solicitada</span>

                <strong>
                  {{
                    booleanLabel(
                        precalificacionSeleccionada?.sin_prima_solicitado
                    )
                  }}
                </strong>
              </div>

              <div class="detalle-box">
                <span>Sin prima aprobada</span>

                <strong>
                  {{
                    booleanLabel(
                        limiteSeleccionado?.aplica_sin_prima
                        ?? precalificacionSeleccionada?.sin_prima_aprobado
                    )
                  }}
                </strong>
              </div>

              <div class="detalle-box">
                <span>Firma</span>

                <strong>
                  {{
                    precalificacionSeleccionada?.firma_path
                        ? 'Registrada'
                        : 'Sin firma'
                  }}
                </strong>
              </div>

              <div class="detalle-box">
                <span>Fecha de cierre</span>

                <strong>
                  {{
                    formatDate(
                        precalificacionSeleccionada?.fecha_cerrado
                    )
                  }}
                </strong>
              </div>

            </div>

            <div
                v-if="precalificacionSeleccionada?.comentario"
                class="detalle-comment"
            >
              <div class="detalle-comment-label">
                Comentario
              </div>

              <div class="detalle-comment-text">
                {{ precalificacionSeleccionada.comentario }}
              </div>
            </div>

          </section>

          <!-- ========================================================
               LÍMITE VINCULADO
          ========================================================= -->

          <section class="detalle-section limite-section">

            <div class="section-header">

              <div class="section-icon success">
                <v-icon icon="mdi-credit-card-check-outline" />
              </div>

              <div>

                <div class="section-title">
                  Límite de crédito vinculado
                </div>

                <div class="section-subtitle">
                  Información vigente asociada a esta precalificación
                </div>

              </div>

            </div>

            <template v-if="limiteSeleccionado">

              <div class="limite-status-row">

                <div class="limite-id">

                  <span>
                    Límite
                  </span>

                  <strong>
                    #{{ limiteSeleccionado.id }}
                  </strong>

                </div>

                <v-chip
                    rounded="xl"
                    :color="colorEstadoLimite(limiteSeleccionado.estado)"
                    variant="tonal"
                    class="font-weight-bold"
                >
                  <v-icon
                      start
                      :icon="
                        limiteSeleccionado.es_actual
                            ? 'mdi-check-decagram-outline'
                            : 'mdi-history'
                      "
                  />

                  {{ limiteSeleccionado.estado ?? '—' }}
                </v-chip>

              </div>

              <div class="credit-summary">

                <div class="credit-summary-item">

                  <div class="credit-summary-icon">
                    <v-icon icon="mdi-cash-arrow-right" />
                  </div>

                  <span>Solicitado</span>

                  <strong>
                    {{ money(limiteSeleccionado.monto_solicitado ?? 0) }}
                  </strong>

                </div>

                <div class="credit-summary-item aprobado">

                  <div class="credit-summary-icon">
                    <v-icon icon="mdi-check-circle-outline" />
                  </div>

                  <span>Aprobado</span>

                  <strong>
                    {{ money(limiteSeleccionado.monto_aprobado ?? 0) }}
                  </strong>

                </div>

                <div class="credit-summary-item disponible">

                  <div class="credit-summary-icon">
                    <v-icon icon="mdi-wallet-outline" />
                  </div>

                  <span>Disponible</span>

                  <strong>
                    {{ money(limiteSeleccionado.monto_disponible ?? 0) }}
                  </strong>

                </div>

                <div class="credit-summary-item utilizado">

                  <div class="credit-summary-icon">
                    <v-icon icon="mdi-cart-arrow-down" />
                  </div>

                  <span>Utilizado</span>

                  <strong>
                    {{ money(limiteSeleccionado.monto_utilizado ?? 0) }}
                  </strong>

                </div>

              </div>

              <div class="detalle-grid limite-grid">

                <div class="detalle-box">
                  <span>Forma de pago aprobada</span>

                  <strong>
                    {{ limiteSeleccionado.forma_pago_aprobado ?? '—' }}
                  </strong>
                </div>

                <div class="detalle-box">
                  <span>Aplica sin prima</span>

                  <strong>
                    {{
                      booleanLabel(
                          limiteSeleccionado.aplica_sin_prima
                      )
                    }}
                  </strong>
                </div>

                <div class="detalle-box">
                  <span>Rating aprobado</span>

                  <strong>
                    {{
                      Number(
                          limiteSeleccionado.rating_aprobado
                          ?? 0
                      ).toFixed(1)
                    }}
                  </strong>
                </div>

                <div class="detalle-box">
                  <span>Límite actual</span>

                  <strong>
                    {{
                      booleanLabel(
                          limiteSeleccionado.es_actual
                      )
                    }}
                  </strong>
                </div>

                <div class="detalle-box">
                  <span>Fecha de aprobación</span>

                  <strong>
                    {{
                      formatDate(
                          limiteSeleccionado.fecha_aprobacion
                      )
                    }}
                  </strong>
                </div>

                <div class="detalle-box">
                  <span>Fecha de vencimiento</span>

                  <strong>
                    {{
                      formatDate(
                          limiteSeleccionado.fecha_vencimiento
                      )
                    }}
                  </strong>
                </div>

                <div class="detalle-box">
                  <span>Precalificación vinculada</span>

                  <strong>
                    #{{ limiteSeleccionado.precalificacion_id ?? '—' }}
                  </strong>
                </div>

                <div class="detalle-box">
                  <span>Registrado por usuario</span>

                  <strong>
                    #{{ limiteSeleccionado.user_id ?? '—' }}
                  </strong>
                </div>

              </div>

              <!-- USO DEL LÍMITE -->
              <div class="uso-credito">

                <div class="uso-credito-head">

                  <div>

                    <span>
                      Uso del límite
                    </span>

                    <strong>
                      {{ porcentajeUsoLimite }}%
                    </strong>

                  </div>

                  <div class="uso-credito-text">
                    {{
                      money(
                          limiteSeleccionado.monto_utilizado
                          ?? 0
                      )
                    }}
                    de
                    {{
                      money(
                          limiteSeleccionado.monto_aprobado
                          ?? 0
                      )
                    }}
                  </div>

                </div>

                <v-progress-linear
                    :model-value="porcentajeUsoLimite"
                    height="10"
                    rounded
                    color="primary"
                    bg-color="grey-lighten-3"
                />

              </div>

              <div
                  v-if="limiteSeleccionado.observacion"
                  class="detalle-comment"
              >
                <div class="detalle-comment-label">
                  Observación del límite
                </div>

                <div class="detalle-comment-text">
                  {{ limiteSeleccionado.observacion }}
                </div>
              </div>

            </template>

            <!-- NO EXISTE -->
            <div
                v-else
                class="limite-empty"
            >
              <div class="limite-empty-icon">
                <v-icon
                    icon="mdi-link-variant-off"
                    size="32"
                />
              </div>

              <div>

                <div class="limite-empty-title">
                  Sin límite vinculado
                </div>

                <div class="limite-empty-text">
                  Esta precalificación no tiene un límite de crédito asociado.
                </div>

              </div>

            </div>

          </section>

        </v-card-text>

        <v-divider />

        <v-card-actions class="detalle-modal-actions">

          <v-spacer />

          <v-btn
              color="primary"
              variant="flat"
              rounded="xl"
              class="text-none font-weight-bold"
              prepend-icon="mdi-close"
              @click="cerrarDetalle"
          >
            Cerrar
          </v-btn>

        </v-card-actions>

      </v-card>
    </v-dialog>

    <!-- ============================================================
         MODAL NUEVA PRECALIFICACIÓN
    ============================================================ -->

    <v-dialog
        v-model="dialog"
        :fullscreen="mobile"
        max-width="860"
        scrollable
        persistent
    >
      <v-card class="rounded-xl modal-card">

        <!-- ==========================================================
             MODO FIRMA
        =========================================================== -->

        <div
            v-if="firmaExpandida"
            class="signature-mode"
        >

          <!-- HEADER -->
          <header class="signature-mode-header">

            <div>

              <div class="signature-mode-kicker">
                Firma del cliente
              </div>

              <div class="signature-mode-title">
                Capturar firma
              </div>

              <div class="signature-mode-client">
                {{ nombreCliente }}
              </div>

            </div>

            <v-btn
                icon="mdi-close"
                variant="text"
                @click="cancelarCapturaFirma"
            />

          </header>

          <v-divider />

          <!-- INSTRUCCIÓN -->
          <div class="signature-mode-info">

            <v-icon
                icon="mdi-information-outline"
                size="20"
            />

            <span>
              Firma dentro del espacio disponible utilizando el dedo,
              lápiz táctil o mouse.
            </span>

          </div>

          <!-- CANVAS -->
          <div class="signature-mode-canvas-wrap">

            <canvas
                ref="canvasFirma"
                class="signature-mode-canvas"
            />

          </div>

          <!-- BOTONES -->
          <footer class="signature-mode-actions">

            <v-btn
                color="warning"
                variant="tonal"
                rounded="xl"
                class="text-none font-weight-bold"
                prepend-icon="mdi-eraser"
                @click="limpiarFirma"
            >
              Limpiar
            </v-btn>

            <v-spacer class="signature-spacer" />

            <v-btn
                variant="text"
                rounded="xl"
                class="text-none"
                @click="cancelarCapturaFirma"
            >
              Cancelar
            </v-btn>

            <v-btn
                color="primary"
                variant="flat"
                rounded="xl"
                class="text-none font-weight-bold"
                prepend-icon="mdi-check"
                @click="confirmarFirma"
            >
              Usar firma
            </v-btn>

          </footer>

        </div>

        <!-- ==========================================================
             CONTENIDO NORMAL DEL MODAL
        =========================================================== -->

        <template v-else>

          <v-card-title class="modal-header">

            <div>

              <div class="text-subtitle-1 font-weight-black">
                Nueva precalificación
              </div>

              <div class="text-caption text-medium-emphasis">
                Cliente: {{ nombreCliente }}
              </div>

            </div>

            <v-btn
                icon
                variant="text"
                @click="cerrarDialog"
            >
              <v-icon icon="mdi-close" />
            </v-btn>

          </v-card-title>

          <v-divider />

          <!-- PASOS -->
          <div class="steps-bar">

            <div
                v-for="numero in 3"
                :key="numero"
                class="step-dot-wrap"
            >

              <div
                  class="step-dot"
                  :class="{
                    active: paso === numero,
                    completed: paso > numero
                  }"
              >
                <v-icon
                    v-if="paso > numero"
                    icon="mdi-check"
                    size="16"
                />

                <span v-else>
                  {{ numero }}
                </span>
              </div>

              <span
                  class="step-label"
                  :class="{
                    active: paso === numero
                  }"
              >
                {{
                  numero === 1
                      ? 'Cliente'
                      : numero === 2
                          ? 'Precalificación'
                          : 'Firma'
                }}
              </span>

            </div>

          </div>

          <v-divider />

          <v-card-text class="modal-body">

            <v-window v-model="paso">

              <!-- ====================================================
                   PASO 1
              ===================================================== -->

              <v-window-item :value="1">

                <div class="step-title">
                  <v-icon icon="mdi-account-outline" />

                  Datos del cliente
                </div>

                <v-row dense>

                  <v-col
                      cols="12"
                      sm="6"
                      md="4"
                  >
                    <v-text-field
                        v-model="form.identidad"
                        label="Identidad"
                        variant="outlined"
                        density="comfortable"
                        disabled
                    />
                  </v-col>

                  <v-col
                      cols="12"
                      sm="6"
                      md="4"
                  >
                    <v-text-field
                        v-model="form.nombres"
                        label="Nombres"
                        variant="outlined"
                        density="comfortable"
                        disabled
                    />
                  </v-col>

                  <v-col
                      cols="12"
                      sm="6"
                      md="4"
                  >
                    <v-text-field
                        v-model="form.apellidos"
                        label="Apellidos"
                        variant="outlined"
                        density="comfortable"
                        disabled
                    />
                  </v-col>

                </v-row>

              </v-window-item>

              <!-- ====================================================
                   PASO 2
              ===================================================== -->

              <v-window-item :value="2">

                <div class="step-title">
                  <v-icon icon="mdi-credit-card-outline" />

                  Datos de la precalificación
                </div>

                <v-alert
                    v-if="origenActual === 'carrito'"
                    type="warning"
                    variant="tonal"
                    rounded="lg"
                    class="mb-4"
                >
                  Esta precalificación viene desde un carrito.
                  El monto solicitado y la prima vienen del plan seleccionado.
                </v-alert>

                <v-row dense>

                  <v-col
                      cols="12"
                      md="6"
                  >
                    <v-text-field
                        v-model="form.modelo"
                        label="Modelo del artículo"
                        variant="outlined"
                        density="comfortable"
                        disabled
                    />
                  </v-col>

                  <v-col
                      cols="12"
                      md="6"
                  >
                    <v-text-field
                        v-model="form.nombre_articulo"
                        label="Nombre del artículo"
                        variant="outlined"
                        density="comfortable"
                        disabled
                    />
                  </v-col>

                  <v-col
                      cols="12"
                      sm="6"
                      md="4"
                  >
                    <v-text-field
                        v-model="form.limite_solicitado"
                        label="Monto solicitado"
                        type="number"
                        prefix="L"
                        variant="outlined"
                        density="comfortable"
                        :disabled="origenActual === 'carrito'"
                    />
                  </v-col>

                  <v-col
                      cols="12"
                      sm="6"
                      md="4"
                  >
                    <v-text-field
                        v-model="form.prima"
                        label="Prima"
                        type="number"
                        prefix="L"
                        variant="outlined"
                        density="comfortable"
                        :disabled="origenActual === 'carrito'"
                    />
                  </v-col>

                  <v-col
                      cols="12"
                      sm="6"
                      md="4"
                  >
                    <v-select
                        v-model="form.fecha_abono_solicitado"
                        label="Frecuencia solicitada"
                        :items="[
                          'MENSUAL',
                          'QUINCENAL',
                          'SEMANAL'
                        ]"
                        variant="outlined"
                        density="comfortable"
                    />
                  </v-col>

                  <v-col
                      cols="12"
                      sm="6"
                      md="4"
                  >
                    <v-select
                        v-model="form.sin_prima_solicitado"
                        label="¿Aplicar sin prima?"
                        :items="[
                          {
                            title: 'Sí',
                            value: 1
                          },
                          {
                            title: 'No',
                            value: 0
                          }
                        ]"
                        variant="outlined"
                        density="comfortable"
                    />
                  </v-col>

                </v-row>

              </v-window-item>

              <!-- ====================================================
                   PASO 3
              ===================================================== -->

              <v-window-item :value="3">

                <div class="step-title">
                  <v-icon icon="mdi-file-sign" />

                  Autorización y firma
                </div>

                <v-alert
                    type="info"
                    variant="tonal"
                    rounded="lg"
                    class="mb-4"
                >
                  El cliente autoriza a Surtidora Laínez a revisar
                  su información, validar datos y consultar referencias
                  para evaluar esta precalificación.
                </v-alert>

                <div class="checkboxes-wrap">

                  <v-checkbox
                      v-model="form.terminos_condiciones"
                      label="El cliente acepta los términos y condiciones"
                      color="primary"
                      hide-details
                  />

                  <v-checkbox
                      v-model="form.consulta_buro_credito"
                      label="El cliente autoriza consulta de buró de crédito"
                      color="primary"
                      hide-details
                  />

                  <v-checkbox
                      v-model="form.sdc_sin_firma"
                      label="SDC sin firma física"
                      color="primary"
                      hide-details
                  />

                </div>

                <!-- ================================================
                     CAPTURA DE FIRMA
                ================================================= -->

                <div
                    class="firma-capture-card"
                    :class="{
                      capturada: !!firmaDataUrl
                    }"
                >

                  <div class="firma-capture-icon">
                    <v-icon
                        :icon="
                          firmaDataUrl
                              ? 'mdi-check-circle-outline'
                              : 'mdi-signature-freehand'
                        "
                        size="28"
                    />
                  </div>

                  <div class="firma-capture-info">

                    <div class="firma-capture-title">
                      {{
                        firmaDataUrl
                            ? 'Firma capturada'
                            : 'Firma del cliente'
                      }}
                    </div>

                    <div class="firma-capture-subtitle">
                      {{
                        firmaDataUrl
                            ? 'La firma está lista para registrar la precalificación.'
                            : 'Presiona Capturar firma para abrir el espacio de firma.'
                      }}
                    </div>

                  </div>

                  <v-btn
                      :color="
                        firmaDataUrl
                            ? 'success'
                            : 'primary'
                      "
                      variant="tonal"
                      rounded="xl"
                      class="text-none font-weight-bold firma-capture-btn"
                      :prepend-icon="
                        firmaDataUrl
                            ? 'mdi-pencil-outline'
                            : 'mdi-signature-freehand'
                      "
                      @click="abrirCapturaFirma"
                  >
                    {{
                      firmaDataUrl
                          ? 'Editar firma'
                          : 'Capturar firma'
                    }}
                  </v-btn>

                </div>

              </v-window-item>

            </v-window>

          </v-card-text>

          <v-divider />

          <!-- ========================================================
               ACCIONES
          ========================================================= -->

          <v-card-actions class="modal-actions">

            <!-- PASOS 1 / 2 -->
            <template v-if="paso < 3">

              <v-btn
                  v-if="paso > 1"
                  variant="text"
                  class="text-none"
                  :disabled="loading"
                  @click="pasoAnterior"
              >
                Atrás
              </v-btn>

              <v-spacer />

              <v-btn
                  color="primary"
                  variant="flat"
                  rounded="xl"
                  class="text-none font-weight-bold"
                  append-icon="mdi-arrow-right"
                  @click="siguientePaso"
              >
                Siguiente
              </v-btn>

            </template>

            <!-- PASO FINAL -->
            <div
                v-else
                class="final-actions"
            >

              <!-- 1 -->
              <v-btn
                  color="warning"
                  variant="flat"
                  rounded="xl"
                  class="text-none font-weight-bold final-action-btn sin-firma-btn"
                  prepend-icon="mdi-file-document-outline"
                  :loading="loading"
                  :disabled="loading"
                  @click="guardarPrecalificacion('PENDIENTE_FIRMA')"
              >
                Registrar sin firma
              </v-btn>

              <!-- 2 -->
              <v-btn
                  color="primary"
                  variant="flat"
                  rounded="xl"
                  class="text-none font-weight-bold final-action-btn"
                  prepend-icon="mdi-signature-freehand"
                  :loading="loading"
                  :disabled="loading"
                  @click="guardarPrecalificacion('FIRMADA')"
              >
                Registrar con firma
              </v-btn>

              <!-- 3 -->
              <v-btn
                  variant="text"
                  rounded="xl"
                  class="text-none final-action-btn atras-final-btn"
                  :disabled="loading"
                  prepend-icon="mdi-arrow-left"
                  @click="pasoAnterior"
              >
                Atrás
              </v-btn>

            </div>

          </v-card-actions>

        </template>

      </v-card>
    </v-dialog>

  </div>
</template>

<script setup lang="ts">

import SignaturePad from 'signature_pad'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
} from 'vue'

import {
  useDisplay,
} from 'vuetify'

import {
  useUiStore,
} from '~/store/ui'

import {
  PrecalificacionesService,
} from '~/services/ventas/precalificaciones.service'

/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const props = withDefaults(
    defineProps<{
      cliente: any | null

      origen?:
          | 'perfil'
          | 'carrito'

      carritoId?:
          | number
          | string
          | null

      montoCredito?:
          | number
          | string
          | null

      prima?:
          | number
          | string
          | null

      modeloArticulo?:
          | string
          | null

      nombreArticulo?:
          | string
          | null

      soloModal?: boolean
    }>(),
    {
      origen: 'perfil',
      carritoId: null,
      montoCredito: null,
      prima: null,
      modeloArticulo: '',
      nombreArticulo: '',
      soloModal: false,
    }
)

/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits<{
  (
      e: 'actualizado'
  ): void
}>()

/*
|--------------------------------------------------------------------------
| DEPENDENCIAS
|--------------------------------------------------------------------------
*/

const usePrecalificaciones =
    PrecalificacionesService()

const display =
    useDisplay()

const mobile =
    computed(
        () =>
            display.smAndDown.value
    )

const ui =
    useUiStore()

/*
|--------------------------------------------------------------------------
| MODALES
|--------------------------------------------------------------------------
*/

const dialog =
    ref(false)

const dialogDetalle =
    ref(false)

const precalificacionSeleccionada =
    ref<any | null>(
        null
    )

const limiteSeleccionado =
    computed(() => {
      return (
          precalificacionSeleccionada
              .value
              ?.limite_credito
          ?? null
      )
    })

/*
|--------------------------------------------------------------------------
| PASOS / LOADING
|--------------------------------------------------------------------------
*/

const paso =
    ref(1)

const loading =
    ref(false)

/*
|--------------------------------------------------------------------------
| ARCHIVOS / FIRMA
|--------------------------------------------------------------------------
*/

const archivoIdentidad =
    ref<
        File[] |
        File |
        null
    >(null)

const canvasFirma =
    ref<HTMLCanvasElement | null>(
        null
    )

const signaturePad =
    ref<SignaturePad | null>(
        null
    )

/*
 * Firma confirmada.
 *
 * Guardamos el DataURL porque al cerrar
 * el modo pantalla completa el canvas deja
 * de existir temporalmente.
 */
const firmaDataUrl =
    ref<string>('')

/*
 * true:
 * todo el modal se convierte en zona de firma.
 */
const firmaExpandida =
    ref(false)

/*
|--------------------------------------------------------------------------
| ORIGEN
|--------------------------------------------------------------------------
*/

const origenActual =
    ref<
        'perfil' |
        'carrito'
    >(
        props.origen
    )

const carritoIdActual =
    ref<
        number |
        string |
        null
    >(
        props.carritoId
    )

/*
|--------------------------------------------------------------------------
| PRECALIFICACIONES
|--------------------------------------------------------------------------
*/

const precalificaciones =
    computed<any[]>(() => {

      return Array.isArray(
          props.cliente
              ?.precalificacions
      )
          ? props.cliente
              .precalificacions
          : []
    })

const precalificacionesOrdenadas =
    computed(() => {
      return [
        ...precalificaciones.value,
      ].sort(
          (
              a: any,
              b: any
          ) => {
            return (
                Number(
                    b?.id || 0
                ) -
                Number(
                    a?.id || 0
                )
            )
          }
      )
    })

const totalAprobadas =
    computed(() => {
      return precalificaciones.value
          .filter(
              (pre: any) =>
                  Number(
                      pre
                          ?.estado_precalificacion_id
                      ?? 0
                  ) === 3
          )
          .length
    })

const totalPendientes =
    computed(() => {
      return precalificaciones.value
          .filter(
              (pre: any) =>
                  Number(
                      pre
                          ?.estado_precalificacion_id
                      ?? 0
                  ) === 1
          )
          .length
    })

const totalConLimite =
    computed(() => {
      return precalificaciones.value
          .filter(
              (pre: any) =>
                  !!pre
                      ?.limite_credito
          )
          .length
    })

/*
|--------------------------------------------------------------------------
| CLIENTE
|--------------------------------------------------------------------------
*/

const nombreCliente =
    computed(() => {
      return [
        props.cliente?.nombres,
        props.cliente?.apellidos,
      ]
          .filter(Boolean)
          .join(' ')
          .trim()
    })

/*
|--------------------------------------------------------------------------
| USO DEL LÍMITE
|--------------------------------------------------------------------------
*/

const porcentajeUsoLimite =
    computed(() => {

      const limite =
          limiteSeleccionado.value

      if (!limite) {
        return 0
      }

      const aprobado =
          Number(
              limite.monto_aprobado
              ?? 0
          )

      const utilizado =
          Number(
              limite.monto_utilizado
              ?? 0
          )

      if (
          aprobado <= 0
      ) {
        return 0
      }

      return Math.min(
          100,
          Math.max(
              0,
              Math.round(
                  (
                      utilizado /
                      aprobado
                  ) *
                  100
              )
          )
      )
    })

/*
|--------------------------------------------------------------------------
| FORM
|--------------------------------------------------------------------------
*/

const form =
    ref<any>({
      identidad: '',
      nombres: '',
      apellidos: '',

      fecha_nacimiento: '',
      email: '',

      nacionalidad:
          'HONDUREÑA',

      trabaja: 0,

      lugar_trabajo: '',

      salario: 0,

      is_casa: 0,

      modelo: '',

      nombre_articulo: '',

      limite_solicitado: '',

      prima: 0,

      fecha_abono_solicitado:
          'MENSUAL',

      sin_prima_solicitado:
          0,

      telefono: '',

      terminos_condiciones:
          false,

      consulta_buro_credito:
          false,

      sdc_sin_firma:
          false,
    })

/*
|--------------------------------------------------------------------------
| DETALLE
|--------------------------------------------------------------------------
*/

function abrirDetalle(
    pre: any
) {
  precalificacionSeleccionada
      .value =
      pre

  dialogDetalle.value =
      true
}

function cerrarDetalle() {
  dialogDetalle.value =
      false

  precalificacionSeleccionada
      .value =
      null
}

/*
|--------------------------------------------------------------------------
| ESTADOS
|--------------------------------------------------------------------------
*/

function estadoInfo(
    pre: any
) {
  const estado =
      Number(
          pre
              ?.estado_precalificacion_id
          ?? 0
      )

  if (
      estado === 3
  ) {
    return {
      text:
          'APROBADA',

      color:
          'success',

      icon:
          'mdi-check-circle-outline',
    }
  }

  if (
      estado === 1
  ) {
    return {
      text:
          'PENDIENTE',

      color:
          'warning',

      icon:
          'mdi-clock-outline',
    }
  }

  return {
    text:
        estado > 0
            ? `ESTADO ${estado}`
            : 'SIN ESTADO',

    color:
        'grey',

    icon:
        'mdi-help-circle-outline',
  }
}

function colorEstadoLimite(
    estado: any
) {
  const valor =
      String(
          estado ?? ''
      )
          .trim()
          .toUpperCase()

  if (
      valor === 'ACTIVO'
  ) {
    return 'success'
  }

  if (
      valor === 'INACTIVO'
  ) {
    return 'grey'
  }

  if (
      valor === 'VENCIDO'
  ) {
    return 'error'
  }

  return 'primary'
}

/*
|--------------------------------------------------------------------------
| FORMA PAGO
|--------------------------------------------------------------------------
*/

function formaPagoPre(
    pre: any
) {
  return (
      pre
          ?.limite_credito
          ?.forma_pago_aprobado

      ?? pre
          ?.forma_pago_aprobado

      ?? pre
          ?.forma_pago_solicitado

      ?? '—'
  )
}

/*
|--------------------------------------------------------------------------
| BOOLEAN
|--------------------------------------------------------------------------
*/

function booleanLabel(
    value: any
) {

  if (
      value === null ||
      value === undefined ||
      value === ''
  ) {
    return '—'
  }

  if (
      value === true ||
      Number(value) === 1
  ) {
    return 'Sí'
  }

  if (
      value === false ||
      Number(value) === 0
  ) {
    return 'No'
  }

  return '—'
}

/*
|--------------------------------------------------------------------------
| NUEVA PRECALIFICACIÓN
|--------------------------------------------------------------------------
*/

async function abrirNuevaPrecalificacion(
    data?: any
) {

  resetForm()

  cargarDatosCliente()

  origenActual.value =
      data?.origen
      ?? props.origen
      ?? 'perfil'

  carritoIdActual.value =
      data?.carrito_id
      ?? props.carritoId
      ?? null

  form.value.modelo =
      data?.modelo_articulo
      ?? props.modeloArticulo
      ?? ''

  form.value.nombre_articulo =
      data?.nombre_articulo
      ?? props.nombreArticulo
      ?? ''

  form.value.limite_solicitado =
      data?.monto_solicitado
      ?? data?.monto_credito
      ?? props.montoCredito
      ?? ''

  form.value.prima =
      data?.prima
      ?? props.prima
      ?? 0

  form.value
      .fecha_abono_solicitado =
      data
          ?.frecuencia_solicitada
      ?? 'MENSUAL'

  paso.value =
      1

  dialog.value =
      true

  await nextTick()
}

/*
|--------------------------------------------------------------------------
| RESET
|--------------------------------------------------------------------------
*/

function resetForm() {

  archivoIdentidad.value =
      null

  destruirFirma()

  firmaDataUrl.value =
      ''

  firmaExpandida.value =
      false

  form.value = {

    identidad: '',

    nombres: '',

    apellidos: '',

    fecha_nacimiento: '',

    email: '',

    nacionalidad:
        'HONDUREÑA',

    trabaja: 0,

    lugar_trabajo: '',

    salario: 0,

    is_casa: 0,

    modelo: '',

    nombre_articulo: '',

    limite_solicitado: '',

    prima: 0,

    fecha_abono_solicitado:
        'MENSUAL',

    sin_prima_solicitado:
        0,

    telefono: '',

    terminos_condiciones:
        false,

    consulta_buro_credito:
        false,

    sdc_sin_firma:
        false,
  }
}

/*
|--------------------------------------------------------------------------
| CLIENTE
|--------------------------------------------------------------------------
*/

function cargarDatosCliente() {

  form.value.identidad =
      props.cliente
          ?.identidad
      ?? ''

  form.value.nombres =
      props.cliente
          ?.nombres
      ?? ''

  form.value.apellidos =
      props.cliente
          ?.apellidos
      ?? ''

  form.value.fecha_nacimiento =
      props.cliente
          ?.fecha_nacimiento
      ?? ''

  form.value.email =
      props.cliente
          ?.email
      ?? ''

  form.value.nacionalidad =
      props.cliente
          ?.nacionalidad
      ?? 'HONDUREÑA'

  form.value.trabaja =
      props.cliente
          ?.is_trabaja
      ?? 0

  form.value.lugar_trabajo =
      props.cliente
          ?.empresa_trabaja
      ?? ''

  form.value.salario =
      props.cliente
          ?.salario
      ?? 0

  form.value.is_casa =
      props.cliente
          ?.is_casa
      ?? 0

  form.value.telefono =
      props.cliente
          ?.telefono
      ?? ''
}

/*
|--------------------------------------------------------------------------
| NAVEGACIÓN
|--------------------------------------------------------------------------
*/

function cerrarDialog() {

  dialog.value =
      false

  destruirFirma()

  firmaDataUrl.value =
      ''

  firmaExpandida.value =
      false
}

function siguientePaso() {

  if (
      paso.value === 2 &&
      !form.value
          .limite_solicitado
  ) {

    ui.notify(
        'Debes colocar el monto solicitado',
        'error'
    )

    return
  }

  if (
      paso.value < 3
  ) {
    paso.value++
  }
}

function pasoAnterior() {

  if (
      paso.value > 1
  ) {
    paso.value--
  }
}

/*
|--------------------------------------------------------------------------
| FIRMA
|--------------------------------------------------------------------------
*/

/*
 * Abre el modal completo como
 * espacio para firmar.
 */
async function abrirCapturaFirma() {

  firmaExpandida.value =
      true

  await nextTick()

  iniciarFirma()
}

/*
 * Inicializa SignaturePad.
 */
function iniciarFirma() {

  if (
      !canvasFirma.value
  ) {
    return
  }

  /*
   * Eliminar instancia anterior.
   */
  if (
      signaturePad.value
  ) {

    try {
      signaturePad.value.off()
    } catch (e) {
      // nada
    }

    signaturePad.value =
        null
  }

  const canvas =
      canvasFirma.value

  const ratio =
      Math.max(
          window.devicePixelRatio
          || 1,
          1
      )

  const rect =
      canvas
          .getBoundingClientRect()

  /*
   * La transición del dialog puede provocar
   * temporalmente ancho/alto = 0.
   */
  if (
      rect.width <= 0 ||
      rect.height <= 0
  ) {

    setTimeout(
        () => {
          iniciarFirma()
        },
        80
    )

    return
  }

  canvas.width =
      Math.floor(
          rect.width *
          ratio
      )

  canvas.height =
      Math.floor(
          rect.height *
          ratio
      )

  const context =
      canvas.getContext(
          '2d'
      )

  if (
      context
  ) {

    context.setTransform(
        ratio,
        0,
        0,
        ratio,
        0,
        0
    )
  }

  signaturePad.value =
      new SignaturePad(
          canvas,
          {
            backgroundColor:
                'rgb(255,255,255)',

            minWidth:
                0.8,

            maxWidth:
                2.5,
          }
      )

  /*
   * Si ya existía firma, cargarla.
   */
  if (
      firmaDataUrl.value
  ) {

    signaturePad.value
        .fromDataURL(
            firmaDataUrl.value
        )
        .catch(
            () => {
              // nada
            }
        )
  }
}

/*
 * Limpiar canvas actual.
 */
function limpiarFirma() {

  signaturePad.value
      ?.clear()
}

/*
 * Confirmar firma.
 */
function confirmarFirma() {

  if (
      !signaturePad.value ||
      signaturePad.value.isEmpty()
  ) {

    ui.notify(
        'El cliente debe realizar la firma antes de continuar',
        'error'
    )

    return
  }

  firmaDataUrl.value =
      signaturePad.value
          .toDataURL(
              'image/png'
          )

  firmaExpandida.value =
      false

  destruirFirma()

  ui.notify(
      'Firma capturada correctamente',
      'success'
  )
}

/*
 * Cancelar no elimina la firma previamente
 * confirmada.
 */
function cancelarCapturaFirma() {

  firmaExpandida.value =
      false

  destruirFirma()
}

/*
 * Destruir SignaturePad.
 */
function destruirFirma() {

  if (
      signaturePad.value
  ) {

    try {
      signaturePad.value.off()
    } catch (e) {
      // nada
    }
  }

  signaturePad.value =
      null
}

/*
|--------------------------------------------------------------------------
| GUARDAR
|--------------------------------------------------------------------------
*/

async function guardarPrecalificacion(
    tipo:
        | 'FIRMADA'
        | 'PENDIENTE_FIRMA'
) {

  /*
   * Siempre requiere términos.
   */
  if (
      !form.value
          .terminos_condiciones
  ) {

    ui.notify(
        'El cliente debe aceptar los términos y condiciones',
        'error'
    )

    return
  }

  /*
   * Siempre requiere autorización.
   */
  if (
      !form.value
          .consulta_buro_credito
  ) {

    ui.notify(
        'El cliente debe autorizar consulta de buró de crédito',
        'error'
    )

    return
  }

  /*
   * Solo Registrar CON FIRMA
   * requiere firma capturada.
   */
  if (
      tipo === 'FIRMADA' &&
      !firmaDataUrl.value
  ) {

    ui.notify(
        'Debes capturar la firma del cliente antes de registrar con firma',
        'error'
    )

    return
  }

  try {

    loading.value =
        true

    const data =
        new FormData()

    /*
     * Campos del formulario.
     */
    Object
        .keys(
            form.value
        )
        .forEach(
            (
                key: any
            ) => {

              /*
               * Si se registra sin firma,
               * enviamos sdc_sin_firma = 1.
               */
              if (
                  key ===
                  'sdc_sin_firma'
              ) {

                data.append(
                    key,
                    tipo ===
                    'PENDIENTE_FIRMA'
                        ? '1'
                        : form.value[key]
                            ? '1'
                            : '0'
                )

                return
              }

              /*
               * Booleanos convertidos a 1/0.
               */
              if (
                  typeof form.value[key]
                  === 'boolean'
              ) {

                data.append(
                    key,
                    form.value[key]
                        ? '1'
                        : '0'
                )

                return
              }

              data.append(
                  key,
                  form.value[key]
                  ?? ''
              )
            }
        )

    data.append(
        'cliente_slug',
        props.cliente
            ?.slug
        ?? ''
    )

    data.append(
        'origen',
        origenActual.value
    )

    data.append(
        'carrito_id',
        carritoIdActual.value
            ? String(
                carritoIdActual.value
            )
            : ''
    )

    data.append(
        'monto_solicitado',
        String(
            form.value
                .limite_solicitado
            ?? 0
        )
    )

    /*
     * No cambiamos los nombres que
     * espera el backend.
     */
    data.append(
        'tipo',
        String(
            tipo
        )
    )

    /*
     * Firma solamente cuando se
     * registra CON FIRMA.
     */
    if (
        tipo === 'FIRMADA' &&
        firmaDataUrl.value
    ) {

      data.append(
          'firma',
          firmaDataUrl.value
      )
    }

    const archivo =
        Array.isArray(
            archivoIdentidad.value
        )
            ? archivoIdentidad
                .value[0]
            : archivoIdentidad
                .value

    if (
        archivo
    ) {

      data.append(
          'archivo_identidad',
          archivo
      )
    }

    await usePrecalificaciones
        .guardarPrecalificacion(
            data
        )

    ui.notify(
        tipo === 'FIRMADA'
            ? 'Precalificación registrada con firma correctamente'
            : 'Precalificación registrada sin firma correctamente',
        'success'
    )

    dialog.value =
        false

    destruirFirma()

    firmaDataUrl.value =
        ''

    firmaExpandida.value =
        false

    emit(
        'actualizado'
    )

  } catch (
      error
      ) {

    console.error(
        error
    )

    ui.notify(
        'No se pudo guardar la precalificación',
        'error'
    )

  } finally {

    loading.value =
        false
  }
}

/*
|--------------------------------------------------------------------------
| DINERO
|--------------------------------------------------------------------------
*/

function money(
    value: any
) {

  const numero =
      Number(
          value ?? 0
      )

  return new Intl
      .NumberFormat(
          'es-HN',
          {
            style:
                'currency',

            currency:
                'HNL',

            minimumFractionDigits:
                2,

            maximumFractionDigits:
                2,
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

/*
|--------------------------------------------------------------------------
| FECHAS
|--------------------------------------------------------------------------
*/

function formatDate(
    value: any
) {

  if (
      !value
  ) {
    return '—'
  }

  const date =
      new Date(
          value
      )

  if (
      Number.isNaN(
          date.getTime()
      )
  ) {
    return '—'
  }

  return date
      .toLocaleDateString(
          'es-HN',
          {
            day:
                '2-digit',

            month:
                '2-digit',

            year:
                'numeric',
          }
      )
}

function formatDateTime(
    value: any
) {

  if (
      !value
  ) {
    return 'Sin fecha'
  }

  const date =
      new Date(
          value
      )

  if (
      Number.isNaN(
          date.getTime()
      )
  ) {
    return 'Sin fecha'
  }

  return date
      .toLocaleString(
          'es-HN',
          {
            day:
                '2-digit',

            month:
                'short',

            year:
                'numeric',

            hour:
                '2-digit',

            minute:
                '2-digit',
          }
      )
}

/*
|--------------------------------------------------------------------------
| DESTROY
|--------------------------------------------------------------------------
*/

onBeforeUnmount(
    () => {

      destruirFirma()
    }
)

/*
|--------------------------------------------------------------------------
| EXPOSE
|--------------------------------------------------------------------------
*/

defineExpose({
  abrirNuevaPrecalificacion,
})

</script>

<style scoped>

/* ================================================================
   GENERAL
================================================================ */

.precalificaciones-wrap {
  width: 100%;
  min-width: 0;
}

.pre-card {
  width: 100%;
  overflow: hidden;

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/* ================================================================
   HEADER
================================================================ */

.pre-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 18px;

  padding:
      20px
      22px;
}

.pre-header-info {
  display: flex;
  align-items: center;

  gap: 13px;

  min-width: 0;
}

.pre-header-icon {
  width: 46px;
  height: 46px;

  flex:
      0
      0
      46px;

  border-radius: 15px;

  display: grid;
  place-items: center;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .10
      );
}

.pre-title {
  font-size: 18px;
  font-weight: 900;
}

.pre-subtitle {
  margin-top: 2px;

  font-size: 13px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );
}

/* ================================================================
   RESUMEN
================================================================ */

.pre-resumen {
  display: grid;

  grid-template-columns:
      repeat(
          4,
          minmax(
              0,
              1fr
          )
      );

  gap: 12px;

  padding:
      16px
      22px;

  background:
      rgba(
          var(--v-theme-surface-variant),
          .12
      );
}

.resumen-item {
  min-width: 0;

  display: flex;
  align-items: center;

  gap: 10px;

  padding: 12px;

  border-radius: 15px;

  background:
      rgb(
          var(--v-theme-surface)
      );

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.resumen-icon {
  width: 36px;
  height: 36px;

  flex:
      0
      0
      36px;

  border-radius: 12px;

  display: grid;
  place-items: center;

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

.resumen-icon.aprobado {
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

.resumen-icon.pendiente {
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

.resumen-icon.limite {
  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .10
      );
}

.resumen-item span {
  display: block;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );
}

.resumen-item strong {
  display: block;

  margin-top: 2px;

  font-size: 16px;
  font-weight: 900;

  white-space: nowrap;
}

/* ================================================================
   BODY
================================================================ */

.pre-body {
  padding:
      22px !important;
}

/* ================================================================
   EMPTY
================================================================ */

.empty-state {
  min-height: 260px;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  text-align: center;

  padding: 30px;
}

.empty-icon {
  width: 76px;
  height: 76px;

  border-radius: 24px;

  display: grid;
  place-items: center;

  margin-bottom: 14px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .09
      );
}

.empty-title {
  font-size: 18px;
  font-weight: 900;
}

.empty-subtitle {
  margin-top: 5px;

  max-width: 420px;

  font-size: 13px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );
}

/* ================================================================
   GRID
================================================================ */

.pre-grid {
  display: grid;

  grid-template-columns:
      repeat(
          3,
          minmax(
              0,
              1fr
          )
      );

  gap: 16px;
}

/* ================================================================
   ITEM
================================================================ */

.pre-item {
  min-width: 0;

  padding: 18px;

  border-radius: 20px;

  background:
      rgb(
          var(--v-theme-surface)
      );

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  transition:
      transform
      .18s
      ease,
      box-shadow
      .18s
      ease,
      border-color
      .18s
      ease;
}

.pre-item:hover {
  transform:
      translateY(
          -2px
      );

  border-color:
      rgba(
          var(--v-theme-primary),
          .32
      );

  box-shadow:
      0
      10px
      28px
      rgba(
          15,
          23,
          42,
          .07
      );
}

.pre-item-head {
  display: flex;

  align-items:
      flex-start;

  justify-content:
      space-between;

  gap: 12px;
}

.pre-item-code {
  display: flex;
  align-items: center;

  gap: 10px;

  min-width: 0;
}

.code-content {
  min-width: 0;
}

.code-icon {
  width: 36px;
  height: 36px;

  flex:
      0
      0
      36px;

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
          .08
      );
}

.code-label {
  font-size: 10px;

  text-transform:
      uppercase;

  letter-spacing:
      .05em;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

.code-value {
  margin-top: 2px;

  font-size: 14px;
  font-weight: 900;

  overflow-wrap:
      anywhere;
}

.pre-date {
  display: flex;
  align-items: center;

  gap: 6px;

  margin-top: 10px;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );
}

/* ================================================================
   MONTOS
================================================================ */

.money-grid {
  display: grid;

  grid-template-columns:
      repeat(
          2,
          minmax(
              0,
              1fr
          )
      );

  gap: 10px;
}

.money-box {
  min-width: 0;

  padding: 12px;

  border-radius: 14px;

  background:
      rgba(
          var(--v-theme-surface-variant),
          .25
      );
}

.money-box.aprobado {
  background:
      rgba(
          var(--v-theme-success),
          .08
      );
}

.money-box span {
  display: block;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .52
      );
}

.money-box strong {
  display: block;

  margin-top: 4px;

  font-size: 15px;

  font-weight: 900;

  overflow-wrap:
      anywhere;
}

/* ================================================================
   LÍMITE VINCULADO
================================================================ */

.limite-vinculado {
  width: 100%;

  margin-top: 14px;

  padding: 12px;

  display: flex;
  align-items: center;

  gap: 11px;

  border: 0;

  border-radius: 15px;

  cursor: pointer;

  text-align: left;

  font-family: inherit;

  color:
      rgb(
          var(--v-theme-on-surface)
      );

  background:
      rgba(
          var(--v-theme-success),
          .075
      );

  border:
      1px solid
      rgba(
          var(--v-theme-success),
          .20
      );

  transition:
      background
      .18s
      ease,
      transform
      .18s
      ease;
}

.limite-vinculado:hover {
  background:
      rgba(
          var(--v-theme-success),
          .12
      );

  transform:
      translateY(
          -1px
      );
}

.limite-vinculado-icon {
  width: 38px;
  height: 38px;

  flex:
      0
      0
      38px;

  display: grid;
  place-items: center;

  border-radius: 12px;

  color:
      rgb(
          var(--v-theme-success)
      );

  background:
      rgba(
          var(--v-theme-success),
          .12
      );
}

.limite-vinculado-info {
  min-width: 0;
  flex: 1;
}

.limite-vinculado-title {
  font-size: 12px;
  font-weight: 900;
}

.limite-vinculado-subtitle {
  margin-top: 2px;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .58
      );
}

.limite-vinculado-arrow {
  flex:
      0
      0
      auto;

  color:
      rgba(
          var(--v-theme-on-surface),
          .4
      );
}

.sin-limite {
  margin-top: 14px;

  padding:
      10px
      12px;

  display: flex;
  align-items: center;

  gap: 7px;

  border-radius: 13px;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );

  background:
      rgba(
          var(--v-theme-surface-variant),
          .16
      );
}

/* ================================================================
   DETALLES
================================================================ */

.details-list {
  margin-top: 14px;
}

.detail-row {
  display: flex;

  justify-content:
      space-between;

  align-items:
      center;

  gap: 12px;

  min-height: 37px;

  padding:
      7px
      0;

  border-bottom:
      1px dashed
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.detail-label {
  display: flex;
  align-items: center;

  gap: 7px;

  min-width: 0;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );
}

.detail-value {
  flex:
      0
      0
      auto;

  max-width: 55%;

  text-align: right;

  font-size: 12px;
  font-weight: 800;

  overflow-wrap:
      anywhere;
}

/* ================================================================
   COMENTARIO
================================================================ */

.pre-comment {
  margin-top: 14px;

  padding:
      11px
      12px;

  border-radius: 13px;

  background:
      rgba(
          var(--v-theme-primary),
          .055
      );
}

.comment-title {
  display: flex;
  align-items: center;

  gap: 6px;

  font-size: 10px;
  font-weight: 900;

  color:
      rgba(
          var(--v-theme-primary),
          .95
      );
}

.comment-text {
  margin-top: 5px;

  display:
      -webkit-box;

  -webkit-line-clamp:
      3;

  -webkit-box-orient:
      vertical;

  overflow: hidden;

  font-size: 11px;

  line-height: 1.45;

  color:
      rgba(
          var(--v-theme-on-surface),
          .7
      );
}

.pre-item-footer {
  display: flex;

  justify-content:
      space-between;

  flex-wrap: wrap;

  gap: 6px;

  margin-top: 13px;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .42
      );
}

/* ================================================================
   MODAL DETALLE
================================================================ */

.detalle-modal-card {
  overflow: hidden;

  border-radius: 22px !important;
}

.detalle-modal-header {
  display: flex;

  align-items: center;

  justify-content:
      space-between;

  gap: 18px;

  padding:
      20px
      22px;
}

.detalle-modal-header-main {
  display: flex;

  align-items: center;

  gap: 13px;

  min-width: 0;
}

.detalle-modal-icon {
  width: 48px;
  height: 48px;

  flex:
      0
      0
      48px;

  display: grid;
  place-items: center;

  border-radius: 15px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .10
      );
}

.detalle-modal-kicker {
  font-size: 10px;

  text-transform: uppercase;

  letter-spacing:
      .07em;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

.detalle-modal-title {
  margin-top: 2px;

  font-size: 18px;
  font-weight: 900;

  overflow-wrap:
      anywhere;
}

.detalle-modal-subtitle {
  margin-top: 2px;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

.detalle-modal-header-actions {
  display: flex;

  align-items: center;

  gap: 6px;
}

.detalle-modal-body {
  padding:
      22px !important;
}

.detalle-modal-actions {
  padding:
      14px
      22px;
}

/* ================================================================
   SECCIONES DETALLE
================================================================ */

.detalle-section {
  padding: 18px;

  border-radius: 18px;

  background:
      rgba(
          var(--v-theme-surface-variant),
          .10
      );

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.detalle-section + .detalle-section {
  margin-top: 18px;
}

.limite-section {
  background:
      rgba(
          var(--v-theme-success),
          .035
      );
}

.section-header {
  display: flex;

  align-items: center;

  gap: 11px;

  margin-bottom: 16px;
}

.section-icon {
  width: 40px;
  height: 40px;

  flex:
      0
      0
      40px;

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
          .09
      );
}

.section-icon.success {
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

.section-title {
  font-size: 15px;
  font-weight: 900;
}

.section-subtitle {
  margin-top: 2px;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

/* ================================================================
   GRID DETALLE
================================================================ */

.detalle-grid {
  display: grid;

  grid-template-columns:
      repeat(
          4,
          minmax(
              0,
              1fr
          )
      );

  gap: 10px;
}

.detalle-box {
  min-width: 0;

  padding: 12px;

  border-radius: 13px;

  background:
      rgb(
          var(--v-theme-surface)
      );

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.detalle-box span {
  display: block;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

.detalle-box strong {
  display: block;

  margin-top: 4px;

  font-size: 12px;
  font-weight: 900;

  overflow-wrap:
      anywhere;
}

.money-highlight {
  background:
      rgba(
          var(--v-theme-primary),
          .055
      );
}

.success-highlight {
  background:
      rgba(
          var(--v-theme-success),
          .07
      );
}

/* ================================================================
   LÍMITE SUMMARY
================================================================ */

.limite-status-row {
  display: flex;

  justify-content:
      space-between;

  align-items: center;

  gap: 12px;

  margin-bottom: 14px;
}

.limite-id span {
  display: block;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

.limite-id strong {
  display: block;

  margin-top: 2px;

  font-size: 17px;
  font-weight: 900;
}

.credit-summary {
  display: grid;

  grid-template-columns:
      repeat(
          4,
          minmax(
              0,
              1fr
          )
      );

  gap: 10px;

  margin-bottom: 14px;
}

.credit-summary-item {
  min-width: 0;

  padding: 13px;

  border-radius: 14px;

  background:
      rgb(
          var(--v-theme-surface)
      );

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.credit-summary-icon {
  width: 30px;
  height: 30px;

  display: grid;
  place-items: center;

  margin-bottom: 8px;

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

.credit-summary-item.aprobado
.credit-summary-icon {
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

.credit-summary-item.disponible
.credit-summary-icon {
  color:
      rgb(
          var(--v-theme-info)
      );

  background:
      rgba(
          var(--v-theme-info),
          .10
      );
}

.credit-summary-item.utilizado
.credit-summary-icon {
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

.credit-summary-item span {
  display: block;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

.credit-summary-item strong {
  display: block;

  margin-top: 3px;

  font-size: 14px;
  font-weight: 900;

  overflow-wrap:
      anywhere;
}

/* ================================================================
   USO
================================================================ */

.uso-credito {
  margin-top: 14px;

  padding: 13px;

  border-radius: 14px;

  background:
      rgb(
          var(--v-theme-surface)
      );

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.uso-credito-head {
  display: flex;

  justify-content:
      space-between;

  gap: 12px;

  margin-bottom: 8px;
}

.uso-credito-head span {
  display: block;

  font-size: 9px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .48
      );
}

.uso-credito-head strong {
  display: block;

  margin-top: 2px;

  font-size: 15px;
  font-weight: 900;
}

.uso-credito-text {
  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );
}

/* ================================================================
   COMMENT DETALLE
================================================================ */

.detalle-comment {
  margin-top: 14px;

  padding: 12px;

  border-radius: 13px;

  background:
      rgba(
          var(--v-theme-primary),
          .05
      );
}

.detalle-comment-label {
  font-size: 9px;
  font-weight: 900;

  color:
      rgba(
          var(--v-theme-primary),
          .9
      );
}

.detalle-comment-text {
  margin-top: 4px;

  font-size: 11px;

  line-height: 1.5;

  color:
      rgba(
          var(--v-theme-on-surface),
          .72
      );
}

/* ================================================================
   SIN LÍMITE MODAL
================================================================ */

.limite-empty {
  min-height: 150px;

  display: flex;

  align-items: center;
  justify-content: center;

  gap: 13px;

  text-align: left;
}

.limite-empty-icon {
  width: 54px;
  height: 54px;

  flex:
      0
      0
      54px;

  display: grid;
  place-items: center;

  border-radius: 17px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .45
      );

  background:
      rgba(
          var(--v-theme-surface-variant),
          .20
      );
}

.limite-empty-title {
  font-size: 14px;
  font-weight: 900;
}

.limite-empty-text {
  margin-top: 3px;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .52
      );
}

/* ================================================================
   NUEVA PRECALIFICACIÓN MODAL
================================================================ */

.modal-card {
  overflow: hidden;
}

.modal-header {
  display: flex;

  align-items: center;

  justify-content:
      space-between;

  gap: 16px;

  padding:
      18px
      22px;
}

.modal-body {
  padding:
      22px !important;
}

.modal-actions {
  padding:
      14px
      22px;
}

/* ================================================================
   STEPS
================================================================ */

.steps-bar {
  display: flex;

  align-items: center;

  justify-content:
      center;

  gap: 40px;

  padding:
      13px
      20px;
}

.step-dot-wrap {
  display: flex;

  align-items: center;

  gap: 7px;
}

.step-dot {
  width: 28px;
  height: 28px;

  border-radius: 50%;

  display: grid;
  place-items: center;

  font-size: 11px;
  font-weight: 900;

  background:
      rgba(
          var(--v-theme-on-surface),
          .07
      );

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

.step-dot.active {
  background:
      rgb(
          var(--v-theme-primary)
      );

  color:
      rgb(
          var(--v-theme-on-primary)
      );
}

.step-dot.completed {
  background:
      rgb(
          var(--v-theme-success)
      );

  color:
      white;
}

.step-label {
  font-size: 11px;

  font-weight: 700;

  color:
      rgba(
          var(--v-theme-on-surface),
          .47
      );
}

.step-label.active {
  color:
      rgb(
          var(--v-theme-primary)
      );
}

/* ================================================================
   FORM
================================================================ */

.step-title {
  display: flex;

  align-items: center;

  gap: 8px;

  margin-bottom: 18px;

  font-size: 16px;
  font-weight: 900;
}

.checkboxes-wrap {
  padding:
      8px
      0
      14px;
}

/* ================================================================
   FIRMA - SELECTOR
================================================================ */

.firma-capture-card {
  display: grid;

  grid-template-columns:
      52px
      minmax(
          0,
          1fr
      )
      auto;

  align-items: center;

  gap: 14px;

  margin-top: 14px;

  padding:
      16px
      18px;

  border-radius: 18px;

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .045
      );

  transition:
      border-color
      .18s
      ease,
      background
      .18s
      ease;
}

.firma-capture-card.capturada {
  border-color:
      rgba(
          var(--v-theme-success),
          .25
      );

  background:
      rgba(
          var(--v-theme-success),
          .055
      );
}

.firma-capture-icon {
  width: 52px;
  height: 52px;

  display: grid;
  place-items: center;

  border-radius: 15px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .10
      );
}

.firma-capture-card.capturada
.firma-capture-icon {
  color:
      rgb(
          var(--v-theme-success)
      );

  background:
      rgba(
          var(--v-theme-success),
          .11
      );
}

.firma-capture-info {
  min-width: 0;
}

.firma-capture-title {
  font-size: 14px;

  font-weight: 900;
}

.firma-capture-subtitle {
  margin-top: 3px;

  font-size: 10px;

  line-height: 1.4;

  color:
      rgba(
          var(--v-theme-on-surface),
          .52
      );
}

.firma-capture-btn {
  flex:
      0
      0
      auto;
}

/* ================================================================
   MODO FIRMA
================================================================ */

.signature-mode {
  height:
      min(
          760px,
          calc(
              100vh -
              40px
          )
      );

  min-height: 560px;

  display: flex;

  flex-direction: column;

  overflow: hidden;

  background:
      rgb(
          var(--v-theme-surface)
      );
}

.signature-mode-header {
  flex:
      0
      0
      auto;

  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 16px;

  padding:
      17px
      20px;
}

.signature-mode-kicker {
  font-size: 9px;

  font-weight: 800;

  text-transform: uppercase;

  letter-spacing: .07em;

  color:
      rgb(
          var(--v-theme-primary)
      );
}

.signature-mode-title {
  margin-top: 2px;

  font-size: 20px;

  font-weight: 900;
}

.signature-mode-client {
  margin-top: 2px;

  font-size: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .5
      );
}

.signature-mode-info {
  flex:
      0
      0
      auto;

  display: flex;

  align-items: center;

  gap: 8px;

  margin:
      14px
      18px
      0;

  padding:
      10px
      12px;

  border-radius: 12px;

  font-size: 10px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          .07
      );
}

.signature-mode-canvas-wrap {
  flex: 1;

  min-height: 0;

  padding:
      14px
      18px;

  display: flex;
}

.signature-mode-canvas {
  display: block;

  width: 100%;
  height: 100%;

  min-height: 340px;

  flex: 1;

  border-radius: 16px;

  background: #fff;

  border:
      2px dashed
      rgba(
          var(--v-theme-primary),
          .20
      );

  touch-action: none;

  cursor: crosshair;
}

.signature-mode-actions {
  flex:
      0
      0
      auto;

  display: flex;

  align-items: center;

  gap: 8px;

  padding:
      13px
      18px;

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
}

/* ================================================================
   ACCIONES PASO FINAL
================================================================ */

.final-actions {
  width: 100%;

  display: flex;

  align-items: center;

  justify-content: flex-end;

  gap: 9px;
}

.final-action-btn {
  flex:
      0
      0
      auto;
}

.sin-firma-btn {
  color:
      rgb(
          var(--v-theme-on-warning)
      ) !important;
}

/* ================================================================
   LAPTOP
================================================================ */

@media (
min-width: 960px
) and (
max-width: 1399px
) {

  .pre-grid {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .pre-resumen {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .detalle-grid {
    grid-template-columns:
        repeat(
            3,
            minmax(
                0,
                1fr
            )
        );
  }

  .credit-summary {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }
}

/* ================================================================
   TABLET
================================================================ */

@media (
min-width: 601px
) and (
max-width: 959px
) {

  .pre-grid {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .pre-resumen {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .detalle-grid {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .credit-summary {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .detalle-modal-header {
    align-items:
        flex-start;
  }
}

/* ================================================================
   MOBILE
================================================================ */

@media (
max-width: 600px
) {

  .pre-header {
    padding:
        16px;

    flex-direction:
        column;

    align-items:
        stretch;
  }

  .pre-header-info {
    align-items:
        flex-start;
  }

  .nueva-btn {
    width: 100%;
  }

  .pre-resumen {
    padding:
        12px
        16px;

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

  .resumen-item {
    padding: 9px;
  }

  .resumen-item span {
    font-size: 9px;
  }

  .resumen-item strong {
    font-size: 12px;
  }

  .pre-body {
    padding:
        14px !important;
  }

  .pre-grid {
    grid-template-columns:
        1fr;

    gap: 12px;
  }

  .pre-item {
    padding: 15px;
  }

  .money-grid {
    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );
  }

  .detail-row {
    align-items:
        flex-start;
  }

  .detail-value {
    max-width: 48%;
  }

  /* ==============================================================
     DETALLE MODAL MOBILE
  =============================================================== */

  .detalle-modal-card {
    border-radius:
        0 !important;
  }

  .detalle-modal-header {
    padding:
        14px
        16px;

    align-items:
        flex-start;
  }

  .detalle-modal-header-main {
    align-items:
        flex-start;
  }

  .detalle-modal-icon {
    width: 42px;
    height: 42px;

    flex-basis: 42px;
  }

  .detalle-modal-title {
    font-size: 14px;
  }

  .detalle-modal-header-actions
  > .v-chip {
    display: none;
  }

  .detalle-modal-body {
    padding:
        14px !important;
  }

  .detalle-section {
    padding: 14px;
  }

  .detalle-grid {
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

  .detalle-box {
    padding: 10px;
  }

  .detalle-box strong {
    font-size: 11px;
  }

  .credit-summary {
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

  .credit-summary-item {
    padding: 10px;
  }

  .credit-summary-item strong {
    font-size: 12px;
  }

  .detalle-modal-actions {
    padding:
        12px
        16px;
  }

  .uso-credito-head {
    align-items:
        flex-end;
  }

  /* ==============================================================
     NUEVA PRECALIFICACIÓN
  =============================================================== */

  .modal-card {
    height: 100dvh;

    max-height: 100dvh;

    border-radius:
        0 !important;
  }

  .modal-header {
    padding:
        14px
        16px;
  }

  .modal-body {
    padding:
        16px !important;
  }

  .modal-actions {
    padding:
        12px
        16px
        max(
            12px,
            env(
                safe-area-inset-bottom
            )
        );
  }

  .steps-bar {
    justify-content:
        space-between;

    gap: 6px;

    padding:
        11px
        15px;
  }

  .step-dot-wrap {
    gap: 4px;
  }

  .step-label {
    font-size: 9px;
  }

  .step-dot {
    width: 25px;
    height: 25px;
  }

  /* ==============================================================
     CAPTURAR FIRMA
  =============================================================== */

  .firma-capture-card {
    grid-template-columns:
        44px
        minmax(
            0,
            1fr
        );

    gap: 11px;

    padding: 14px;
  }

  .firma-capture-icon {
    width: 44px;
    height: 44px;

    border-radius: 13px;
  }

  .firma-capture-title {
    font-size: 13px;
  }

  .firma-capture-subtitle {
    font-size: 9px;
  }

  .firma-capture-btn {
    grid-column:
        1 / -1;

    width: 100%;
  }

  /* ==============================================================
     BOTONES FINALES MOBILE

     ORDEN:
     1 SIN FIRMA
     2 CON FIRMA
     3 ATRÁS
  =============================================================== */

  .final-actions {
    width: 100%;

    display: flex;

    flex-direction: column;

    align-items: stretch;

    gap: 8px;
  }

  .final-action-btn {
    width: 100%;

    min-height: 44px;

    margin:
        0 !important;
  }

  .sin-firma-btn {
    order: 1;
  }

  .final-actions
  .v-btn:nth-child(2) {
    order: 2;
  }

  .atras-final-btn {
    order: 3;

    margin-top:
        2px !important;
  }

  /* ==============================================================
     FIRMA FULL SCREEN MOBILE
  =============================================================== */

  .signature-mode {
    width: 100%;

    height: 100dvh;

    min-height: 100dvh;

    border-radius: 0;
  }

  .signature-mode-header {
    padding:
        13px
        15px;
  }

  .signature-mode-title {
    font-size: 18px;
  }

  .signature-mode-info {
    margin:
        10px
        12px
        0;

    padding:
        9px
        10px;

    font-size: 9px;
  }

  .signature-mode-canvas-wrap {
    padding:
        10px
        12px;
  }

  .signature-mode-canvas {
    width: 100%;

    height: 100%;

    min-height: 0;

    border-radius: 12px;
  }

  .signature-mode-actions {
    display: grid;

    grid-template-columns:
        repeat(
            2,
            minmax(
                0,
                1fr
            )
        );

    padding:
        10px
        12px
        max(
            10px,
            env(
                safe-area-inset-bottom
            )
        );
  }

  .signature-spacer {
    display: none;
  }

  .signature-mode-actions
  .v-btn {
    width: 100%;
  }

  .signature-mode-actions
  .v-btn:last-child {
    grid-column:
        1 / -1;
  }
}

/* ================================================================
   MOBILE PEQUEÑO
================================================================ */

@media (
max-width: 380px
) {

  .pre-resumen {
    grid-template-columns:
        1fr;
  }

  .money-grid {
    grid-template-columns:
        1fr;
  }

  .detalle-grid {
    grid-template-columns:
        1fr;
  }

  .credit-summary {
    grid-template-columns:
        1fr;
  }

  .step-label {
    display: none;
  }

  .limite-vinculado-subtitle {
    font-size: 9px;
  }

  .signature-mode-actions {
    grid-template-columns:
        1fr;
  }

  .signature-mode-actions
  .v-btn:last-child {
    grid-column: auto;
  }
}

</style>
