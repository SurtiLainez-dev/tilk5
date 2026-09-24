<script setup lang="ts">
import { computed } from 'vue'

/*
|--------------------------------------------------------------------------
| PROPS / EMITS
|--------------------------------------------------------------------------
*/

const props = defineProps<{
  modelValue: boolean
  orden: any | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

/*
|--------------------------------------------------------------------------
| DIALOG
|--------------------------------------------------------------------------
*/

const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    emit('update:modelValue', value)
  }
})

const cerrar = () => {
  dialog.value = false
}

/*
|--------------------------------------------------------------------------
| ORDEN
|--------------------------------------------------------------------------
*/

const orden = computed(() => props.orden)

/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

const formatearFecha = (fecha: string | null | undefined) => {
  if (!fecha) {
    return '---'
  }

  const date = new Date(fecha)

  if (isNaN(date.getTime())) {
    return fecha
  }

  return new Intl.DateTimeFormat('es-HN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date)
}

const formatearFechaHora = (fecha: string | null | undefined) => {
  if (!fecha) {
    return '---'
  }

  const date = new Date(fecha)

  if (isNaN(date.getTime())) {
    return fecha
  }

  return new Intl.DateTimeFormat('es-HN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date)
}

/*
|--------------------------------------------------------------------------
| INFORMACIÓN GENERAL
|--------------------------------------------------------------------------
*/

const codigoOrden = computed(() => {
  return orden.value?.codigo ||
      orden.value?.cod ||
      `ORD-${orden.value?.id || ''}`
})

const sucursal = computed(() => {
  return orden.value?.venta?.sucursal?.nombre || 'Sin información'
})

const cliente = computed(() => {
  const clienteData = orden.value?.venta?.cliente

  if (!clienteData) {
    return 'Sin información'
  }

  const nombreCompleto = [
    clienteData.nombres,
    clienteData.apellidos
  ]
      .filter(Boolean)
      .join(' ')

  return nombreCompleto || clienteData.nombre || 'Sin información'
})

const colaborador = computed(() => {
  /*
   * Primero utilizamos el colaborador directamente
   * asignado a la orden.
   */
  const colaboradorData =
      orden.value?.colaborador ||
      orden.value?.venta?.colaborador

  if (!colaboradorData) {
    return 'Sin información'
  }

  return [
    colaboradorData.nombres,
    colaboradorData.apellidos
  ]
      .filter(Boolean)
      .join(' ') || 'Sin información'
})

const fechaProgramada = computed(() => {
  return formatearFecha(
      orden.value?.fecha_programada
  )
})

const fechaSalidaRuta = computed(() => {
  /*
   * El backend está utilizando asignado_ruta_at
   * para determinar que la orden está en ruta.
   */
  return formatearFechaHora(
      orden.value?.asignado_ruta_at
  )
})

/*
|--------------------------------------------------------------------------
| DIRECCIÓN
|--------------------------------------------------------------------------
*/

const direccion = computed(() => {
  const colonia = orden.value?.colonia

  if (!colonia) {
    return 'Sin dirección asignada'
  }

  const ciudad = colonia?.ciudade
  const municipio = ciudad?.municipio
  const departamento = municipio?.departamento

  return [
    colonia?.nombre,
    ciudad?.nombre,
    municipio?.nombre,
    departamento?.nombre
  ]
      .filter(Boolean)
      .join(' - ')
})

/*
|--------------------------------------------------------------------------
| ARTÍCULOS
|--------------------------------------------------------------------------
*/

const articulos = computed(() => {
  return orden.value?.venta?.facturas_contados || []
})

const totalArticulos = computed(() => {
  return articulos.value.reduce(
      (total: number, item: any) => {
        return total + Number(item?.cantidad || 1)
      },
      0
  )
})

const obtenerArticulo = (item: any) => {
  /*
   * Algunas facturas tienen el artículo directamente
   * y otras lo tenemos mediante remision_articulo.
   */
  return (
      item?.articulo ||
      item?.remision_articulo?.articulo ||
      null
  )
}

const obtenerNombreArticulo = (item: any) => {
  const articulo = obtenerArticulo(item)

  return (
      articulo?.nombre_articulo ||
      articulo?.descripcion ||
      articulo?.detalle ||
      item?.detalle ||
      'Sin información'
  )
}

const obtenerCodigoArticulo = (item: any) => {
  const articulo = obtenerArticulo(item)

  return (
      articulo?.codigo_sistema ||
      articulo?.codigo ||
      item?.articulo_id ||
      '---'
  )
}

const obtenerModeloArticulo = (item: any) => {
  const articulo = obtenerArticulo(item)

  return (
      articulo?.modelo ||
      item?.modelo ||
      '---'
  )
}

const obtenerSerie = (item: any) => {
  return (
      item?.remision_articulo?.serie_fabricante ||
      item?.serie_fabricante ||
      '---'
  )
}

/*
|--------------------------------------------------------------------------
| IMPRIMIR
|--------------------------------------------------------------------------
*/

const imprimir = () => {
  window.print()
}

/*
|--------------------------------------------------------------------------
| LINK PÚBLICO DE LA ORDEN
|--------------------------------------------------------------------------
*/

const getLinkOrden = () => {
  /*
   * IMPORTANTE:
   *
   * Aquí posteriormente podemos colocar el token
   * público de seguimiento.
   *
   * Ejemplo:
   *
   * return `${window.location.origin}/entrega/${orden.value.token_seguimiento}`
   */

  return `${window.location.origin}/logistica/orden/${orden.value?.id}`
}

const compartirOrden = async () => {
  if (!orden.value?.id) {
    return
  }

  const url = getLinkOrden()

  const shareData = {
    title: `Orden ${codigoOrden.value}`,
    text: `Seguimiento de la orden de entrega ${codigoOrden.value}`,
    url
  }

  try {
    /*
     * En móviles normalmente abrirá:
     *
     * WhatsApp
     * Messenger
     * SMS
     * Email
     * etc.
     */

    if (navigator.share) {
      await navigator.share(shareData)
      return
    }

    /*
     * En PC, si el navegador no soporta
     * Web Share API, copiamos el link.
     */

    await navigator.clipboard.writeText(url)
  } catch (error: any) {
    /*
     * AbortError significa que el usuario simplemente
     * cerró el diálogo de compartir.
     */
    if (error?.name !== 'AbortError') {
      console.error(
          'Error compartiendo orden:',
          error
      )
    }
  }
}
</script>

<template>
  <v-dialog
      v-model="dialog"
      max-width="1100"
      scrollable
  >
    <v-card
        v-if="orden"
        class="orden-modal"
    >

      <!-- =====================================================
           HEADER
      ====================================================== -->

      <div class="modal-header">

        <div class="header-icon">
          <v-icon
              icon="mdi-truck-fast-outline"
              size="30"
          />
        </div>

        <div class="header-content">

          <div class="header-eyebrow">
            ORDEN EN RUTA
          </div>

          <div class="header-title">
            {{ codigoOrden }}
          </div>

          <div class="header-subtitle">
            Esta orden se encuentra actualmente en proceso de entrega.
          </div>

        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            @click="cerrar"
        />

      </div>

      <v-divider />

      <!-- =====================================================
           BODY
      ====================================================== -->

      <v-card-text class="modal-body">

        <!-- ===================================================
             INFORMACIÓN
        ==================================================== -->

        <section class="section">

          <div class="section-title">
            Información de la entrega
          </div>

          <div class="info-grid">

            <!-- SUCURSAL -->

            <div class="info-card">

              <div class="info-icon">
                <v-icon icon="mdi-store-outline" />
              </div>

              <div>
                <div class="info-label">
                  Sucursal
                </div>

                <div class="info-value">
                  {{ sucursal }}
                </div>
              </div>

            </div>

            <!-- CLIENTE -->

            <div class="info-card">

              <div class="info-icon">
                <v-icon icon="mdi-account-outline" />
              </div>

              <div>
                <div class="info-label">
                  Cliente
                </div>

                <div class="info-value">
                  {{ cliente }}
                </div>
              </div>

            </div>

            <!-- COLABORADOR -->

            <div class="info-card">

              <div class="info-icon">
                <v-icon icon="mdi-account-hard-hat-outline" />
              </div>

              <div>
                <div class="info-label">
                  Colaborador asignado
                </div>

                <div class="info-value">
                  {{ colaborador }}
                </div>
              </div>

            </div>

            <!-- FECHA PROGRAMADA -->

            <div class="info-card">

              <div class="info-icon">
                <v-icon icon="mdi-calendar-outline" />
              </div>

              <div>
                <div class="info-label">
                  Fecha programada
                </div>

                <div class="info-value">
                  {{ fechaProgramada }}
                </div>
              </div>

            </div>

          </div>

        </section>

        <!-- ===================================================
             SALIDA A RUTA
        ==================================================== -->

        <section class="section">

          <div class="section-title">
            Estado de la entrega
          </div>

          <div class="route-status">

            <div class="route-status-icon">
              <v-icon
                  icon="mdi-truck-fast-outline"
                  size="28"
              />
            </div>

            <div class="route-status-content">

              <div class="route-status-label">
                Salió a ruta
              </div>

              <div class="route-status-date">
                {{ fechaSalidaRuta }}
              </div>

              <div class="route-status-description">
                Los artículos de esta orden salieron para ser
                entregados al cliente.
              </div>

            </div>

            <v-chip
                color="primary"
                variant="tonal"
                prepend-icon="mdi-map-marker-path"
            >
              En ruta
            </v-chip>

          </div>

        </section>

        <!-- ===================================================
             DIRECCIÓN
        ==================================================== -->

        <section class="section">

          <div class="section-title">
            Dirección de entrega
          </div>

          <div class="address-card">

            <div class="address-icon">
              <v-icon
                  icon="mdi-map-marker"
                  size="27"
              />
            </div>

            <div class="address-content">

              <div class="address-label">
                Destino de la entrega
              </div>

              <div class="address-value">
                {{ direccion }}
              </div>

            </div>

            <v-chip
                color="success"
                variant="tonal"
                prepend-icon="mdi-check-circle-outline"
            >
              Asignada
            </v-chip>

          </div>

        </section>

        <!-- ===================================================
             ARTÍCULOS
        ==================================================== -->

        <section class="section">

          <div class="articles-header">

            <div>
              <div class="section-title mb-0">
                Artículos
              </div>

              <div class="section-description">
                Productos incluidos en esta orden de entrega.
              </div>
            </div>

            <v-chip
                variant="tonal"
                prepend-icon="mdi-package-variant-closed"
            >
              {{ totalArticulos }}
              {{ totalArticulos === 1 ? 'artículo' : 'artículos' }}
            </v-chip>

          </div>

          <div class="articles-table">

            <div class="table-header">

              <div>CÓDIGO</div>
              <div>ARTÍCULO</div>
              <div>MODELO</div>
              <div>CANT.</div>
              <div>SERIE FABRICANTE</div>

            </div>

            <div
                v-for="item in articulos"
                :key="item.id"
                class="table-row"
            >

              <div class="cell-code">
                {{ obtenerCodigoArticulo(item) }}
              </div>

              <div class="cell-article">
                {{ obtenerNombreArticulo(item) }}
              </div>

              <div>
                {{ obtenerModeloArticulo(item) }}
              </div>

              <div>
                <span class="quantity">
                  {{ item?.cantidad || 1 }}
                </span>
              </div>

              <div class="cell-serie">

                <v-icon
                    v-if="obtenerSerie(item) !== '---'"
                    icon="mdi-barcode"
                    size="16"
                    class="mr-1"
                />

                {{ obtenerSerie(item) }}

              </div>

            </div>

            <div
                v-if="!articulos.length"
                class="empty-articles"
            >
              No hay artículos disponibles.
            </div>

          </div>

        </section>

      </v-card-text>

      <!-- =====================================================
           FOOTER
      ====================================================== -->

      <v-divider />

      <v-card-actions class="modal-actions">

        <v-btn
            variant="text"
            @click="cerrar"
        >
          Cerrar
        </v-btn>

        <v-spacer />

        <v-btn
            variant="outlined"
            prepend-icon="mdi-printer-outline"
            @click="imprimir"
        >
          Imprimir
        </v-btn>

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-share-variant-outline"
            @click="compartirOrden"
        >
          Compartir link de orden
        </v-btn>

      </v-card-actions>

    </v-card>
  </v-dialog>
</template>

<style scoped>
.orden-modal {
  border-radius: 18px !important;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 26px;
}

.header-icon {
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eaf5ff;
  color: #1976d2;
}

.header-content {
  flex: 1;
}

.header-eyebrow {
  color: #1976d2;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1px;
  margin-bottom: 2px;
}

.header-title {
  color: #273341;
  font-size: 25px;
  line-height: 1.2;
  font-weight: 800;
}

.header-subtitle {
  color: #7d8c9d;
  font-size: 14px;
  margin-top: 5px;
}

.modal-body {
  padding: 26px !important;
}

.section {
  margin-bottom: 30px;
}

.section:last-child {
  margin-bottom: 0;
}

.section-title {
  color: #273341;
  font-size: 19px;
  font-weight: 800;
  margin-bottom: 14px;
}

.section-description {
  color: #8190a0;
  font-size: 13px;
  margin-top: 3px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-card {
  min-height: 78px;
  border: 1px solid #e0e6ec;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px;
}

.info-icon {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  border: 1px solid #e0e6ec;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6f8193;
}

.info-label {
  color: #8a98a8;
  font-size: 12px;
  margin-bottom: 3px;
}

.info-value {
  color: #344151;
  font-size: 13px;
  font-weight: 700;
}

.route-status {
  border: 1px solid #d9e8f5;
  background: #f7fbff;
  border-radius: 13px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.route-status-icon {
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  border-radius: 12px;
  background: #e4f2ff;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.route-status-content {
  flex: 1;
}

.route-status-label {
  color: #708194;
  font-size: 12px;
}

.route-status-date {
  color: #273341;
  font-size: 17px;
  font-weight: 800;
  margin-top: 1px;
}

.route-status-description {
  color: #7d8c9c;
  font-size: 13px;
  margin-top: 3px;
}

.address-card {
  min-height: 80px;
  border: 1px solid #dfe5eb;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px;
}

.address-icon {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  border-radius: 11px;
  background: #eaf5ff;
  color: #1976d2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.address-content {
  flex: 1;
}

.address-label {
  color: #8795a5;
  font-size: 12px;
}

.address-value {
  color: #344151;
  font-size: 14px;
  font-weight: 700;
  margin-top: 3px;
}

.articles-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.articles-table {
  border: 1px solid #e0e6ec;
  border-radius: 12px;
  overflow: hidden;
}

.table-header,
.table-row {
  display: grid;
  grid-template-columns:
    110px
    minmax(220px, 1fr)
    170px
    80px
    minmax(220px, 1fr);
  align-items: center;
}

.table-header {
  min-height: 42px;
  padding: 0 14px;
  background: #f5f7f9;
  border-bottom: 1px solid #e0e6ec;
  color: #69798a;
  font-size: 11px;
  font-weight: 800;
}

.table-row {
  min-height: 58px;
  padding: 8px 14px;
  border-bottom: 1px solid #e8edf1;
  color: #617184;
  font-size: 12px;
}

.table-row:last-child {
  border-bottom: none;
}

.cell-code,
.cell-article {
  color: #354354;
  font-weight: 700;
}

.quantity {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 25px;
  height: 25px;
  border-radius: 6px;
  background: #f0f3f6;
  color: #516274;
  font-weight: 700;
}

.cell-serie {
  display: flex;
  align-items: center;
  font-weight: 600;
}

.empty-articles {
  padding: 30px;
  text-align: center;
  color: #8b98a7;
  font-size: 13px;
}

.modal-actions {
  min-height: 72px;
  padding: 12px 22px !important;
}

/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 850px) {
  .info-grid {
    grid-template-columns: 1fr;
  }

  .articles-table {
    overflow-x: auto;
  }

  .table-header,
  .table-row {
    min-width: 850px;
  }

  .route-status {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .address-card {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}

@media print {
  .modal-actions {
    display: none !important;
  }
}
</style>
