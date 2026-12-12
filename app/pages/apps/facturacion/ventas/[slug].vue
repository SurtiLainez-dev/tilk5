<template>
  <div class="facturacion-page">

    <template v-if="venta">
      <CalendarioPagosDrawer v-if="calendarioDisponible" v-model="calendarioPagosAbierto"
          :slug="slug" :codigo="venta.cod" />

      <!-- ============================================================
           HERO
      ============================================================= -->
      <section class="venta-hero">

        <div class="hero-main">

          <div class="hero-icon">
            <v-icon
                :icon="estadoProcesoIcon"
                size="32"
            />
          </div>

          <div class="hero-info">

            <div class="hero-back">
              <v-btn
                  variant="text"
                  color="primary"
                  prepend-icon="mdi-arrow-left"
                  @click="volverCola"
              >
                Volver a colas
              </v-btn>
              <v-btn v-if="calendarioDisponible" variant="tonal" color="primary"
                  prepend-icon="mdi-calendar-clock" @click="calendarioPagosAbierto = true">
                Ajustar fechas o dividir pagos
              </v-btn>
            </div>

            <br>

            <span class="hero-kicker">
              REVISIÓN DE FACTURACIÓN
            </span>

            <h1>
              {{ venta.cod }}
            </h1>

            <div class="hero-cliente">

              <strong>
                {{ nombreCliente }}
              </strong>

              <span v-if="venta.cliente?.identidad">
                · {{ venta.cliente.identidad }}
              </span>

            </div>

          </div>

        </div>

        <!-- ESTADO GENERAL -->
        <v-chip
            :color="estadoProcesoColor"
            variant="tonal"
            size="large"
            :prepend-icon="estadoProcesoIcon"
        >
          {{ estadoProcesoTexto }}
        </v-chip>

        <!-- RESUMEN -->
        <div class="hero-resumen">

          <div class="hero-dato">
            <span>Total</span>
            <strong class="primary-text">
              {{ moneda(venta.total) }}
            </strong>
          </div>

          <div class="hero-dato">
            <span>Tipo</span>
            <strong>
              {{ venta.tipo_venta === 1 ? "Contado" : "Crédito" }}
            </strong>
          </div>

          <div class="hero-dato">
            <span>Sucursal</span>
            <strong>
              {{ venta.sucursal?.nombre || "No definida" }}
            </strong>
          </div>

          <div class="hero-dato">
            <span>Vendedor</span>
            <strong>
              {{ nombreVendedor }}
            </strong>
          </div>

          <div class="hero-dato">
            <span>Fecha</span>
            <strong>
              {{ fechaBonita(venta.created_at) }}
            </strong>
          </div>

          <div class="hero-dato">
            <span>Revisión ventas</span>

            <strong
                :class="
                  ventaRevisada
                    ? 'estado-completo'
                    : 'estado-pendiente'
                "
            >
              {{ ventaRevisada ? "Revisada" : "Pendiente" }}
            </strong>
          </div>

          <div class="hero-dato">
            <span>Salida inventario</span>

            <strong
                :class="
                  salidaInventarioRealizada
                    ? 'estado-completo'
                    : 'estado-pendiente'
                "
            >
              {{
                salidaInventarioRealizada
                    ? "Realizada"
                    : "Pendiente"
              }}
            </strong>
          </div>

          <div class="hero-dato">
            <span>Facturación</span>

            <strong
                :class="
                  ventaFacturada
                    ? 'estado-completo'
                    : 'estado-pendiente'
                "
            >
              {{ ventaFacturada ? "Facturada" : "Pendiente" }}
            </strong>
          </div>

        </div>

        <!-- ACCIÓN -->
        <div
            v-if="
              puedeHacerSalidaInventario ||
              puedeFacturar ||
              ventaFacturada
            "
            class="proceso-action"
        >

          <template v-if="puedeHacerSalidaInventario">

            <div class="proceso-action-info">

              <div class="proceso-action-icon proceso-action-icon--inventario">
                <v-icon
                    icon="mdi-package-variant-minus"
                    size="27"
                />
              </div>

              <div>
                <span class="proceso-action-kicker">
                  SIGUIENTE PASO
                </span>

                <strong>
                  Realizar salida de inventario
                </strong>

                <small>
                  La venta ya fue revisada por Ventas.
                  Verifica los artículos, series, stock y regalías
                  antes de realizar la salida.
                </small>
              </div>

            </div>

            <v-btn
                color="primary"
                variant="flat"
                size="large"
                prepend-icon="mdi-package-variant-minus"
                @click="abrirSalidaInventario"
            >
              Salida de inventario
            </v-btn>

          </template>

          <template v-else-if="puedeFacturar">

            <div class="proceso-action-info">

              <div class="proceso-action-icon proceso-action-icon--facturar">
                <v-icon
                    icon="mdi-receipt-text-check-outline"
                    size="27"
                />
              </div>

              <div>
                <span class="proceso-action-kicker">
                  SIGUIENTE PASO
                </span>

                <strong>
                  Venta lista para facturar
                </strong>

                <small>
                  La salida de inventario ya fue realizada.
                  Puedes continuar con la facturación de la venta.
                </small>
              </div>

            </div>

            <v-btn
                color="success"
                variant="flat"
                size="large"
                prepend-icon="mdi-receipt-text-check-outline"
                @click="facturarVenta"
            >
              Facturar
            </v-btn>

          </template>

          <template v-else-if="ventaFacturada">

            <div class="proceso-completado">

              <div class="proceso-completado-icon">
                <v-icon
                    icon="mdi-check-decagram-outline"
                    size="28"
                />
              </div>

              <div>
                <strong>
                  Venta facturada
                </strong>

                <span>
                  La salida de inventario y la facturación
                  fueron completadas correctamente.
                </span>
              </div>

            </div>

          </template>

        </div>

      </section>

      <!-- ============================================================
           PANELES
      ============================================================= -->
      <v-expansion-panels
          v-model="paneles"
          multiple
          class="facturacion-panels"
      >

        <!-- ==========================================================
             ARTÍCULOS
        =========================================================== -->
        <v-expansion-panel
            value="articulos"
            rounded="xl"
        >

          <v-expansion-panel-title>

            <div class="panel-title">

              <div class="panel-number">
                1
              </div>

              <div class="panel-title-info">
                <strong>
                  Artículos de la venta
                </strong>

                <span>
                  Inventario, series y datos de los artículos.
                </span>
              </div>

              <v-chip
                  size="small"
                  color="primary"
                  variant="tonal"
                  class="panel-chip"
              >
                {{ articulos.length }}
              </v-chip>

            </div>

          </v-expansion-panel-title>

          <v-expansion-panel-text>

            <div
                v-if="articulos.length"
                class="articulos-lista"
            >

              <article
                  v-for="(item, index) in articulos"
                  :key="item.factura_contado_id"
                  class="articulo-card"
              >

                <!-- CABECERA ARTÍCULO -->
                <div class="articulo-head">

                  <div class="articulo-numero">
                    {{ index + 1 }}
                  </div>

                  <div class="articulo-identidad">

                    <strong>
                      {{ item.articulo?.nombre || "Artículo" }}
                    </strong>

                    <div class="articulo-sub">

                      <span v-if="item.articulo?.marca">
                        {{ item.articulo.marca }}
                      </span>

                      <span v-if="item.articulo?.modelo">
                        · {{ item.articulo.modelo }}
                      </span>

                      <span v-if="item.articulo?.codigo">
                        · {{ item.articulo.codigo }}
                      </span>

                    </div>

                  </div>

                  <div class="articulo-precio">

                    <span>
                      Precio
                    </span>

                    <strong>
                      {{ moneda(item.precio) }}
                    </strong>

                  </div>

                </div>

                <!-- ==================================================
                     DATOS ARTÍCULO
                =================================================== -->
                <div class="articulo-datos">

                  <!-- STOCK -->
                  <div class="dato-box stock-box">

                    <span>
                      Stock en sucursal
                    </span>

                    <div class="stock-value">

                      <v-icon
                          icon="mdi-package-variant-closed"
                          size="18"
                      />

                      <strong
                          :class="
                            stockClass(
                              item.stock?.disponible,
                              item.cantidad
                            )
                          "
                      >
                        {{ Number(item.stock?.disponible ?? 0) }}
                      </strong>

                      <small>
                        disponibles
                      </small>

                    </div>

                  </div>

                  <!-- CANTIDAD -->
                  <div class="dato-box">

                    <span>
                      Cantidad venta
                    </span>

                    <strong>
                      {{ item.cantidad }}
                    </strong>

                  </div>

                  <!-- SERIE FABRICANTE -->
                  <div class="dato-box">

                    <span>
                      Serie fabricante
                    </span>

                    <strong>
                      {{
                        item.remision?.serie_fabricante ||
                        "No definida"
                      }}
                    </strong>

                  </div>

                  <!-- SERIE SISTEMA -->
                  <div class="dato-box">

                    <span>
                      Serie sistema
                    </span>

                    <strong>
                      {{
                        item.remision?.serie_sistema ||
                        "No definida"
                      }}
                    </strong>

                  </div>

                  <!-- COLOR -->
                  <div class="dato-box">

                    <span>
                      Color
                    </span>

                    <strong>
                      {{
                        item.remision?.color ||
                        "No definido"
                      }}
                    </strong>

                  </div>

                  <!-- ==================================================
                       DOCUMENTOS DE LA REMISIÓN
                  =================================================== -->
                  <button
                      type="button"
                      class="dato-box documentos-remision-box"
                      :class="{
                        'documentos-remision-box--vacio':
                          cantidadDocumentosRemision(item) === 0
                      }"
                      :disabled="
                        cantidadDocumentosRemision(item) === 0
                      "
                      @click="abrirDocumentosRemision(item)"
                  >

                    <span>
                      Documentos
                    </span>

                    <div class="documentos-remision-value">

                      <div class="documentos-remision-icon">

                        <v-icon
                            :icon="
                              cantidadDocumentosRemision(item)
                                ? 'mdi-image-multiple-outline'
                                : 'mdi-image-off-outline'
                            "
                            size="19"
                        />

                      </div>

                      <strong>
                        {{ cantidadDocumentosRemision(item) }}
                      </strong>

                      <small>
                        {{
                          cantidadDocumentosRemision(item) === 1
                              ? "archivo"
                              : "archivos"
                        }}
                      </small>

                      <v-icon
                          v-if="cantidadDocumentosRemision(item)"
                          icon="mdi-chevron-right"
                          size="18"
                          class="documentos-remision-arrow"
                      />

                    </div>

                  </button>

                </div>

                <!-- ==================================================
                     MOTOCICLETA
                =================================================== -->
                <div
                    v-if="
                      item.articulo?.is_motocicleta &&
                      item.remision?.motocicleta
                    "
                    class="moto-box"
                >

                  <div class="moto-title">

                    <v-icon
                        icon="mdi-motorbike"
                        size="24"
                    />

                    <div>
                      <strong>
                        Datos de motocicleta
                      </strong>

                      <span>
                        Información vinculada a la remisión.
                      </span>
                    </div>

                  </div>

                  <div class="moto-grid">

                    <div
                        v-for="(valor, campo) in item.remision.motocicleta"
                        :key="campo"
                        class="moto-dato"
                    >

                      <span>
                        {{ nombreCampo(String(campo)) }}
                      </span>

                      <strong>
                        {{ valor ?? "No definido" }}
                      </strong>

                    </div>

                  </div>

                </div>

                <!-- ALERTA STOCK -->
                <v-alert
                    v-if="
                      Number(item.stock?.disponible ?? 0) <
                      Number(item.cantidad ?? 0)
                    "
                    type="warning"
                    variant="tonal"
                    density="compact"
                    rounded="lg"
                    class="mt-4"
                >
                  El stock disponible en esta sucursal es menor
                  a la cantidad requerida.
                </v-alert>

              </article>

            </div>

            <div
                v-else
                class="empty-state"
            >

              <v-icon
                  icon="mdi-package-variant"
                  size="38"
              />

              <strong>
                No hay artículos vinculados
              </strong>

            </div>

          </v-expansion-panel-text>

        </v-expansion-panel>

        <!-- ==========================================================
             REGALÍAS
        =========================================================== -->
        <v-expansion-panel
            value="regalias"
            rounded="xl"
        >

          <v-expansion-panel-title>

            <div class="panel-title">

              <div class="panel-number">
                2
              </div>

              <div class="panel-title-info">
                <strong>
                  Regalías
                </strong>

                <span>
                  Artículos de cortesía vinculados a esta venta.
                </span>
              </div>

              <v-chip
                  size="small"
                  :color="regalias.length ? 'primary' : undefined"
                  variant="tonal"
                  class="panel-chip"
              >
                {{ regalias.length }}
              </v-chip>

            </div>

          </v-expansion-panel-title>

          <v-expansion-panel-text>

            <div
                v-if="regalias.length"
                class="regalias-grid"
            >

              <article
                  v-for="(regalia, index) in regalias"
                  :key="regalia.id"
                  class="regalia-card"
              >

                <div class="regalia-icon">
                  <v-icon
                      icon="mdi-gift-outline"
                      size="25"
                  />
                </div>

                <div class="regalia-info">

                  <span>
                    Regalía #{{ index + 1 }}
                  </span>

                  <strong>
                    {{ regalia.articulo?.nombre || "Artículo" }}
                  </strong>

                  <small>
                    {{ regalia.articulo?.codigo || "Sin código" }}
                  </small>

                </div>

                <v-tooltip
                    v-if="!salidaInventarioRealizada"
                    text="Quitar regalía"
                    location="top"
                >

                  <template #activator="{ props }">

                    <v-btn
                        v-bind="props"
                        icon="mdi-delete-outline"
                        color="error"
                        variant="tonal"
                        :loading="eliminandoRegalia === regalia.id"
                        :disabled="
                          eliminandoRegalia !== null &&
                          eliminandoRegalia !== regalia.id
                        "
                        @click="eliminarRegalia(regalia)"
                    />

                  </template>

                </v-tooltip>

              </article>

            </div>

            <div
                v-else
                class="empty-state compacto"
            >

              <v-icon
                  icon="mdi-gift-off-outline"
                  size="34"
              />

              <strong>
                Esta venta no contiene regalías
              </strong>

              <span>
                No hay artículos de cortesía pendientes de salida.
              </span>

            </div>

          </v-expansion-panel-text>

        </v-expansion-panel>

        <!-- ==========================================================
             DOCUMENTOS VENTA
        =========================================================== -->
        <v-expansion-panel
            value="documentosVenta"
            rounded="xl"
        >

          <v-expansion-panel-title>

            <div class="panel-title">

              <div class="panel-number">
                3
              </div>

              <div class="panel-title-info">

                <strong>
                  Documentos de la venta
                </strong>

                <span>
                  Contrato y documentación cargada en el expediente.
                </span>

              </div>

              <v-chip
                  size="small"
                  color="primary"
                  variant="tonal"
                  class="panel-chip"
              >
                {{ documentosVenta.length }}
              </v-chip>

            </div>

          </v-expansion-panel-title>

          <v-expansion-panel-text>

            <div
                v-if="documentosVenta.length"
                class="documentos-grid"
            >

              <article
                  v-for="documento in documentosVenta"
                  :key="`${documento.tipo}-${documento.id}`"
                  class="documento-card"
              >

                <div class="documento-icon">

                  <v-icon
                      :icon="
                        documento.tipo === 'CONTRATO'
                          ? 'mdi-file-document-outline'
                          : 'mdi-shield-check-outline'
                      "
                      size="26"
                  />

                </div>

                <div class="documento-info">

                  <strong>
                    {{ documento.nombre }}
                  </strong>

                  <span>
                    {{ fechaBonita(documento.created_at) }}
                  </span>

                </div>

                <v-tooltip
                    text="Ver documento"
                    location="top"
                >

                  <template #activator="{ props }">

                    <v-btn
                        v-bind="props"
                        icon="mdi-eye-outline"
                        color="primary"
                        variant="tonal"
                        :loading="
                          cargandoDocumento ===
                          `venta-${documento.id}-${documento.tipo}`
                        "
                        @click="handleOpenDocument(documento, 'venta')"
                    />

                  </template>

                </v-tooltip>

              </article>

            </div>

            <v-alert
                v-else
                type="warning"
                variant="tonal"
                rounded="lg"
            >
              Esta venta todavía no tiene documentos cargados.
            </v-alert>

          </v-expansion-panel-text>

        </v-expansion-panel>

        <!-- ==========================================================
             DOCUMENTOS CLIENTE
        =========================================================== -->
        <v-expansion-panel
            value="documentosCliente"
            rounded="xl"
        >

          <v-expansion-panel-title>

            <div class="panel-title">

              <div class="panel-number">
                4
              </div>

              <div class="panel-title-info">

                <strong>
                  Documentos del cliente
                </strong>

                <span>
                  Documentación disponible en el perfil del cliente.
                </span>

              </div>

              <v-chip
                  size="small"
                  color="primary"
                  variant="tonal"
                  class="panel-chip"
              >
                {{ documentosCliente.length }}
              </v-chip>

            </div>

          </v-expansion-panel-title>

          <v-expansion-panel-text>

            <div
                v-if="documentosCliente.length"
                class="perfil-documentos-lista"
            >

              <article
                  v-for="documento in documentosCliente"
                  :key="documento.id"
                  class="perfil-documento"
                  :class="{
                    desactualizado: !documento.actual
                  }"
              >

                <div
                    class="perfil-doc-icon"
                    :class="{
                      actual: documento.actual
                    }"
                >

                  <v-icon
                      :icon="
                        documento.actual
                          ? 'mdi-file-check-outline'
                          : 'mdi-file-clock-outline'
                      "
                      size="23"
                  />

                </div>

                <div class="perfil-doc-info">

                  <strong>
                    {{ documento.detalle || "Documento" }}
                  </strong>

                  <span>
                    {{
                      documento.actual
                          ? "Documento actual"
                          : "Documento desactualizado"
                    }}
                  </span>

                </div>

                <v-chip
                    size="small"
                    :color="
                      documento.actual
                        ? 'success'
                        : 'warning'
                    "
                    variant="tonal"
                >
                  {{
                    documento.actual
                        ? "Actual"
                        : "Anterior"
                  }}
                </v-chip>

                <v-tooltip
                    text="Ver documento"
                    location="top"
                >

                  <template #activator="{ props }">

                    <v-btn
                        v-bind="props"
                        icon="mdi-eye-outline"
                        color="primary"
                        variant="text"
                        :loading="
                          cargandoDocumento ===
                          `perfil-${documento.id}`
                        "
                        @click="handleOpenDocument(documento, 'perfil')"
                    />

                  </template>

                </v-tooltip>

              </article>

            </div>

            <div
                v-else
                class="empty-state compacto"
            >

              <v-icon
                  icon="mdi-file-document-remove-outline"
                  size="34"
              />

              <strong>
                El cliente no tiene documentos
              </strong>

            </div>

          </v-expansion-panel-text>

        </v-expansion-panel>

        <!-- ==========================================================
             RESUMEN
        =========================================================== -->
        <v-expansion-panel
            value="resumen"
            rounded="xl"
        >

          <v-expansion-panel-title>

            <div class="panel-title">

              <div class="panel-number">
                5
              </div>

              <div class="panel-title-info">

                <strong>
                  Resumen para facturación
                </strong>

                <span>
                  Verifica la información antes de continuar.
                </span>

              </div>

            </div>

          </v-expansion-panel-title>

          <v-expansion-panel-text>

            <div class="resumen-grid">

              <div class="resumen-item">
                <span>Total venta</span>
                <strong class="primary-text">
                  {{ moneda(venta.total) }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>Artículos</span>
                <strong>
                  {{ articulos.length }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>Regalías</span>
                <strong>
                  {{ regalias.length }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>Documentos venta</span>
                <strong>
                  {{ documentosVenta.length }}
                </strong>
              </div>

              <div class="resumen-item">
                <span>Documentos cliente</span>
                <strong>
                  {{ documentosCliente.length }}
                </strong>
              </div>

              <div class="resumen-item principal">
                <span>Estado</span>
                <strong>
                  {{ estadoProcesoTexto }}
                </strong>
              </div>

              <div class="resumen-item">

                <span>
                  Revisión ventas
                </span>

                <strong
                    :class="
                      ventaRevisada
                        ? 'estado-completo'
                        : 'estado-pendiente'
                    "
                >
                  {{
                    ventaRevisada
                        ? "Completada"
                        : "Pendiente"
                  }}
                </strong>

              </div>

              <div class="resumen-item">

                <span>
                  Salida inventario
                </span>

                <strong
                    :class="
                      salidaInventarioRealizada
                        ? 'estado-completo'
                        : 'estado-pendiente'
                    "
                >
                  {{
                    salidaInventarioRealizada
                        ? "Completada"
                        : "Pendiente"
                  }}
                </strong>

              </div>

              <div class="resumen-item">

                <span>
                  Facturación
                </span>

                <strong
                    :class="
                      ventaFacturada
                        ? 'estado-completo'
                        : 'estado-pendiente'
                    "
                >
                  {{
                    ventaFacturada
                        ? "Completada"
                        : "Pendiente"
                  }}
                </strong>

              </div>

            </div>

            <v-divider class="my-5" />

            <v-alert
                v-if="hayProblemasStock"
                type="warning"
                variant="tonal"
                rounded="lg"
            >
              Uno o más artículos no tienen stock suficiente
              en esta sucursal.
            </v-alert>

            <v-alert
                v-else
                type="success"
                variant="tonal"
                rounded="lg"
            >
              Los artículos cuentan con stock suficiente
              según la información disponible.
            </v-alert>

          </v-expansion-panel-text>

        </v-expansion-panel>

      </v-expansion-panels>

    </template>

    <!-- ================================================================
         LOADING
    ================================================================= -->
    <div
        v-else
        class="loading-page"
    >

      <v-progress-circular
          indeterminate
          color="primary"
          size="45"
      />

      <span>
        Cargando información de la venta...
      </span>

    </div>

    <!-- ================================================================
         MODAL DOCUMENTOS DE REMISIÓN
    ================================================================= -->
    <v-dialog
        v-model="dialogDocumentosRemision"
        max-width="820"
        scrollable
    >

      <v-card
          rounded="xl"
          class="remision-documentos-modal"
      >

        <div class="remision-documentos-header">

          <div class="remision-documentos-header-icon">

            <v-icon
                icon="mdi-image-multiple-outline"
                size="25"
            />

          </div>

          <div class="remision-documentos-header-info">

            <span>
              DOCUMENTOS DE LA SERIE
            </span>

            <strong>
              {{
                articuloDocumentosSeleccionado?.articulo?.nombre ||
                "Artículo"
              }}
            </strong>

            <small>
              Serie:
              {{
                articuloDocumentosSeleccionado?.remision?.serie_fabricante ||
                articuloDocumentosSeleccionado?.remision?.serie_sistema ||
                "No definida"
              }}
            </small>

          </div>

          <v-spacer />

          <v-btn
              icon="mdi-close"
              variant="text"
              @click="cerrarDocumentosRemision"
          />

        </div>

        <v-divider />

        <v-card-text class="remision-documentos-body">

          <div
              v-if="documentosRemisionSeleccionados.length"
              class="remision-documentos-lista"
          >

            <button
                v-for="(documento, index) in documentosRemisionSeleccionados"
                :key="documento.id ?? index"
                type="button"
                class="remision-documento-item"
                :disabled="
                  cargandoDocumentoRemision ===
                  `remision-${documento.id ?? index}`
                "
                @click="abrirDocumentoRemision(documento, index)"
            >

              <div class="remision-documento-icon">

                <v-progress-circular
                    v-if="
                      cargandoDocumentoRemision ===
                      `remision-${documento.id ?? index}`
                    "
                    indeterminate
                    size="22"
                    width="2"
                    color="primary"
                />

                <v-icon
                    v-else
                    icon="mdi-image-outline"
                    size="25"
                />

              </div>

              <div class="remision-documento-info">

                <strong>
                  {{
                    nombreDocumentoRemision(
                        documento,
                        index
                    )
                  }}
                </strong>

                <span>
                  {{
                    documento.detalle
                        ? "Documento identificado"
                        : `Documento #${index + 1}`
                  }}
                </span>

              </div>

              <v-chip
                  color="success"
                  variant="tonal"
                  size="small"
              >
                Disponible
              </v-chip>

              <v-icon
                  icon="mdi-chevron-right"
                  size="22"
                  class="remision-documento-chevron"
              />

            </button>

          </div>

          <div
              v-else
              class="remision-documentos-vacio"
          >

            <v-icon
                icon="mdi-image-off-outline"
                size="42"
            />

            <strong>
              No hay documentos
            </strong>

            <span>
              Esta serie no tiene fotografías o documentos vinculados.
            </span>

          </div>

        </v-card-text>

        <v-divider />

        <v-card-actions class="remision-documentos-actions">

          <div class="remision-documentos-total">

            <v-icon
                icon="mdi-image-multiple-outline"
                size="18"
            />

            <span>
              {{ documentosRemisionSeleccionados.length }}
              {{
                documentosRemisionSeleccionados.length === 1
                    ? "documento"
                    : "documentos"
              }}
            </span>

          </div>

          <v-spacer />

          <v-btn
              variant="text"
              @click="cerrarDocumentosRemision"
          >
            Cerrar
          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

    <!-- ================================================================
         VIEWER DOCUMENTOS / FOTOS
    ================================================================= -->
    <v-dialog
        v-model="dialogViewer"
        fullscreen
        transition="dialog-bottom-transition"
    >

      <v-card>

        <v-toolbar
            density="comfortable"
            color="primary"
        >

          <v-toolbar-title>
            {{
              selectedDocument?.nombre ||
              selectedDocument?.detalle ||
              "Vista previa"
            }}
          </v-toolbar-title>

          <v-spacer />

          <v-btn
              icon
              @click="closeViewer"
          >
            <v-icon>
              mdi-close
            </v-icon>
          </v-btn>

        </v-toolbar>

        <v-card-text class="pa-0 viewer-body">

          <iframe
              v-if="urlSelected"
              :src="urlSelected"
              class="viewer-frame"
          />

        </v-card-text>

        <v-card-actions class="pa-3 border-t">

          <v-spacer />

          <v-btn
              color="primary"
              variant="flat"
              @click="closeViewer"
          >
            Cerrar
          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

  </div>
</template>

<script setup lang="ts">
import CalendarioPagosDrawer from '~/components/tilk/facturacion/CalendarioPagosDrawer.vue'

const calendarioPagosAbierto = ref(false)

import {
  computed,
  onMounted,
  ref
} from "vue"

import {
  useRoute,
  useRouter
} from "vue-router"

import {
  useUiStore
} from "~/store/ui"

import {
  VentasService
} from "~/services/ventas/ventas.service"


/* ================================================================
   NUXT / STORES / SERVICES
================================================================ */

const {
  $api
} = useNuxtApp()

const route =
    useRoute()

const router =
    useRouter()

const ui =
    useUiStore()

const useVentas =
    VentasService()


/* ================================================================
   ROUTE
================================================================ */

const slug =
    String(
        route.params.slug ||
        ""
    )

const { $api2: apiCalendario } = useNuxtApp()
const calendarioDisponible = ref(false)
onMounted(async () => {
  if (!slug) return
  try {
    const respuesta = await apiCalendario.get('facturacion/ventas/' + encodeURIComponent(slug) + '/calendario-pagos', {
      validateStatus: (estado: number) => [200, 403, 404].includes(estado),
    })
    calendarioDisponible.value = respuesta.status === 200
    calendarioPagosAbierto.value = calendarioDisponible.value && route.query.calendario === '1'
  } catch {
    // El servidor determina si es una venta a crédito accesible para Facturación.
  }
})


/* ================================================================
   ESTADO GENERAL
================================================================ */

const datos =
    ref<any>(null)

const cargando =
    ref(false)

const paneles =
    ref([
      "articulos",
      "regalias",
      "documentosVenta",
      "documentosCliente",
      "resumen"
    ])


/* ================================================================
   VIEWER GENERAL DE DOCUMENTOS
================================================================ */

const dialogViewer =
    ref(false)

const urlSelected =
    ref("")

const selectedDocument =
    ref<any>(null)

const cargandoDocumento =
    ref<string | null>(null)


/* ================================================================
   REGALÍAS
================================================================ */

const eliminandoRegalia =
    ref<number | null>(null)


/* ================================================================
   DOCUMENTOS DE REMISIÓN
================================================================ */

const dialogDocumentosRemision =
    ref(false)

const articuloDocumentosSeleccionado =
    ref<any>(null)

const cargandoDocumentoRemision =
    ref<string | null>(null)

const volverListadoRemision =
    ref(false)


/* ================================================================
   DATOS PRINCIPALES
================================================================ */

/*
 * IMPORTANTE:
 *
 * El backend devuelve algo similar a:
 *
 * {
 *   data: {
 *      venta: {},
 *      articulos: [],
 *      regalias: [],
 *      documentos_cliente: []
 *   },
 *
 *   documentos: {
 *      contrato: "...",
 *      expediente: null,
 *      garantia_articulo: null,
 *      tarjeta_fisica: null,
 *      traspaso: null
 *   },
 *
 *   estado: true,
 *   mensaje: "..."
 * }
 *
 * Por eso datos.value guarda la respuesta COMPLETA.
 */

const venta =
    computed(() => {

      return (
          datos.value
              ?.data
              ?.venta
          ??
          null
      )
    })


const articulos =
    computed<any[]>(() => {

      return (
          datos.value
              ?.data
              ?.articulos
          ??
          []
      )
    })


const regalias =
    computed<any[]>(() => {

      return (
          datos.value
              ?.data
              ?.regalias
          ??
          []
      )
    })


const documentosCliente =
    computed<any[]>(() => {

      return (
          datos.value
              ?.data
              ?.documentos_cliente
          ??
          []
      )
    })


/* ================================================================
   DOCUMENTOS DE LA VENTA
================================================================ */

/*
 * documentos viene FUERA de data.
 *
 * Ejemplo:
 *
 * datos.value.documentos.contrato
 *
 * NO:
 *
 * datos.value.data.documentos.contrato
 */

const documentosVenta =
    computed<any[]>(() => {

      const documentos =
          datos.value
              ?.documentos

      if (!documentos) {
        return []
      }

      /*
       * Documentos que queremos mostrar.
       *
       * Si posteriormente quieres agregar:
       *
       * garantia_motocicleta
       * garantia_prendaria
       * hoja_abonos
       * hoja_entrega
       * factura_sar
       * etc.
       *
       * solamente se agregan aquí.
       */
      const configuracion = [

        {
          campo: "contrato",
          nombre: "Contrato",
          icon: "mdi-file-sign"
        },

        {
          campo: "expediente",
          nombre: "Expediente",
          icon: "mdi-folder-account-outline"
        },

        {
          campo: "garantia_articulo",
          nombre: "Garantía de artículo",
          icon: "mdi-shield-check-outline"
        },

        {
          campo: "tarjeta_fisica",
          nombre: "Tarjeta física",
          icon: "mdi-card-account-details-outline"
        },

        {
          campo: "traspaso",
          nombre: "Traspaso",
          icon: "mdi-swap-horizontal"
        }

      ]

      /*
       * Solamente mostramos documentos
       * que realmente tengan una ruta.
       */
      return configuracion
          .filter(
              (config) => {

                const ruta =
                    documentos?.[config.campo]

                return (
                    typeof ruta === "string"
                    &&
                    ruta.trim() !== ""
                )
              }
          )
          .map(
              (config) => {

                const ruta =
                    String(
                        documentos?.[config.campo] ??
                        ""
                    ).trim()

                return {

                  id:
                  documentos.id,

                  venta_id:
                  documentos.venta_id,

                  campo:
                  config.campo,

                  tipo:
                      config.campo.toUpperCase(),

                  nombre:
                  config.nombre,

                  icon:
                  config.icon,

                  url:
                  ruta,

                  disponible:
                      true,

                  created_at:
                      documentos.created_at ??
                      null,

                  updated_at:
                      documentos.updated_at ??
                      null

                }
              }
          )
    })


/* ================================================================
   DOCUMENTOS DE REMISIÓN SELECCIONADOS
================================================================ */

const documentosRemisionSeleccionados =
    computed<any[]>(() => {

      const documentos =
          articuloDocumentosSeleccionado
              .value
              ?.remision
              ?.documentos

      return Array.isArray(documentos)
          ? documentos
          : []
    })


/* ================================================================
   VOLVER
================================================================ */

const volverCola =
    () => {

      router.push(
          "/apps/facturacion/ventas/cola"
      )
    }


/* ================================================================
   ESTADOS DE LA VENTA
================================================================ */

const ventaRevisada =
    computed(() => {

      return (
          Number(
              venta.value
                  ?.revisado_ventas
              ??
              0
          ) === 1
      )
    })


const salidaInventarioRealizada =
    computed(() => {

      return (
          Number(
              venta.value
                  ?.is_aceptado
              ??
              0
          ) === 1
      )
    })


const ventaFacturada =
    computed(() => {

      return (
          Number(
              venta.value
                  ?.is_facturado
              ??
              0
          ) === 1
      )
    })


/* ================================================================
   BOTONES / PERMISOS
================================================================ */

const puedeHacerSalidaInventario =
    computed(() => {

      return (
          Number(
              venta.value
                  ?.revisado_ventas
              ??
              0
          ) === 1

          &&

          Number(
              venta.value
                  ?.is_aceptado
              ??
              0
          ) !== 1

          &&

          Number(
              venta.value
                  ?.is_facturado
              ??
              0
          ) === 0
      )
    })


const puedeFacturar =
    computed(() => {

      return (
          Number(
              venta.value
                  ?.revisado_ventas
              ??
              0
          ) === 1

          &&

          Number(
              venta.value
                  ?.is_aceptado
              ??
              0
          ) === 1

          &&

          Number(
              venta.value
                  ?.is_facturado
              ??
              0
          ) === 0
      )
    })


/* ================================================================
   ESTADO GENERAL
================================================================ */

const estadoProcesoTexto =
    computed(() => {

      if (!ventaRevisada.value) {

        return "Pendiente revisión de ventas"
      }

      if (!salidaInventarioRealizada.value) {

        return "Pendiente salida de inventario"
      }

      if (!ventaFacturada.value) {

        return "Pendiente de facturar"
      }

      return "Facturada"
    })


const estadoProcesoColor =
    computed(() => {

      if (!ventaRevisada.value) {

        return "warning"
      }

      if (!salidaInventarioRealizada.value) {

        return "info"
      }

      if (!ventaFacturada.value) {

        return "orange"
      }

      return "success"
    })


const estadoProcesoIcon =
    computed(() => {

      if (!ventaRevisada.value) {

        return "mdi-file-clock-outline"
      }

      if (!salidaInventarioRealizada.value) {

        return "mdi-package-variant-closed-minus"
      }

      if (!ventaFacturada.value) {

        return "mdi-receipt-text-clock-outline"
      }

      return "mdi-check-decagram-outline"
    })


/* ================================================================
   CLIENTE
================================================================ */

const nombreCliente =
    computed(() => {

      return [

            venta.value
                ?.cliente
                ?.nombres,

            venta.value
                ?.cliente
                ?.apellidos

          ]
              .filter(Boolean)
              .join(" ")
          ||
          "Cliente"
    })


/* ================================================================
   VENDEDOR
================================================================ */

const nombreVendedor =
    computed(() => {

      return [

            venta.value
                ?.vendedor
                ?.nombres,

            venta.value
                ?.vendedor
                ?.apellidos

          ]
              .filter(Boolean)
              .join(" ")
          ||
          "No definido"
    })


/* ================================================================
   STOCK
================================================================ */

const hayProblemasStock =
    computed(() => {

      return articulos.value.some(
          (item: any) => {

            return (
                Number(
                    item
                        ?.stock
                        ?.disponible
                    ??
                    0
                )
                <
                Number(
                    item
                        ?.cantidad
                    ??
                    0
                )
            )
          }
      )
    })


/* ================================================================
   CARGAR VENTA
================================================================ */

const cargarVenta =
    async () => {

      if (!slug) {

        ui.notify(
            "No se pudo identificar la venta.",
            "error"
        )

        return
      }

      try {

        cargando.value =
            true

        ui.setLoadGlobal(
            true
        )

        const {
          data
        } =
            await $api.get(
                `facturacion/ventas/${slug}`
            )

        /*
         * MUY IMPORTANTE:
         *
         * NO HACER:
         *
         * datos.value = data?.data
         *
         * porque documentos está fuera de data.
         *
         * Guardamos la respuesta completa.
         */
        datos.value =
            data ??
            null

        console.log(
            "VENTA FACTURACION COMPLETA",
            datos.value
        )

        console.log(
            "DATA INTERNA",
            datos.value?.data
        )

        console.log(
            "DOCUMENTOS DE LA VENTA",
            datos.value?.documentos
        )

        console.log(
            "DOCUMENTOS PROCESADOS",
            documentosVenta.value
        )

      } catch (error: any) {

        ui.notify(
            error
                ?.response
                ?.data
                ?.message
            ??
            error
                ?.response
                ?.data
                ?.mensaje
            ??
            error
                ?.message
            ??
            "No fue posible cargar la venta.",
            "error"
        )

      } finally {

        cargando.value =
            false

        ui.setLoadGlobal(
            false
        )
      }
    }


/* ================================================================
   SALIDA INVENTARIO
================================================================ */

const abrirSalidaInventario =
    async () => {

      if (!puedeHacerSalidaInventario.value) {

        ui.notify(
            "La venta todavía no está disponible para realizar la salida de inventario.",
            "warning"
        )

        return
      }

      if (hayProblemasStock.value) {

        ui.notify(
            "No es posible realizar la salida. Uno o más artículos no cuentan con stock suficiente.",
            "warning"
        )

        return
      }

      if (!venta.value?.slug) {

        ui.notify(
            "No se pudo identificar la venta.",
            "error"
        )

        return
      }

      try {

        ui.setLoadGlobal(
            true
        )

        const response =
            await useVentas
                .procesarSalidaInventario(
                    venta.value.slug
                )

        if (!response?.status) {

          ui.notify(
              response?.mensaje
              ??
              "No fue posible realizar la salida de inventario.",
              "error"
          )

          return
        }

        ui.notify(
            response?.mensaje
            ??
            "Salida de inventario realizada correctamente.",
            "success"
        )

        await cargarVenta()

      } catch (error: any) {

        const mensaje =
            error
                ?.response
                ?.data
                ?.mensaje
            ??
            error
                ?.response
                ?.data
                ?.message
            ??
            Object
                .values(
                    error
                        ?.response
                        ?.data
                        ?.errors
                    ??
                    {}
                )
                .flat()
                .find(Boolean)
            ??
            error
                ?.message
            ??
            "Ocurrió un error al realizar la salida de inventario."

        ui.notify(
            String(mensaje),
            "error"
        )

      } finally {

        ui.setLoadGlobal(
            false
        )
      }
    }


/* ================================================================
   FACTURAR
================================================================ */

const facturarVenta =
    async () => {

      if (!puedeFacturar.value) {

        ui.notify(
            "La venta todavía no está lista para facturar.",
            "warning"
        )

        return
      }

      if (!venta.value?.slug) {

        ui.notify(
            "No se pudo identificar la venta.",
            "error"
        )

        return
      }

      try {

        ui.setLoadGlobal(
            true
        )

        const response =
            await useVentas
                .facturarVenta(
                    venta.value.slug
                )

        if (!response?.status) {

          ui.notify(
              response?.mensaje
              ??
              "No fue posible facturar la venta.",
              "error"
          )

          return
        }

        ui.notify(
            response?.mensaje
            ??
            "La venta fue facturada correctamente.",
            "success"
        )

        await cargarVenta()

      } catch (error: any) {

        const mensaje =
            error
                ?.response
                ?.data
                ?.mensaje
            ??
            error
                ?.response
                ?.data
                ?.message
            ??
            Object
                .values(
                    error
                        ?.response
                        ?.data
                        ?.errors
                    ??
                    {}
                )
                .flat()
                .find(Boolean)
            ??
            error
                ?.message
            ??
            "Ocurrió un error al facturar la venta."

        ui.notify(
            String(mensaje),
            "error"
        )

      } finally {

        ui.setLoadGlobal(
            false
        )
      }
    }


/* ================================================================
   DOCUMENTOS DE REMISIÓN
================================================================ */

const cantidadDocumentosRemision =
    (item: any): number => {

      const documentos =
          item
              ?.remision
              ?.documentos

      if (!Array.isArray(documentos)) {

        return 0
      }

      return documentos.length
    }


const abrirDocumentosRemision =
    (item: any) => {

      if (
          cantidadDocumentosRemision(item)
          <=
          0
      ) {

        return
      }

      articuloDocumentosSeleccionado.value =
          item

      volverListadoRemision.value =
          false

      dialogDocumentosRemision.value =
          true
    }


const cerrarDocumentosRemision =
    () => {

      dialogDocumentosRemision.value =
          false

      articuloDocumentosSeleccionado.value =
          null

      cargandoDocumentoRemision.value =
          null

      volverListadoRemision.value =
          false
    }


const nombreDocumentoRemision =
    (
        documento: any,
        index: number
    ) => {

      const detalle =
          String(
              documento
                  ?.detalle
              ??
              ""
          ).trim()

      if (detalle) {

        return detalle
      }

      return `Foto ${index + 1}`
    }


const abrirDocumentoRemision =
    async (
        documento: any,
        index: number
    ) => {

      const ruta =
          documento?.url

      if (!ruta) {

        ui.notify(
            "La fotografía no tiene una ruta disponible.",
            "warning"
        )

        return
      }

      const loadingKey =
          `remision-${documento.id ?? index}`

      try {

        cargandoDocumentoRemision.value =
            loadingKey

        const url =
            await ui.leerDocumentoS3(
                ruta
            )

        if (!url) {

          ui.notify(
              "No fue posible obtener la fotografía.",
              "error"
          )

          return
        }

        urlSelected.value =
            url

        selectedDocument.value = {

          ...documento,

          nombre:
              nombreDocumentoRemision(
                  documento,
                  index
              ),

          detalle:
              nombreDocumentoRemision(
                  documento,
                  index
              )

        }

        /*
         * Cuando cierre el visor,
         * regresará al modal con
         * todas las fotos de la remisión.
         */
        volverListadoRemision.value =
            true

        dialogDocumentosRemision.value =
            false

        dialogViewer.value =
            true

      } catch (error: any) {

        ui.notify(
            error
                ?.response
                ?.data
                ?.message
            ??
            error
                ?.response
                ?.data
                ?.mensaje
            ??
            error
                ?.message
            ??
            "No fue posible abrir la fotografía.",
            "error"
        )

      } finally {

        cargandoDocumentoRemision.value =
            null
      }
    }


/* ================================================================
   ABRIR DOCUMENTOS GENERALES
================================================================ */

const handleOpenDocument =
    async (
        doc: any,
        origen:
            "venta"
            |
            "perfil"
    ) => {

      const ruta =
          String(
              doc?.url ??
              ""
          ).trim()

      if (!ruta) {

        ui.notify(
            "El documento no tiene una ruta disponible.",
            "warning"
        )

        return
      }

      /*
       * Para documentos de venta usamos el campo,
       * porque todos pertenecen al mismo registro
       * documentos.id.
       *
       * Ejemplo:
       *
       * venta-contrato
       * venta-expediente
       * venta-garantia_articulo
       */
      const loadingKey =
          origen === "venta"

              ? `venta-${doc.campo}`

              : `perfil-${doc.id}`

      try {

        cargandoDocumento.value =
            loadingKey

        const url =
            await ui.leerDocumentoS3(
                ruta
            )

        if (!url) {

          ui.notify(
              "No fue posible obtener el documento.",
              "error"
          )

          return
        }

        volverListadoRemision.value =
            false

        urlSelected.value =
            url

        selectedDocument.value = {

          ...doc,

          nombre:
              doc.nombre
              ??
              doc.detalle
              ??
              "Documento"

        }

        dialogViewer.value =
            true

      } catch (error: any) {

        ui.notify(
            error
                ?.response
                ?.data
                ?.message
            ??
            error
                ?.response
                ?.data
                ?.mensaje
            ??
            error
                ?.message
            ??
            "No fue posible abrir el documento.",
            "error"
        )

      } finally {

        cargandoDocumento.value =
            null
      }
    }


/* ================================================================
   CERRAR VISOR
================================================================ */

const closeViewer =
    () => {

      dialogViewer.value =
          false

      urlSelected.value =
          ""

      selectedDocument.value =
          null

      /*
       * Si abrimos una imagen desde
       * los documentos de una remisión,
       * al cerrar regresamos a ese listado.
       */
      if (
          volverListadoRemision.value
          &&
          articuloDocumentosSeleccionado.value
      ) {

        volverListadoRemision.value =
            false

        setTimeout(
            () => {

              dialogDocumentosRemision.value =
                  true

            },
            150
        )

        return
      }

      volverListadoRemision.value =
          false
    }


/* ================================================================
   ELIMINAR REGALÍA
================================================================ */

const eliminarRegalia =
    async (
        regalia: any
    ) => {

      if (
          salidaInventarioRealizada.value
      ) {

        ui.notify(
            "No puedes eliminar regalías después de realizar la salida de inventario.",
            "warning"
        )

        return
      }

      if (
          !regalia?.id
          ||
          !venta.value?.slug
      ) {

        ui.notify(
            "No se pudo identificar la regalía.",
            "error"
        )

        return
      }

      try {

        eliminandoRegalia.value =
            regalia.id

        const {
          data
        } =
            await $api.delete(
                `facturacion/ventas/${venta.value.slug}/regalias/${regalia.id}`
            )

        /*
         * Como ahora datos.value guarda
         * la respuesta completa,
         * las regalías están en:
         *
         * datos.value.data.regalias
         */
        if (
            Array.isArray(
                datos.value
                    ?.data
                    ?.regalias
            )
        ) {

          datos.value.data.regalias =
              datos.value
                  .data
                  .regalias
                  .filter(
                      (item: any) => {

                        return (
                            Number(item.id)
                            !==
                            Number(regalia.id)
                        )
                      }
                  )
        }

        ui.notify(
            data?.mensaje
            ??
            "La regalía fue eliminada correctamente.",
            "success"
        )

      } catch (error: any) {

        ui.notify(
            error
                ?.response
                ?.data
                ?.message
            ??
            error
                ?.response
                ?.data
                ?.mensaje
            ??
            error
                ?.message
            ??
            "No fue posible eliminar la regalía.",
            "error"
        )

      } finally {

        eliminandoRegalia.value =
            null
      }
    }


/* ================================================================
   MONEDA
================================================================ */

const moneda =
    (
        valor:
            number
            |
            string
            |
            null
            |
            undefined
    ) => {

      return new Intl
          .NumberFormat(
              "es-HN",
              {
                style:
                    "currency",

                currency:
                    "HNL",

                minimumFractionDigits:
                    2
              }
          )
          .format(
              Number(
                  valor
                  ||
                  0
              )
          )
    }


/* ================================================================
   FECHA
================================================================ */

const fechaBonita =
    (
        fecha:
            string
            |
            null
            |
            undefined
    ) => {

      if (!fecha) {

        return "No definida"
      }

      const date =
          new Date(
              fecha
          )

      if (
          Number.isNaN(
              date.getTime()
          )
      ) {

        return String(
            fecha
        )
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
              date
          )
    }


/* ================================================================
   STOCK CLASS
================================================================ */

const stockClass =
    (
        disponible:
            number
            |
            string
            |
            null
            |
            undefined,

        requerido:
            number
            |
            string
            |
            null
            |
            undefined
    ) => {

      const stock =
          Number(
              disponible
              ??
              0
          )

      const cantidad =
          Number(
              requerido
              ??
              0
          )

      return {

        "stock-error":
            stock <= 0,

        "stock-warning":
            stock > 0
            &&
            stock < cantidad,

        "stock-ok":
            stock >= cantidad

      }
    }


/* ================================================================
   CAMPOS MOTOCICLETA
================================================================ */

const nombreCampo =
    (
        campo: string
    ) => {

      return campo
          .replace(
              /_/g,
              " "
          )
          .replace(
              /\b\w/g,
              letra =>
                  letra.toUpperCase()
          )
    }


/* ================================================================
   MOUNT
================================================================ */

onMounted(
    async () => {

      await cargarVenta()
    }
)

</script>

<style scoped>

.facturacion-page {
  width: 100%;
  max-width: 1550px;
  margin: 0 auto;
  padding: 28px 30px 60px;
}

/* ================================================================
   HERO
================================================================ */

.venta-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 20px;
  padding: 28px 31px;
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
  min-width: 0;
  align-items: center;
  gap: 18px;
}

.hero-icon {
  display: flex;
  width: 70px;
  height: 70px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 21px;
  color: rgb(var(--v-theme-primary));
  background: #fff;
}

.hero-info {
  min-width: 0;
}

.hero-kicker {
  display: block;
  margin-bottom: 4px;
  color: rgb(var(--v-theme-primary));
  font-size: 0.72rem;
  font-weight: 850;
  letter-spacing: 0.07em;
}

.hero-info h1 {
  margin: 0;
  color: #303f49;
  font-size: 1.65rem;
  font-weight: 850;
}

.hero-cliente {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 7px;
  color: #798790;
  font-size: 0.8rem;
}

.hero-cliente strong {
  color: #56646d;
}

/* ================================================================
   HERO RESUMEN
================================================================ */

.hero-resumen {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px 18px;
  padding-top: 20px;
  border-top: 1px solid rgba(47, 63, 73, 0.08);
}

.hero-dato {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.hero-dato span {
  color: #89969f;
  font-size: 0.68rem;
  font-weight: 600;
}

.hero-dato strong {
  overflow: hidden;
  color: #374650;
  font-size: 0.82rem;
  text-overflow: ellipsis;
}

.primary-text {
  color: rgb(var(--v-theme-primary)) !important;
}

.estado-completo {
  color: #168e59 !important;
}

.estado-pendiente {
  color: #d98e18 !important;
}

/* ================================================================
   PROCESO ACTION
================================================================ */

.proceso-action {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 18px 20px;
  border: 1px solid rgba(var(--v-theme-primary), 0.12);
  border-radius: 18px;
  background: rgba(var(--v-theme-primary), 0.035);
}

.proceso-action-info {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 13px;
}

.proceso-action-info > div:last-child {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.proceso-action-icon {
  display: flex;
  width: 49px;
  height: 49px;
  flex: 0 0 49px;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
}

.proceso-action-icon--inventario {
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.proceso-action-icon--facturar {
  color: #168e59;
  background: #ddf7e9;
}

.proceso-action-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.66rem;
  font-weight: 900;
  letter-spacing: 0.07em;
}

.proceso-action-info strong {
  margin-top: 2px;
  color: #34434d;
  font-size: 0.88rem;
  font-weight: 850;
}

.proceso-action-info small {
  max-width: 680px;
  margin-top: 3px;
  color: #84919a;
  font-size: 0.7rem;
  line-height: 1.45;
}

.proceso-completado {
  display: flex;
  align-items: center;
  gap: 13px;
}

.proceso-completado-icon {
  display: flex;
  width: 49px;
  height: 49px;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  color: #168e59;
  background: #ddf7e9;
}

.proceso-completado > div:last-child {
  display: flex;
  flex-direction: column;
}

.proceso-completado strong {
  color: #2f7152;
  font-size: 0.86rem;
}

.proceso-completado span {
  margin-top: 2px;
  color: #789487;
  font-size: 0.7rem;
}

/* ================================================================
   PANELS
================================================================ */

.facturacion-panels {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

:deep(.facturacion-panels .v-expansion-panel) {
  overflow: hidden;
  border: 1px solid rgba(47, 63, 73, 0.09);
  background: #f9fbfc;
}

:deep(.facturacion-panels .v-expansion-panel-title) {
  min-height: 82px;
  padding: 18px 24px;
}

:deep(.facturacion-panels .v-expansion-panel-text__wrapper) {
  padding: 10px 24px 27px;
}

.panel-title {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  gap: 14px;
}

.panel-number {
  display: flex;
  width: 46px;
  height: 46px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: #74828b;
  background: #edf2f5;
  font-weight: 850;
}

.panel-title-info {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.panel-title-info strong {
  color: #33434d;
  font-size: 0.97rem;
  font-weight: 800;
}

.panel-title-info span {
  color: #87949d;
  font-size: 0.76rem;
}

.panel-chip {
  margin-right: 17px;
}

/* ================================================================
   ARTÍCULOS
================================================================ */

.articulos-lista {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.articulo-card {
  padding: 19px;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 20px;
  background: #fff;
}

.articulo-head {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
}

.articulo-numero {
  display: flex;
  width: 47px;
  height: 47px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
  font-weight: 850;
}

.articulo-identidad {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.articulo-identidad > strong {
  color: #33434d;
  font-size: 0.9rem;
}

.articulo-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 3px;
  color: #87949d;
  font-size: 0.71rem;
}

.articulo-precio {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.articulo-precio span {
  color: #919ca3;
  font-size: 0.66rem;
}

.articulo-precio strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1rem;
  font-weight: 900;
}

/*
 * Ahora son 6 columnas:
 *
 * Stock
 * Cantidad
 * Serie fabricante
 * Serie sistema
 * Color
 * Documentos
 */
.articulo-datos {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 9px;
  margin-top: 17px;
}

.dato-box {
  display: flex;
  min-width: 0;
  min-height: 67px;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 11px 13px;
  border-radius: 13px;
  background: #f6f8f9;
}

.dato-box span {
  color: #8e9aa2;
  font-size: 0.65rem;
}

.dato-box strong {
  color: #3b4a54;
  font-size: 0.77rem;
}

.stock-box {
  background: rgba(var(--v-theme-primary), 0.055);
}

.stock-value {
  display: flex;
  align-items: center;
  gap: 6px;
}

.stock-value .v-icon {
  color: #7c8992;
}

.stock-value strong {
  font-size: 1rem;
  font-weight: 900;
}

.stock-value small {
  color: #8e9aa2;
  font-size: 0.64rem;
}

.stock-ok {
  color: #168e59 !important;
}

.stock-warning {
  color: #d58b16 !important;
}

.stock-error {
  color: #d94e4e !important;
}

/* ================================================================
   BOTÓN DOCUMENTOS DE REMISIÓN
================================================================ */

.documentos-remision-box {
  width: 100%;
  border: 1px solid rgba(var(--v-theme-primary), 0.13);
  text-align: left;
  background: rgba(var(--v-theme-primary), 0.055);
  cursor: pointer;

  transition:
      border-color 0.16s ease,
      background 0.16s ease,
      transform 0.16s ease;
}

.documentos-remision-box:hover:not(:disabled) {
  border-color: rgba(var(--v-theme-primary), 0.42);
  background: rgba(var(--v-theme-primary), 0.09);
  transform: translateY(-1px);
}

.documentos-remision-box:disabled {
  cursor: default;
}

.documentos-remision-box--vacio {
  opacity: 0.62;
  border-color: transparent;
  background: #f6f8f9;
}

.documentos-remision-value {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
}

.documentos-remision-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(var(--v-theme-primary));
}

.documentos-remision-value strong {
  color: rgb(var(--v-theme-primary));
  font-size: 1rem;
  font-weight: 900;
}

.documentos-remision-value small {
  overflow: hidden;
  color: #829099;
  font-size: 0.64rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.documentos-remision-arrow {
  margin-left: auto;
  color: rgb(var(--v-theme-primary));
}

/* ================================================================
   MOTOCICLETA
================================================================ */

.moto-box {
  padding: 16px;
  margin-top: 16px;
  border: 1px solid rgba(var(--v-theme-primary), 0.11);
  border-radius: 16px;
  background: rgba(var(--v-theme-primary), 0.035);
}

.moto-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: rgb(var(--v-theme-primary));
}

.moto-title > div {
  display: flex;
  flex-direction: column;
}

.moto-title strong {
  color: #34434d;
  font-size: 0.8rem;
}

.moto-title span {
  color: #89959d;
  font-size: 0.67rem;
}

.moto-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-top: 13px;
}

.moto-dato {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
  padding: 10px;
  border-radius: 11px;
  background: #fff;
}

.moto-dato span {
  color: #919ca3;
  font-size: 0.62rem;
}

.moto-dato strong {
  color: #3e4d56;
  font-size: 0.7rem;
}

/* ================================================================
   REGALÍAS
================================================================ */

.regalias-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.regalia-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 15px;
  background: #fff;
}

.regalia-icon {
  display: flex;
  width: 45px;
  height: 45px;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.regalia-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.regalia-info > span {
  color: #95a0a7;
  font-size: 0.63rem;
}

.regalia-info strong {
  color: #3c4b54;
  font-size: 0.78rem;
}

.regalia-info small {
  color: #8c989f;
  font-size: 0.65rem;
}

/* ================================================================
   DOCUMENTOS VENTA
================================================================ */

.documentos-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.documento-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 15px;
  background: #fff;
}

.documento-icon {
  display: flex;
  width: 45px;
  height: 45px;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.documento-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.documento-info strong {
  color: #3c4b54;
  font-size: 0.79rem;
}

.documento-info span {
  color: #939ea5;
  font-size: 0.66rem;
}

/* ================================================================
   DOCUMENTOS PERFIL
================================================================ */

.perfil-documentos-lista {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.perfil-documento {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 11px;
  padding: 12px 14px;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 14px;
  background: #fff;
}

.perfil-documento.desactualizado {
  opacity: 0.72;
}

.perfil-doc-icon {
  display: flex;
  width: 42px;
  height: 42px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: #9a7b20;
  background: #fff4cf;
}

.perfil-doc-icon.actual {
  color: #168e59;
  background: #ddf7e9;
}

.perfil-doc-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.perfil-doc-info strong {
  color: #394952;
  font-size: 0.76rem;
}

.perfil-doc-info span {
  color: #929da4;
  font-size: 0.64rem;
}

/* ================================================================
   RESUMEN
================================================================ */

.resumen-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11px;
}

.resumen-item {
  display: flex;
  min-height: 92px;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 15px 17px;
  border: 1px solid rgba(47, 63, 73, 0.08);
  border-radius: 16px;
  background: #fff;
}

.resumen-item span {
  color: #8c989f;
  font-size: 0.7rem;
}

.resumen-item strong {
  color: #374650;
  font-size: 0.93rem;
}

.resumen-item.principal {
  background: rgba(var(--v-theme-primary), 0.07);
}

/* ================================================================
   MODAL DOCUMENTOS REMISIÓN
================================================================ */

.remision-documentos-modal {
  overflow: hidden;
}

.remision-documentos-header {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 18px 20px;
}

.remision-documentos-header-icon {
  display: flex;
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.remision-documentos-header-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.remision-documentos-header-info > span {
  color: rgb(var(--v-theme-primary));
  font-size: 0.62rem;
  font-weight: 900;
  letter-spacing: 0.07em;
}

.remision-documentos-header-info strong {
  overflow: hidden;
  color: #34434d;
  font-size: 0.9rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remision-documentos-header-info small {
  margin-top: 2px;
  color: #8b979f;
  font-size: 0.67rem;
}

.remision-documentos-body {
  max-height: 65vh;
  padding: 16px;
}

.remision-documentos-lista {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.remision-documento-item {
  display: grid;
  width: 100%;
  grid-template-columns:
      auto
      minmax(0, 1fr)
      auto
      auto;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  border: 1px solid rgba(47, 63, 73, 0.09);
  border-radius: 14px;
  text-align: left;
  background: #fff;
  cursor: pointer;

  transition:
      border-color 0.16s ease,
      background 0.16s ease;
}

.remision-documento-item:hover:not(:disabled) {
  border-color: rgba(var(--v-theme-primary), 0.35);
  background: rgba(var(--v-theme-primary), 0.035);
}

.remision-documento-item:disabled {
  cursor: wait;
}

.remision-documento-icon {
  display: flex;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.remision-documento-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.remision-documento-info strong {
  overflow: hidden;
  color: #394952;
  font-size: 0.78rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remision-documento-info span {
  margin-top: 2px;
  color: #929da4;
  font-size: 0.64rem;
}

.remision-documento-chevron {
  color: #9ba5ab;
}

.remision-documentos-vacio {
  display: flex;
  min-height: 220px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 6px;
  color: #89969e;
  text-align: center;
}

.remision-documentos-vacio strong {
  margin-top: 4px;
  color: #43525b;
}

.remision-documentos-vacio span {
  max-width: 390px;
  font-size: 0.7rem;
}

.remision-documentos-actions {
  padding: 12px 16px;
}

.remision-documentos-total {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #7f8d95;
  font-size: 0.68rem;
}

/* ================================================================
   EMPTY / LOADING
================================================================ */

.empty-state {
  display: flex;
  min-height: 180px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 5px;
  color: #87949c;
}

.empty-state strong {
  margin-top: 4px;
  color: #43525b;
}

.empty-state span {
  font-size: 0.72rem;
}

.empty-state.compacto {
  min-height: 130px;
}

.loading-page {
  display: flex;
  min-height: 65vh;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 14px;
  color: #82919a;
}

/* ================================================================
   VIEWER
================================================================ */

.viewer-body {
  height: calc(100vh - 112px);
  overflow: hidden;
  background: #eef1f3;
}

.viewer-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
}

/* ================================================================
   VOLVER
================================================================ */

.hero-back {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  margin-bottom: -5px;
}

.hero-back .v-btn {
  padding-left: 0;
  font-size: 0.75rem;
  font-weight: 700;
}

/* ================================================================
   TABLET
================================================================ */

@media (max-width: 1100px) {

  .hero-resumen {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .articulo-datos {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .moto-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .regalias-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* ================================================================
   MOBILE / TABLET PEQUEÑA
================================================================ */

@media (max-width: 760px) {

  .facturacion-page {
    padding: 17px 13px 45px;
  }

  .venta-hero {
    grid-template-columns: 1fr;
    padding: 21px 18px;
    border-radius: 22px;
  }

  .hero-icon {
    width: 56px;
    height: 56px;
  }

  .hero-info h1 {
    font-size: 1.3rem;
  }

  .hero-resumen {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .proceso-action {
    align-items: stretch;
    flex-direction: column;
  }

  .proceso-action > .v-btn {
    width: 100%;
  }

  .proceso-action-info {
    align-items: flex-start;
  }

  :deep(.facturacion-panels .v-expansion-panel-title) {
    padding: 15px 14px;
  }

  :deep(.facturacion-panels .v-expansion-panel-text__wrapper) {
    padding: 7px 14px 20px;
  }

  .panel-chip {
    display: none;
  }

  .articulo-head {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .articulo-precio {
    grid-column: 2;
    align-items: flex-start;
  }

  .articulo-datos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .moto-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .regalias-grid,
  .documentos-grid {
    grid-template-columns: 1fr;
  }

  .resumen-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* ================================================================
   MOBILE
================================================================ */

@media (max-width: 600px) {

  .remision-documentos-header {
    padding: 14px;
  }

  .remision-documentos-header-icon {
    width: 42px;
    height: 42px;
    flex-basis: 42px;
  }

  .remision-documentos-body {
    padding: 11px;
  }

  .remision-documento-item {
    grid-template-columns:
        auto
        minmax(0, 1fr)
        auto;
  }

  .remision-documento-item .v-chip {
    display: none;
  }
}

@media (max-width: 500px) {

  .hero-icon {
    display: none;
  }

  .articulo-card {
    padding: 14px;
  }

  .perfil-documento {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .perfil-documento > .v-btn {
    grid-column: 1 / -1;
    width: 100%;
  }

  .regalia-card {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .proceso-action-info {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
  }
}

/* ================================================================
   MOBILE PEQUEÑO
================================================================ */

@media (max-width: 390px) {

  .hero-resumen,
  .articulo-datos,
  .moto-grid,
  .resumen-grid {
    grid-template-columns: 1fr;
  }

  .remision-documentos-header-icon {
    display: none;
  }
}

</style>
