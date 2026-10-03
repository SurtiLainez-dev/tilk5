<script setup lang="ts">
import { computed } from 'vue'
import { useUiStore } from '~/store/ui'
/*
|--------------------------------------------------------------------------
| PROPS / EMITS
|--------------------------------------------------------------------------
*/
const { $api } = useNuxtApp()
const uiStore = useUiStore()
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
    emit(
        'update:modelValue',
        value
    )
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

const orden = computed(() => {
  return props.orden
})

/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

const formatearFecha = (
    fecha: string | null | undefined
) => {

  if (!fecha) {
    return '---'
  }

  const date =
      new Date(fecha)

  if (isNaN(date.getTime())) {
    return fecha
  }

  return new Intl.DateTimeFormat(
      'es-HN',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }
  ).format(date)
}

const formatearFechaHora = (
    fecha: string | null | undefined
) => {

  if (!fecha) {
    return '---'
  }

  const date =
      new Date(fecha)

  if (isNaN(date.getTime())) {
    return fecha
  }

  return new Intl.DateTimeFormat(
      'es-HN',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }
  ).format(date)
}

/*
|--------------------------------------------------------------------------
| INFORMACIÓN GENERAL
|--------------------------------------------------------------------------
*/

const codigoOrden = computed(() => {

  return (
      orden.value?.codigo ||
      orden.value?.cod ||
      `ORD-${orden.value?.id || ''}`
  )
})

const sucursal = computed(() => {

  return (
      orden.value
          ?.venta
          ?.sucursal
          ?.nombre ||
      'Sin información'
  )
})

const cliente = computed(() => {

  const clienteData =
      orden.value
          ?.venta
          ?.cliente

  if (!clienteData) {
    return 'Sin información'
  }

  const nombreCompleto = [
    clienteData.nombres,
    clienteData.apellidos
  ]
      .filter(Boolean)
      .join(' ')

  return (
      nombreCompleto ||
      clienteData.nombre ||
      'Sin información'
  )
})

const colaborador = computed(() => {

  const colaboradorData =
      orden.value?.colaborador ||
      orden.value
          ?.venta
          ?.colaborador

  if (!colaboradorData) {
    return 'Sin información'
  }

  return [
        colaboradorData.nombres,
        colaboradorData.apellidos
      ]
          .filter(Boolean)
          .join(' ') ||
      'Sin información'
})

const fechaProgramada = computed(() => {

  return formatearFecha(
      orden.value?.fecha_programada
  )
})

const fechaSalidaRuta = computed(() => {

  return formatearFechaHora(
      orden.value?.asignado_ruta_at
  )
})

/*
|--------------------------------------------------------------------------
| DIRECCIÓN
|--------------------------------------------------------------------------
*/

const direccionEntrega = computed(() => {

  return (
      orden.value?.direccion_entrega ||
      orden.value
          ?.direccion
          ?.direccion_entrega ||
      'No se registraron referencias adicionales para la entrega.'
  )
})

const direccionCliente = computed(() => {

  return (
      orden.value?.direccion_cliente ||
      orden.value
          ?.direccion
          ?.direccion_cliente ||
      null
  )
})

const tieneDireccionRegistrada =
    computed(() => {

      return !!direccionCliente.value
    })

const detalleDireccionCliente =
    computed(() => {

      if (!direccionCliente.value) {

        return (
            orden.value
                ?.direccion
                ?.mensaje_direccion_registrada ||
            'No trae dirección registrada desde el perfil.'
        )
      }

      return (
          direccionCliente.value
              ?.detalle ||
          'Dirección registrada sin detalle.'
      )
    })

const localidadEntrega = computed(() => {

  /*
   * Primero utilizamos la nueva estructura
   * que devuelve el backend.
   */

  const direccionData =
      orden.value?.direccion

  if (direccionData) {

    const partes = [
      direccionData?.colonia,
      direccionData?.ciudad,
      direccionData?.municipio,
      direccionData?.departamento
    ]
        .filter(Boolean)

    if (partes.length) {
      return partes.join(' - ')
    }
  }

  /*
   * Compatibilidad con la estructura
   * anterior de la orden.
   */

  const colonia =
      orden.value?.colonia

  if (!colonia) {
    return 'Sin ubicación asignada'
  }

  const ciudad =
      colonia?.ciudade

  const municipio =
      ciudad?.municipio

  const departamento =
      municipio?.departamento

  return [
    colonia?.nombre,
    ciudad?.nombres ||
    ciudad?.nombre,
    municipio?.nombre,
    departamento?.nombre
  ]
      .filter(Boolean)
      .join(' - ')
})

const localidadDireccionCliente =
    computed(() => {

      const direccion =
          direccionCliente.value

      if (!direccion) {
        return ''
      }

      /*
       * Estructura nueva devuelta
       * por el backend.
       */

      const partesNuevas = [
        direccion?.colonia?.nombre,
        direccion?.ciudad?.nombre,
        direccion?.municipio?.nombre,
        direccion?.departamento?.nombre
      ]
          .filter(Boolean)

      if (partesNuevas.length) {

        return partesNuevas
            .join(' - ')
      }

      /*
       * Compatibilidad si viene
       * la relación colonia completa.
       */

      const colonia =
          direccion?.colonia

      const ciudad =
          colonia?.ciudade

      const municipio =
          ciudad?.municipio

      const departamento =
          municipio?.departamento

      return [
        colonia?.nombre,
        ciudad?.nombres ||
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

  return (
      orden.value
          ?.venta
          ?.facturas_contados ||
      []
  )
})

const totalArticulos = computed(() => {

  return articulos.value.reduce(
      (
          total: number,
          item: any
      ) => {

        return (
            total +
            Number(
                item?.cantidad || 1
            )
        )
      },
      0
  )
})

const obtenerArticulo = (
    item: any
) => {

  return (
      item?.articulo ||
      item
          ?.remision_articulo
          ?.articulo ||
      null
  )
}

const obtenerNombreArticulo = (
    item: any
) => {

  const articulo =
      obtenerArticulo(item)

  return (
      articulo?.nombre_articulo ||
      articulo?.descripcion ||
      articulo?.detalle ||
      item?.detalle ||
      'Sin información'
  )
}

const obtenerCodigoArticulo = (
    item: any
) => {

  const articulo =
      obtenerArticulo(item)

  return (
      articulo?.codigo_sistema ||
      articulo?.codigo ||
      item?.articulo_id ||
      '---'
  )
}

const obtenerModeloArticulo = (
    item: any
) => {

  const articulo =
      obtenerArticulo(item)

  return (
      articulo?.modelo ||
      item?.modelo ||
      '---'
  )
}

const obtenerSerie = (
    item: any
) => {

  return (
      item
          ?.remision_articulo
          ?.serie_fabricante ||
      item?.serie_fabricante ||
      '---'
  )
}

/*
|--------------------------------------------------------------------------
| IMPRIMIR ORDEN DE ENTREGA
|--------------------------------------------------------------------------
*/

const imprimiendoOrden = ref(false)

const imprimir = async () => {

  if (!orden.value?.cod) {

    uiStore.notify(
        'No se pudo identificar la orden de entrega.',
        'warning'
    )

    return
  }

  imprimiendoOrden.value = true

  try {

    /*
    |--------------------------------------------------------------------------
    | SOLICITAR TOKEN DE DOCUMENTOS
    |--------------------------------------------------------------------------
    */

    const token =
        await uiStore.solicitarTokenDocumento()

    if (!token) {

      throw new Error(
          'No fue posible generar el token del documento.'
      )
    }

    /*
    |--------------------------------------------------------------------------
    | SOLICITAR URL FIRMADA DEL PDF
    |--------------------------------------------------------------------------
    */

    // @ts-ignore
    const { data } = await $api.get(
        `documentos/v2/url/orden_entrega/${encodeURIComponent(
            orden.value.cod
        )}`,
        {
          params: {
            token
          }
        }
    )

    const url =
        data?.data?.url ||
        data?.url

    if (!url) {

      throw new Error(
          'El servidor no devolvió la URL de la orden de entrega.'
      )
    }

    /*
    |--------------------------------------------------------------------------
    | DESCARGAR PDF
    |--------------------------------------------------------------------------
    |
    | No abrimos directamente la URL firmada.
    | La descargamos con $api para conservar la autenticación,
    | igual que contrato y garantía.
    |
    */

    const response =
        await $api.get(
            url,
            {
              responseType: 'blob'
            }
        )

    /*
    |--------------------------------------------------------------------------
    | CREAR URL LOCAL
    |--------------------------------------------------------------------------
    */

    const pdfUrl =
        URL.createObjectURL(
            new Blob(
                [response.data],
                {
                  type: 'application/pdf'
                }
            )
        )

    /*
    |--------------------------------------------------------------------------
    | ABRIR PDF
    |--------------------------------------------------------------------------
    */

    window.open(
        pdfUrl,
        '_blank',
        'noopener,noreferrer'
    )

    uiStore.notify(
        'Orden de entrega generada correctamente.',
        'success'
    )

    /*
    |--------------------------------------------------------------------------
    | LIBERAR URL
    |--------------------------------------------------------------------------
    |
    | Damos tiempo para que la nueva pestaña cargue el PDF.
    |
    */

    setTimeout(() => {

      URL.revokeObjectURL(
          pdfUrl
      )

    }, 60000)

  } catch (error: any) {

    console.error(
        'Error generando orden de entrega:',
        error
    )

    uiStore.notify(
        error?.response?.data?.message ||
        error?.message ||
        'No fue posible generar la orden de entrega.',
        'error'
    )

  } finally {

    imprimiendoOrden.value = false
  }
}

/*
|--------------------------------------------------------------------------
| LINK PÚBLICO DE LA ORDEN
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| LINK PÚBLICO DE LA ORDEN
|--------------------------------------------------------------------------
*/

const generandoLink = ref(false)

const compartirOrden = async () => {

  if (!orden.value?.id) {
    return
  }

  generandoLink.value = true

  try {

    // @ts-ignore
    const { data } = await $api.post(
        `logistica/ordenes-entrega/${orden.value.id}/link`
    )

    if (
        !data?.ok ||
        !data?.data?.url
    ) {
      throw new Error(
          data?.message ||
          'No fue posible generar el enlace.'
      )
    }

    const url = data.data.url

    const shareData = {
      title:
          `Orden ${codigoOrden.value}`,

      text:
          `Recepción de la orden de entrega ${codigoOrden.value}`,

      url
    }

    /*
    |--------------------------------------------------------------------------
    | COMPARTIR NATIVO
    |--------------------------------------------------------------------------
    */

    if (navigator.share) {

      await navigator.share(
          shareData
      )

      return
    }

    /*
    |--------------------------------------------------------------------------
    | COPIAR SI EL NAVEGADOR NO SOPORTA SHARE
    |--------------------------------------------------------------------------
    */

    await navigator.clipboard.writeText(
        url
    )

  } catch (error: any) {

    if (
        error?.name !==
        'AbortError'
    ) {

      console.error(
          'Error generando/compartiendo link de orden:',
          error
      )

      alert(
          error?.response?.data?.message ||
          error?.message ||
          'No fue posible generar el enlace de recepción.'
      )
    }

  } finally {

    generandoLink.value = false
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

                <v-icon
                    icon="mdi-store-outline"
                />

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

                <v-icon
                    icon="mdi-account-outline"
                />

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

                <v-icon
                    icon="mdi-account-hard-hat-outline"
                />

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

                <v-icon
                    icon="mdi-calendar-outline"
                />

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

          <div class="address-details">

            <!-- DIRECCIÓN DE ENTREGA -->

            <div class="address-detail-card">

              <div class="address-icon">

                <v-icon
                    icon="mdi-home-map-marker"
                    size="27"
                />

              </div>

              <div class="address-content">

                <div class="address-label">
                  Dirección de entrega
                </div>

                <div class="address-value">
                  {{ direccionEntrega }}
                </div>

              </div>

            </div>

            <!-- LOCALIDAD -->

            <div class="address-detail-card">

              <div class="address-icon">

                <v-icon
                    icon="mdi-map-marker-outline"
                    size="27"
                />

              </div>

              <div class="address-content">

                <div class="address-label">
                  Colonia / Ciudad / Municipio / Departamento
                </div>

                <div class="address-value">
                  {{ localidadEntrega }}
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

            <!-- DIRECCIÓN REGISTRADA -->

            <div class="address-detail-card">

              <div
                  class="address-icon"
                  :class="{
                    'address-icon-muted':
                        !tieneDireccionRegistrada
                  }"
              >

                <v-icon
                    icon="mdi-account-home-outline"
                    size="27"
                />

              </div>

              <div class="address-content">

                <div class="address-label">
                  Dirección registrada del cliente
                </div>

                <div
                    class="address-value"
                    :class="{
                      'address-value-muted':
                          !tieneDireccionRegistrada
                    }"
                >
                  {{ detalleDireccionCliente }}
                </div>

                <div
                    v-if="
                      tieneDireccionRegistrada &&
                      localidadDireccionCliente
                    "
                    class="address-secondary"
                >
                  {{ localidadDireccionCliente }}
                </div>

              </div>

              <v-chip
                  v-if="tieneDireccionRegistrada"
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-account-check-outline"
              >
                Perfil
              </v-chip>

              <v-chip
                  v-else
                  color="grey"
                  variant="tonal"
                  prepend-icon="mdi-account-off-outline"
              >
                Sin registro
              </v-chip>

            </div>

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
              {{
                totalArticulos === 1
                    ? 'artículo'
                    : 'artículos'
              }}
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
                    v-if="
                      obtenerSerie(item) !==
                      '---'
                    "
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
            :loading="imprimiendoOrden"
            :disabled="imprimiendoOrden"
            @click="imprimir"
        >
          Imprimir orden
        </v-btn>

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-share-variant-outline"
            :loading="generandoLink"
            :disabled="generandoLink"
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

/*
|--------------------------------------------------------------------------
| DIRECCIÓN
|--------------------------------------------------------------------------
*/

.address-details {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.address-detail-card {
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

.address-icon-muted {
  background: #f3f5f7;
  color: #8b98a7;
}

.address-content {
  flex: 1;
  min-width: 0;
}

.address-label {
  color: #8795a5;
  font-size: 12px;
}

.address-value {
  color: #344151;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.45;
  margin-top: 3px;
}

.address-value-muted {
  color: #8795a5;
  font-weight: 500;
}

.address-secondary {
  color: #7d8c9c;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.45;
  margin-top: 5px;
}

/*
|--------------------------------------------------------------------------
| ARTÍCULOS
|--------------------------------------------------------------------------
*/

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

  .address-detail-card {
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
