<template>
  <div class="revision-page">

    <!-- LOADING -->
    <div
        v-if="loading"
        class="loading-state"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          size="46"
          width="4"
      />

      <div class="mt-4 text-body-2 text-medium-emphasis">
        Cargando expediente...
      </div>
    </div>

    <!-- ERROR -->
    <div
        v-else-if="errorCarga"
        class="loading-state"
    >
      <v-icon
          size="58"
          color="error"
      >
        mdi-alert-circle-outline
      </v-icon>

      <div class="text-h6 font-weight-bold mt-3">
        No se pudo cargar la venta
      </div>

      <div class="text-body-2 text-medium-emphasis mt-1">
        {{ errorCarga }}
      </div>

      <v-btn
          color="primary"
          variant="tonal"
          class="mt-4 text-none"
          prepend-icon="mdi-refresh"
          @click="cargar"
      >
        Intentar nuevamente
      </v-btn>
    </div>

    <template v-else-if="data">

      <!-- VOLVER -->
      <v-btn
          variant="text"
          color="primary"
          prepend-icon="mdi-arrow-left"
          class="text-none mb-3 px-1"
          @click="volver"
      >
        Volver a Auditoría
      </v-btn>

      <!-- HEADER -->
      <section class="hero">

        <div class="hero-icon">
          <v-icon size="34">
            mdi-file-search-outline
          </v-icon>
        </div>

        <div class="hero-content">

          <div class="eyebrow">
            FACTURACIÓN/AUDITORÍA
          </div>

          <h1>
            Revisión de documentos
          </h1>

          <p>
            Verifica los documentos relacionados con esta venta.
          </p>

        </div>

        <div class="hero-stat">

          <span>
            Documentos
          </span>

          <strong>
            {{ data.resumen.disponibles }}/{{ data.resumen.total }}
          </strong>

          <small>
            disponibles
          </small>

        </div>

      </section>

      <!-- DATOS -->
      <section class="info-card">

        <div class="client-icon">
          <v-icon color="primary">
            mdi-account-outline
          </v-icon>
        </div>

        <div class="info-client">

          <span>
            Cliente
          </span>

          <strong>
            {{ data.cliente.nombre_completo }}
          </strong>

          <small>
            <v-icon size="13">
              mdi-card-account-details-outline
            </v-icon>

            {{ data.cliente.identidad || 'Sin identidad' }}
          </small>

        </div>

        <div class="info-cell">
          <span>Venta</span>
          <strong>{{ data.venta.cod }}</strong>
        </div>

        <div class="info-cell">
          <span>Total</span>

          <strong class="text-primary total">
            {{ money(data.venta.total) }}
          </strong>
        </div>

        <div class="info-cell">
          <span>Sucursal</span>
          <strong>{{ data.sucursal?.nombre || '—' }}</strong>
        </div>

        <div class="info-cell">
          <span>Vendedor</span>
          <strong>{{ data.vendedor?.nombre || '—' }}</strong>
        </div>

      </section>

      <!-- ================================================== -->
      <!-- DOCUMENTOS DEL PERFIL -->
      <!-- ================================================== -->

      <section class="section-card">

        <div class="section-header">

          <div>

            <div class="eyebrow">
              PERFIL DEL CLIENTE
            </div>

            <h2>
              Documentos del perfil
            </h2>

            <p>
              Documentos generales almacenados en el perfil del cliente.
            </p>

          </div>

          <v-chip
              color="primary"
              variant="tonal"
              size="small"
          >
            {{ documentosPerfil.length }}
            documentos
          </v-chip>

        </div>

        <div
            v-if="documentosPerfil.length"
            class="documents-grid"
        >

          <article
              v-for="doc in documentosPerfil"
              :key="doc.id"
              class="document-card"
          >

            <div class="document-icon">
              <v-icon size="24">
                {{ iconoDocumento(doc) }}
              </v-icon>
            </div>

            <div class="document-info">

              <div class="document-title">
                {{ doc.nombre }}
              </div>

              <div class="document-detail">
                {{ doc.detalle || 'Documento del perfil.' }}
              </div>

            </div>

            <v-chip
                :color="doc.disponible ? 'success' : 'warning'"
                variant="tonal"
                size="x-small"
            >
              {{ doc.disponible ? 'Disponible' : 'No disponible' }}
            </v-chip>

            <v-btn
                v-if="doc.disponible"
                color="primary"
                variant="tonal"
                size="small"
                class="text-none"
                prepend-icon="mdi-open-in-new"
                @click="abrirDocumento(doc)"
            >
              Abrir
            </v-btn>

          </article>

        </div>

        <div
            v-else
            class="empty-section"
        >
          <v-icon size="36">
            mdi-folder-open-outline
          </v-icon>

          <span>
            Este cliente no tiene documentos de perfil.
          </span>
        </div>

      </section>

      <!-- ================================================== -->
      <!-- SDC -->
      <!-- ================================================== -->

      <section class="section-card">

        <div class="section-header">

          <div>

            <div class="eyebrow">
              SOLICITUD DE CRÉDITO
            </div>

            <h2>
              SDC firmada
            </h2>

            <p>
              Documento firmado correspondiente a la solicitud de crédito.
            </p>

          </div>

        </div>

        <article
            v-if="documentoSdc"
            class="document-card single-document"
        >

          <div class="document-icon">
            <v-icon size="24">
              mdi-file-sign
            </v-icon>
          </div>

          <div class="document-info">

            <div class="document-title">
              {{ documentoSdc.nombre }}
            </div>

            <div class="document-detail">
              {{ documentoSdc.detalle }}
            </div>

          </div>

          <v-chip
              :color="documentoSdc.disponible ? 'success' : 'warning'"
              variant="tonal"
              size="x-small"
          >
            {{ documentoSdc.disponible ? 'Disponible' : 'Faltante' }}
          </v-chip>

          <v-btn
              v-if="documentoSdc.disponible"
              color="primary"
              variant="tonal"
              size="small"
              class="text-none"
              prepend-icon="mdi-open-in-new"
              @click="abrirDocumento(documentoSdc)"
          >
            Abrir
          </v-btn>

        </article>

      </section>

      <!-- ================================================== -->
      <!-- DOCUMENTOS VENTA -->
      <!-- ================================================== -->

      <section class="section-card">

        <div class="section-header">

          <div>

            <div class="eyebrow">
              VENTA
            </div>

            <h2>
              Documentos de la venta
            </h2>

            <p>
              Documentación directamente relacionada con la venta.
            </p>

          </div>

        </div>

        <div class="documents-grid">

          <article
              v-for="doc in documentosVenta"
              :key="doc.id"
              class="document-card"
          >

            <div class="document-icon">
              <v-icon size="24">
                {{ iconoDocumento(doc) }}
              </v-icon>
            </div>

            <div class="document-info">

              <div class="document-title">
                {{ doc.nombre }}
              </div>

              <div class="document-detail">
                {{ doc.detalle }}
              </div>

            </div>

            <v-chip
                :color="doc.disponible ? 'success' : 'warning'"
                variant="tonal"
                size="x-small"
            >
              {{ doc.disponible ? 'Disponible' : 'Faltante' }}
            </v-chip>

            <v-btn
                v-if="doc.disponible"
                color="primary"
                variant="tonal"
                size="small"
                class="text-none"
                prepend-icon="mdi-open-in-new"
                @click="abrirDocumento(doc)"
            >
              Abrir
            </v-btn>

          </article>

        </div>

      </section>

      <!-- ================================================== -->
      <!-- CHECKLIST AUDITORÍA -->
      <!-- ================================================== -->

      <section class="section-card audit-card">

        <div class="section-header">

          <div>

            <div class="eyebrow">
              AUDITORÍA
            </div>

            <h2>
              Verificación documental
            </h2>

            <p>
              Marca únicamente los documentos que hayas revisado
              y consideres correctos.
            </p>

          </div>

          <div class="audit-progress">

            <strong>
              {{ aprobados }}/{{ checklist.length }}
            </strong>

            <span>
              aprobados
            </span>

          </div>

        </div>

        <div class="audit-groups">

          <!-- PERFIL -->
          <div class="audit-group">

            <div class="audit-group-title">
              <v-icon size="19">
                mdi-account-file-outline
              </v-icon>

              Perfil del cliente
            </div>

            <AuditItem
                v-for="item in checklistPerfil"
                :key="item.codigo"
                :item="item"
            />

          </div>

          <!-- SDC -->
          <div class="audit-group">

            <div class="audit-group-title">
              <v-icon size="19">
                mdi-file-sign
              </v-icon>

              Solicitud de crédito
            </div>

            <AuditItem
                v-for="item in checklistSdc"
                :key="item.codigo"
                :item="item"
            />

          </div>

          <!-- VENTA -->
          <div class="audit-group">

            <div class="audit-group-title">
              <v-icon size="19">
                mdi-file-document-multiple-outline
              </v-icon>

              Documentos de venta
            </div>

            <AuditItem
                v-for="item in checklistVenta"
                :key="item.codigo"
                :item="item"
            />

          </div>

        </div>

        <v-divider class="my-5" />

        <v-textarea
            v-model="observacionGeneral"
            label="Observación general"
            placeholder="Escribe aquí cualquier observación adicional para el usuario..."
            variant="outlined"
            rows="3"
            auto-grow
            hide-details
        />

        <div class="audit-footer">

          <div>

            <div class="pending-title">
              {{ pendientes.length }}
              documento{{ pendientes.length === 1 ? '' : 's' }}
              pendiente{{ pendientes.length === 1 ? '' : 's' }}
            </div>

            <div class="text-caption text-medium-emphasis">
              El PDF incluirá únicamente los requisitos no aprobados.
            </div>

          </div>

          <v-btn
              color="orange"
              variant="flat"
              class="text-none text-white"
              prepend-icon="mdi-file-pdf-box"
              @click="generarPdfObservaciones"
          >
            Generar reporte de faltantes
          </v-btn>

        </div>

      </section>

    </template>

    <!-- ================================================== -->
    <!-- VISOR DOCUMENTO -->
    <!-- ================================================== -->

    <v-dialog
        v-model="modalDocumento"
        fullscreen
        scrollable
        transition="dialog-bottom-transition"
        @after-leave="limpiarVisor"
    >
      <v-card
          class="document-viewer-card"
          rounded="0"
      >

        <v-toolbar
            color="primary"
            density="comfortable"
        >

          <v-btn
              icon
              variant="text"
              @click="modalDocumento = false"
          >
            <v-icon>
              mdi-close
            </v-icon>
          </v-btn>

          <v-toolbar-title>

            <div class="viewer-title">
              {{ documentoSeleccionado?.nombre || 'Documento' }}
            </div>

            <div class="viewer-client">
              {{ data?.cliente.nombre_completo }}
            </div>

          </v-toolbar-title>

          <v-spacer />

          <v-btn
              v-if="urlDocumento"
              icon
              variant="text"
              :href="urlDocumento"
              target="_blank"
          >
            <v-icon>
              mdi-open-in-new
            </v-icon>
          </v-btn>

        </v-toolbar>

        <div class="viewer-body">

          <div
              v-if="cargandoDocumento"
              class="viewer-state"
          >
            <v-progress-circular
                indeterminate
                color="primary"
            />
          </div>

          <div
              v-else-if="errorDocumento"
              class="viewer-state"
          >
            <v-icon
                color="error"
                size="50"
            >
              mdi-file-alert-outline
            </v-icon>

            <div class="mt-3">
              {{ errorDocumento }}
            </div>
          </div>

          <iframe
              v-else-if="esPdf && urlDocumento"
              :src="urlDocumento"
              class="document-frame"
          />

          <div
              v-else-if="esImagen && urlDocumento"
              class="image-viewer"
          >
            <img
                :src="urlDocumento"
                alt="Documento"
            >
          </div>

          <div
              v-else-if="urlDocumento"
              class="viewer-state"
          >

            <v-icon size="60">
              mdi-file-outline
            </v-icon>

            <v-btn
                color="primary"
                class="mt-4 text-none"
                :href="urlDocumento"
                target="_blank"
            >
              Abrir documento
            </v-btn>

          </div>

        </div>

      </v-card>

    </v-dialog>

  </div>
</template>

<script setup lang="ts">

import {
  computed,
  defineComponent,
  h,
  onMounted,
  ref
} from 'vue'

import { useDisplay } from 'vuetify'

import { AuditoriaVentasService } from '~/services/auditoria/auditoriaVentas.service'
import { useReporteAuditoria } from '~/composables/auditoria/useReporteAuditoria'
import { useUiStore } from '~/store/ui'

import type {
  AuditoriaDocumentosResponse,
  ChecklistAuditoria,
  DocumentoAuditoria
} from '@apptypes/api/auditoria/AuditoriaDocumentoType'

const route = useRoute()
const router = useRouter()

const useUI = useUiStore()
const { mobile } = useDisplay()

const {
  getDocumentosVenta
} = AuditoriaVentasService()

const {
  generarReporte
} = useReporteAuditoria()

const slug = computed(
    () => String(route.params.slug || '')
)

const loading = ref(true)
const errorCarga = ref('')

const data =
    ref<AuditoriaDocumentosResponse | null>(null)

const modalDocumento = ref(false)

const documentoSeleccionado =
    ref<DocumentoAuditoria | null>(null)

const cargandoDocumento = ref(false)
const errorDocumento = ref('')
const urlDocumento = ref('')

const observacionGeneral = ref('')

/*
|--------------------------------------------------------------------------
| CHECKLIST
|--------------------------------------------------------------------------
*/

const checklist = ref<ChecklistAuditoria[]>([
  {
    codigo: 'identidad',
    nombre: 'Identidad',
    grupo: 'PERFIL',
    aprobado: false,
    observacion: ''
  },
  {
    codigo: 'rtn',
    nombre: 'RTN',
    grupo: 'PERFIL',
    aprobado: false,
    observacion: ''
  },
  {
    codigo: 'comprobante_ingresos',
    nombre: 'Comprobante de ingresos',
    grupo: 'PERFIL',
    aprobado: false,
    observacion: ''
  },
  {
    codigo: 'comprobante_domicilio',
    nombre: 'Comprobante de domicilio',
    grupo: 'PERFIL',
    aprobado: false,
    observacion: ''
  },

  {
    codigo: 'sdc_firmada',
    nombre: 'SDC firmada',
    grupo: 'SDC',
    aprobado: false,
    observacion: ''
  },

  {
    codigo: 'contrato',
    nombre: 'Contrato',
    grupo: 'VENTA',
    aprobado: false,
    observacion: ''
  },
  {
    codigo: 'hoja_garantia',
    nombre: 'Hoja de garantía',
    grupo: 'VENTA',
    aprobado: false,
    observacion: ''
  },
  {
    codigo: 'orden_entrega',
    nombre: 'Orden de entrega',
    grupo: 'VENTA',
    aprobado: false,
    observacion: ''
  },
  {
    codigo: 'pagare',
    nombre: 'Pagaré',
    grupo: 'VENTA',
    aprobado: false,
    observacion: ''
  },
  {
    codigo: 'tarjeta_fisica',
    nombre: 'Tarjeta física',
    grupo: 'VENTA',
    aprobado: false,
    observacion: ''
  },
  {
    codigo: 'croquis',
    nombre: 'Croquis',
    grupo: 'VENTA',
    aprobado: false,
    observacion: ''
  }
])

const checklistPerfil = computed(
    () => checklist.value.filter(
        item => item.grupo === 'PERFIL'
    )
)

const checklistSdc = computed(
    () => checklist.value.filter(
        item => item.grupo === 'SDC'
    )
)

const checklistVenta = computed(
    () => checklist.value.filter(
        item => item.grupo === 'VENTA'
    )
)

const aprobados = computed(
    () => checklist.value.filter(
        item => item.aprobado
    ).length
)

const pendientes = computed(
    () => checklist.value.filter(
        item => !item.aprobado
    )
)

/*
|--------------------------------------------------------------------------
| COMPONENTE LOCAL CHECK
|--------------------------------------------------------------------------
*/

const AuditItem = defineComponent({

  props: {
    item: {
      type: Object as () => ChecklistAuditoria,
      required: true
    }
  },

  setup(props) {

    return () => h(
        'div',
        {
          class: [
            'audit-item',
            props.item.aprobado
                ? 'audit-item-ok'
                : ''
          ]
        },
        [
          h('div', {
            class: 'audit-check'
          }, [
            h(resolveComponent('VCheckbox'), {
              modelValue: props.item.aprobado,
              'onUpdate:modelValue': (value: boolean) => {
                props.item.aprobado = !!value
              },
              color: 'success',
              density: 'compact',
              hideDetails: true
            })
          ]),

          h('div', {
            class: 'audit-item-content'
          }, [

            h('div', {
              class: 'audit-item-title'
            }, props.item.nombre),

            !props.item.aprobado
                ? h(resolveComponent('VTextField'), {
                  modelValue: props.item.observacion,
                  'onUpdate:modelValue': (value: string) => {
                    props.item.observacion = value
                  },

                  placeholder:
                      'Observación o corrección requerida...',

                  variant: 'outlined',
                  density: 'compact',
                  hideDetails: true,
                  class: 'mt-2'
                })
                : null
          ])
        ]
    )
  }
})

/*
|--------------------------------------------------------------------------
| DOCUMENTOS
|--------------------------------------------------------------------------
*/

const documentosPerfil = computed(
    () => data.value?.documentos.cliente ?? []
)

const documentoSdc = computed(
    () => data.value?.documentos.sdc ?? null
)

const documentosVenta = computed(
    () => data.value?.documentos.venta ?? []
)

/*
|--------------------------------------------------------------------------
| ARCHIVOS
|--------------------------------------------------------------------------
*/

const extensionDocumento = computed(() => {

  const url =
      documentoSeleccionado.value?.url || ''

  return url
      .split('?')[0]
      .split('.')
      .pop()
      ?.toLowerCase() || ''
})

const esPdf = computed(
    () => extensionDocumento.value === 'pdf'
)

const esImagen = computed(
    () => [
      'jpg',
      'jpeg',
      'png',
      'webp',
      'gif',
      'bmp',
      'svg'
    ].includes(extensionDocumento.value)
)

function iconoDocumento(
    doc: DocumentoAuditoria
): string {

  if (doc.tipo === 'contrato') {
    return 'mdi-file-sign'
  }

  if (doc.tipo === 'tarjeta_fisica') {
    return 'mdi-card-account-details-outline'
  }

  if (doc.tipo === 'expediente') {
    return 'mdi-folder-account-outline'
  }

  if (doc.tipo === 'sdc') {
    return 'mdi-file-sign'
  }

  const extension =
      doc.url
          ?.split('?')[0]
          .split('.')
          .pop()
          ?.toLowerCase()

  if (extension === 'pdf') {
    return 'mdi-file-pdf-box'
  }

  if (
      extension &&
      [
        'jpg',
        'jpeg',
        'png',
        'webp'
      ].includes(extension)
  ) {
    return 'mdi-file-image-outline'
  }

  return 'mdi-file-outline'
}

/*
|--------------------------------------------------------------------------
| CARGAR
|--------------------------------------------------------------------------
*/

async function cargar() {

  loading.value = true
  errorCarga.value = ''

  try {

    data.value =
        await getDocumentosVenta(slug.value)

  } catch (error: any) {

    console.error(
        'Error cargando auditoría:',
        error
    )

    errorCarga.value =
        error?.response?.data?.message ||
        'No fue posible cargar los documentos.'

  } finally {

    loading.value = false
  }
}

/*
|--------------------------------------------------------------------------
| ABRIR DOCUMENTO
|--------------------------------------------------------------------------
*/

async function abrirDocumento(
    doc: DocumentoAuditoria
) {

  if (!doc.url) {

    useUI.notify(
        'Este documento no tiene un archivo disponible.',
        'warning'
    )

    return
  }

  documentoSeleccionado.value = doc

  modalDocumento.value = true
  cargandoDocumento.value = true

  errorDocumento.value = ''
  urlDocumento.value = ''

  try {

    /*
     * MISMO MECANISMO QUE YA USAS EN PERFIL.
     */
    const respuesta =
        await useUI.leerDocumentoS3(doc.url)

    let url = ''

    if (typeof respuesta === 'string') {

      url = respuesta

    } else if (
        respuesta &&
        typeof respuesta === 'object'
    ) {

      const res: any = respuesta

      url =
          res.url ??
          res.data?.url ??
          res.data ??
          ''
    }

    if (
        typeof url !== 'string' ||
        !url.trim()
    ) {

      throw new Error(
          'No fue posible obtener la URL del documento.'
      )
    }

    urlDocumento.value = url.trim()

  } catch (error: any) {

    console.error(
        'Error abriendo documento:',
        error
    )

    errorDocumento.value =
        error?.response?.data?.message ??
        error?.message ??
        'No se pudo cargar el documento.'

  } finally {

    cargandoDocumento.value = false
  }
}

function limpiarVisor() {

  documentoSeleccionado.value = null
  urlDocumento.value = ''
  errorDocumento.value = ''
  cargandoDocumento.value = false
}

/*
|--------------------------------------------------------------------------
| PDF FRONTEND
|--------------------------------------------------------------------------
*/

function generarPdfObservaciones() {

  if (!data.value) {
    return
  }

  try {

    generarReporte({
      venta: data.value.venta,
      cliente: data.value.cliente,

      sucursal:
      data.value.sucursal?.nombre,

      vendedor:
      data.value.vendedor?.nombre,

      checklist: checklist.value,

      observacionGeneral:
      observacionGeneral.value
    })

  } catch (error: any) {

    useUI.notify(
        error?.message ||
        'No fue posible generar el reporte.',
        'error'
    )
  }
}

/*
|--------------------------------------------------------------------------
| OTROS
|--------------------------------------------------------------------------
*/

function money(
    value?: number | string | null
): string {

  return new Intl.NumberFormat(
      'es-HN',
      {
        style: 'currency',
        currency: 'HNL',
        minimumFractionDigits: 2
      }
  ).format(Number(value || 0))
}

function volver() {

  router.push('/apps/facturacion/ventas/pendiente_revision')
}

onMounted(() => {
  cargar()
})

</script>

<style scoped>

.revision-page {
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 28px 0 60px;
}

.loading-state {
  min-height: 520px;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  text-align: center;
}

.hero {
  min-height: 145px;

  padding: 28px 34px;

  display: flex;
  align-items: center;

  gap: 22px;

  border-radius: 28px;

  background:
      linear-gradient(
          105deg,
          rgba(0, 188, 230, .12),
          rgba(0, 188, 230, .035)
      );

  border:
      1px solid rgba(0, 188, 230, .08);
}

.hero-icon,
.client-icon {
  flex: 0 0 auto;

  display: flex;
  align-items: center;
  justify-content: center;

  background: white;
}

.hero-icon {
  width: 72px;
  height: 72px;

  border-radius: 22px;

  color: rgb(var(--v-theme-primary));
}

.hero-content {
  flex: 1;
  min-width: 0;
}

.eyebrow {
  margin-bottom: 5px;

  font-size: 11px;
  font-weight: 900;

  color: rgb(var(--v-theme-primary));

  letter-spacing: .04em;
}

.hero h1,
.section-header h2 {
  margin: 0;

  color: #26333d;

  font-weight: 900;
}

.hero h1 {
  font-size: 29px;
}

.hero p,
.section-header p {
  margin: 4px 0 0;

  color: #84909a;
}

.hero-stat {
  width: 115px;
  min-height: 90px;

  border-radius: 20px;

  background:
      rgba(0, 188, 230, .08);

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;
}

.hero-stat span,
.hero-stat small {
  font-size: 10px;
  color: #87939c;
}

.hero-stat strong {
  font-size: 27px;

  line-height: 1.1;

  color: rgb(var(--v-theme-primary));
}

.info-card {
  margin-top: 22px;

  padding: 22px 24px;

  display: grid;

  grid-template-columns:
    auto
    minmax(240px, 1.7fr)
    repeat(4, minmax(110px, 1fr));

  align-items: center;

  gap: 18px;

  border:
      1px solid rgba(0,0,0,.09);

  border-radius: 22px;

  background: white;
}

.client-icon {
  width: 50px;
  height: 50px;

  border-radius: 16px;

  background:
      rgba(var(--v-theme-primary), .08);
}

.info-client,
.info-cell {
  min-width: 0;
}

.info-client span,
.info-cell span {
  display: block;

  margin-bottom: 4px;

  font-size: 9px;
  color: #98a1a9;
}

.info-client strong,
.info-cell strong {
  display: block;

  color: #34414b;

  font-size: 13px;
  font-weight: 900;
}

.info-client strong {
  font-size: 16px;
}

.info-client small {
  display: flex;
  align-items: center;

  gap: 4px;

  margin-top: 4px;

  color: #8a959d;
}

.info-cell .total {
  font-size: 17px;
}

.section-card {
  margin-top: 22px;
  padding: 25px;

  border:
      1px solid rgba(0,0,0,.09);

  border-radius: 22px;

  background: white;
}

.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  gap: 20px;

  margin-bottom: 18px;
}

.section-header h2 {
  font-size: 20px;
}

.section-header p {
  font-size: 12px;
}

.documents-grid {
  display: grid;

  grid-template-columns:
    repeat(2, minmax(0, 1fr));

  gap: 10px;
}

.document-card {
  min-height: 82px;

  padding: 13px 14px;

  display: flex;
  align-items: center;

  gap: 12px;

  border:
      1px solid rgba(0,0,0,.08);

  border-radius: 16px;

  background: #fff;
}

.single-document {
  max-width: 100%;
}

.document-icon {
  width: 42px;
  height: 42px;

  flex: 0 0 auto;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 13px;

  color: rgb(var(--v-theme-primary));

  background:
      rgba(var(--v-theme-primary), .08);
}

.document-info {
  flex: 1;
  min-width: 0;
}

.document-title {
  font-size: 13px;
  font-weight: 900;

  color: #37444e;
}

.document-detail {
  margin-top: 3px;

  font-size: 10px;

  color: #909aa2;
}

.empty-section {
  min-height: 120px;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  gap: 8px;

  color: #929ca4;
}

/*
|--------------------------------------------------------------------------
| AUDITORÍA
|--------------------------------------------------------------------------
*/

.audit-card {
  margin-bottom: 40px;
}

.audit-progress {
  min-width: 95px;

  text-align: right;
}

.audit-progress strong {
  display: block;

  font-size: 22px;

  color: rgb(var(--v-theme-primary));
}

.audit-progress span {
  font-size: 10px;
  color: #929ca4;
}

.audit-groups {
  display: grid;

  grid-template-columns:
    repeat(3, minmax(0, 1fr));

  gap: 14px;
}

.audit-group {
  overflow: hidden;

  border:
      1px solid rgba(0,0,0,.08);

  border-radius: 16px;
}

.audit-group-title {
  padding: 13px 15px;

  display: flex;
  align-items: center;

  gap: 8px;

  background: #f6f9fa;

  border-bottom:
      1px solid rgba(0,0,0,.07);

  color: #3b4852;

  font-size: 12px;
  font-weight: 900;
}

:deep(.audit-item) {
  padding: 11px 13px;

  display: flex;
  align-items: flex-start;

  gap: 7px;

  border-bottom:
      1px solid rgba(0,0,0,.06);

  transition:
      background .15s ease;
}

:deep(.audit-item:last-child) {
  border-bottom: 0;
}

:deep(.audit-item-ok) {
  background:
      rgba(40, 180, 99, .035);
}

:deep(.audit-check) {
  flex: 0 0 auto;
}

:deep(.audit-item-content) {
  flex: 1;
  min-width: 0;
}

:deep(.audit-item-title) {
  min-height: 32px;

  display: flex;
  align-items: center;

  font-size: 12px;
  font-weight: 800;

  color: #3c4953;
}

.audit-footer {
  margin-top: 18px;

  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 20px;
}

.pending-title {
  font-size: 13px;
  font-weight: 900;

  color: #3c4953;
}

/*
|--------------------------------------------------------------------------
| VISOR
|--------------------------------------------------------------------------
*/

.document-viewer-card {
  width: 100vw;
  height: 100vh;
  max-width: none;
  max-height: none;

  display: flex;
  flex-direction: column;

  overflow: hidden;
}

.viewer-body {
  position: relative;

  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  min-height: 0;

  background: #f1f3f5;
  overflow: hidden;
}

.document-frame {
  display: block;

  width: 100%;
  height: 100%;

  border: 0;
  background: white;
}

.viewer-body {
  position: relative;

  flex: 1;
  min-height: 0;

  background: #f1f3f5;

  overflow: hidden;
}

.document-frame {
  width: 100%;
  height: 100%;

  border: 0;

  background: white;
}

.viewer-state {
  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;
}

.image-viewer {
  width: 100%;
  height: 100%;

  padding: 20px;

  display: flex;
  align-items: center;
  justify-content: center;

  overflow: auto;
}

.image-viewer img {
  max-width: 100%;
  max-height: 100%;

  object-fit: contain;
}

.viewer-title {
  font-size: 14px;
  font-weight: 800;
}

.viewer-client {
  margin-top: 2px;

  font-size: 10px;

  opacity: .8;
}

/*
|--------------------------------------------------------------------------
| TABLET
|--------------------------------------------------------------------------
*/

@media (max-width: 960px) {

  .info-card {
    grid-template-columns:
      auto
      minmax(200px, 1fr)
      repeat(2, 1fr);
  }

  .audit-groups {
    grid-template-columns: 1fr;
  }
}

/*
|--------------------------------------------------------------------------
| MÓVIL
|--------------------------------------------------------------------------
*/

@media (max-width: 600px) {

  .revision-page {
    width: 100%;
    padding: 12px;
  }

  .hero {
    padding: 20px;

    border-radius: 20px;
  }

  .hero-icon {
    width: 55px;
    height: 55px;

    border-radius: 16px;
  }

  .hero h1 {
    font-size: 21px;
  }

  .hero-stat {
    display: none;
  }

  .info-card {
    grid-template-columns:
      auto
      minmax(0, 1fr);

    padding: 16px;
  }

  .info-cell {
    grid-column: span 2;

    padding-top: 8px;

    border-top:
        1px solid rgba(0,0,0,.06);
  }

  .section-card {
    padding: 16px;

    border-radius: 18px;
  }

  .documents-grid {
    grid-template-columns: 1fr;
  }

  .document-card {
    flex-wrap: wrap;
  }

  .document-info {
    min-width:
        calc(100% - 60px);
  }

  .audit-footer {
    align-items: stretch;
    flex-direction: column;
  }

  .audit-footer .v-btn {
    width: 100%;
  }

  .document-viewer-card {
    height: 100%;
  }
}

</style>
