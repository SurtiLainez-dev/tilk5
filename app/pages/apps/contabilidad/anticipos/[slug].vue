<template>
  <div class="detalle-page">
    <div class="page-container">
      <!-- CARGANDO -->
      <div
          v-if="cargando"
          class="loading-state"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="50"
            width="4"
        />

        <div class="loading-text">
          Cargando información del anticipo...
        </div>
      </div>

      <!-- ERROR -->
      <div v-else-if="error">
        <v-alert
            type="error"
            variant="tonal"
            rounded="xl"
        >
          <div class="error-content">
            <div>
              <div class="font-weight-bold">
                No se pudo cargar el anticipo
              </div>

              <div class="text-body-2 mt-1">
                {{ error }}
              </div>
            </div>

            <v-btn
                color="error"
                variant="text"
                prepend-icon="mdi-refresh"
                @click="cargarAnticipo"
            >
              Reintentar
            </v-btn>
          </div>
        </v-alert>
      </div>

      <!-- CONTENIDO -->
      <template v-else-if="anticipo">
        <!-- ENCABEZADO -->
        <header class="page-header">
          <div class="page-heading">
            <div class="page-kicker">
              CONTABILIDAD · ANTICIPOS
            </div>

            <div class="title-row">
              <h1 class="page-title">
                Detalle del anticipo
              </h1>

              <v-chip
                  label
                  variant="tonal"
                  :color="esAbierto ? 'success' : 'grey'"
              >
                <v-icon
                    start
                    size="17"
                >
                  {{
                    esAbierto
                        ? 'mdi-lock-open-variant-outline'
                        : 'mdi-lock-outline'
                  }}
                </v-icon>

                {{ esAbierto ? 'Abierto' : 'Cerrado' }}
              </v-chip>
            </div>

            <p class="page-subtitle">
              Anticipo #{{ anticipo.id }}
              <template v-if="nombreCliente">
                · {{ nombreCliente }}
              </template>
            </p>
          </div>

          <div class="header-actions">
            <!-- VOLVER -->
            <v-btn
                icon
                color="primary"
                variant="tonal"
                to="/apps/contabilidad/"
            >
              <v-icon>
                mdi-arrow-left
              </v-icon>

              <v-tooltip
                  activator="parent"
                  location="bottom"
              >
                Volver a Contabilidad
              </v-tooltip>
            </v-btn>

            <!-- ACTUALIZAR -->
            <v-btn
                icon
                color="primary"
                variant="tonal"
                :loading="cargando"
                @click="cargarAnticipo"
            >
              <v-icon>
                mdi-refresh
              </v-icon>

              <v-tooltip
                  activator="parent"
                  location="bottom"
              >
                Actualizar
              </v-tooltip>
            </v-btn>

            <!-- IMPRIMIR -->
            <v-btn
                icon
                color="primary"
                variant="tonal"
                disabled
            >
              <v-icon>
                mdi-printer-outline
              </v-icon>

              <v-tooltip
                  activator="parent"
                  location="bottom"
              >
                Impresión disponible próximamente
              </v-tooltip>
            </v-btn>
          </div>
        </header>

        <!-- RESUMEN PRINCIPAL -->
        <section class="hero-summary">
          <div class="hero-icon">
            <v-icon size="38">
              mdi-cash-clock
            </v-icon>
          </div>

          <div class="hero-main">
            <div class="hero-label">
              Monto disponible
            </div>

            <div
                class="hero-amount"
                :class="{
                                'hero-amount-closed': !esAbierto
                            }"
            >
              {{ formatoMoneda(anticipo.monto) }}
            </div>

            <div class="hero-motive">
              {{
                anticipo.motivo ||
                'Sin motivo registrado'
              }}
            </div>
          </div>

          <div class="hero-actions">
            <v-btn
                v-if="esAbierto"
                color="success"
                variant="flat"
                prepend-icon="mdi-cash-check"
                @click="irAplicarAnticipo"
            >
              Aplicar anticipo
            </v-btn>

            <v-btn
                v-else
                color="grey"
                variant="tonal"
                prepend-icon="mdi-check-circle-outline"
                disabled
            >
              Anticipo liquidado
            </v-btn>
          </div>
        </section>

        <div class="sections-grid">
          <!-- CLIENTE -->
          <section class="detail-section">
            <div class="section-header">
              <div class="section-icon">
                <v-icon size="22">
                  mdi-account-outline
                </v-icon>
              </div>

              <div>
                <h2 class="section-title">
                  Datos del cliente
                </h2>

                <div class="section-subtitle">
                  Persona vinculada al anticipo
                </div>
              </div>
            </div>

            <div class="data-grid data-grid-three">
              <div class="data-item">
                <div class="data-label">
                  Identidad
                </div>

                <div class="data-value">
                  {{
                    anticipo.cliente?.identidad ||
                    'No registrada'
                  }}
                </div>
              </div>

              <div class="data-item">
                <div class="data-label">
                  Nombres
                </div>

                <div class="data-value">
                  {{
                    anticipo.cliente?.nombres ||
                    'No registrado'
                  }}
                </div>
              </div>

              <div class="data-item">
                <div class="data-label">
                  Apellidos
                </div>

                <div class="data-value">
                  {{
                    anticipo.cliente?.apellidos ||
                    'No registrado'
                  }}
                </div>
              </div>
            </div>
          </section>

          <!-- INFORMACIÓN DEL ANTICIPO -->
          <section class="detail-section">
            <div class="section-header">
              <div class="section-icon">
                <v-icon size="22">
                  mdi-cash-multiple
                </v-icon>
              </div>

              <div>
                <h2 class="section-title">
                  Información del anticipo
                </h2>

                <div class="section-subtitle">
                  Estado y datos generales
                </div>
              </div>
            </div>

            <div class="data-grid data-grid-two">
              <div class="data-item">
                <div class="data-label">
                  Número
                </div>

                <div class="data-value">
                  #{{ anticipo.id }}
                </div>
              </div>

              <div class="data-item">
                <div class="data-label">
                  Estado
                </div>

                <div class="data-value">
                  <v-chip
                      size="small"
                      label
                      variant="tonal"
                      :color="
                                            esAbierto
                                                ? 'success'
                                                : 'grey'
                                        "
                  >
                    {{
                      esAbierto
                          ? 'Abierto'
                          : 'Cerrado'
                    }}
                  </v-chip>
                </div>
              </div>

              <div class="data-item">
                <div class="data-label">
                  Fecha de creación
                </div>

                <div class="data-value">
                  {{
                    formatoFechaHora(
                        anticipo.created_at
                    )
                  }}
                </div>
              </div>

              <div class="data-item">
                <div class="data-label">
                  Documento adjunto
                </div>

                <div class="data-value">
                  <v-btn
                      v-if="anticipo.archivo"
                      size="small"
                      variant="text"
                      color="primary"
                      prepend-icon="mdi-file-eye-outline"
                      @click="abrirDocumentoAdjunto"
                  >
                    Ver documento
                  </v-btn>

                  <span
                      v-else
                      class="empty-value"
                  >
                                        No hay documento adjunto
                                    </span>
                </div>
              </div>

              <div class="data-item data-item-full">
                <div class="data-label">
                  Motivo
                </div>

                <div class="data-value">
                  {{
                    anticipo.motivo ||
                    'Sin motivo registrado'
                  }}
                </div>
              </div>
            </div>
          </section>

          <!-- CUENTA CONTABLE -->
          <section class="detail-section">
            <div class="section-header">
              <div class="section-icon">
                <v-icon size="22">
                  mdi-book-open-page-variant-outline
                </v-icon>
              </div>

              <div>
                <h2 class="section-title">
                  Cuenta contable
                </h2>

                <div class="section-subtitle">
                  Cuenta donde se registró el anticipo
                </div>
              </div>
            </div>

            <div class="data-grid data-grid-two">
              <div class="data-item">
                <div class="data-label">
                  Código CC
                </div>

                <div class="data-value">
                  {{ anticipo.cc?.cod || 'No disponible' }}
                </div>
              </div>

              <div class="data-item">
                <div class="data-label">
                  Saldo actual
                </div>

                <div class="data-value data-value-money">
                  {{ formatoMoneda(anticipo.cc?.total) }}
                </div>
              </div>

              <div class="data-item data-item-full">
                <div class="data-label">
                  Nombre de la cuenta
                </div>

                <div class="data-value">
                  {{
                    anticipo.cc?.nombre ||
                    'No disponible'
                  }}
                </div>
              </div>
            </div>
          </section>

          <!-- RECIBO -->
          <section class="detail-section">
            <div class="section-header">
              <div class="section-icon">
                <v-icon size="22">
                  mdi-receipt-text-outline
                </v-icon>
              </div>

              <div>
                <h2 class="section-title">
                  Recibo de origen
                </h2>

                <div class="section-subtitle">
                  Documento que originó el anticipo
                </div>
              </div>
            </div>

            <template v-if="anticipo.recibo">
              <div class="data-grid data-grid-two">
                <div class="data-item">
                  <div class="data-label">
                    Código de recibo
                  </div>

                  <div class="data-value">
                    {{
                      anticipo.recibo.codigo ||
                      'No disponible'
                    }}
                  </div>
                </div>

                <div class="data-item">
                  <div class="data-label">
                    Total del recibo
                  </div>

                  <div class="data-value data-value-money">
                    {{
                      formatoMoneda(
                          anticipo.recibo.total
                      )
                    }}
                  </div>
                </div>

                <div class="data-item">
                  <div class="data-label">
                    Fecha
                  </div>

                  <div class="data-value">
                    {{
                      formatoFechaSimple(
                          anticipo.recibo.fecha
                      )
                    }}
                  </div>
                </div>

                <div class="data-item">
                  <div class="data-label">
                    Caja
                  </div>

                  <div class="data-value">
                    {{
                      anticipo.recibo.caja?.codigo ||
                      'No disponible'
                    }}
                  </div>
                </div>

                <div class="data-item data-item-full">
                  <div class="data-label">
                    Sucursal
                  </div>

                  <div class="data-value">
                    {{
                      anticipo.recibo.caja
                          ?.sucursal?.nombre ||
                      'No disponible'
                    }}
                  </div>
                </div>
              </div>

              <div class="section-actions">
                <v-btn
                    color="primary"
                    variant="tonal"
                    prepend-icon="mdi-file-pdf-box"
                    :loading="cargandoRecibo"
                    @click="abrirRecibo"
                >
                  Ver recibo
                  {{ anticipo.recibo.codigo }}
                </v-btn>
              </div>
            </template>

            <div
                v-else
                class="section-empty"
            >
              <v-icon size="34">
                mdi-receipt-text-remove-outline
              </v-icon>

              <span>
                                Este anticipo no tiene un recibo vinculado.
                            </span>
            </div>
          </section>

          <!-- NOTA DE CRÉDITO -->
          <section class="detail-section full-section">
            <div class="section-header">
              <div class="section-icon">
                <v-icon size="22">
                  mdi-note-text-outline
                </v-icon>
              </div>

              <div>
                <h2 class="section-title">
                  Nota de crédito
                </h2>

                <div class="section-subtitle">
                  Documento contable asociado a la creación
                  del anticipo
                </div>
              </div>
            </div>

            <template v-if="anticipo.nota_credito">
              <div class="data-grid data-grid-three">
                <div class="data-item">
                  <div class="data-label">
                    Código
                  </div>

                  <div class="data-value">
                    {{
                      anticipo.nota_credito.codigo ||
                      `#${anticipo.nota_credito.id}`
                    }}
                  </div>
                </div>

                <div class="data-item">
                  <div class="data-label">
                    Monto
                  </div>

                  <div class="data-value data-value-money">
                    {{
                      formatoMoneda(
                          anticipo.nota_credito.monto ??
                          anticipo.nota_credito.total
                      )
                    }}
                  </div>
                </div>

                <div class="data-item">
                  <div class="data-label">
                    Creada
                  </div>

                  <div class="data-value">
                    {{
                      formatoFechaHora(
                          anticipo.nota_credito
                              .created_at
                      )
                    }}
                  </div>
                </div>

                <div class="data-item data-item-full">
                  <div class="data-label">
                    Motivo u observación
                  </div>

                  <div class="data-value">
                    {{
                      anticipo.nota_credito.motivo ||
                      anticipo.nota_credito
                          .observacion ||
                      'Sin observación registrada'
                    }}
                  </div>
                </div>
              </div>
            </template>

            <div
                v-else
                class="section-empty"
            >
              <v-icon size="34">
                mdi-note-off-outline
              </v-icon>

              <span>
                                No hay una nota de crédito vinculada a este
                                anticipo.
                            </span>
            </div>
          </section>
        </div>
      </template>
    </div>

    <!-- MODAL PDF -->
    <v-dialog
        v-model="modalPdf"
        :fullscreen="mobile"
        max-width="1250"
        scrollable
        @after-leave="limpiarModalPdf"
    >
      <v-card
          class="pdf-dialog-card"
          :rounded="mobile ? '0' : 'xl'"
      >
        <v-toolbar
            color="primary"
            density="comfortable"
        >
          <v-btn
              icon
              variant="text"
              @click="cerrarModalPdf"
          >
            <v-icon>
              mdi-close
            </v-icon>
          </v-btn>

          <v-toolbar-title class="pdf-title">
            {{ tituloPdf }}
          </v-toolbar-title>

          <v-spacer />

          <v-btn
              icon
              variant="text"
              disabled
          >
            <v-icon>
              mdi-printer-outline
            </v-icon>

            <v-tooltip
                activator="parent"
                location="bottom"
            >
              Impresión disponible próximamente
            </v-tooltip>
          </v-btn>
        </v-toolbar>

        <div class="pdf-body">
          <div
              v-if="cargandoPdf"
              class="pdf-state"
          >
            <v-progress-circular
                indeterminate
                color="primary"
                size="48"
                width="4"
            />

            <div class="mt-4 text-medium-emphasis">
              Cargando documento...
            </div>
          </div>

          <v-alert
              v-else-if="errorPdf"
              type="error"
              variant="tonal"
              rounded="lg"
              class="ma-5"
          >
            {{ errorPdf }}
          </v-alert>

          <iframe
              v-else-if="urlPdf"
              :key="urlPdf"
              :src="urlPdf"
              class="pdf-frame"
              title="Visualizador de PDF"
          />
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script lang="ts" setup>
import {computed, onMounted, ref} from 'vue'

import { useDisplay } from 'vuetify'
import { useRoute, useRouter } from 'vue-router'

import {AnticiposService} from "~/services/contabilidad/anticipos.service";

import { useUiStore} from "~/store/ui";
import {useAuthStore} from "~/store/auth.store";
import type {
  AnticipoDetalleType
} from '@apptypes/api/AnticiposType'
import {documentosReqType, DocumentosRoutes} from "@apptypes/routes/documentos";

const route = useRoute()
const router = useRouter()
const useUI = useUiStore()
const { mobile } = useDisplay()

const {obtenerAnticipoPorSlug, obtenerReciboAnticipoPdf} = AnticiposService()

const anticipo = ref<AnticipoDetalleType | null>(null)
const { $api } = useNuxtApp();
const cargando = ref(false)
const cargandoRecibo = ref(false)
const error = ref('')

const modalPdf = ref(false)
const cargandoPdf = ref(false)
const urlPdf = ref('')
const tituloPdf = ref('')
const errorPdf = ref('')

const slug = computed<string>(() => {
  const value = route.params.slug

  return Array.isArray(value)
      ? String(value[0] ?? '')
      : String(value ?? '')
})

const esAbierto = computed<boolean>(() => {
  return Number(anticipo.value?.estado) === 0
})

const nombreCliente = computed<string>(() => {
  const nombres =
      anticipo.value?.cliente?.nombres ?? ''

  const apellidos =
      anticipo.value?.cliente?.apellidos ?? ''

  return `${nombres} ${apellidos}`.trim()
})

const cargarAnticipo = async (): Promise<void> => {
  if (!slug.value || cargando.value) {
    return
  }

  cargando.value = true
  error.value = ''

  try {
    const response =
        await obtenerAnticipoPorSlug(slug.value)

    anticipo.value = response.anticipo
  } catch (err: any) {
    console.error(
        'Error cargando anticipo:',
        err
    )

    anticipo.value = null

    error.value =
        err?.response?.data?.message ??
        err?.response?._data?.message ??
        err?.data?.message ??
        err?.message ??
        'No se pudo cargar la información del anticipo.'
  } finally {
    cargando.value = false
  }
}

const formatoMoneda = (
    monto: number | string | null | undefined
): string => {
  const valor = Number(monto ?? 0)

  return new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(
      Number.isFinite(valor)
          ? valor
          : 0
  )
}

const formatoFechaHora = (
    fecha: string | null | undefined
): string => {
  if (!fecha) {
    return 'No disponible'
  }

  const normalizada =
      fecha.includes('T')
          ? fecha
          : fecha.replace(' ', 'T')

  const date = new Date(normalizada)

  if (Number.isNaN(date.getTime())) {
    return fecha
  }

  return new Intl.DateTimeFormat('es-HN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date)
}

const formatoFechaSimple = (
    fecha: string | null | undefined
): string => {
  if (!fecha) {
    return 'No disponible'
  }

  const normalizada =
      fecha.includes('T')
          ? fecha
          : `${fecha}T12:00:00`

  const date = new Date(normalizada)

  if (Number.isNaN(date.getTime())) {
    return fecha
  }

  return new Intl.DateTimeFormat('es-HN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(date)
}

const irAplicarAnticipo = async (): Promise<void> => {
  const identidad = anticipo.value?.cliente?.identidad

  if (!identidad) {
    useUI.notify(
        'El cliente no tiene una identidad registrada.',
        'warning'
    )

    return
  }

  await router.push({
    path: '/apps/contabilidad/anticipos/aplicar',
    query: {
      identidad
    }
  })
}

const abrirRecibo = async (): Promise<void> => {
  if (!anticipo.value?.recibo) {
    return
  }

  cargandoRecibo.value = true
  cargandoPdf.value = true
  errorPdf.value = ''
  urlPdf.value = ''

  tituloPdf.value =
      `Recibo ${anticipo.value.recibo.codigo ?? ''}`

  modalPdf.value = true

  try {
    const token = await useUI.solicitarTokenDocumento();
    // const response =
    //     await obtenerReciboAnticipoPdf(
    //         anticipo.value.slug
    //     )
    //
    // if (!response.url) {
    //   throw new Error(
    //       'No fue posible obtener el documento del recibo.'
    //   )
    // }
    //
    const payload:documentosReqType = {
      usuario: useAuthStore().usuario,
      token: token
    }
    console.log(anticipo.value?.recibo?.codigo)
    urlPdf.value = $api.defaults.baseURL+DocumentosRoutes.pdf_cajas_recibo_anticipo(payload, anticipo.value?.recibo?.codigo)
  } catch (err: any) {
    console.error(
        'Error cargando recibo:',
        err
    )

    errorPdf.value =
        err?.response?.data?.message ??
        err?.response?._data?.message ??
        err?.message ??
        'No se pudo cargar el recibo.'
  } finally {
    cargandoRecibo.value = false
    cargandoPdf.value = false
  }
}

const abrirDocumentoAdjunto = async (): Promise<void> => {
  if (!anticipo.value?.archivo) {
    return
  }

  cargandoPdf.value = true
  errorPdf.value = ''
  urlPdf.value = ''
  tituloPdf.value = 'Documento adjunto del anticipo'
  modalPdf.value = true

  try {
    const response =
        await useUI.leerDocumentoS3(
            anticipo.value.archivo
        )

    let url = ''

    if (typeof response === 'string') {
      url = response
    } else if (
        response &&
        typeof response === 'object'
    ) {
      const data = response as any

      url =
          data.url ??
          data.data?.url ??
          data.data ??
          ''
    }

    if (!url) {
      throw new Error(
          'No fue posible obtener la URL del documento.'
      )
    }

    urlPdf.value = url
  } catch (err: any) {
    errorPdf.value =
        err?.message ??
        'No se pudo cargar el documento.'
  } finally {
    cargandoPdf.value = false
  }
}

const cerrarModalPdf = (): void => {
  modalPdf.value = false
}

const limpiarModalPdf = (): void => {
  cargandoPdf.value = false
  urlPdf.value = ''
  tituloPdf.value = ''
  errorPdf.value = ''
}

onMounted(() => {
  cargarAnticipo()
})
</script>

<style scoped>
.detalle-page {
  width: 100%;
  min-height: 100%;
  background: #ffffff;
}

.page-container {
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 40px 28px 80px;
}

/* HEADER */

.page-header {
  margin-bottom: 24px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 28px;
}

.page-heading {
  min-width: 0;
  flex: 1;
}

.page-kicker {
  margin-bottom: 8px;
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.page-title {
  margin: 0;
  color: #263548;
  font-size: clamp(28px, 3vw, 38px);
  font-weight: 800;
  line-height: 1.15;
}

.page-subtitle {
  margin: 9px 0 0;
  color: #748091;
  font-size: 15px;
}

.header-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* HERO */

.hero-summary {
  margin-bottom: 20px;
  padding: 23px;
  border: 1px solid rgba(var(--v-theme-primary), 0.16);
  border-radius: 22px;
  background: rgba(var(--v-theme-primary), 0.035);
  display: flex;
  align-items: center;
  gap: 18px;
}

.hero-icon {
  width: 68px;
  height: 68px;
  flex: 0 0 68px;
  border-radius: 20px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.11);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-main {
  min-width: 0;
  flex: 1;
}

.hero-label {
  color: #748091;
  font-size: 12px;
}

.hero-amount {
  margin-top: 2px;
  color: #148044;
  font-size: 30px;
  font-weight: 800;
  line-height: 1.15;
}

.hero-amount-closed {
  color: #6b7280;
}

.hero-motive {
  margin-top: 6px;
  color: #526071;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.hero-actions {
  flex-shrink: 0;
}

/* SECCIONES */

.sections-grid {
  display: grid;
  grid-template-columns:
        repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.detail-section {
  min-width: 0;
  padding: 21px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  border-radius: 20px;
  background: #ffffff;
}

.full-section {
  grid-column: 1 / -1;
}

.section-header {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-icon {
  width: 43px;
  height: 43px;
  flex: 0 0 43px;
  border-radius: 13px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.085);
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-title {
  margin: 0;
  color: #263548;
  font-size: 16px;
  font-weight: 800;
}

.section-subtitle {
  margin-top: 2px;
  color: #8a95a3;
  font-size: 11px;
}

/* DATOS */

.data-grid {
  display: grid;
  gap: 12px;
}

.data-grid-two {
  grid-template-columns:
        repeat(2, minmax(0, 1fr));
}

.data-grid-three {
  grid-template-columns:
        repeat(3, minmax(0, 1fr));
}

.data-item {
  min-width: 0;
  padding: 13px;
  border-radius: 13px;
  background: #f8fafc;
}

.data-item-full {
  grid-column: 1 / -1;
}

.data-label {
  color: #8a95a3;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.data-value {
  margin-top: 5px;
  color: #354253;
  font-size: 13px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.data-value-money {
  color: #148044;
  font-size: 16px;
  font-weight: 800;
}

.empty-value {
  color: #8a95a3;
}

.section-actions {
  margin-top: 17px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.section-empty {
  min-height: 110px;
  padding: 20px;
  border: 1px dashed rgba(15, 23, 42, 0.14);
  border-radius: 14px;
  color: #8a95a3;
  background: #fafbfc;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
}

/* ESTADOS */

.loading-state {
  min-height: 500px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.loading-text {
  margin-top: 15px;
  color: #748091;
  font-size: 14px;
}

.error-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

/* PDF */

.pdf-dialog-card {
  height: min(92vh, 920px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.pdf-title {
  max-width: 650px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pdf-body {
  min-height: 0;
  flex: 1;
  background: #eef1f4;
  overflow: hidden;
}

.pdf-state {
  width: 100%;
  height: 100%;
  min-height: 500px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.pdf-frame {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 650px;
  border: 0;
  background: #ffffff;
}

/* TABLET */

@media (max-width: 900px) {
  .page-container {
    max-width: 760px;
    padding: 32px 22px 70px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
  }

  .header-actions {
    width: 100%;
  }

  .sections-grid {
    grid-template-columns: 1fr;
  }

  .full-section {
    grid-column: auto;
  }

  .data-grid-three {
    grid-template-columns:
            repeat(2, minmax(0, 1fr));
  }
}

/* MÓVIL */

@media (max-width: 620px) {
  .page-container {
    max-width: none;
    padding: 22px 14px 55px;
  }

  .page-title {
    font-size: 27px;
  }

  .header-actions {
    display: grid;
    grid-template-columns:
            repeat(3, 44px);
  }

  .hero-summary {
    padding: 18px;
    align-items: flex-start;
    flex-direction: column;
  }

  .hero-icon {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
    border-radius: 16px;
  }

  .hero-amount {
    font-size: 26px;
  }

  .hero-actions,
  .hero-actions :deep(.v-btn) {
    width: 100%;
  }

  .detail-section {
    padding: 17px;
    border-radius: 17px;
  }

  .data-grid-two,
  .data-grid-three {
    grid-template-columns: 1fr;
  }

  .data-item-full {
    grid-column: auto;
  }

  .section-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .section-actions :deep(.v-btn) {
    width: 100%;
  }

  .error-content {
    align-items: flex-start;
    flex-direction: column;
  }
}

/* MÓVIL PEQUEÑO */

@media (max-width: 420px) {
  .page-container {
    padding: 18px 10px 48px;
  }

  .page-title {
    font-size: 24px;
  }

  .page-subtitle {
    font-size: 13px;
  }

  .detail-section {
    padding: 15px 13px;
  }

  .section-header {
    align-items: flex-start;
  }

  .pdf-dialog-card {
    height: 100%;
  }

  .pdf-frame {
    min-height: 100%;
  }
}

/* PANTALLAS GRANDES */

@media (min-width: 1440px) {
  .page-container {
    max-width: 1140px;
  }
}
</style>
