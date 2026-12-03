<template>
  <div class="traspaso-page">

    <!-- =========================
         LOADING
    ========================== -->
    <v-card
        v-if="loading"
        class="soft-card loader-card"
        elevation="0"
        rounded="xl"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          size="46"
      />

      <div class="loader-title">
        Cargando traspaso...
      </div>
    </v-card>


    <!-- =========================
         TRASPASO
    ========================== -->
    <template v-else-if="traspaso">

      <!-- HEADER -->
      <div class="page-head">

        <div>

          <div class="page-kicker">
            Traspasos
          </div>

          <h1 class="page-title">
            {{ traspaso.cod || 'Traspaso' }}
          </h1>

          <p class="page-subtitle">
            Información general y seguimiento del proceso de traspaso.
          </p>

        </div>

        <div class="page-actions">

          <v-btn
              variant="tonal"
              color="primary"
              prepend-icon="mdi-refresh"
              :loading="loading"
              @click="loadTraspaso"
          >
            Actualizar
          </v-btn>

          <v-btn
              variant="tonal"
              color="grey-darken-1"
              prepend-icon="mdi-arrow-left"
              @click="goBack"
          >
            Volver
          </v-btn>

        </div>

      </div>


      <!-- =========================
           ESTADO PRINCIPAL
      ========================== -->
      <v-card
          class="soft-card status-card mb-5"
          elevation="0"
          rounded="xl"
      >

        <div class="status-layout">

          <div>

            <div class="section-label">
              Estado actual
            </div>

            <v-chip
                :color="getEstadoColor(traspaso.estado)"
                variant="tonal"
                label
                size="large"
                class="estado-chip"
            >
              {{ traspaso.estado || 'SIN ESTADO' }}
            </v-chip>

          </div>


          <div class="status-data">

            <div>
              <span>Fecha solicitud</span>
              <b>{{ formatFechaHora(traspaso.created_at) }}</b>
            </div>

            <div>
              <span>Fecha enviado</span>
              <b>{{ formatFecha(traspaso.fecha_enviado) }}</b>
            </div>

            <div>
              <span>Fecha enviado IP</span>
              <b>{{ formatFecha(traspaso.fecha_enviado_ip) }}</b>
            </div>

            <div>
              <span>Fecha recibido</span>
              <b>{{ formatFecha(traspaso.fecha_recibido) }}</b>
            </div>

            <div>
              <span>Fecha entregado</span>
              <b>{{ formatFecha(traspaso.fecha_entregado) }}</b>
            </div>

          </div>

        </div>

      </v-card>


      <!-- =========================
           SOLICITANTE
      ========================== -->
      <v-card
          class="soft-card mb-5"
          elevation="0"
          rounded="xl"
      >

        <div class="section-title">

          <div class="section-icon">
            <v-icon>mdi-account-outline</v-icon>
          </div>

          <div>
            <h2>Solicitante</h2>
            <p>
              Persona que está solicitando el trámite.
            </p>
          </div>

        </div>


        <div class="info-grid mt-5">

          <InfoItem
              label="Nombre del solicitante"
              :value="traspaso.nombre_solicitante"
          />

          <InfoItem
              label="Tipo"
              :value="traspaso.tipo"
          />

          <InfoItem
              label="Teléfono"
              :value="formatTelefono(traspaso)"
          />

          <InfoItem
              label="Correo electrónico"
              :value="traspaso.email"
          />

        </div>

      </v-card>


      <!-- =========================
           UBICACION
      ========================== -->
      <v-card
          class="soft-card mb-5"
          elevation="0"
          rounded="xl"
      >

        <div class="section-title">

          <div class="section-icon">
            <v-icon>mdi-map-marker-outline</v-icon>
          </div>

          <div>
            <h2>Ubicación</h2>
            <p>
              Dirección registrada para el trámite.
            </p>
          </div>

        </div>


        <div class="info-grid mt-5">

          <InfoItem
              label="Colonia"
              :value="traspaso?.colonia?.nombre"
          />

          <InfoItem
              label="Ciudad"
              :value="traspaso?.colonia?.ciudade?.nombres"
          />

          <InfoItem
              label="Municipio"
              :value="traspaso?.colonia?.ciudade?.municipio?.nombre"
          />

          <InfoItem
              label="Departamento"
              :value="traspaso?.colonia?.ciudade?.municipio?.departamento?.nombre"
          />

        </div>

      </v-card>


      <!-- =========================
           MOTOCICLETA
      ========================== -->
      <v-card
          class="soft-card mb-5"
          elevation="0"
          rounded="xl"
      >

        <div class="section-title">

          <div class="section-icon">
            <v-icon>mdi-motorbike</v-icon>
          </div>

          <div>
            <h2>Motocicleta</h2>
            <p>
              Información del vehículo relacionado al traspaso.
            </p>
          </div>

        </div>


        <div class="vehicle-highlight mt-5">

          <div>

            <div class="vehicle-model">
              {{ getMotoModelo() }}
            </div>

            <div class="vehicle-brand">
              {{ getMotoMarca() }}
            </div>

          </div>


          <v-chip
              variant="tonal"
              color="primary"
              size="large"
          >
            {{ traspaso?.motocicleta?.placa || 'SIN PLACA' }}
          </v-chip>

        </div>


        <div class="info-grid mt-5">

          <InfoItem
              label="Marca"
              :value="getMotoMarca()"
          />

          <InfoItem
              label="Modelo"
              :value="getMotoModelo()"
          />

          <InfoItem
              label="Año"
              :value="traspaso?.motocicleta?.anio"
          />

          <InfoItem
              label="Color"
              :value="traspaso?.motocicleta?.color"
          />

          <InfoItem
              label="Cilindraje"
              :value="traspaso?.motocicleta?.cilindraje"
          />

          <InfoItem
              label="Placa"
              :value="traspaso?.motocicleta?.placa"
          />

          <InfoItem
              label="Chasis"
              :value="traspaso?.motocicleta?.chasis"
          />

          <InfoItem
              label="Motor"
              :value="traspaso?.motocicleta?.motor"
          />

          <InfoItem
              label="Serie fabricante"
              :value="
                traspaso?.motocicleta
                  ?.remision_articulo
                  ?.serie_fabricante
              "
          />

          <InfoItem
              label="Serie sistema"
              :value="
                traspaso?.motocicleta
                  ?.remision_articulo
                  ?.serie_sistema
              "
          />

          <InfoItem
              label="Estado placa"
              :value="traspaso?.motocicleta?.estado_placa"
          />

          <InfoItem
              label="Estado boleta"
              :value="traspaso?.motocicleta?.estado_boleta"
          />

          <InfoItem
              label="Estado traspaso"
              :value="traspaso?.motocicleta?.estado_traspaso"
          />

        </div>

      </v-card>


      <!-- =========================
           VENTA
      ========================== -->
      <v-card
          v-if="traspaso.venta"
          class="soft-card mb-5"
          elevation="0"
          rounded="xl"
      >

        <div class="section-title">

          <div class="section-icon">
            <v-icon>mdi-receipt-text-outline</v-icon>
          </div>

          <div>
            <h2>Venta</h2>
            <p>
              Información de la venta donde fue adquirida la motocicleta.
            </p>
          </div>

        </div>


        <div class="info-grid mt-5">

          <InfoItem
              label="Código de venta"
              :value="traspaso?.venta?.cod"
          />

          <InfoItem
              label="Fecha factura"
              :value="formatFecha(traspaso?.venta?.fecha)"
          />

          <InfoItem
              label="Forma de pago"
              :value="getFormaPago(traspaso?.venta?.forma_pago)"
          />

          <InfoItem
              label="Prima"
              :value="formatMoney(traspaso?.venta?.prima)"
          />

          <InfoItem
              label="Saldo financiado"
              :value="formatMoney(traspaso?.venta?.saldo_financiar)"
          />

          <InfoItem
              label="Número de cuotas"
              :value="traspaso?.venta?.num_cuotas"
          />

          <InfoItem
              label="Total factura"
              :value="formatMoney(getFacturaTotal())"
          />

          <InfoItem
              label="Sucursal"
              :value="traspaso?.venta?.sucursal?.nombre"
          />

        </div>

      </v-card>


      <!-- =========================
           CLIENTE ORIGINAL
      ========================== -->
      <v-card
          v-if="traspaso?.venta?.cliente"
          class="soft-card mb-5"
          elevation="0"
          rounded="xl"
      >

        <div class="section-title">

          <div class="section-icon">
            <v-icon>mdi-card-account-details-outline</v-icon>
          </div>

          <div>
            <h2>Cliente de la venta</h2>

            <p>
              Información del cliente registrado originalmente en la venta.
            </p>

          </div>

        </div>


        <div class="info-grid mt-5">

          <InfoItem
              label="Nombre"
              :value="getClienteNombre()"
          />

          <InfoItem
              label="Identidad"
              :value="traspaso?.venta?.cliente?.identidad"
          />

          <InfoItem
              label="RTN"
              :value="traspaso?.venta?.cliente?.rtn"
          />

          <InfoItem
              label="Nacionalidad"
              :value="traspaso?.venta?.cliente?.nacionalidad"
          />

          <InfoItem
              label="Fecha nacimiento"
              :value="formatFecha(traspaso?.venta?.cliente?.fecha_nacimiento)"
          />

          <InfoItem
              label="Estado civil"
              :value="traspaso?.venta?.cliente?.estado_civil"
          />

          <InfoItem
              label="Empresa donde trabaja"
              :value="traspaso?.venta?.cliente?.empresa_trabaja"
          />

          <InfoItem
              label="Salario"
              :value="formatMoney(traspaso?.venta?.cliente?.salario)"
          />

        </div>

      </v-card>


      <!-- =========================
           DOCUMENTOS
      ========================== -->
      <v-card
          class="soft-card mb-5"
          elevation="0"
          rounded="xl"
      >

        <div class="section-title">

          <div class="section-icon">
            <v-icon>mdi-folder-multiple-outline</v-icon>
          </div>

          <div>

            <h2>Documentos</h2>

            <p>
              Documentación adjunta al proceso de traspaso.
            </p>

          </div>

        </div>


        <div class="documents-grid mt-5">

          <DocumentCard
              title="Documento de identidad"
              icon="mdi-card-account-details-outline"
              :exists="!!traspaso.url_identidad"
              @open="abrirDocumento(traspaso.url_identidad)"
          />


          <DocumentCard
              title="RTN / IP-800"
              icon="mdi-file-document-outline"
              :exists="!!traspaso.url_rtn"
              @open="abrirDocumento(traspaso.url_rtn)"
          />


          <DocumentCard
              title="Comprobante de domicilio"
              icon="mdi-home-outline"
              :exists="!!traspaso.url_domicilio"
              @open="abrirDocumento(traspaso.url_domicilio)"
          />


          <DocumentCard
              title="Boleta de matrícula"
              icon="mdi-motorbike"
              :exists="!!traspaso.url_boleta"
              @open="abrirDocumento(traspaso.url_boleta)"
          />

        </div>

      </v-card>


      <!-- =========================
           COMENTARIOS DEL PROCESO
      ========================== -->
      <v-card
          class="soft-card mb-5"
          elevation="0"
          rounded="xl"
      >

        <div class="section-title">

          <div class="section-icon">
            <v-icon>mdi-message-text-outline</v-icon>
          </div>

          <div>

            <h2>Historial y comentarios</h2>

            <p>
              Observaciones realizadas durante el proceso del traspaso.
            </p>

          </div>

        </div>


        <div
            v-if="comentarios.length"
            class="timeline mt-6"
        >

          <div
              v-for="(comentario, index) in comentarios"
              :key="comentario.id || index"
              class="timeline-item"
          >

            <div class="timeline-line">

              <div class="timeline-dot">
                <v-icon size="15">
                  mdi-message-text-outline
                </v-icon>
              </div>

            </div>


            <div class="timeline-card">

              <div class="timeline-header">

                <div class="timeline-user">

                  <v-avatar
                      size="36"
                      color="primary"
                      variant="tonal"
                  >
                    <v-icon size="20">
                      mdi-account
                    </v-icon>
                  </v-avatar>


                  <div>

                    <div class="timeline-user-name">
                      {{ comentario.user || 'Usuario' }}
                    </div>

                    <div class="timeline-date">
                      {{ formatFechaHora(comentario.created_at) }}
                    </div>

                  </div>

                </div>


                <v-chip
                    size="small"
                    label
                    variant="tonal"
                    color="primary"
                >
                  #{{ comentario.id }}
                </v-chip>

              </div>


              <div class="timeline-comment">
                {{ comentario.comentario || 'Sin comentario' }}
              </div>

            </div>

          </div>

        </div>


        <div
            v-else
            class="empty-comments"
        >

          <v-icon
              size="44"
              color="grey-lighten-1"
          >
            mdi-message-outline
          </v-icon>

          <div class="empty-comments-title">
            Sin comentarios
          </div>

          <div class="empty-comments-text">
            Todavía no se han registrado comentarios para este traspaso.
          </div>

        </div>

      </v-card>


      <!-- =========================
           INFO TECNICA
      ========================== -->
      <v-card
          class="soft-card technical-card"
          elevation="0"
          rounded="xl"
      >

        <div class="technical-title">
          Información del registro
        </div>

        <div class="technical-grid">

          <div>
            <span>ID</span>
            <b>{{ traspaso.id }}</b>
          </div>

          <div>
            <span>UUID</span>
            <b>{{ traspaso.uuid }}</b>
          </div>

          <div>
            <span>ID Venta</span>
            <b>{{ traspaso.venta_id || '—' }}</b>
          </div>

          <div>
            <span>ID Motocicleta</span>
            <b>{{ traspaso.motocicleta_id || '—' }}</b>
          </div>

          <div>
            <span>Creado</span>
            <b>{{ formatFechaHora(traspaso.created_at) }}</b>
          </div>

          <div>
            <span>Última actualización</span>
            <b>{{ formatFechaHora(traspaso.updated_at) }}</b>
          </div>

        </div>

      </v-card>

    </template>


    <!-- =========================
         NO ENCONTRADO
    ========================== -->
    <v-card
        v-else
        class="soft-card empty-main"
        elevation="0"
        rounded="xl"
    >

      <v-icon
          size="52"
          color="grey-lighten-1"
      >
        mdi-file-search-outline
      </v-icon>

      <div class="empty-main-title">
        No se encontró el traspaso
      </div>

      <div class="empty-main-text">
        No fue posible encontrar información para este caso.
      </div>

      <v-btn
          color="primary"
          variant="tonal"
          prepend-icon="mdi-arrow-left"
          class="mt-4"
          @click="goBack"
      >
        Volver
      </v-btn>

    </v-card>

  </div>
</template>


<script setup lang="ts">
import { useUiStore } from '~/store/ui'
import { TraspasosService } from '~/services/sac/traspasos/traspasos.service'


definePageMeta({
  layout: 'microservicios',
  middleware: 'surtilainez-portal'
})


/* ============================
   COMPONENTES PEQUEÑOS
============================ */

const InfoItem = defineComponent({
  props: {
    label: {
      type: String,
      required: true
    },

    value: {
      type: [String, Number],
      default: null
    }
  },

  setup(props) {

    return () =>
        h(
            'div',
            {
              class: 'info-item'
            },
            [
              h(
                  'span',
                  {
                    class: 'info-item-label'
                  },
                  props.label
              ),

              h(
                  'b',
                  {
                    class: 'info-item-value'
                  },
                  props.value !== null &&
                  props.value !== undefined &&
                  String(props.value).trim() !== ''
                      ? String(props.value)
                      : '—'
              )
            ]
        )
  }
})


const DocumentCard = defineComponent({

  emits: ['open'],

  props: {

    title: {
      type: String,
      required: true
    },

    icon: {
      type: String,
      required: true
    },

    exists: {
      type: Boolean,
      default: false
    }

  },

  setup(props, { emit }) {

    return () =>
        h(
            'div',
            {
              class: [
                'document-card',
                props.exists
                    ? 'document-card-ready'
                    : 'document-card-empty'
              ]
            },
            [

              h(
                  'div',
                  {
                    class: 'document-icon'
                  },
                  [
                    h(
                        resolveComponent('VIcon'),
                        {
                          size: 26
                        },
                        () => props.icon
                    )
                  ]
              ),


              h(
                  'div',
                  {
                    class: 'document-content'
                  },
                  [

                    h(
                        'div',
                        {
                          class: 'document-title'
                        },
                        props.title
                    ),

                    h(
                        'div',
                        {
                          class: 'document-status'
                        },
                        props.exists
                            ? 'Documento disponible'
                            : 'Documento no cargado'
                    )

                  ]
              ),


              props.exists
                  ? h(
                      resolveComponent('VBtn'),
                      {
                        icon: 'mdi-eye-outline',
                        variant: 'tonal',
                        color: 'primary',
                        size: 'small',

                        onClick: () => emit('open')
                      }
                  )
                  : null

            ]
        )

  }
})


/* ============================
   INSTANCIAS
============================ */

const route = useRoute()

const useUi = useUiStore()

const {
  getDataTraspasoPublico: getDataTraspaso
} = TraspasosService()


/* ============================
   STATE
============================ */

const id = computed(() =>
    String(route.params.id || '')
)

const loading = ref(false)

const traspaso = ref<any>(null)


/* ============================
   COMENTARIOS
============================ */

const comentarios = computed(() => {

  const items =
      traspaso.value?.proceso_traspaso_comentarios ||
      []

  if (!Array.isArray(items))
    return []

  return [...items].sort((a, b) => {

    const fechaA =
        new Date(a.created_at || 0).getTime()

    const fechaB =
        new Date(b.created_at || 0).getTime()

    return fechaB - fechaA

  })

})


/* ============================
   MOUNT
============================ */

onMounted(async () => {

  await loadTraspaso()

})


/* ============================
   CARGAR
============================ */

async function loadTraspaso() {

  loading.value = true

  try {

    console.log(
        'Cargando traspaso:',
        id.value
    )


    const data =
        await getDataTraspaso(
            id.value
        )


    console.log(
        'Respuesta traspaso:',
        data
    )


    traspaso.value =
        data?.traspaso ||
        null


  } catch (error: any) {

    console.error(
        'Error cargando traspaso:',
        error
    )


    traspaso.value = null


    useUi.notify(
        error?.response?.data?.message ||
        error?.message ||
        'No fue posible cargar el traspaso',
        'error'
    )


  } finally {

    loading.value = false

  }

}


/* ============================
   DOCUMENTOS
============================ */

async function abrirDocumento(
    ruta?: string | null
) {

  if (!ruta)
    return


  try {

    const url =
        await useUi.leerDocumentoS3(
            ruta
        )


    if (!url) {

      useUi.notify(
          'No fue posible obtener el documento',
          'warning'
      )

      return

    }


    window.open(
        url,
        '_blank',
        'noopener,noreferrer'
    )


  } catch (error) {

    console.error(
        'Error abriendo documento:',
        error
    )


    useUi.notify(
        'No fue posible abrir el documento',
        'error'
    )

  }

}


/* ============================
   NAVEGACION
============================ */

function goBack() {

  navigateTo(
      '/surtilainez/microservicios/traspasos'
  )

}


/* ============================
   CLIENTE
============================ */

function getClienteNombre() {

  const cliente =
      traspaso.value
          ?.venta
          ?.cliente ||
      {}


  const nombre =
      `${safe(cliente.nombres)} ${safe(cliente.apellidos)}`
          .trim()


  return nombre || '—'

}


/* ============================
   MOTOCICLETA
============================ */

function getMotoModelo() {

  return (
      safe(
          traspaso.value
              ?.motocicleta
              ?.remision_articulo
              ?.articulo
              ?.modelo
      )
      ||
      safe(
          traspaso.value
              ?.motocicleta
              ?.remision_articulo
              ?.articulo
              ?.nombre_articulo
      )
      ||
      '—'
  )

}


function getMotoMarca() {

  return (
      safe(
          traspaso.value
              ?.motocicleta
              ?.remision_articulo
              ?.articulo
              ?.marca
              ?.nombre
      )
      ||
      '—'
  )

}


/* ============================
   FACTURA
============================ */

function getFacturaTotal() {

  return (
      traspaso.value
          ?.venta
          ?.factura_ventas
          ?.[0]
          ?.total
      ??
      traspaso.value
          ?.venta
          ?.total
      ??
      0
  )

}


/* ============================
   TELEFONO
============================ */

function formatTelefono(
    item: any
) {

  const area =
      safe(item?.area_telefonica)

  const telefono =
      safe(item?.num_telefono)


  if (!telefono)
    return '—'


  if (!area)
    return telefono


  return `+${area} ${telefono}`

}


/* ============================
   FORMA PAGO
============================ */

function getFormaPago(
    value: any
) {

  const forma =
      Number(value)


  if (forma === 1)
    return 'Contado'

  if (forma === 2)
    return 'Crédito'

  if (forma === 3)
    return 'Financiado'


  return value || '—'

}


/* ============================
   DINERO
============================ */

function formatMoney(
    value: any
) {

  if (
      value === null ||
      value === undefined ||
      value === ''
  )
    return '—'


  const n =
      Number(value)


  if (
      Number.isNaN(n)
  )
    return String(value)


  return new Intl.NumberFormat(
      'es-HN',
      {
        style: 'currency',
        currency: 'HNL'
      }
  ).format(n)

}


/* ============================
   FECHA
============================ */

function formatFecha(
    value?: string | null
) {

  if (!value)
    return '—'


  const d =
      new Date(value)


  if (
      Number.isNaN(
          d.getTime()
      )
  )
    return String(value)


  return new Intl.DateTimeFormat(
      'es-HN',
      {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }
  ).format(d)

}


function formatFechaHora(
    value?: string | null
) {

  if (!value)
    return '—'


  const d =
      new Date(value)


  if (
      Number.isNaN(
          d.getTime()
      )
  )
    return String(value)


  return new Intl.DateTimeFormat(
      'es-HN',
      {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',

        hour: '2-digit',
        minute: '2-digit'
      }
  ).format(d)

}


/* ============================
   ESTADO
============================ */

function getEstadoColor(
    estado?: string
) {

  const value =
      String(
          estado || ''
      )
          .trim()
          .toUpperCase()


  if (
      value === 'CREADO'
  )
    return 'grey-darken-1'


  if (
      value === 'REENVIADO'
  )
    return 'orange-darken-2'


  if (
      value === 'TRASPASO RECIBIDO'
  )
    return 'green-darken-2'


  if (
      value === 'CASO ENVIADO'
  )
    return 'blue-darken-2'


  if (
      value ===
      'CASO RETORNADO EXITOSAMENTE'
  )
    return 'purple-darken-2'


  if (
      value ===
      'CASO ENVIADO AL IP'
  )
    return 'cyan-darken-2'


  if (
      value ===
      'LISTO PARA ENTREGA'
  )
    return 'amber-darken-2'


  if (
      value === 'ENTREGADO'
  )
    return 'green-darken-3'


  if (
      value.includes(
          'NO PROCEDE'
      )
  )
    return 'red-darken-2'


  return 'primary'

}


/* ============================
   SAFE
============================ */

function safe(
    value: any
): string {

  if (
      value === null ||
      value === undefined
  )
    return ''


  return String(value).trim()

}
</script>


<style scoped>

/* ============================
   PAGE
============================ */

.traspaso-page {
  width: 100%;
  padding-bottom: 40px;
}


/* ============================
   HEADER
============================ */

.page-head {

  display: flex;

  justify-content: space-between;

  align-items: flex-start;

  gap: 20px;

  margin-bottom: 22px;

}


.page-actions {

  display: flex;

  align-items: center;

  gap: 10px;

  flex-wrap: wrap;

}


.page-kicker {

  display: inline-flex;

  align-items: center;

  padding: 7px 12px;

  border-radius: 999px;

  background: rgba(15, 79, 151, .10);

  color: #0f4f97;

  font-size: 12px;

  font-weight: 900;

  text-transform: uppercase;

  letter-spacing: .08em;

  margin-bottom: 11px;

}


.page-title {

  color: #16324f;

  font-size: clamp(
      30px,
      3vw,
      42px
  );

  font-weight: 900;

  line-height: 1.1;

}


.page-subtitle {

  color: rgba(
      15,
      23,
      42,
      .65
  );

  margin-top: 7px;

  font-size: 14px;

}


/* ============================
   CARDS
============================ */

.soft-card {

  padding: 22px;

  border: 1px solid rgba(
      15,
      23,
      42,
      .08
  );

  background: rgba(
      255,
      255,
      255,
      .97
  );

  box-shadow:
      0 14px 35px
      rgba(
          15,
          23,
          42,
          .05
      );

}


/* ============================
   LOADER
============================ */

.loader-card {

  min-height: 300px;

  display: flex;

  flex-direction: column;

  justify-content: center;

  align-items: center;

  gap: 14px;

}


.loader-title {

  color: #16324f;

  font-weight: 800;

}


/* ============================
   STATUS
============================ */

.status-card {

  border-left: 5px solid #0f4f97;

}


.status-layout {

  display: grid;

  grid-template-columns:
      minmax(220px, .8fr)
      minmax(0, 2fr);

  gap: 30px;

  align-items: center;

}


.section-label {

  color: rgba(
      15,
      23,
      42,
      .5
  );

  font-size: 11px;

  text-transform: uppercase;

  letter-spacing: .08em;

  font-weight: 900;

  margin-bottom: 8px;

}


.estado-chip {

  font-size: 14px;

  font-weight: 900;

}


.status-data {

  display: grid;

  grid-template-columns:
      repeat(
          3,
          minmax(0, 1fr)
      );

  gap: 16px;

}


.status-data span {

  display: block;

  color: rgba(
      15,
      23,
      42,
      .5
  );

  font-size: 10px;

  text-transform: uppercase;

  letter-spacing: .07em;

  font-weight: 900;

}


.status-data b {

  display: block;

  color: #16324f;

  font-size: 13px;

  margin-top: 4px;

}


/* ============================
   SECTION TITLE
============================ */

.section-title {

  display: flex;

  align-items: center;

  gap: 13px;

}


.section-icon {

  width: 44px;

  height: 44px;

  display: grid;

  place-items: center;

  border-radius: 13px;

  background:
      rgba(
          15,
          79,
          151,
          .10
      );

  color: #0f4f97;

}


.section-title h2 {

  color: #16324f;

  font-size: 18px;

  font-weight: 900;

  line-height: 1.2;

}


.section-title p {

  margin-top: 3px;

  color: rgba(
      15,
      23,
      42,
      .55
  );

  font-size: 12px;

}


/* ============================
   INFO
============================ */

.info-grid {

  display: grid;

  grid-template-columns:
      repeat(
          4,
          minmax(0, 1fr)
      );

  gap: 14px;

}


:deep(.info-item) {

  padding: 14px 15px;

  border-radius: 14px;

  background: #f8fafc;

  border: 1px solid rgba(
      15,
      23,
      42,
      .055
  );

}


:deep(.info-item-label) {

  display: block;

  color: rgba(
      15,
      23,
      42,
      .48
  );

  font-size: 10px;

  text-transform: uppercase;

  letter-spacing: .07em;

  font-weight: 900;

}


:deep(.info-item-value) {

  display: block;

  color: #16324f;

  font-size: 14px;

  line-height: 1.4;

  margin-top: 5px;

  word-break: break-word;

}


/* ============================
   VEHICLE
============================ */

.vehicle-highlight {

  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 20px;

  padding: 16px 18px;

  border-radius: 16px;

  background:
      linear-gradient(
          135deg,
          rgba(
              15,
              79,
              151,
              .08
          ),
          rgba(
              15,
              79,
              151,
              .02
          )
      );

  border: 1px solid rgba(
      15,
      79,
      151,
      .09
  );

}


.vehicle-model {

  color: #16324f;

  font-size: 20px;

  font-weight: 900;

}


.vehicle-brand {

  color: rgba(
      15,
      23,
      42,
      .56
  );

  font-size: 13px;

  margin-top: 3px;

}


/* ============================
   DOCUMENTS
============================ */

.documents-grid {

  display: grid;

  grid-template-columns:
      repeat(
          2,
          minmax(0, 1fr)
      );

  gap: 12px;

}


:deep(.document-card) {

  display: flex;

  align-items: center;

  gap: 13px;

  padding: 15px;

  border-radius: 15px;

  border: 1px solid rgba(
      15,
      23,
      42,
      .07
  );

}


:deep(.document-card-ready) {

  background:
      rgba(
          22,
          163,
          74,
          .035
      );

}


:deep(.document-card-empty) {

  background: #f8fafc;

  opacity: .7;

}


:deep(.document-icon) {

  width: 42px;

  height: 42px;

  display: grid;

  place-items: center;

  border-radius: 12px;

  background:
      rgba(
          15,
          79,
          151,
          .09
      );

  color: #0f4f97;

}


:deep(.document-content) {

  flex: 1;

  min-width: 0;

}


:deep(.document-title) {

  color: #16324f;

  font-weight: 800;

  font-size: 13px;

}


:deep(.document-status) {

  color: rgba(
      15,
      23,
      42,
      .5
  );

  font-size: 11px;

  margin-top: 2px;

}


/* ============================
   TIMELINE
============================ */

.timeline {

  display: flex;

  flex-direction: column;

}


.timeline-item {

  display: grid;

  grid-template-columns:
      38px
      minmax(0, 1fr);

  gap: 10px;

}


.timeline-line {

  position: relative;

  display: flex;

  justify-content: center;

}


.timeline-line::after {

  content: '';

  position: absolute;

  width: 2px;

  background:
      rgba(
          15,
          79,
          151,
          .15
      );

  top: 30px;

  bottom: 0;

}


.timeline-item:last-child
.timeline-line::after {

  display: none;

}


.timeline-dot {

  width: 30px;

  height: 30px;

  border-radius: 50%;

  display: grid;

  place-items: center;

  background: #0f4f97;

  color: white;

  z-index: 2;

}


.timeline-card {

  margin-bottom: 18px;

  padding: 15px 17px;

  border-radius: 15px;

  background: #f8fafc;

  border: 1px solid rgba(
      15,
      23,
      42,
      .07
  );

}


.timeline-header {

  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

}


.timeline-user {

  display: flex;

  align-items: center;

  gap: 10px;

}


.timeline-user-name {

  color: #16324f;

  font-size: 13px;

  font-weight: 900;

}


.timeline-date {

  color: rgba(
      15,
      23,
      42,
      .48
  );

  font-size: 10px;

  margin-top: 2px;

}


.timeline-comment {

  margin-top: 13px;

  color: rgba(
      15,
      23,
      42,
      .82
  );

  font-size: 13px;

  line-height: 1.65;

  white-space: pre-wrap;

}


/* ============================
   EMPTY COMMENTS
============================ */

.empty-comments {

  padding: 40px 20px;

  text-align: center;

}


.empty-comments-title {

  color: #16324f;

  font-weight: 900;

  margin-top: 8px;

}


.empty-comments-text {

  color: rgba(
      15,
      23,
      42,
      .5
  );

  font-size: 12px;

  margin-top: 3px;

}


/* ============================
   TECHNICAL
============================ */

.technical-card {

  background: #f8fafc;

}


.technical-title {

  color: #16324f;

  font-size: 13px;

  font-weight: 900;

  margin-bottom: 14px;

}


.technical-grid {

  display: grid;

  grid-template-columns:
      repeat(
          3,
          minmax(0, 1fr)
      );

  gap: 12px;

}


.technical-grid span {

  display: block;

  color: rgba(
      15,
      23,
      42,
      .45
  );

  font-size: 9px;

  font-weight: 900;

  text-transform: uppercase;

  letter-spacing: .07em;

}


.technical-grid b {

  display: block;

  color: #475569;

  font-size: 11px;

  margin-top: 3px;

  word-break: break-all;

}


/* ============================
   EMPTY
============================ */

.empty-main {

  min-height: 320px;

  display: flex;

  flex-direction: column;

  justify-content: center;

  align-items: center;

  text-align: center;

}


.empty-main-title {

  color: #16324f;

  font-weight: 900;

  font-size: 18px;

  margin-top: 10px;

}


.empty-main-text {

  color: rgba(
      15,
      23,
      42,
      .5
  );

  font-size: 13px;

  margin-top: 3px;

}


/* ============================
   TABLET
============================ */

@media (
max-width: 1200px
) {

  .info-grid {

    grid-template-columns:
        repeat(
            3,
            minmax(0, 1fr)
        );

  }

}


@media (
max-width: 960px
) {

  .page-head {

    flex-direction: column;

  }


  .page-actions {

    width: 100%;

  }


  .status-layout {

    grid-template-columns: 1fr;

  }


  .status-data {

    grid-template-columns:
        repeat(
            2,
            minmax(0, 1fr)
        );

  }


  .info-grid {

    grid-template-columns:
        repeat(
            2,
            minmax(0, 1fr)
        );

  }


  .technical-grid {

    grid-template-columns:
        repeat(
            2,
            minmax(0, 1fr)
        );

  }

}


/* ============================
   MOBILE
============================ */

@media (
max-width: 600px
) {

  .soft-card {

    padding: 15px;

  }


  .page-title {

    font-size: 28px;

  }


  .page-actions {

    flex-direction: column;

  }


  .page-actions .v-btn {

    width: 100%;

  }


  .status-data,
  .info-grid,
  .documents-grid,
  .technical-grid {

    grid-template-columns: 1fr;

  }


  .vehicle-highlight {

    flex-direction: column;

    align-items: flex-start;

  }


  .timeline-item {

    grid-template-columns:
        28px
        minmax(0, 1fr);

    gap: 6px;

  }


  .timeline-dot {

    width: 25px;

    height: 25px;

  }

}

</style>
