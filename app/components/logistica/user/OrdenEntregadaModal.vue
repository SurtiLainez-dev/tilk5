```
<script setup lang="ts">
import {
  computed,
  ref
} from 'vue'
import {useUiStore} from "~/store/ui";

/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const { $api } = useNuxtApp()

const ui = useUiStore()

const props = withDefaults(
    defineProps<{
      modelValue: boolean
      orden: any | null
    }>(),
    {
      modelValue: false,
      orden: null
    }
)

/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits<{
  (
      e: 'update:modelValue',
      value: boolean
  ): void
}>()

/*
|--------------------------------------------------------------------------
| MODEL
|--------------------------------------------------------------------------
*/

const dialog = computed({

  get: () =>
      props.modelValue,

  set: (value: boolean) => {

    emit(
        'update:modelValue',
        value
    )
  }

})

/*
|--------------------------------------------------------------------------
| ORDEN
|--------------------------------------------------------------------------
*/

const orden = computed(() =>
    props.orden
)

/*
|--------------------------------------------------------------------------
| CLIENTE
|--------------------------------------------------------------------------
*/

const cliente = computed(() =>
    orden.value?.venta?.cliente
)

const nombreCliente = computed(() => {

  if (!cliente.value) {
    return 'Cliente no disponible'
  }

  return [
    cliente.value?.nombres,
    cliente.value?.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim()
})

/*
|--------------------------------------------------------------------------
| COLABORADOR
|--------------------------------------------------------------------------
*/

const colaborador = computed(() =>
    orden.value?.colaborador
)

const nombreColaborador =
    computed(() => {

      if (!colaborador.value) {
        return 'No disponible'
      }

      return [
        colaborador.value?.nombres,
        colaborador.value?.apellidos
      ]
          .filter(Boolean)
          .join(' ')
          .trim()
    })

/*
|--------------------------------------------------------------------------
| SUCURSAL
|--------------------------------------------------------------------------
*/

const sucursal = computed(() =>
    orden.value?.venta?.sucursal
)

/*
|--------------------------------------------------------------------------
| ESTADO DE RECEPCIÓN
|--------------------------------------------------------------------------
*/

const deliveryEntrego = computed(() =>
    !!orden.value?.entregado_at
)

const clienteFirmo = computed(() =>
    !!orden.value?.entregada_at
)

const esDigital = computed(() =>
    Number(
        orden.value?.es_digital || 0
    ) === 1
)

const tieneDocumento = computed(() =>
    !!orden.value?.file_save
)

/*
|--------------------------------------------------------------------------
| ESTADO DOCUMENTO
|--------------------------------------------------------------------------
*/

const estadoRecepcion = computed(() => {

  if (clienteFirmo.value) {

    if (esDigital.value) {
      return 'DIGITAL'
    }

    return 'FISICA'
  }

  return 'PENDIENTE'
})

/*
|--------------------------------------------------------------------------
| FECHAS
|--------------------------------------------------------------------------
*/

const formatearFecha = (
    fecha: string | null | undefined
) => {

  if (!fecha) {
    return 'Pendiente'
  }

  try {

    return new Date(
        fecha
    ).toLocaleString()

  } catch {

    return fecha
  }
}

/*
|--------------------------------------------------------------------------
| DIRECCIÓN
|--------------------------------------------------------------------------
*/

const direccionEntrega = computed(() => {

  return (
      orden.value?.direccion_entrega ||
      'Sin detalle de dirección.'
  )
})

const localidad = computed(() => {

  const colonia =
      orden.value?.colonia

  if (!colonia) {
    return 'Sin ubicación'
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

/*
|--------------------------------------------------------------------------
| CERRAR
|--------------------------------------------------------------------------
*/

const cerrar = () => {

  dialog.value = false
}

/*
|--------------------------------------------------------------------------
| IMPRIMIR ORDEN
|--------------------------------------------------------------------------
|
| Usa el documento V2 que acabamos de preparar.
| El backend genera la URL temporal mediante:
|
| documentos/v2/url/orden_entrega/{COD}
|
*/

/*
|--------------------------------------------------------------------------
| IMPRIMIR / VER ORDEN DE ENTREGA
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| VER / IMPRIMIR ORDEN DE ENTREGA
|--------------------------------------------------------------------------
*/

const imprimiendoOrden = ref(false)

const imprimirOrden = async () => {

  if (!orden.value?.cod) {
    ui.notify(
        'No se pudo identificar la orden de entrega.',
        'warning'
    )
    return
  }

  try {

    imprimiendoOrden.value = true

    /*
    |--------------------------------------------------------------------------
    | TOKEN DE DOCUMENTOS
    |--------------------------------------------------------------------------
    */

    const token =
        await ui.solicitarTokenDocumento()

    if (!token) {
      throw new Error(
          'No fue posible generar el token del documento.'
      )
    }

    /*
    |--------------------------------------------------------------------------
    | OBTENER URL FIRMADA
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
        data?.data?.url ??
        data?.url

    if (!url) {
      throw new Error(
          'El servidor no devolvió la URL del documento.'
      )
    }

    /*
    |--------------------------------------------------------------------------
    | DESCARGAR PDF
    |--------------------------------------------------------------------------
    */

    const response = await $api.get(
        url,
        {
          responseType: 'blob'
        }
    )

    /*
    |--------------------------------------------------------------------------
    | CREAR URL LOCAL DEL PDF
    |--------------------------------------------------------------------------
    */

    const pdfUrl = URL.createObjectURL(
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

    ui.notify(
        'Orden de entrega generada correctamente.',
        'success'
    )

  } catch (error: any) {

    console.error(
        'Error generando orden de entrega:',
        error
    )

    ui.notify(
        error?.response?.data?.message ??
        error?.message ??
        'No fue posible generar la orden de entrega.',
        'error'
    )

  } finally {

    imprimiendoOrden.value = false
  }
}

/*
|--------------------------------------------------------------------------
| SUBIR DOCUMENTO FÍSICO
|--------------------------------------------------------------------------
|
| Pendiente de conectar al endpoint de carga.
| NO modificamos entregada_at desde frontend.
|
*/

const subirDocumento = () => {

  console.log(
      'Subir documento físico firmado',
      orden.value?.id
  )
}

/*
|--------------------------------------------------------------------------
| VER DOCUMENTO GUARDADO
|--------------------------------------------------------------------------
|
| file_save es privado.
| No se abre directamente.
|
*/

const verDocumento = async () => {

  if (!orden.value?.file_save) {
    ui.notify(
        'La orden no tiene un documento físico guardado.',
        'warning'
    )
    return
  }

  try {

    const url = await ui.leerDocumentoS3(
        orden.value.file_save
    )

    if (!url) {
      throw new Error(
          'No fue posible obtener la URL del documento.'
      )
    }

    window.open(
        url,
        '_blank',
        'noopener,noreferrer'
    )

  } catch (error: any) {

    console.error(
        'Error abriendo documento físico:',
        error
    )

    ui.notify(
        error?.response?.data?.message ??
        error?.message ??
        'No fue posible abrir el documento.',
        'error'
    )
  }
}
const verOrdenEntrega = async () => {

  /*
  |--------------------------------------------------------------------------
  | RECEPCIÓN FÍSICA
  |--------------------------------------------------------------------------
  |
  | es_digital = 0 + file_save
  | file_save contiene la llave privada del documento escaneado.
  |
  */

  if (
      clienteFirmo.value &&
      !esDigital.value &&
      orden.value?.file_save
  ) {
    await verDocumento()
    return
  }

  /*
  |--------------------------------------------------------------------------
  | RECEPCIÓN DIGITAL / ORDEN NORMAL
  |--------------------------------------------------------------------------
  |
  | Si es digital, el PDF se genera desde el Blade.
  |
  | Si todavía no ha firmado el cliente, también usamos
  | el mismo Blade para imprimir la orden en blanco.
  |
  */

  await imprimirOrden()
}
/*
|--------------------------------------------------------------------------
| LINK DE RECEPCIÓN
|--------------------------------------------------------------------------
*/

const dialogLink = ref(false)

const generandoLink = ref(false)

const copiandoLink = ref(false)

const linkOrden = ref('')

/*
|--------------------------------------------------------------------------
| SOLICITAR LINK AL BACKEND
|--------------------------------------------------------------------------
*/

const solicitarLink = async () => {

  if (!orden.value?.id) {
    return
  }

  generandoLink.value = true

  linkOrden.value = ''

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

    linkOrden.value =
        data.data.url

    dialogLink.value = true

  } catch (error: any) {

    console.error(
        'Error generando link de orden:',
        error
    )

    alert(
        error?.response?.data?.message ||
        error?.message ||
        'No fue posible generar el enlace de recepción.'
    )

  } finally {

    generandoLink.value = false
  }
}

/*
|--------------------------------------------------------------------------
| COPIAR LINK
|--------------------------------------------------------------------------
*/

const copiarLink = async () => {

  if (!linkOrden.value) {
    return
  }

  copiandoLink.value = true

  try {

    await navigator.clipboard.writeText(
        linkOrden.value
    )

    setTimeout(() => {

      dialogLink.value = false

      copiandoLink.value = false

    }, 600)

  } catch (error) {

    console.error(
        'No se pudo copiar el link:',
        error
    )

    copiandoLink.value = false
  }
}

/*
|--------------------------------------------------------------------------
| CERRAR DIALOG LINK
|--------------------------------------------------------------------------
*/

const cerrarDialogLink = () => {

  dialogLink.value = false

  setTimeout(() => {

    linkOrden.value = ''

  }, 200)
}
</script>

<template>

  <!-- =========================================================
       MODAL PRINCIPAL
  ========================================================== -->

  <v-dialog
      v-model="dialog"
      max-width="850"
      scrollable
  >

    <v-card
        v-if="orden"
        class="modal-card"
    >

      <!-- =======================================================
           HEADER
      ======================================================== -->

      <v-card-title class="modal-header">

        <div>

          <div class="modal-eyebrow">
            ENTREGA FINALIZADA
          </div>

          <div class="modal-title">
            {{
              orden?.cod ||
              `Orden #${orden.id}`
            }}
          </div>

        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            @click="cerrar"
        />

      </v-card-title>

      <v-divider />

      <!-- =======================================================
           CONTENIDO
      ======================================================== -->

      <v-card-text class="modal-content">

        <!-- =====================================================
             ENTREGA DEL DELIVERY
        ====================================================== -->

        <div class="status-box">

          <div class="status-icon">

            <v-icon
                icon="mdi-truck-check-outline"
                size="28"
            />

          </div>

          <div>

            <div class="status-title">
              Entrega realizada por el delivery
            </div>

            <div class="status-date">
              {{
                formatearFecha(
                    orden.entregado_at
                )
              }}
            </div>

          </div>

        </div>

        <!-- =====================================================
             RECEPCIÓN DEL CLIENTE
        ====================================================== -->

        <div
            class="recepcion-box"
            :class="{
              pendiente: !clienteFirmo,
              completada: clienteFirmo
            }"
        >

          <v-icon
              :icon="
                clienteFirmo
                    ? 'mdi-check-circle'
                    : 'mdi-file-clock-outline'
              "
              size="28"
          />

          <div>

            <div class="recepcion-title">

              {{
                clienteFirmo
                    ? 'Recepción del cliente confirmada'
                    : 'Pendiente de recepción del cliente'
              }}

            </div>

            <div class="recepcion-description">

              <template v-if="clienteFirmo">

                El cliente confirmó la recepción el

                <strong>
                  {{
                    formatearFecha(
                        orden.entregada_at
                    )
                  }}
                </strong>.

                <template v-if="esDigital">
                  La recepción fue realizada digitalmente.
                </template>

                <template v-else>
                  La recepción fue registrada mediante
                  documento físico.
                </template>

              </template>

              <template v-else>

                El delivery ya realizó la entrega,
                pero todavía falta registrar la
                conformidad del cliente.

              </template>

            </div>

          </div>

        </div>

        <!-- =====================================================
             INFORMACIÓN DE LA ENTREGA
        ====================================================== -->

        <div class="section">

          <div class="section-title">
            Información de la entrega
          </div>

          <div class="info-grid">

            <!-- SUCURSAL -->

            <div class="info-item">

              <div class="info-label">
                SUCURSAL
              </div>

              <div class="info-value">
                {{
                  sucursal?.nombre ||
                  'No disponible'
                }}
              </div>

            </div>

            <!-- CLIENTE -->

            <div class="info-item">

              <div class="info-label">
                CLIENTE
              </div>

              <div class="info-value">
                {{ nombreCliente }}
              </div>

            </div>

            <!-- DELIVERY -->

            <div class="info-item">

              <div class="info-label">
                DELIVERY
              </div>

              <div class="info-value">
                {{ nombreColaborador }}
              </div>

            </div>

            <!-- FECHA -->

            <div class="info-item">

              <div class="info-label">
                FECHA PROGRAMADA
              </div>

              <div class="info-value">
                {{
                  orden?.fecha_programada ||
                  'No disponible'
                }}
              </div>

            </div>

          </div>

        </div>

        <!-- =====================================================
             SEGUIMIENTO
        ====================================================== -->

        <div class="section">

          <div class="section-title">
            Seguimiento
          </div>

          <div class="timeline">

            <!-- ASIGNADA -->

            <div class="timeline-item">

              <v-icon
                  icon="mdi-truck-outline"
                  size="20"
              />

              <div>

                <div class="timeline-label">
                  Asignada a ruta
                </div>

                <div class="timeline-value">
                  {{
                    formatearFecha(
                        orden.asignado_ruta_at
                    )
                  }}
                </div>

              </div>

            </div>

            <!-- EN RUTA -->

            <div class="timeline-item">

              <v-icon
                  icon="mdi-truck-fast-outline"
                  size="20"
              />

              <div>

                <div class="timeline-label">
                  Salió a ruta
                </div>

                <div class="timeline-value">
                  {{
                    formatearFecha(
                        orden.en_ruta_at
                    )
                  }}
                </div>

              </div>

            </div>

            <!-- DESTINO -->

            <div class="timeline-item">

              <v-icon
                  icon="mdi-map-marker-check-outline"
                  size="20"
              />

              <div>

                <div class="timeline-label">
                  Llegada al destino
                </div>

                <div class="timeline-value">
                  {{
                    formatearFecha(
                        orden.llegada_destino_at
                    )
                  }}
                </div>

              </div>

            </div>

            <!-- ENTREGA -->

            <div class="timeline-item">

              <v-icon
                  icon="mdi-package-check"
                  size="20"
              />

              <div>

                <div class="timeline-label">
                  Entregada por delivery
                </div>

                <div class="timeline-value">
                  {{
                    formatearFecha(
                        orden.entregado_at
                    )
                  }}
                </div>

              </div>

            </div>

            <!-- RECEPCIÓN CLIENTE -->

            <div
                v-if="clienteFirmo"
                class="timeline-item"
            >

              <v-icon
                  icon="mdi-account-check-outline"
                  size="20"
              />

              <div>

                <div class="timeline-label">
                  Recepción confirmada por cliente
                </div>

                <div class="timeline-value">
                  {{
                    formatearFecha(
                        orden.entregada_at
                    )
                  }}
                </div>

              </div>

            </div>

          </div>

        </div>

        <!-- =====================================================
             DIRECCIÓN
        ====================================================== -->

        <div class="section">

          <div class="section-title">
            Dirección de entrega
          </div>

          <div class="address-box">

            <div class="address-detail">
              {{ direccionEntrega }}
            </div>

            <div class="address-location">

              <v-icon
                  icon="mdi-map-marker-outline"
                  size="18"
              />

              {{ localidad }}

            </div>

          </div>

        </div>

        <!-- =====================================================
             ARTÍCULOS
        ====================================================== -->

        <div class="section">

          <div class="section-title">
            Artículos entregados
          </div>

          <div
              v-if="articulos.length"
              class="articles"
          >

            <div
                v-for="detalle in articulos"
                :key="detalle.id"
                class="article"
            >

              <div>

                <div class="article-name">
                  {{
                    detalle?.articulo
                        ?.nombre_articulo ||
                    detalle?.articulo
                        ?.nombre ||
                    'Artículo'
                  }}
                </div>

                <div class="article-code">

                  {{
                    detalle?.articulo
                        ?.codigo_sistema ||
                    detalle?.articulo
                        ?.cod ||
                    ''
                  }}

                  <template
                      v-if="
                        detalle
                          ?.remision_articulo
                          ?.serie_fabricante
                      "
                  >

                    · Serie:

                    {{
                      detalle
                          .remision_articulo
                          .serie_fabricante
                    }}

                  </template>

                </div>

              </div>

              <div class="article-quantity">
                x{{ detalle?.cantidad || 1 }}
              </div>

            </div>

          </div>

          <div
              v-else
              class="empty-articles"
          >
            No hay artículos disponibles.
          </div>

        </div>

        <!-- =====================================================
             OBSERVACIÓN DELIVERY
        ====================================================== -->

        <div class="section">

          <div class="section-title">
            Observación del delivery
          </div>

          <div class="comment-box">
            {{
              orden?.comentarios ||
              'Sin observaciones.'
            }}
          </div>

        </div>

        <!-- =====================================================
             DOCUMENTO DE RECEPCIÓN
        ====================================================== -->

        <div class="section">

          <div class="section-title">
            Documento de recepción
          </div>

          <!-- ===================================================
               CASO 1:
               DELIVERY ENTREGÓ PERO CLIENTE NO HA CONFIRMADO
          ==================================================== -->

          <div
              v-if="!clienteFirmo"
              class="document-pending"
          >

            <v-icon
                icon="mdi-file-clock-outline"
                size="34"
            />

            <div class="document-title">
              Recepción del cliente pendiente
            </div>

            <div class="document-text">

              La entrega ya fue realizada por el delivery,
              pero todavía falta registrar la conformidad
              del cliente.

              Puedes enviar el enlace para que realice
              la recepción digital o imprimir la orden
              para que sea firmada físicamente.

            </div>

            <div
                class="d-flex flex-wrap justify-center ga-2 mt-4"
            >

              <!-- IMPRIMIR -->

              <v-btn
                  color="primary"
                  variant="outlined"
                  prepend-icon="mdi-printer-outline"
                  :loading="imprimiendoOrden"
                  @click="imprimirOrden"
              >
                Imprimir orden
              </v-btn>

              <!-- COMPARTIR -->

              <v-btn
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-share-variant-outline"
                  :loading="generandoLink"
                  @click="solicitarLink"
              >
                Compartir link
              </v-btn>

              <!-- SUBIR DOCUMENTO -->

              <v-btn
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-upload"
                  @click="subirDocumento"
              >
                Subir orden firmada
              </v-btn>

            </div>

          </div>

          <!-- ===================================================
               CASO 2:
               RECEPCIÓN DIGITAL
          ==================================================== -->

          <div
              v-else-if="esDigital"
              class="document-complete"
          >

            <v-icon
                icon="mdi-file-sign"
                size="34"
            />

            <div class="document-title">
              Recepción digital confirmada
            </div>

            <div class="document-text">

              El cliente completó la recepción
              digitalmente.

              La orden contiene las verificaciones
              realizadas a los artículos, los datos
              de la persona que recibió y su firma
              digital.

            </div>

            <div
                class="d-flex flex-wrap justify-center ga-2 mt-4"
            >

              <v-btn
                  color="primary"
                  variant="outlined"
                  prepend-icon="mdi-file-document-outline"
                  :loading="imprimiendoOrden"
                  @click="verOrdenEntrega"
              >
                Orden de entrega
              </v-btn>

            </div>

          </div>

          <!-- ===================================================
               CASO 3:
               DOCUMENTO FÍSICO / ESCANEADO
          ==================================================== -->

          <div
              v-else
              class="document-complete"
          >

            <v-icon
                icon="mdi-file-check-outline"
                size="34"
            />

            <div class="document-title">
              Documento físico registrado
            </div>

            <div class="document-text">

              La recepción del cliente fue registrada
              mediante una orden firmada físicamente.

            </div>

            <div
                class="d-flex flex-wrap justify-center ga-2 mt-4"
            >

              <!-- DOCUMENTO ESCANEADO -->

              <v-btn
                  v-if="tieneDocumento"
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-file-eye-outline"
                  @click="verDocumento"
              >
                Ver documento escaneado
              </v-btn>

              <!-- PDF DEL SISTEMA -->

              <v-btn
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-file-pdf-box"
                  :loading="imprimiendoOrden"
                  @click="imprimirOrden"
              >
                Ver orden de entrega
              </v-btn>

            </div>

          </div>

        </div>

      </v-card-text>

      <v-divider />

      <!-- =======================================================
           FOOTER
      ======================================================== -->

      <v-card-actions class="modal-footer">

        <v-btn
            variant="text"
            @click="cerrar"
        >
          Cerrar
        </v-btn>

        <v-spacer />

        <v-btn
            color="primary"
            variant="outlined"
            prepend-icon="mdi-file-document-outline"
            :loading="imprimiendoOrden"
            @click="verOrdenEntrega"
        >
          Orden de entrega
        </v-btn>

      </v-card-actions>

    </v-card>

  </v-dialog>

  <!-- =========================================================
       MODAL LINK DE RECEPCIÓN
  ========================================================== -->

  <v-dialog
      v-model="dialogLink"
      max-width="600"
  >

    <v-card>

      <v-card-title>
        Link de recepción
      </v-card-title>

      <v-divider />

      <v-card-text>

        <div class="text-body-2 mb-4">

          Comparte este enlace con el cliente
          para que pueda revisar los artículos,
          confirmar la recepción y realizar
          su firma digital.

        </div>

        <v-text-field
            :model-value="linkOrden"
            label="Enlace"
            variant="outlined"
            readonly
            hide-details
        />

      </v-card-text>

      <v-divider />

      <v-card-actions class="link-footer">

        <v-btn
            variant="text"
            @click="cerrarDialogLink"
        >
          Cerrar
        </v-btn>

        <v-spacer />

        <v-btn
            color="primary"
            variant="flat"
            prepend-icon="mdi-content-copy"
            :loading="copiandoLink"
            :disabled="
              !linkOrden ||
              copiandoLink
            "
            @click="copiarLink"
        >

          {{
            copiandoLink
                ? 'Copiando...'
                : 'Copiar link'
          }}

        </v-btn>

      </v-card-actions>

    </v-card>

  </v-dialog>

</template>

<style scoped>

.modal-card {
  border-radius: 14px;
}

.modal-header {
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-eyebrow {
  color: #8190a0;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
}

.modal-title {
  margin-top: 4px;
  color: #273341;
  font-size: 21px;
  font-weight: 800;
}

.modal-content {
  padding: 24px;
}

.status-box {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 18px;
  border-radius: 12px;
  background: #eef9f2;
  color: #23864c;
}

.status-icon {
  display: flex;
}

.status-title {
  font-weight: 800;
}

.status-date {
  margin-top: 3px;
  font-size: 13px;
}

.recepcion-box {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-top: 14px;
  padding: 18px;
  border-radius: 12px;
}

.recepcion-box.pendiente {
  background: #fff8e6;
  color: #946c00;
}

.recepcion-box.completada {
  background: #eef9f2;
  color: #23864c;
}

.recepcion-title {
  font-weight: 800;
}

.recepcion-description {
  margin-top: 4px;
  font-size: 13px;
  line-height: 1.55;
}

.section {
  margin-top: 28px;
}

.section-title {
  margin-bottom: 12px;
  color: #273341;
  font-size: 15px;
  font-weight: 800;
}

.info-grid {
  display: grid;
  grid-template-columns:
      repeat(2, 1fr);
  gap: 14px;
}

.info-item {
  padding: 14px;
  border: 1px solid #e1e6eb;
  border-radius: 10px;
}

.info-label {
  color: #929eaa;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.7px;
}

.info-value {
  margin-top: 5px;
  color: #3c4855;
  font-size: 13px;
  font-weight: 700;
}

.timeline {
  border: 1px solid #e1e6eb;
  border-radius: 10px;
  overflow: hidden;
}

.timeline-item {
  display: flex;
  gap: 13px;
  padding: 14px;
  border-bottom: 1px solid #edf0f3;
}

.timeline-item:last-child {
  border-bottom: 0;
}

.timeline-label {
  color: #475361;
  font-size: 13px;
  font-weight: 700;
}

.timeline-value {
  margin-top: 2px;
  color: #8a96a2;
  font-size: 12px;
}

.address-box,
.comment-box {
  padding: 16px;
  border: 1px solid #e1e6eb;
  border-radius: 10px;
  background: #fafbfc;
}

.address-detail {
  color: #3c4855;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.6;
}

.address-location {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 10px;
  color: #687685;
  font-size: 13px;
}

.articles {
  border: 1px solid #e1e6eb;
  border-radius: 10px;
  overflow: hidden;
}

.article {
  padding: 14px;
  display: flex;
  justify-content: space-between;
  gap: 14px;
  border-bottom: 1px solid #edf0f3;
}

.article:last-child {
  border-bottom: 0;
}

.article-name {
  color: #3c4855;
  font-size: 13px;
  font-weight: 700;
}

.article-code {
  margin-top: 3px;
  color: #8a96a2;
  font-size: 12px;
}

.article-quantity {
  color: #5f6c79;
  font-weight: 800;
}

.comment-box {
  color: #4b5865;
  font-size: 13px;
  line-height: 1.6;
}

.document-pending,
.document-complete {
  padding: 24px;
  border: 1px dashed #cfd7df;
  border-radius: 12px;
  text-align: center;
}

.document-pending {
  background: #fffdf7;
}

.document-complete {
  background: #f6fbf8;
}

.document-title {
  margin-top: 8px;
  color: #3d4955;
  font-size: 14px;
  font-weight: 800;
}

.document-text {
  max-width: 480px;
  margin: 5px auto 0;
  color: #84909c;
  font-size: 13px;
  line-height: 1.5;
}

.empty-articles {
  color: #8b98a7;
  font-size: 13px;
}

.modal-footer {
  padding: 14px 20px;
}

@media (max-width: 600px) {

  .modal-content {
    padding: 18px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

}

</style>

```
