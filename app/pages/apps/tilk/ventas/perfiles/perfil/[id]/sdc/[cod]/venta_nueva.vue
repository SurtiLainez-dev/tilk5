<template>
  <div class="venta-page">
    <!-- ================================================================
         LOADING
    ================================================================= -->
    <div
        v-if="st.loading"
        class="loading-container"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          size="42"
      />

      <span>
        Cargando información de la SDC...
      </span>
    </div>

    <!-- ================================================================
         ERROR
    ================================================================= -->
    <v-alert
        v-else-if="st.error"
        type="error"
        variant="tonal"
        rounded="xl"
    >
      {{ st.error }}
    </v-alert>

    <!-- ================================================================
         CONTENIDO
    ================================================================= -->
    <template v-else-if="datos">
      <!-- ==============================================================
           HEADER
      =============================================================== -->
      <v-card
          class="venta-header"
          rounded="xl"
          variant="flat"
      >
        <div class="header-icon">
          <v-icon
              icon="mdi-cart-check"
              size="30"
          />
        </div>

        <div class="header-info">
          <span class="header-kicker">
            Generar venta
          </span>

          <h1>
            {{ datos.solicitud.codigo }}
          </h1>

          <p>
            {{ nombreCliente }}
            ·
            {{ datos.cliente.identidad }}
          </p>
        </div>

        <v-chip
            color="success"
            variant="tonal"
            prepend-icon="mdi-check-decagram"
        >
          {{ datos.solicitud.estado_revision }}
        </v-chip>
      </v-card>

      <!-- ==============================================================
           PANELES
      =============================================================== -->
      <v-expansion-panels
          v-model="panelActivo"
          variant="accordion"
          class="venta-panels"
      >
        <!-- ============================================================
             ARTICULOS
        ============================================================= -->
        <v-expansion-panel
            value="articulos"
            rounded="xl"
        >
          <v-expansion-panel-title>
            <div class="panel-title">
              <div
                  class="panel-number"
                  :class="{
                    completo: articulosValidos
                  }"
              >
                <v-icon
                    v-if="articulosValidos"
                    icon="mdi-check"
                />

                <span v-else>
                  1
                </span>
              </div>

              <div>
                <strong>
                  Artículos y datos de inventario
                </strong>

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
                <!-- ==================================================
                     CABECERA ARTICULO
                =================================================== -->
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
                            v-if="
                              Number(
                                articulo.is_motocicleta
                              ) === 1
                            "
                            class="articulo-tipo"
                        >
                          <v-icon
                              icon="mdi-motorbike"
                              size="14"
                          />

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

                <!-- ==================================================
                     BOTONES
                =================================================== -->
                <div class="articulo-compacto__acciones">
                  <v-btn
                      v-if="
                        Number(
                          articulo.is_motocicleta
                        ) === 1
                      "
                      :color="
                        articulo.motocicleta_seleccionada
                          ? 'success'
                          : 'primary'
                      "
                      :variant="
                        articulo.motocicleta_seleccionada
                          ? 'tonal'
                          : 'flat'
                      "
                      size="small"
                      prepend-icon="mdi-motorbike"
                      @click.stop="
                        buscarMotocicleta(
                          articulo,
                          index
                        )
                      "
                  >
                    {{
                      articulo.motocicleta_seleccionada
                          ? "Cambiar motocicleta"
                          : "Buscar motocicleta"
                    }}
                  </v-btn>

                  <v-btn
                      v-if="
                        Number(
                          articulo.is_motocicleta
                        ) !== 1
                      "
                      color="primary"
                      variant="outlined"
                      size="small"
                      prepend-icon="mdi-barcode-scan"
                      @click.stop="
                        buscarArticuloConSerie(
                          articulo,
                          index
                        )
                      "
                  >
                    Buscar artículo con serie
                  </v-btn>

                  <v-btn
                      :color="
                        articulo.foto_serie
                          ? 'success'
                          : 'primary'
                      "
                      :variant="
                        articulo.foto_serie
                          ? 'tonal'
                          : 'outlined'
                      "
                      size="small"
                      :prepend-icon="
                        articulo.foto_serie
                          ? 'mdi-check-circle'
                          : 'mdi-camera-plus-outline'
                      "
                      @click.stop="
                        abrirFotoSerie(
                          articulo,
                          index
                        )
                      "
                  >
                    {{
                      articulo.foto_serie
                          ? "Foto de serie agregada"
                          : "Agregar foto de la serie"
                    }}
                  </v-btn>

                  <v-btn
                      v-if="
                        articulo.inventario_seleccionado ||
                        articulo.motocicleta_seleccionada
                      "
                      color="error"
                      variant="text"
                      size="small"
                      prepend-icon="mdi-close-circle-outline"
                      @click.stop="
                        quitarArticuloSeleccionado(
                          articulo
                        )
                      "
                  >
                    Quitar selección
                  </v-btn>
                </div>

                <!-- ==================================================
                     ARTICULO INVENTARIO SELECCIONADO
                =================================================== -->
                <div
                    v-if="articulo.inventario_seleccionado"
                    class="inventario-seleccionado"
                >
                  <v-icon
                      icon="mdi-check-circle-outline"
                      size="17"
                  />

                  <div>
                    <strong>
                      Artículo seleccionado del inventario
                    </strong>

                    <span>
                      {{
                        articulo.inventario_seleccionado
                            .descripcion ||
                        articulo.captura
                            .serie_fabricante
                      }}
                    </span>
                  </div>
                </div>

                <!-- ==================================================
                     MOTOCICLETA SELECCIONADA
                =================================================== -->
                <div
                    v-if="articulo.motocicleta_seleccionada"
                    class="motocicleta-seleccionada"
                >
                  <div class="motocicleta-seleccionada__icono">
                    <v-icon
                        icon="mdi-motorbike"
                        size="20"
                    />
                  </div>

                  <div class="motocicleta-seleccionada__info">
                    <strong>
                      Motocicleta seleccionada
                    </strong>

                    <span>
                      Chasis:
                      {{
                        articulo
                            .motocicleta_seleccionada
                            ?.motocicleta
                            ?.chasis ||
                        "No definido"
                      }}
                    </span>

                    <small>
                      Motor:
                      {{
                        articulo
                            .motocicleta_seleccionada
                            ?.motocicleta
                            ?.motor ||
                        "No definido"
                      }}

                      ·

                      {{
                        Number(
                            articulo
                                .motocicleta_seleccionada
                                ?.estado_articulo_id
                        ) === 2
                            ? "Artículo de segunda"
                            : "Artículo nuevo"
                      }}
                    </small>
                  </div>

                  <v-chip
                      size="small"
                      :color="
                        Number(
                          articulo
                              .motocicleta_seleccionada
                              ?.estado_articulo_id
                        ) === 2
                          ? 'warning'
                          : 'success'
                      "
                      variant="tonal"
                  >
                    {{
                      Number(
                          articulo
                              .motocicleta_seleccionada
                              ?.estado_articulo_id
                      ) === 2
                          ? "Segunda"
                          : "Nueva"
                    }}
                  </v-chip>
                </div>

                <!-- ==================================================
                     FOTO AGREGADA
                =================================================== -->
                <div
                    v-if="articulo.foto_serie"
                    class="foto-serie-agregada"
                >
                  <div class="foto-serie-agregada__icono">
                    <v-icon
                        icon="mdi-check-circle"
                        size="19"
                    />
                  </div>

                  <div>
                    <strong>
                      Foto de serie agregada
                    </strong>

                    <span>
                      {{ articulo.foto_serie.nombre }}
                    </span>
                  </div>

                  <v-btn
                      icon="mdi-eye-outline"
                      size="x-small"
                      variant="text"
                      color="success"
                      @click.stop="
                        verFotoSerie(
                          articulo
                        )
                      "
                  />
                </div>

                <!-- ==================================================
                     CAMPOS
                =================================================== -->
                <div class="articulo-campos">
                  <v-text-field
                      v-model.trim="
                        articulo.captura.serie_fabricante
                      "
                      label="Serie del fabricante"
                      variant="outlined"
                      density="compact"
                      prepend-inner-icon="mdi-barcode"
                      :readonly="
                        Number(
                          articulo.is_motocicleta
                        ) === 1 ||
                        !!articulo.inventario_seleccionado
                      "
                      :rules="[requerido]"
                      hide-details="auto"
                  />

                  <v-text-field
                      v-model.trim="
                        articulo.captura.color
                      "
                      label="Color"
                      variant="outlined"
                      density="compact"
                      prepend-inner-icon="mdi-palette-outline"
                      :readonly="
                        Number(
                          articulo.is_motocicleta
                        ) === 1 ||
                        !!articulo.inventario_seleccionado
                      "
                      :rules="[requerido]"
                      hide-details="auto"
                  />

                  <template
                      v-if="
                        Number(
                          articulo.is_motocicleta
                        ) === 1
                      "
                  >
                    <v-text-field
                        v-model.trim="
                          articulo.captura.chasis
                        "
                        label="Chasis"
                        variant="outlined"
                        density="compact"
                        prepend-inner-icon="mdi-car-info"
                        readonly
                        :rules="[requerido]"
                        hide-details="auto"
                    />

                    <v-text-field
                        v-model.trim="
                          articulo.captura.motor
                        "
                        label="Motor"
                        variant="outlined"
                        density="compact"
                        prepend-inner-icon="mdi-engine-outline"
                        readonly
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

        <!-- ============================================================
             PLAN DE PAGOS
        ============================================================= -->
        <v-expansion-panel
            value="cuotas"
            rounded="xl"
            :disabled="!articulosValidos"
        >
          <v-expansion-panel-title>
            <div class="panel-title panel-title-pagos">
              <div
                  class="panel-number"
                  :class="{
                    completo: cuotasValidas
                  }"
              >
                <v-icon
                    v-if="cuotasValidas"
                    icon="mdi-check"
                />

                <span v-else>
                  2
                </span>
              </div>

              <div>
                <strong>
                  Plan de pagos
                </strong>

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
                <strong>
                  Visualización del plan
                </strong>

                <span>
                  Selecciona cómo quieres revisar los pagos.
                </span>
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
                    'pago-compacto--error':
                      !!erroresFechas[index]
                  }"
              >
                <div class="pago-compacto__cabecera">
                  <div class="pago-compacto__identidad">
                    <div class="pago-indice">
                      {{
                        pago.numero_pago ||
                        index + 1
                      }}
                    </div>

                    <div>
                      <strong>
                        {{ nombrePago(pago, index) }}
                      </strong>

                      <span>
                        {{
                          pago.detalle?.length ||
                          0
                        }}

                        {{
                          pago.detalle?.length === 1
                              ? "artículo"
                              : "artículos"
                        }}
                      </span>
                    </div>
                  </div>

                  <div class="pago-compacto__total">
                    <span>
                      Total
                    </span>

                    <strong>
                      {{ moneda(pago.total) }}
                    </strong>
                  </div>

                  <div class="pago-fecha-lectura">
                    <v-icon
                        icon="mdi-calendar-outline"
                        size="20"
                    />

                    <div>
                      <span>
                        Fecha de pago
                      </span>

                      <strong>
                        {{
                          fechaBonita(
                              pago.fecha_pago
                          )
                        }}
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
                      v-for="
                        (
                          detalle,
                          detalleIndex
                        ) in pago.detalle || []
                      "
                      :key="
                        `${pagoKey(
                          pago,
                          index
                        )}-${
                          detalle.cuota_id ||
                          detalleIndex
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
                        {{
                          nombreDetallePago(
                              detalle,
                              detalleIndex
                          )
                        }}
                      </strong>

                      <span>
                        {{ metaArticulo(detalle) }}
                      </span>

                      <small>
                        {{
                          descripcionCuota(
                              detalle,
                              pago,
                              index
                          )
                        }}
                      </small>
                    </div>

                    <strong class="pago-articulo-monto">
                      {{
                        moneda(
                            montoDetalle(detalle)
                        )
                      }}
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
                  <span>
                    Plan de pagos
                  </span>

                  <strong>
                    {{ datos?.solicitud?.codigo }}
                  </strong>
                </div>

                <div>
                  <span>
                    Cliente
                  </span>

                  <strong>
                    {{ nombreCliente }}
                  </strong>
                </div>
              </div>

              <div class="plan-pagos-listado">
                <section
                    v-for="(pago, index) in cuotas"
                    :key="
                      `plan-${pagoKey(
                        pago,
                        index
                      )}`
                    "
                    class="plan-pago"
                >
                  <div class="plan-pago__cabecera">
                    <div class="plan-pago__numero">
                      <span>
                        Pago
                      </span>

                      <strong>
                        #{{
                          pago.numero_pago ||
                          index + 1
                        }}
                      </strong>
                    </div>

                    <div class="plan-pago__fecha plan-pago__fecha--lectura">
                      <v-icon
                          icon="mdi-calendar-outline"
                          size="17"
                      />

                      <div>
                        <span>
                          Fecha de pago
                        </span>

                        <strong>
                          {{
                            fechaBonita(
                                pago.fecha_pago
                            )
                          }}
                        </strong>
                      </div>
                    </div>

                    <div class="plan-pago__total">
                      <span>
                        Total
                      </span>

                      <strong>
                        {{ moneda(pago.total) }}
                      </strong>
                    </div>
                  </div>

                  <div class="plan-pago__articulos">
                    <div
                        v-for="
                          (
                            detalle,
                            detalleIndex
                          ) in pago.detalle || []
                        "
                        :key="
                          `plan-detalle-${
                            detalle.cuota_id ||
                            detalleIndex
                          }`
                        "
                        class="plan-pago__articulo"
                    >
                      <div>
                        <strong>
                          {{
                            nombreDetallePago(
                                detalle,
                                detalleIndex
                            )
                          }}
                        </strong>

                        <span>
                          {{ metaArticulo(detalle) }}
                        </span>

                        <small>
                          {{
                            descripcionCuota(
                                detalle,
                                pago,
                                index
                            )
                          }}
                        </small>
                      </div>

                      <strong>
                        {{
                          moneda(
                              montoDetalle(detalle)
                          )
                        }}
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
                <span>
                  Total general del plan
                </span>

                <strong>
                  {{ moneda(totalPlanPagos) }}
                </strong>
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

        <!-- ============================================================
             RESUMEN
        ============================================================= -->
        <v-expansion-panel
            value="resumen"
            rounded="xl"
            :disabled="
              !articulosValidos ||
              !cuotasValidas
            "
        >
          <v-expansion-panel-title>
            <div class="panel-title">
              <div class="panel-number">
                <span>
                  3
                </span>
              </div>

              <div>
                <strong>
                  Resumen de la venta
                </strong>

                <span>
                  Confirma la información antes de generar la venta
                </span>
              </div>
            </div>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <div class="resumen-grid">
              <div class="resumen-item">
                <span>
                  Prima
                </span>

                <strong>
                  {{
                    moneda(
                        datos.solicitud.prima_total
                    )
                  }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>
                  Total financiado
                </span>

                <strong>
                  {{
                    moneda(
                        datos.solicitud.saldo_financiar
                    )
                  }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>
                  Cantidad de pagos
                </span>

                <strong>
                  {{ cuotas.length }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>
                  Fecha de vencimiento
                </span>

                <strong>
                  {{
                    fechaBonita(
                        fechaVencimiento
                    )
                  }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>
                  Frecuencia de pago
                </span>

                <strong>
                  {{
                    datos.solicitud
                        .frecuencia_pago
                  }}
                </strong>
              </div>

              <div class="resumen-item principal">
                <span>
                  Total del crédito
                </span>

                <strong>
                  {{
                    moneda(
                        datos.solicitud
                            .total_credito
                    )
                  }}
                </strong>
              </div>
            </div>

            <!-- ======================================================
                 DISTRIBUCION DE CUOTAS
            ======================================================= -->
            <div class="distribucion-cuotas">
              <div class="distribucion-cuotas__header">
                <div>
                  <span class="distribucion-kicker">
                    Plan consolidado
                  </span>

                  <strong>
                    Distribución de cuotas
                  </strong>

                  <small>
                    Resumen de pagos agrupados por el mismo monto.
                  </small>
                </div>

                <v-chip
                    color="primary"
                    variant="tonal"
                    prepend-icon="mdi-calendar-multiple-check"
                >
                  {{ cuotas.length }} pagos
                </v-chip>
              </div>

              <div
                  v-if="resumenCuotas.length"
                  class="distribucion-cuotas__lista"
              >
                <div
                    v-for="(
                      grupo,
                      index
                    ) in resumenCuotas"
                    :key="
                      `${grupo.monto}-${index}`
                    "
                    class="distribucion-cuotas__fila"
                >
                  <div>
                    <strong>
                      {{ grupo.cantidad }}
                    </strong>

                    <span>
                      {{
                        grupo.cantidad === 1
                            ? "pago"
                            : "pagos"
                      }}
                    </span>
                  </div>

                  <v-icon
                      icon="mdi-close"
                      size="16"
                  />

                  <strong>
                    {{ moneda(grupo.monto) }}
                  </strong>

                  <v-spacer />

                  <span>
                    {{ moneda(grupo.total) }}
                  </span>
                </div>
              </div>

              <div
                  v-else
                  class="distribucion-cuotas__vacio"
              >
                No hay cuotas disponibles para resumir.
              </div>

              <div class="distribucion-cuotas__total">
                <span>
                  Total del plan de pagos
                </span>

                <strong>
                  {{ moneda(totalResumenCuotas) }}
                </strong>
              </div>
            </div>

            <v-alert
                v-if="
                  Math.abs(
                    totalResumenCuotas -
                    Number(
                      datos.solicitud
                          .total_credito ||
                      0
                    )
                  ) > 0.01
                "
                type="warning"
                variant="tonal"
                rounded="lg"
                class="mt-4"
            >
              El total del plan de pagos es

              <strong>
                {{
                  moneda(
                      totalResumenCuotas
                  )
                }}
              </strong>

              y no coincide con el total del crédito de

              <strong>
                {{
                  moneda(
                      datos.solicitud.total_credito
                  )
                }}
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

      <!-- ==============================================================
           MODAL SELECCIONAR MOTOCICLETA
      =============================================================== -->
      <v-dialog
          v-model="dialogMotocicletas"
          max-width="1000"
          scrollable
      >
        <v-card
            rounded="xl"
            class="motos-dialog"
        >
          <div class="motos-dialog__header">
            <div class="motos-dialog__icono">
              <v-icon
                  icon="mdi-motorbike"
                  size="27"
              />
            </div>

            <div class="motos-dialog__titulo">
              <span>
                INVENTARIO DISPONIBLE
              </span>

              <strong>
                Seleccionar motocicleta
              </strong>

              <small>
                {{
                  articuloMotoSeleccionado
                      ?.nombre ||
                  "Motocicleta"
                }}
              </small>
            </div>

            <v-spacer />

            <v-btn
                icon="mdi-close"
                variant="text"
                @click="
                  cerrarModalMotocicletas
                "
            />
          </div>

          <v-divider />

          <v-card-text class="motos-dialog__contenido">
            <div
                v-if="
                  motocicletasDisponibles.length
                "
                class="motos-lista"
            >
              <button
                  v-for="
                    moto in motocicletasDisponibles
                  "
                  :key="
                    moto.remision_articulo_id
                  "
                  type="button"
                  class="moto-card"
                  :class="{
                    'moto-card--seleccionada':
                      Number(
                        motocicletaSeleccionadaId
                      ) ===
                      Number(
                        moto.remision_articulo_id
                      )
                  }"
                  @click="
                    motocicletaSeleccionadaId =
                      Number(
                        moto.remision_articulo_id
                      )
                  "
              >
                <div class="moto-card__cabecera">
                  <div class="moto-card__icono">
                    <v-icon
                        icon="mdi-motorbike"
                        size="23"
                    />
                  </div>

                  <v-chip
                      size="small"
                      :color="
                        Number(
                          moto.estado_articulo_id
                        ) === 2
                          ? 'warning'
                          : 'success'
                      "
                      variant="tonal"
                  >
                    {{
                      Number(
                          moto.estado_articulo_id
                      ) === 2
                          ? "Segunda"
                          : "Nueva"
                    }}
                  </v-chip>
                </div>

                <div class="moto-card__principal">
                  <span>
                    Chasis
                  </span>

                  <strong>
                    {{
                      moto.motocicleta?.chasis ||
                      "No definido"
                    }}
                  </strong>
                </div>

                <div class="moto-card__datos">
                  <div>
                    <span>
                      Motor
                    </span>

                    <strong>
                      {{
                        moto.motocicleta
                            ?.motor ||
                        "No definido"
                      }}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Color
                    </span>

                    <strong>
                      {{
                        moto.motocicleta
                            ?.color ||
                        moto.color ||
                        "No definido"
                      }}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Cilindraje
                    </span>

                    <strong>
                      {{
                        moto.motocicleta
                            ?.cilindraje ||
                        "No definido"
                      }}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Serie sistema
                    </span>

                    <strong>
                      {{
                        moto.serie_sistema ||
                        "No definida"
                      }}
                    </strong>
                  </div>
                </div>

                <div
                    v-if="
                      Number(
                        motocicletaSeleccionadaId
                      ) ===
                      Number(
                        moto.remision_articulo_id
                      )
                    "
                    class="moto-card__check"
                >
                  <v-icon
                      icon="mdi-check-circle"
                      size="18"
                  />

                  Seleccionada
                </div>
              </button>
            </div>

            <div
                v-else
                class="motos-vacio"
            >
              <v-icon
                  icon="mdi-motorbike-off"
                  size="45"
              />

              <strong>
                No hay motocicletas disponibles
              </strong>

              <span>
                No existen motocicletas disponibles de este
                artículo en la sucursal seleccionada.
              </span>
            </div>
          </v-card-text>

          <v-divider />

          <v-card-actions class="motos-dialog__acciones">
            <v-btn
                variant="text"
                @click="
                  cerrarModalMotocicletas
                "
            >
              Cancelar
            </v-btn>

            <v-spacer />

            <v-btn
                color="primary"
                variant="flat"
                prepend-icon="mdi-check"
                :disabled="
                  !motocicletaSeleccionadaId
                "
                @click="
                  confirmarMotocicleta
                "
            >
              Seleccionar motocicleta
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ==============================================================
           MODAL FOTO DE SERIE
      =============================================================== -->
      <v-dialog
          v-model="dialogFotoSerie"
          max-width="520"
          persistent
      >
        <v-card
            rounded="xl"
            class="foto-serie-dialog"
        >
          <v-card-title class="foto-serie-dialog__title">
            <div class="foto-serie-dialog__icono">
              <v-icon
                  icon="mdi-camera-plus-outline"
              />
            </div>

            <div>
              <strong>
                Agregar foto de la serie
              </strong>

              <span>
                {{
                  articuloFotoSeleccionado
                      ?.nombre ||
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
                @update:model-value="
                  procesarFotoSerie
                "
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

      <!-- ==============================================================
           MODAL VER FOTO
      =============================================================== -->
      <v-dialog
          v-model="dialogVerFotoSerie"
          max-width="760"
      >
        <v-card rounded="xl">
          <v-card-title class="d-flex align-center">
            <span>
              Foto de la serie
            </span>

            <v-spacer />

            <v-btn
                icon="mdi-close"
                variant="text"
                @click="
                  dialogVerFotoSerie = false
                "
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
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref
} from "vue"

import { useRoute } from "vue-router"
import { useTabsStore } from "~/store/tabs.store"
import { useTilkPestanasStore } from "~/store/tilk.store"
import { useUiStore } from "~/store/ui"
import { SdcV2Service } from "~/services/ventas/sdc.service"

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

const {
  generarVentaSdc
} = SdcV2Service()

const tabId =
    String(
        tabs.activeId ||
        ""
    )

const sdcCod =
    String(
        route.params.cod ||
        ""
    )

const clienteSlug =
    String(
        route.params.id ||
        ""
    )

const token =
    String(
        route.query.token ||
        ""
    )

/* ==================================================================
   ESTADO
================================================================== */

const panelActivo =
    ref("articulos")

const confirmado =
    ref(false)

const articulos =
    ref<any[]>([])

const cuotas =
    ref<any[]>([])

const erroresFechas =
    ref<Record<number, string>>({})

const vistaPagos =
    ref<"compacta" | "plan">(
        "compacta"
    )

/* ==================================================================
   MOTOCICLETAS
================================================================== */

const dialogMotocicletas =
    ref(false)

const articuloMotoSeleccionado =
    ref<any | null>(null)

const indiceArticuloMoto =
    ref(-1)

const motocicletaSeleccionadaId =
    ref<number | null>(null)

/* ==================================================================
   FOTO SERIE
================================================================== */

const dialogFotoSerie =
    ref(false)

const dialogVerFotoSerie =
    ref(false)

const articuloFotoSeleccionado =
    ref<any | null>(null)

const indiceArticuloFoto =
    ref(-1)

const archivoFotoSerie =
    ref<File | File[] | null>(null)

const previewFotoSerie =
    ref("")

const fotoSerieVisualizando =
    ref("")

/* ==================================================================
   PAYLOAD STORE
================================================================== */

const payload = {
  id_sdc: sdcCod,
  id_cliente: clienteSlug,
  token
}

/* ==================================================================
   STATE
================================================================== */

const st =
    computed(
        () =>
            tilk.getState(
                tabId,
                "venta_nueva_from_sdc_and_perfil",
                payload
            )
    )

const datos =
    computed(
        () =>
            st.value?.data?.data ??
            st.value?.data ??
            null
    )

/* ==================================================================
   MOTOCICLETAS DISPONIBLES DEL ARTICULO ACTUAL
================================================================== */

const motocicletasDisponibles =
    computed(() => {
      if (
          !articuloMotoSeleccionado.value
      ) {
        return []
      }

      const articuloId =
          Number(
              articuloMotoSeleccionado
                  .value
                  ?.articulo_id
          )

      return (
          datos.value?.motocicletas ||
          []
      ).filter(
          (item: any) =>
              Number(
                  item.articulo_id
              ) === articuloId
      )
    })

/* ==================================================================
   CLIENTE
================================================================== */

const nombreCliente =
    computed(
        () =>
            [
              datos.value
                  ?.cliente
                  ?.nombres,

              datos.value
                  ?.cliente
                  ?.apellidos
            ]
                .filter(Boolean)
                .join(" ")
    )

/* ==================================================================
   VALIDACIONES
================================================================== */

const requerido =
    (value: any) =>
        !!String(
            value || ""
        ).trim()
        ||
        "Este campo es obligatorio"

const articulosValidos =
    computed(() => {
      return (
          articulos.value.length > 0
          &&
          articulos.value.every(
              (articulo) => {
                const serie =
                    String(
                        articulo
                            .captura
                            ?.serie_fabricante ||
                        ""
                    ).trim()

                const color =
                    String(
                        articulo
                            .captura
                            ?.color ||
                        ""
                    ).trim()

                if (
                    !serie ||
                    !color
                ) {
                  return false
                }

                if (
                    Number(
                        articulo.is_motocicleta
                    ) === 1
                ) {
                  const chasis =
                      String(
                          articulo
                              .captura
                              ?.chasis ||
                          ""
                      ).trim()

                  const motor =
                      String(
                          articulo
                              .captura
                              ?.motor ||
                          ""
                      ).trim()

                  /*
                   * Si es motocicleta debe obligatoriamente
                   * haberse seleccionado del modal.
                   */
                  return (
                      !!chasis
                      &&
                      !!motor
                      &&
                      !!articulo
                          .remision_articulo_id
                      &&
                      !!articulo
                          .motocicleta_id
                  )
                }

                return true
              }
          )
      )
    })

const cuotasValidas =
    computed(() => {
      return (
          cuotas.value.length > 0
          &&
          cuotas.value.every(
              (pago) =>
                  !!pago.fecha_pago
          )
          &&
          Object.keys(
              erroresFechas.value
          ).length === 0
      )
    })

const fechaVencimiento =
    computed(() => {
      return (
          cuotas.value
              .map(
                  (pago) =>
                      pago.fecha_pago
              )
              .filter(Boolean)
              .sort()
              .at(-1)
          ||
          null
      )
    })

const puedeGenerar =
    computed(() => {
      return (
          articulosValidos.value
          &&
          cuotasValidas.value
          &&
          confirmado.value
      )
    })

/* ==================================================================
   RESUMEN CUOTAS
================================================================== */

const resumenCuotas =
    computed(() => {
      const grupos =
          new Map<
              string,
              {
                monto: number
                cantidad: number
                total: number
              }
          >()

      cuotas.value.forEach(
          (pago: any) => {
            const monto =
                redondearMonto(
                    pago.total
                )

            if (
                monto <= 0
            ) {
              return
            }

            const clave =
                monto.toFixed(2)

            const grupo =
                grupos.get(
                    clave
                )

            if (grupo) {
              grupo.cantidad++

              grupo.total =
                  redondearMonto(
                      grupo.total +
                      monto
                  )

              return
            }

            grupos.set(
                clave,
                {
                  monto,
                  cantidad: 1,
                  total: monto
                }
            )
          }
      )

      return Array.from(
          grupos.values()
      ).sort(
          (a, b) => {
            const indiceA =
                cuotas.value
                    .findIndex(
                        (pago: any) =>
                            redondearMonto(
                                pago.total
                            ) ===
                            a.monto
                    )

            const indiceB =
                cuotas.value
                    .findIndex(
                        (pago: any) =>
                            redondearMonto(
                                pago.total
                            ) ===
                            b.monto
                    )

            return (
                indiceA -
                indiceB
            )
          }
      )
    })

const totalResumenCuotas =
    computed(
        () =>
            redondearMonto(
                resumenCuotas.value
                    .reduce(
                        (
                            total,
                            grupo
                        ) =>
                            total +
                            grupo.total,
                        0
                    )
            )
    )

const totalPlanPagos =
    computed(
        () =>
            cuotas.value
                .reduce(
                    (
                        total,
                        pago
                    ) =>
                        total +
                        Number(
                            pago.total ||
                            0
                        ),
                    0
                )
    )

function redondearMonto(
    valor: any
) {
  return (
      Math.round(
          (
              Number(
                  valor ||
                  0
              )
              +
              Number.EPSILON
          )
          *
          100
      )
      /
      100
  )
}

/* ==================================================================
   ARTICULO COMPLETO
================================================================== */

function articuloCompleto(
    articulo: any
) {
  const serie =
      String(
          articulo
              .captura
              ?.serie_fabricante ||
          ""
      ).trim()

  const color =
      String(
          articulo
              .captura
              ?.color ||
          ""
      ).trim()

  if (
      !serie ||
      !color
  ) {
    return false
  }

  if (
      Number(
          articulo.is_motocicleta
      ) === 1
  ) {
    const chasis =
        String(
            articulo
                .captura
                ?.chasis ||
            ""
        ).trim()

    const motor =
        String(
            articulo
                .captura
                ?.motor ||
            ""
        ).trim()

    return (
        !!chasis
        &&
        !!motor
        &&
        !!articulo
            .remision_articulo_id
        &&
        !!articulo
            .motocicleta_id
    )
  }

  return true
}

/* ==================================================================
   MOUNT
================================================================== */

onMounted(
    async () => {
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

      if (
          !datos.value
      ) {
        return
      }

      articulos.value =
          JSON.parse(
              JSON.stringify(
                  datos.value
                      .articulos ||
                  []
              )
          )

      /*
       * Garantizamos campos locales.
       */
      articulos.value.forEach(
          (articulo: any) => {
            articulo.captura =
                articulo.captura ||
                {
                  serie_fabricante: "",
                  color: "",
                  chasis: "",
                  motor: ""
                }

            articulo.remision_articulo_id =
                articulo
                    .remision_articulo_id
                ??
                null

            articulo.motocicleta_id =
                articulo
                    .motocicleta_id
                ??
                null

            articulo.motocicleta_seleccionada =
                articulo
                    .motocicleta_seleccionada
                ??
                null
          }
      )

      cuotas.value =
          JSON.parse(
              JSON.stringify(
                  datos.value.pagos ||
                  datos.value.cuotas ||
                  []
              )
          )

      validarFechas()

      if (
          nombreCliente.value
      ) {
        tabs.updateTitle(
            tabId,
            `Venta Nueva ${nombreCliente.value}`
        )
      }
    }
)

onBeforeUnmount(
    () => {
      articulos.value.forEach(
          (articulo) => {
            const preview =
                articulo
                    .foto_serie
                    ?.preview

            if (
                typeof preview ===
                "string"
                &&
                preview.startsWith(
                    "blob:"
                )
            ) {
              URL.revokeObjectURL(
                  preview
              )
            }
          }
      )
    }
)

/* ==================================================================
   COMPLETAR ARTICULOS
================================================================== */

function completarArticulos() {
  if (
      !articulosValidos.value
  ) {
    ui.notify(
        "Completa la información de todos los artículos. Las motocicletas deben seleccionarse desde inventario.",
        "warning"
    )

    return
  }

  panelActivo.value =
      "cuotas"
}

/* ==================================================================
   COMPLETAR CUOTAS
================================================================== */

function completarCuotas() {
  validarFechas()

  if (
      !cuotasValidas.value
  ) {
    ui.notify(
        "El plan de pagos contiene fechas inválidas.",
        "warning"
    )

    return
  }

  panelActivo.value =
      "resumen"
}

/* ==================================================================
   MOTOCICLETAS
================================================================== */

function buscarMotocicleta(
    articulo: any,
    index: number
) {
  articuloMotoSeleccionado.value =
      articulo

  indiceArticuloMoto.value =
      index

  motocicletaSeleccionadaId.value =
      articulo
          .remision_articulo_id
          ?
          Number(
              articulo
                  .remision_articulo_id
          )
          :
          null

  dialogMotocicletas.value =
      true
}

function cerrarModalMotocicletas() {
  dialogMotocicletas.value =
      false

  articuloMotoSeleccionado.value =
      null

  indiceArticuloMoto.value =
      -1

  motocicletaSeleccionadaId.value =
      null
}

function confirmarMotocicleta() {
  if (
      !motocicletaSeleccionadaId.value
  ) {
    return
  }

  const item =
      motocicletasDisponibles
          .value
          .find(
              (moto: any) =>
                  Number(
                      moto
                          .remision_articulo_id
                  )
                  ===
                  Number(
                      motocicletaSeleccionadaId
                          .value
                  )
          )

  if (!item) {
    ui.notify(
        "No se encontró la motocicleta seleccionada.",
        "error"
    )

    return
  }

  seleccionarMotocicleta(
      item
  )
}

function seleccionarMotocicleta(
    item: any
) {
  if (
      indiceArticuloMoto.value <
      0
  ) {
    return
  }

  const articulo =
      articulos.value[
          indiceArticuloMoto.value
          ]

  if (!articulo) {
    return
  }

  const moto =
      item?.motocicleta

  if (!moto) {
    ui.notify(
        "La motocicleta seleccionada no tiene información relacionada.",
        "error"
    )

    return
  }

  if (
      !moto.id
      ||
      !item.remision_articulo_id
  ) {
    ui.notify(
        "La motocicleta no tiene los identificadores necesarios.",
        "error"
    )

    return
  }

  /*
   * IDs IMPORTANTES PARA BACKEND.
   */
  articulo.remision_articulo_id =
      Number(
          item.remision_articulo_id
      )

  articulo.motocicleta_id =
      Number(
          moto.id
      )

  /*
   * Guardamos el objeto completo
   * para visualizarlo.
   */
  articulo.motocicleta_seleccionada =
      JSON.parse(
          JSON.stringify(
              item
          )
      )

  /*
   * Serie fabricante = CHASIS.
   */
  const chasis =
      String(
          moto.chasis ||
          ""
      ).trim()

  articulo.captura =
      articulo.captura ||
      {}

  articulo.captura.serie_fabricante =
      chasis

  articulo.captura.chasis =
      chasis

  articulo.captura.motor =
      String(
          moto.motor ||
          ""
      ).trim()

  articulo.captura.color =
      String(
          moto.color ||
          item.color ||
          ""
      ).trim()

  /*
   * Una motocicleta seleccionada reemplaza
   * cualquier selección anterior del buscador
   * genérico.
   */
  articulo.inventario_seleccionado =
      null

  ui.notify(
      "Motocicleta seleccionada correctamente.",
      "success"
  )

  cerrarModalMotocicletas()
}

/* ==================================================================
   BUSCAR ARTICULO CON SERIE
================================================================== */

function buscarArticuloConSerie(
    articulo: any,
    index: number
) {
  console.log(
      "Buscar artículo con serie",
      articulo,
      index
  )
}

/* ==================================================================
   QUITAR SELECCION
================================================================== */

function quitarArticuloSeleccionado(
    articulo: any
) {
  articulo.inventario_seleccionado =
      null

  articulo.motocicleta_seleccionada =
      null

  articulo.remision_articulo_id =
      null

  articulo.motocicleta_id =
      null

  articulo.captura.serie_fabricante =
      ""

  articulo.captura.color =
      ""

  articulo.captura.chasis =
      ""

  articulo.captura.motor =
      ""
}

/* ==================================================================
   FOTO SERIE
================================================================== */

function abrirFotoSerie(
    articulo: any,
    index: number
) {
  articuloFotoSeleccionado.value =
      articulo

  indiceArticuloFoto.value =
      index

  archivoFotoSerie.value =
      null

  previewFotoSerie.value =
      articulo.foto_serie
          ?.preview ||
      ""

  dialogFotoSerie.value =
      true
}

function cerrarFotoSerie() {
  dialogFotoSerie.value =
      false

  articuloFotoSeleccionado.value =
      null

  indiceArticuloFoto.value =
      -1

  archivoFotoSerie.value =
      null

  previewFotoSerie.value =
      ""
}

function obtenerArchivoFoto(
    value:
        File |
        File[] |
        null
): File | null {
  if (!value) {
    return null
  }

  if (
      Array.isArray(value)
  ) {
    return (
        value[0] ||
        null
    )
  }

  return value
}

function validarFotoSerie(
    value:
        File |
        File[] |
        null
) {
  const archivo =
      obtenerArchivoFoto(
          value
      )

  if (!archivo) {
    return "Debes seleccionar una imagen."
  }

  const permitidos = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
  ]

  if (
      !permitidos.includes(
          archivo.type
      )
  ) {
    return "Solo se permiten imágenes JPG, PNG o WEBP."
  }

  const maximoBytes =
      8 *
      1024 *
      1024

  if (
      archivo.size >
      maximoBytes
  ) {
    return "La fotografía no puede superar los 8 MB."
  }

  return true
}

function procesarFotoSerie(
    value:
        File |
        File[] |
        null
) {
  const archivo =
      obtenerArchivoFoto(
          value
      )

  const validacion =
      validarFotoSerie(
          value
      )

  if (
      !archivo
      ||
      validacion !== true
      ||
      indiceArticuloFoto.value <
      0
  ) {
    return
  }

  const articulo =
      articulos.value[
          indiceArticuloFoto.value
          ]

  if (!articulo) {
    return
  }

  const previewAnterior =
      articulo
          .foto_serie
          ?.preview

  if (
      typeof previewAnterior ===
      "string"
      &&
      previewAnterior.startsWith(
          "blob:"
      )
  ) {
    URL.revokeObjectURL(
        previewAnterior
    )
  }

  const preview =
      URL.createObjectURL(
          archivo
      )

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
  archivoFotoSerie.value =
      null

  previewFotoSerie.value =
      ""
}

function verFotoSerie(
    articulo: any
) {
  const preview =
      articulo
          .foto_serie
          ?.preview

  if (!preview) {
    ui.notify(
        "Este artículo no tiene una foto de serie.",
        "warning"
    )

    return
  }

  fotoSerieVisualizando.value =
      preview

  dialogVerFotoSerie.value =
      true
}

/* ==================================================================
   HELPERS
================================================================== */

function moneda(
    valor: any
) {
  return new Intl.NumberFormat(
      "es-HN",
      {
        style: "currency",
        currency: "HNL"
      }
  ).format(
      Number(
          valor ||
          0
      )
  )
}

function fechaBonita(
    fecha:
        string |
        null
) {
  if (!fecha) {
    return "Pendiente"
  }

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

function pagoKey(
    pago: any,
    index: number
) {
  return (
      pago.numero_pago
      ||
      pago.id
      ||
      `pago-${index}`
  )
}

function nombrePago(
    pago: any,
    index: number
) {
  if (
      esPagoPrima(
          pago
      )
  ) {
    return "Pago inicial"
  }

  return `Pago #${
      pago.numero_pago ||
      index + 1
  }`
}

function esPagoPrima(
    pago: any
) {
  const detalles =
      pago.detalle ||
      []

  return (
      detalles.length >
      0
      &&
      detalles.every(
          (detalle: any) =>
              esDetallePrima(
                  detalle
              )
      )
  )
}

function esDetallePrima(
    detalle: any
) {
  const tipo =
      String(
          detalle.tipo
          ||
          detalle.tipo_pago
          ||
          ""
      ).toUpperCase()

  return (
      tipo.includes(
          "PRIMA"
      )
      ||
      tipo.includes(
          "PAGO_INICIAL"
      )
  )
}

function nombreDetallePago(
    detalle: any,
    index: number
) {
  return (
      detalle.nombre
      ||
      detalle.nombre_articulo
      ||
      detalle.articulo
      ||
      `Artículo ${index + 1}`
  )
}

function metaArticulo(
    detalle: any
) {
  const info = [
    detalle.marca,
    detalle.modelo
  ].filter(Boolean)

  return info.length
      ?
      info.join(" · ")
      :
      "Sin marca o modelo registrado"
}

function descripcionCuota(
    detalle: any,
    pago: any,
    index: number
) {
  if (
      esDetallePrima(
          detalle
      )
  ) {
    const numero =
        detalle.numero_cuota
        ||
        pago.numero_pago
        ||
        index + 1

    return detalle.total_cuotas
        ?
        `Pago inicial + cuota ${numero} de ${detalle.total_cuotas}`
        :
        "Pago inicial"
  }

  const numero =
      detalle.numero_cuota
      ||
      pago.numero_pago
      ||
      index + 1

  return detalle.total_cuotas
      ?
      `Cuota ${numero} de ${detalle.total_cuotas}`
      :
      `Cuota ${numero}`
}

function montoDetalle(
    detalle: any
) {
  return Number(
      detalle.monto
      ??
      detalle.monto_cuota
      ??
      detalle.monto_prima
      ??
      0
  )
}

/* ==================================================================
   VALIDAR FECHAS
================================================================== */

function validarFechas() {
  const errores:
      Record<
          number,
          string
      > = {}

  cuotas.value.forEach(
      (
          pago,
          index
      ) => {
        if (
            !pago.fecha_pago
        ) {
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

        if (
            index >
            0
        ) {
          const anterior =
              crearFechaPago(
                  cuotas.value[
                  index - 1
                      ]?.fecha_pago
              )

          if (
              anterior
              &&
              fechaActual.getTime()
              <=
              anterior.getTime()
          ) {
            errores[index] =
                "La fecha debe ser posterior al pago anterior."
          }
        }
      }
  )

  erroresFechas.value =
      errores
}

function crearFechaPago(
    fecha:
        string |
        null |
        undefined
) {
  if (!fecha) {
    return null
  }

  const resultado =
      new Date(
          `${fecha}T00:00:00`
      )

  return Number.isNaN(
      resultado.getTime()
  )
      ?
      null
      :
      resultado
}

/* ==================================================================
   GENERAR VENTA
================================================================== */

const generarVenta =
    async () => {
      validarFechas()

      if (
          !puedeGenerar.value
      ) {
        ui.notify(
            "Completa y valida toda la información antes de generar la venta.",
            "warning"
        )

        return
      }

      try {
        ui.setLoadGlobal(
            true
        )

        const formData =
            new FormData()

        formData.append(
            "token",
            token
        )

        formData.append(
            "tipo_venta",
            "2"
        )

        formData.append(
            "sucursal_id",
            String(
                datos.value
                    .solicitud
                    .sucursal_id
            )
        )

        formData.append(
            "cliente_id",
            String(
                datos.value
                    .cliente
                    .id
            )
        )

        articulos.value.forEach(
            (
                articulo,
                index
            ) => {
              formData.append(
                  `articulos[${index}][detalle_id]`,
                  String(
                      articulo.detalle_id
                  )
              )

              formData.append(
                  `articulos[${index}][articulo_id]`,
                  String(
                      articulo.articulo_id
                  )
              )

              formData.append(
                  `articulos[${index}][cantidad]`,
                  String(
                      articulo.cantidad ||
                      1
                  )
              )

              /*
               * =====================================================
               * REMISION ARTICULO ID
               * =====================================================
               */
              if (
                  articulo
                      .remision_articulo_id
              ) {
                formData.append(
                    `articulos[${index}][remision_articulo_id]`,
                    String(
                        articulo
                            .remision_articulo_id
                    )
                )
              }

              /*
               * =====================================================
               * MOTOCICLETA ID
               * =====================================================
               */
              if (
                  articulo
                      .motocicleta_id
              ) {
                formData.append(
                    `articulos[${index}][motocicleta_id]`,
                    String(
                        articulo
                            .motocicleta_id
                    )
                )
              }

              formData.append(
                  `articulos[${index}][serie_fabricante]`,
                  String(
                      articulo
                          .captura
                          ?.serie_fabricante
                      ||
                      ""
                  )
              )

              formData.append(
                  `articulos[${index}][color]`,
                  String(
                      articulo
                          .captura
                          ?.color
                      ||
                      ""
                  )
              )

              if (
                  Number(
                      articulo
                          .is_motocicleta
                  ) ===
                  1
              ) {
                formData.append(
                    `articulos[${index}][chasis]`,
                    String(
                        articulo
                            .captura
                            ?.chasis
                        ||
                        ""
                    )
                )

                formData.append(
                    `articulos[${index}][motor]`,
                    String(
                        articulo
                            .captura
                            ?.motor
                        ||
                        ""
                    )
                )
              }

              if (
                  articulo
                      .inventario_seleccionado
                      ?.id
              ) {
                formData.append(
                    `articulos[${index}][inventario_id]`,
                    String(
                        articulo
                            .inventario_seleccionado
                            .id
                    )
                )
              }

              if (
                  articulo
                      .foto_serie
                      ?.archivo
                  instanceof
                  File
              ) {
                formData.append(
                    `articulos[${index}][foto_serie]`,
                    articulo
                        .foto_serie
                        .archivo
                )
              }
            }
        )

        cuotas.value.forEach(
            (
                pago,
                index
            ) => {
              formData.append(
                  `pagos[${index}][numero_pago]`,
                  String(
                      pago.numero_pago
                      ||
                      index + 1
                  )
              )

              formData.append(
                  `pagos[${index}][fecha_pago]`,
                  String(
                      pago.fecha_pago
                      ||
                      ""
                  )
              )
            }
        )

        const response =
            await generarVentaSdc(
                sdcCod,
                clienteSlug,
                formData
            )

        if (
            !response?.estado
        ) {
          ui.notify(
              response?.mensaje
              ||
              "No fue posible generar la venta.",
              "error"
          )

          return
        }

        ui.notify(
            response?.mensaje
            ||
            "La venta fue generada correctamente.",
            "success"
        )

        const tabActual =
            tabs.activeId

        if (
            tabActual
        ) {
          tabs.closeTab(
              tabActual
          )
        } else {
          await navigateTo(
              "/apps/tilk/ventas/perfiles"
          )
        }

      } catch (
          error: any
          ) {
        const response =
            error
                ?.response
                ?.data

        let mensaje =
            response?.mensaje
            ||
            response?.message
            ||
            "Ocurrió un error al generar la venta."

        if (
            response?.errors
        ) {
          const primerError =
              Object
                  .values(
                      response.errors
                  )
                  .flat()
                  .find(Boolean)

          if (
              primerError
          ) {
            mensaje =
                String(
                    primerError
                )
          }
        }

        ui.notify(
            mensaje,
            "error"
        )

      } finally {
        ui.setLoadGlobal(
            false
        )
      }
    }
</script>

<style scoped>
.venta-page {
  width: 100%;
  max-width: 1450px;
  margin: 0 auto;
  padding: 24px 26px 60px;
}

.loading-container {
  display: flex;
  min-height: 55vh;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 14px;
  color: #7b8992;
}

.venta-header {
  display: flex;
  align-items: center;
  gap: 17px;
  padding: 22px 26px;
  margin-bottom: 18px;
  background: linear-gradient(
      110deg,
      rgba(var(--v-theme-primary), 0.12),
      rgba(var(--v-theme-primary), 0.035)
  );
}

.header-icon {
  display: flex;
  width: 58px;
  height: 58px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 17px;
  color: rgb(var(--v-theme-primary));
  background: #fff;
}

.header-info {
  min-width: 0;
  flex: 1;
}

.header-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.68rem;
  font-weight: 850;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.header-info h1 {
  margin: 2px 0;
  color: #33434e;
  font-size: 1.4rem;
  font-weight: 850;
}

.header-info p {
  margin: 0;
  color: #798790;
  font-size: 0.75rem;
}

.venta-panels {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

:deep(.venta-panels .v-expansion-panel) {
  border: 1px solid rgba(47, 63, 73, 0.09);
  background: #f9fbfc;
}

:deep(.venta-panels .v-expansion-panel-title) {
  min-height: 73px;
  padding: 15px 21px;
}

:deep(.venta-panels .v-expansion-panel-text__wrapper) {
  padding: 9px 21px 23px;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 13px;
}

.panel-title > div:last-child {
  display: flex;
  flex-direction: column;
}

.panel-title strong {
  color: #34434d;
  font-size: 0.9rem;
}

.panel-title span {
  color: #89959d;
  font-size: 0.7rem;
}

.panel-number {
  display: flex;
  width: 43px;
  height: 43px;
  flex: 0 0 43px;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  color: #71808a;
  background: #edf2f5;
  font-weight: 850;
}

.panel-number.completo {
  color: #148b57;
  background: #ddf6e8;
}

.articulos-lista {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.articulo-compacto {
  padding: 17px;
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
  min-width: 0;
  align-items: center;
  gap: 12px;
}

.articulo-indice {
  display: flex;
  width: 43px;
  height: 43px;
  flex: 0 0 43px;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
  font-weight: 900;
}

.articulo-datos {
  min-width: 0;
}

.articulo-nombre {
  overflow: hidden;
  color: #34434d;
  font-size: 0.9rem;
  font-weight: 850;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.articulo-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 3px;
  color: #829099;
  font-size: 0.68rem;
}

.articulo-meta > span + span:not(.articulo-tipo)::before {
  margin-right: 6px;
  content: "·";
}

.articulo-tipo {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 7px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
  font-weight: 700;
}

.articulo-compacto__acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 9px;
  margin-top: 14px;
  border-radius: 12px;
  background: #f6f8f9;
}

.articulo-campos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px;
  margin-top: 13px;
}

.inventario-seleccionado,
.foto-serie-agregada,
.motocicleta-seleccionada {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 13px;
  margin-top: 11px;
  border-radius: 12px;
}

.inventario-seleccionado,
.foto-serie-agregada {
  color: #24724f;
  background: #edf9f2;
}

.inventario-seleccionado > div,
.foto-serie-agregada > div:not(.foto-serie-agregada__icono) {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.inventario-seleccionado strong,
.foto-serie-agregada strong {
  color: #36604c;
  font-size: 0.71rem;
}

.inventario-seleccionado span,
.foto-serie-agregada span {
  overflow: hidden;
  color: #688173;
  font-size: 0.65rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.foto-serie-agregada__icono {
  display: flex;
  align-items: center;
}

.motocicleta-seleccionada {
  border: 1px solid rgba(var(--v-theme-primary), 0.12);
  background: rgba(var(--v-theme-primary), 0.055);
}

.motocicleta-seleccionada__icono {
  display: flex;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.motocicleta-seleccionada__info {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.motocicleta-seleccionada__info strong {
  color: #364750;
  font-size: 0.76rem;
}

.motocicleta-seleccionada__info span {
  color: #60717b;
  font-size: 0.69rem;
}

.motocicleta-seleccionada__info small {
  color: #839099;
  font-size: 0.63rem;
}

.panel-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 17px;
}

.pagos-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.pagos-toolbar > div:first-child {
  display: flex;
  flex-direction: column;
}

.pagos-toolbar strong {
  color: #34434d;
  font-size: 0.8rem;
}

.pagos-toolbar span {
  color: #89959d;
  font-size: 0.68rem;
}

.pagos-compactos {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pago-compacto {
  padding: 14px;
  background: #fff;
}

.pago-compacto--error {
  border-color: rgb(var(--v-theme-error)) !important;
}

.pago-compacto__cabecera {
  display: grid;
  grid-template-columns:
      minmax(0, 1fr)
      auto
      minmax(180px, auto);
  align-items: center;
  gap: 15px;
}

.pago-compacto__identidad {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pago-indice {
  display: flex;
  width: 39px;
  height: 39px;
  flex: 0 0 39px;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  color: #63717b;
  background: #edf2f5;
  font-size: 0.75rem;
  font-weight: 850;
}

.pago-compacto__identidad > div:last-child {
  display: flex;
  flex-direction: column;
}

.pago-compacto__identidad strong {
  color: #35454f;
  font-size: 0.77rem;
}

.pago-compacto__identidad span {
  color: #8c989f;
  font-size: 0.63rem;
}

.pago-compacto__total {
  display: flex;
  flex-direction: column;
  text-align: right;
}

.pago-compacto__total span,
.pago-fecha-lectura span {
  color: #909ba2;
  font-size: 0.61rem;
}

.pago-compacto__total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 0.88rem;
}

.pago-fecha-lectura {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pago-fecha-lectura .v-icon {
  color: #89959d;
}

.pago-fecha-lectura > div {
  display: flex;
  flex-direction: column;
}

.pago-fecha-lectura strong {
  color: #43515a;
  font-size: 0.7rem;
}

.pago-compacto__detalle {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 11px;
  margin-top: 11px;
  border-top: 1px solid rgba(47, 63, 73, 0.07);
}

.pago-articulo-compacto {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 9px;
  padding: 7px 9px;
  border-radius: 9px;
  background: #f7f9fa;
}

.pago-articulo-icono {
  display: flex;
  width: 31px;
  height: 31px;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.08);
}

.pago-articulo-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.pago-articulo-info strong {
  color: #40505a;
  font-size: 0.69rem;
}

.pago-articulo-info span,
.pago-articulo-info small {
  color: #8a969e;
  font-size: 0.6rem;
}

.pago-articulo-monto {
  color: #43525b;
  font-size: 0.72rem;
}

.pago-error-mobile {
  margin-top: 7px;
  color: rgb(var(--v-theme-error));
  font-size: 0.65rem;
}

.plan-pagos-hoja {
  overflow: hidden;
  background: #fff;
}

.plan-pagos-hoja__encabezado {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 17px 19px;
  background: #f6f8f9;
}

.plan-pagos-hoja__encabezado > div {
  display: flex;
  flex-direction: column;
}

.plan-pagos-hoja__encabezado span {
  color: #8e9aa2;
  font-size: 0.62rem;
}

.plan-pagos-hoja__encabezado strong {
  color: #40505a;
  font-size: 0.76rem;
}

.plan-pagos-listado {
  display: flex;
  flex-direction: column;
}

.plan-pago {
  padding: 14px 19px;
  border-bottom: 1px solid rgba(47, 63, 73, 0.08);
}

.plan-pago__cabecera {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr) auto;
  align-items: center;
  gap: 13px;
}

.plan-pago__numero,
.plan-pago__total,
.plan-pago__fecha > div {
  display: flex;
  flex-direction: column;
}

.plan-pago__numero span,
.plan-pago__total span,
.plan-pago__fecha span {
  color: #8d989f;
  font-size: 0.6rem;
}

.plan-pago__numero strong,
.plan-pago__fecha strong {
  color: #40505a;
  font-size: 0.71rem;
}

.plan-pago__total {
  text-align: right;
}

.plan-pago__total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 0.79rem;
}

.plan-pago__fecha {
  display: flex;
  align-items: center;
  gap: 7px;
}

.plan-pago__articulos {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 9px;
}

.plan-pago__articulo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 13px;
  padding: 7px 10px;
  border-radius: 8px;
  background: #f8fafb;
}

.plan-pago__articulo > div {
  display: flex;
  flex-direction: column;
}

.plan-pago__articulo strong {
  color: #44525b;
  font-size: 0.68rem;
}

.plan-pago__articulo span,
.plan-pago__articulo small {
  color: #8a969d;
  font-size: 0.58rem;
}

.plan-pago__error {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 7px;
  color: rgb(var(--v-theme-error));
  font-size: 0.64rem;
}

.plan-pagos-hoja__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 19px;
  background: rgba(var(--v-theme-primary), 0.06);
}

.plan-pagos-hoja__total span {
  color: #71808a;
  font-size: 0.7rem;
}

.plan-pagos-hoja__total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 0.9rem;
}

.resumen-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11px;
}

.resumen-item {
  display: flex;
  flex-direction: column;
  padding: 15px;
  border: 1px solid rgba(40, 55, 67, 0.09);
  border-radius: 14px;
  background: #f8fafb;
}

.resumen-item span {
  color: #88939c;
  font-size: 0.69rem;
}

.resumen-item strong {
  color: #34424c;
  font-size: 0.9rem;
}

.resumen-item.principal {
  background: rgba(var(--v-theme-primary), 0.08);
}

.resumen-item.principal strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1.06rem;
}

.distribucion-cuotas {
  margin-top: 18px;
  overflow: hidden;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 15px;
  background: #fff;
}

.distribucion-cuotas__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 14px 16px;
  background: #f7f9fa;
}

.distribucion-cuotas__header > div {
  display: flex;
  flex-direction: column;
}

.distribucion-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.58rem;
  font-weight: 850;
  letter-spacing: 0.06em;
}

.distribucion-cuotas__header strong {
  color: #40505a;
  font-size: 0.78rem;
}

.distribucion-cuotas__header small {
  color: #8a969d;
  font-size: 0.62rem;
}

.distribucion-cuotas__lista {
  display: flex;
  flex-direction: column;
}

.distribucion-cuotas__fila {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-top: 1px solid rgba(47, 63, 73, 0.06);
}

.distribucion-cuotas__fila > div:first-child {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.distribucion-cuotas__fila strong {
  color: #41505a;
  font-size: 0.72rem;
}

.distribucion-cuotas__fila span {
  color: #829098;
  font-size: 0.64rem;
}

.distribucion-cuotas__vacio {
  padding: 20px;
  color: #89959d;
  font-size: 0.7rem;
  text-align: center;
}

.distribucion-cuotas__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-top: 1px solid rgba(47, 63, 73, 0.08);
  background: rgba(var(--v-theme-primary), 0.05);
}

.distribucion-cuotas__total span {
  color: #71808a;
  font-size: 0.69rem;
}

.distribucion-cuotas__total strong {
  color: rgb(var(--v-theme-primary));
  font-size: 0.82rem;
}

.confirmacion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

/* ==================================================================
   MODAL MOTOCICLETAS
================================================================== */

.motos-dialog {
  overflow: hidden;
}

.motos-dialog__header {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 17px 19px;
}

.motos-dialog__icono {
  display: flex;
  width: 47px;
  height: 47px;
  flex: 0 0 47px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.motos-dialog__titulo {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.motos-dialog__titulo > span {
  color: rgb(var(--v-theme-primary));
  font-size: 0.61rem;
  font-weight: 850;
  letter-spacing: 0.06em;
}

.motos-dialog__titulo strong {
  color: #34434d;
  font-size: 0.96rem;
}

.motos-dialog__titulo small {
  overflow: hidden;
  color: #85929a;
  font-size: 0.66rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.motos-dialog__contenido {
  max-height: 68vh;
  padding: 17px;
}

.motos-lista {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px;
}

.moto-card {
  position: relative;
  width: 100%;
  padding: 14px;
  overflow: hidden;
  border: 1px solid rgba(47, 63, 73, 0.12);
  border-radius: 15px;
  text-align: left;
  background: #fff;
  cursor: pointer;
  transition:
      border-color 0.16s ease,
      background 0.16s ease,
      transform 0.16s ease;
}

.moto-card:hover {
  border-color: rgba(var(--v-theme-primary), 0.45);
  background: rgba(var(--v-theme-primary), 0.025);
  transform: translateY(-1px);
}

.moto-card--seleccionada {
  border: 2px solid rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.055);
}

.moto-card__cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.moto-card__icono {
  color: rgb(var(--v-theme-primary));
}

.moto-card__principal {
  display: flex;
  min-width: 0;
  flex-direction: column;
  margin-top: 11px;
}

.moto-card__principal span,
.moto-card__datos span {
  color: #8b979e;
  font-size: 0.6rem;
}

.moto-card__principal strong {
  overflow: hidden;
  color: #34444e;
  font-size: 0.82rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.moto-card__datos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
  margin-top: 11px;
}

.moto-card__datos > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.moto-card__datos strong {
  overflow: hidden;
  color: #47565f;
  font-size: 0.69rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.moto-card__check {
  display: flex;
  align-items: center;
  gap: 5px;
  padding-top: 10px;
  margin-top: 11px;
  border-top: 1px solid rgba(var(--v-theme-primary), 0.14);
  color: rgb(var(--v-theme-primary));
  font-size: 0.65rem;
  font-weight: 750;
}

.motos-vacio {
  display: flex;
  min-height: 250px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 6px;
  color: #87949c;
  text-align: center;
}

.motos-vacio strong {
  color: #43525b;
}

.motos-vacio span {
  max-width: 420px;
  font-size: 0.7rem;
}

.motos-dialog__acciones {
  padding: 12px 17px;
}

/* ==================================================================
   FOTO SERIE
================================================================== */

.foto-serie-dialog__title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.foto-serie-dialog__title > div:nth-child(2) {
  display: flex;
  flex-direction: column;
}

.foto-serie-dialog__title strong {
  color: #34434d;
  font-size: 0.88rem;
}

.foto-serie-dialog__title span {
  color: #89959d;
  font-size: 0.65rem;
}

.foto-serie-dialog__icono {
  display: flex;
  width: 42px;
  height: 42px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.foto-serie-preview {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 12px;
}

.foto-serie-preview img {
  display: block;
  width: 100%;
  max-height: 350px;
  object-fit: contain;
  border-radius: 12px;
}

.foto-serie-grande {
  display: block;
  width: 100%;
  max-height: 75vh;
  object-fit: contain;
}

/* ==================================================================
   RESPONSIVE
================================================================== */

@media (min-width: 1050px) {
  .articulo-campos:has(.v-input:nth-child(4)) {
    grid-template-columns:
        repeat(
            4,
            minmax(0, 1fr)
        );
  }
}

@media (max-width: 900px) {
  .resumen-grid {
    grid-template-columns:
        repeat(
            2,
            minmax(0, 1fr)
        );
  }

  .pago-compacto__cabecera {
    grid-template-columns:
        minmax(0, 1fr)
        auto;
  }

  .pago-fecha-lectura {
    grid-column: 1 / -1;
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

  .articulo-compacto__acciones .v-btn {
    width: 100%;
  }

  .articulo-campos {
    grid-template-columns: 1fr;
    gap: 10px;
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

  .pagos-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .pagos-vista-toggle {
    width: 100%;
  }

  .pagos-vista-toggle .v-btn {
    flex: 1;
  }

  .pago-compacto__cabecera {
    grid-template-columns: 1fr;
  }

  .pago-compacto__total {
    align-items: flex-start;
    text-align: left;
  }

  .pago-fecha-lectura {
    grid-column: auto;
  }

  .plan-pago__cabecera {
    grid-template-columns: 1fr 1fr;
  }

  .plan-pago__fecha {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .motos-lista {
    grid-template-columns: 1fr;
  }

  .motos-dialog__contenido {
    max-height: 70vh;
    padding: 12px;
  }

  .motos-dialog__header {
    padding: 13px;
  }

  .motos-dialog__acciones {
    padding: 11px 12px;
  }

  .motos-dialog__acciones .v-btn:last-child {
    flex: 1;
  }

  .motocicleta-seleccionada {
    align-items: flex-start;
  }
}

@media (max-width: 430px) {
  .motos-dialog__icono {
    display: none;
  }

  .moto-card__datos {
    grid-template-columns: 1fr;
  }

  .motos-dialog__acciones {
    align-items: stretch;
    flex-direction: column-reverse;
  }

  .motos-dialog__acciones .v-btn {
    width: 100%;
  }

  .plan-pagos-hoja__encabezado {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .plan-pago__cabecera {
    grid-template-columns: 1fr;
  }

  .plan-pago__fecha {
    grid-column: auto;
    grid-row: auto;
  }

  .plan-pago__total {
    text-align: left;
  }

  .distribucion-cuotas__header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
