<template>
  <div class="anticipos-page">
    <div class="page-container">
      <!-- ENCABEZADO -->
      <header class="page-header">
        <div class="page-heading">
          <div class="page-kicker">
            CONTABILIDAD
          </div>

          <h1 class="page-title">
            Búsqueda de anticipos
          </h1>

          <p class="page-subtitle">
            Busca el historial de anticipos mediante la identidad
            o el nombre completo del cliente.
          </p>
        </div>

        <div class="header-actions">
          <!-- TOTAL -->
          <div class="summary-chip summary-total">
            <v-icon size="20">
              mdi-cash-multiple
            </v-icon>

            <div>
              <span>Resultados</span>
              <strong>{{ totalAnticipos }}</strong>
            </div>
          </div>

          <!-- ABIERTOS -->
          <div class="summary-chip summary-open">
            <v-icon size="20">
              mdi-lock-open-variant-outline
            </v-icon>

            <div>
              <span>Abiertos</span>
              <strong>{{ totalAbiertos }}</strong>
            </div>
          </div>

          <!-- CERRADOS -->
          <div class="summary-chip summary-closed">
            <v-icon size="20">
              mdi-lock-outline
            </v-icon>

            <div>
              <span>Cerrados</span>
              <strong>{{ totalCerrados }}</strong>
            </div>
          </div>

          <!-- VOLVER -->
          <v-btn
              icon
              color="primary"
              variant="tonal"
              size="default"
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
        </div>
      </header>

      <!-- FORMULARIO DE BÚSQUEDA -->
      <v-card
          class="search-card"
          rounded="xl"
          elevation="0"
          variant="outlined"
      >
        <div class="search-fields">
          <v-text-field
              v-model="identidad"
              label="Identidad del cliente"
              placeholder="Ejemplo: 0801199012345"
              prepend-inner-icon="mdi-card-account-details-outline"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              clearable
              hide-details
              :disabled="cargando"
              @keyup.enter="ejecutarBusqueda"
          />

          <v-text-field
              v-model="nombre"
              label="Nombre completo"
              placeholder="Nombres o apellidos del cliente"
              prepend-inner-icon="mdi-account-search-outline"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              clearable
              hide-details
              :disabled="cargando"
              @keyup.enter="ejecutarBusqueda"
          />
        </div>

        <div class="search-actions">
          <div class="search-hint">
            Puedes llenar uno de los campos o utilizar ambos para
            hacer una búsqueda más exacta.
          </div>

          <div class="search-buttons">
            <v-btn
                v-if="hayBusquedaRealizada"
                variant="text"
                color="grey-darken-1"
                prepend-icon="mdi-filter-remove-outline"
                :disabled="cargando"
                @click="limpiarBusqueda"
            >
              Limpiar
            </v-btn>

            <v-btn
                color="primary"
                variant="flat"
                prepend-icon="mdi-magnify"
                :loading="cargando"
                :disabled="!puedeBuscar"
                @click="ejecutarBusqueda"
            >
              Buscar anticipos
            </v-btn>
          </div>
        </div>
      </v-card>

      <!-- INFORMACIÓN DE RESULTADOS -->
      <div
          v-if="hayBusquedaRealizada && !cargando"
          class="results-information"
      >
                <span>
                    Mostrando
                    <strong>{{ anticiposVisibles.length }}</strong>
                    de
                    <strong>{{ totalAnticipos }}</strong>
                    resultados.
                </span>

        <span class="criteria-text">
                    {{ descripcionBusqueda }}
                </span>
      </div>

      <!-- ERROR -->
      <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          rounded="lg"
          class="mb-5"
      >
        <div class="alert-content">
                    <span>
                        {{ error }}
                    </span>

          <v-btn
              variant="text"
              size="small"
              @click="ejecutarBusqueda"
          >
            Reintentar
          </v-btn>
        </div>
      </v-alert>

      <!-- ESTADO INICIAL -->
      <v-card
          v-if="!hayBusquedaRealizada && !cargando"
          class="initial-state"
          rounded="xl"
          elevation="0"
          variant="outlined"
      >
        <div class="initial-icon">
          <v-icon size="50">
            mdi-database-search-outline
          </v-icon>
        </div>

        <div class="initial-title">
          Busca el historial de un cliente
        </div>

        <div class="initial-description">
          Ingresa una identidad o un nombre para consultar todos
          los anticipos abiertos y cerrados asociados al cliente.
        </div>
      </v-card>

      <!-- CARGANDO -->
      <div
          v-else-if="cargando"
          class="loading-container"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="48"
            width="4"
        />

        <div class="loading-text">
          Buscando anticipos...
        </div>
      </div>

      <!-- SIN RESULTADOS -->
      <v-card
          v-else-if="!anticiposTodos.length && !error"
          class="empty-state"
          rounded="xl"
          elevation="0"
          variant="outlined"
      >
        <v-icon
            size="58"
            color="primary"
        >
          mdi-account-search-outline
        </v-icon>

        <div class="empty-title">
          No se encontraron anticipos
        </div>

        <div class="empty-description">
          No existen anticipos que coincidan con la identidad o el
          nombre ingresado.
        </div>

        <v-btn
            color="primary"
            variant="tonal"
            class="mt-5"
            prepend-icon="mdi-filter-remove-outline"
            @click="limpiarBusqueda"
        >
          Limpiar búsqueda
        </v-btn>
      </v-card>

      <!-- LISTADO -->
      <section
          v-else
          class="anticipos-list"
      >
        <v-card
            v-for="anticipo in anticiposVisibles"
            :key="anticipo.id"
            class="anticipo-card"
            @click="abrirAnticipo(anticipo)"
            @keydown.enter="abrirAnticipo(anticipo)"
            @keydown.space.prevent="abrirAnticipo(anticipo)"
            rounded="xl"
            elevation="0"
            variant="outlined"
        >
          <div class="anticipo-layout">
            <!-- ICONO -->
            <div
                class="anticipo-icon"
                :class="{
                                'anticipo-icon-open':
                                    Number(anticipo.estado) === 0,

                                'anticipo-icon-closed':
                                    Number(anticipo.estado) === 1
                            }"
            >
              <v-icon size="27">
                {{
                  Number(anticipo.estado) === 0
                      ? 'mdi-lock-open-variant-outline'
                      : 'mdi-lock-outline'
                }}
              </v-icon>
            </div>

            <!-- INFORMACIÓN -->
            <div class="anticipo-main">
              <div class="anticipo-header">
                <div class="cliente-info">
                  <div class="cliente-name-row">
                    <div class="cliente-nombre">
                      {{ nombreCompleto(anticipo) }}
                    </div>

                    <v-chip
                        size="small"
                        variant="tonal"
                        label
                        :color="
                                                Number(anticipo.estado) === 0
                                                    ? 'success'
                                                    : 'grey'
                                            "
                    >
                      <v-icon
                          start
                          size="15"
                      >
                        {{
                          Number(
                              anticipo.estado
                          ) === 0
                              ? 'mdi-lock-open-variant-outline'
                              : 'mdi-lock-outline'
                        }}
                      </v-icon>

                      {{
                        nombreEstado(
                            anticipo.estado
                        )
                      }}
                    </v-chip>
                  </div>

                  <div class="cliente-identidad">
                    Identidad:
                    <strong>
                      {{
                        anticipo.identidad ||
                        'No registrada'
                      }}
                    </strong>
                  </div>
                </div>

                <div class="monto-box">
                  <div class="monto-label">
                    Monto
                  </div>

                  <div class="monto-value">
                    {{ formatoMoneda(anticipo.monto) }}
                  </div>
                </div>
              </div>

              <v-divider class="card-divider" />

              <div class="details-grid">
                <!-- MOTIVO -->
                <div class="detail-item detail-motivo">
                  <div class="detail-icon">
                    <v-icon size="18">
                      mdi-text-box-outline
                    </v-icon>
                  </div>

                  <div class="detail-content">
                    <div class="detail-label">
                      Motivo
                    </div>

                    <div class="detail-value">
                      {{
                        anticipo.motivo ||
                        'Sin motivo registrado'
                      }}
                    </div>
                  </div>
                </div>

                <!-- FECHA -->
                <div class="detail-item">
                  <div class="detail-icon">
                    <v-icon size="18">
                      mdi-calendar-clock-outline
                    </v-icon>
                  </div>

                  <div class="detail-content">
                    <div class="detail-label">
                      Fecha de creación
                    </div>

                    <div class="detail-value">
                      {{
                        formatoFechaHora(
                            anticipo.created_at
                        )
                      }}
                    </div>
                  </div>
                </div>

                <!-- ID -->
                <div class="detail-item detail-id">
                  <div class="detail-icon">
                    <v-icon size="18">
                      mdi-pound
                    </v-icon>
                  </div>

                  <div class="detail-content">
                    <div class="detail-label">
                      Anticipo
                    </div>

                    <div class="detail-value">
                      #{{ anticipo.id }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </v-card>

        <!-- CARGA LOCAL DE 20 EN 20 -->
        <div
            v-if="hayMasRegistrosLocales"
            v-intersect="{
                        handler: alLlegarAlFinal,
                        options: {
                            rootMargin: '300px',
                            threshold: 0
                        }
                    }"
            class="local-loader"
        >
          <v-progress-circular
              v-if="mostrandoMas"
              indeterminate
              color="primary"
              size="30"
              width="3"
          />

          <div class="local-loader-text">
            Mostrando más anticipos...
          </div>
        </div>

        <!-- FINAL -->
        <div
            v-else
            class="end-message"
        >
          <v-icon size="18">
            mdi-check-circle-outline
          </v-icon>

          <span>
                        Se mostraron los
                        <strong>{{ anticiposVisibles.length }}</strong>
                        anticipos encontrados.
                    </span>
        </div>
      </section>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  computed,
  nextTick,
  ref
} from 'vue'

import {
  AnticiposService
} from "@app/services/contabilidad/anticipos.service";

import type {
  AnticipoBusquedaType
} from '@apptypes/api/AnticiposType'
import {AnticipoType} from "@apptypes/api/AnticiposType";
import {useRouter} from "vue-router";

const {
  buscarAnticipos
} = AnticiposService()
const router = useRouter()
const identidad = ref('')
const nombre = ref('')

const identidadBuscada = ref('')
const nombreBuscado = ref('')

const anticiposTodos =
    ref<AnticipoBusquedaType[]>([])

const limiteVisible = ref(20)
const cantidadPorBloque = 20

const totalAbiertosBackend = ref(0)
const totalCerradosBackend = ref(0)

const cargando = ref(false)
const mostrandoMas = ref(false)
const hayBusquedaRealizada = ref(false)
const error = ref('')

const puedeBuscar = computed<boolean>(() => {
  return Boolean(
      identidad.value.trim() ||
      nombre.value.trim()
  )
})

const abrirAnticipo = (anticipo: AnticipoType): void => {
  if (!anticipo.slug) {
    console.error('El anticipo no tiene slug:', anticipo)

    return
  }

  router.push(
      `/apps/contabilidad/anticipos/${encodeURIComponent(anticipo.slug)}`
  )
}

const totalAnticipos = computed<number>(() => {
  return anticiposTodos.value.length
})

const totalAbiertos = computed<number>(() => {
  return totalAbiertosBackend.value
})

const totalCerrados = computed<number>(() => {
  return totalCerradosBackend.value
})

const anticiposVisibles =
    computed<AnticipoBusquedaType[]>(() => {
      return anticiposTodos.value.slice(
          0,
          limiteVisible.value
      )
    })

const hayMasRegistrosLocales = computed<boolean>(() => {
  return (
      anticiposVisibles.value.length <
      anticiposTodos.value.length
  )
})

const descripcionBusqueda = computed<string>(() => {
  const criterios: string[] = []

  if (identidadBuscada.value) {
    criterios.push(
        `Identidad: ${identidadBuscada.value}`
    )
  }

  if (nombreBuscado.value) {
    criterios.push(
        `Nombre: ${nombreBuscado.value}`
    )
  }

  return criterios.join(' · ')
})

const nombreCompleto = (
    anticipo: AnticipoBusquedaType
): string => {
  if (anticipo.nombre_completo?.trim()) {
    return anticipo.nombre_completo.trim()
  }

  const nombres = anticipo.nombres ?? ''
  const apellidos = anticipo.apellidos ?? ''

  const completo =
      `${nombres} ${apellidos}`.trim()

  return completo || 'Cliente sin nombre'
}

const nombreEstado = (
    estado: number
): string => {
  return Number(estado) === 0
      ? 'Abierto'
      : 'Cerrado'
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
    return 'Fecha no disponible'
  }

  const fechaNormalizada =
      fecha.includes('T')
          ? fecha
          : fecha.replace(' ', 'T')

  const date =
      new Date(fechaNormalizada)

  if (Number.isNaN(date.getTime())) {
    return fecha
  }

  return new Intl.DateTimeFormat(
      'es-HN',
      {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }
  ).format(date)
}

const ejecutarBusqueda = async (): Promise<void> => {
  const identidadLimpia =
      identidad.value.trim()

  const nombreLimpio =
      nombre.value.trim()

  if (!identidadLimpia && !nombreLimpio) {
    return
  }

  if (cargando.value) {
    return
  }

  cargando.value = true
  error.value = ''
  limiteVisible.value = cantidadPorBloque

  identidadBuscada.value =
      identidadLimpia

  nombreBuscado.value =
      nombreLimpio

  try {
    const response =
        await buscarAnticipos({
          identidad: identidadLimpia,
          nombre: nombreLimpio
        })

    anticiposTodos.value =
        response.anticipos ?? []

    totalAbiertosBackend.value =
        Number(response.total_abiertos ?? 0)

    totalCerradosBackend.value =
        Number(response.total_cerrados ?? 0)

    hayBusquedaRealizada.value = true
  } catch (err: any) {
    console.error(
        'Error buscando anticipos:',
        err
    )

    anticiposTodos.value = []
    totalAbiertosBackend.value = 0
    totalCerradosBackend.value = 0
    hayBusquedaRealizada.value = true

    const erroresValidacion =
        err?.response?.data?.errors ??
        err?.response?._data?.errors

    error.value =
        erroresValidacion?.busqueda?.[0] ??
        err?.response?.data?.message ??
        err?.response?._data?.message ??
        err?.data?.message ??
        err?.message ??
        'No se pudo realizar la búsqueda.'
  } finally {
    cargando.value = false
  }
}

const mostrarMasRegistros = async (): Promise<void> => {
  if (
      mostrandoMas.value ||
      !hayMasRegistrosLocales.value
  ) {
    return
  }

  mostrandoMas.value = true

  await new Promise(resolve => {
    setTimeout(resolve, 100)
  })

  limiteVisible.value +=
      cantidadPorBloque

  await nextTick()

  mostrandoMas.value = false
}

const alLlegarAlFinal = (
    isIntersecting: boolean
): void => {
  if (!isIntersecting) {
    return
  }

  mostrarMasRegistros()
}

const limpiarBusqueda = (): void => {
  identidad.value = ''
  nombre.value = ''

  identidadBuscada.value = ''
  nombreBuscado.value = ''

  anticiposTodos.value = []

  totalAbiertosBackend.value = 0
  totalCerradosBackend.value = 0

  limiteVisible.value = cantidadPorBloque

  hayBusquedaRealizada.value = false
  mostrandoMas.value = false
  error.value = ''
}
</script>

<style scoped>
.anticipos-page {
  width: 100%;
  min-height: 100%;
  background: #ffffff;
}

.page-container {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 42px 28px 80px;
}

/* ENCABEZADO */

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 30px;
  margin-bottom: 25px;
}

.page-heading {
  min-width: 0;
  flex: 1;
}

.page-kicker {
  margin-bottom: 8px;
  color: rgb(var(--v-theme-primary));
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.page-title {
  margin: 0;
  color: #263548;
  font-size: clamp(28px, 3vw, 38px);
  font-weight: 800;
  line-height: 1.15;
}

.page-subtitle {
  max-width: 720px;
  margin: 10px 0 0;
  color: #748091;
  font-size: 16px;
  line-height: 1.6;
}

.header-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
}

.summary-chip {
  min-height: 46px;
  padding: 6px 12px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 13px;
  background: #f8fafc;
  display: flex;
  align-items: center;
  gap: 9px;
}

.summary-chip > div {
  display: flex;
  flex-direction: column;
}

.summary-chip span {
  color: #7b8794;
  font-size: 10px;
  line-height: 1.1;
}

.summary-chip strong {
  margin-top: 2px;
  color: #263548;
  font-size: 17px;
  line-height: 1;
}

.summary-total {
  color: rgb(var(--v-theme-primary));
}

.summary-open {
  color: #148044;
}

.summary-closed {
  color: #6b7280;
}

/* FORMULARIO */

.search-card {
  margin-bottom: 12px;
  padding: 20px;
  border-color: rgba(var(--v-theme-primary), 0.16);
  background: rgba(var(--v-theme-primary), 0.018);
}

.search-fields {
  display: grid;
  grid-template-columns:
        minmax(240px, 0.8fr)
        minmax(300px, 1.2fr);
  gap: 13px;
}

.search-fields :deep(.v-field) {
  background: #ffffff;
}

.search-actions {
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.search-hint {
  max-width: 580px;
  color: #7b8794;
  font-size: 12px;
  line-height: 1.5;
}

.search-buttons {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.results-information {
  min-height: 30px;
  margin-bottom: 15px;
  padding: 4px;
  color: #7b8794;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.criteria-text {
  text-align: right;
}

/* ESTADOS */

.alert-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.initial-state,
.empty-state {
  min-height: 330px;
  padding: 42px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.initial-icon {
  width: 88px;
  height: 88px;
  border-radius: 24px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}

.initial-title,
.empty-title {
  margin-top: 18px;
  color: #263548;
  font-size: 19px;
  font-weight: 800;
}

.initial-description,
.empty-description {
  max-width: 510px;
  margin-top: 8px;
  color: #748091;
  font-size: 14px;
  line-height: 1.55;
}

.loading-container {
  min-height: 340px;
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

/* LISTA */

.anticipos-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.anticipo-card {
  overflow: hidden;
  border-color: rgba(15, 23, 42, 0.09);
  transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease,
      transform 0.15s ease;
}

.anticipo-card:hover {
  transform: translateY(-1px);
  border-color: rgba(var(--v-theme-primary), 0.24);
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.055);
}

.anticipo-layout {
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.anticipo-icon {
  width: 50px;
  height: 50px;
  flex: 0 0 50px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.anticipo-icon-open {
  color: #148044;
  background: rgba(20, 128, 68, 0.09);
}

.anticipo-icon-closed {
  color: #6b7280;
  background: rgba(107, 114, 128, 0.09);
}

.anticipo-main {
  min-width: 0;
  flex: 1;
}

.anticipo-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
}

.cliente-info {
  min-width: 0;
  flex: 1;
}

.cliente-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.cliente-nombre {
  color: #263548;
  font-size: 17px;
  font-weight: 800;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.cliente-identidad {
  margin-top: 5px;
  color: #7b8794;
  font-size: 13px;
}

.monto-box {
  flex-shrink: 0;
  text-align: right;
}

.monto-label {
  color: #7b8794;
  font-size: 12px;
}

.monto-value {
  margin-top: 2px;
  color: #148044;
  font-size: 20px;
  font-weight: 800;
  white-space: nowrap;
}

.card-divider {
  margin: 16px 0;
}

.details-grid {
  display: grid;
  grid-template-columns:
        minmax(220px, 1.5fr)
        minmax(220px, 1fr)
        minmax(100px, 0.4fr);
  gap: 20px;
}

.detail-item {
  min-width: 0;
  display: flex;
  align-items: flex-start;
  gap: 9px;
}

.detail-icon {
  margin-top: 1px;
  flex-shrink: 0;
  color: #8d98a5;
}

.detail-content {
  min-width: 0;
}

.detail-label {
  color: #8d98a5;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.detail-value {
  margin-top: 3px;
  color: #44505e;
  font-size: 13px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

/* CARGA LOCAL */

.local-loader {
  min-height: 105px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.local-loader-text {
  margin-top: 9px;
  color: #7b8794;
  font-size: 12px;
}

.end-message {
  padding: 22px;
  color: #7b8794;
  font-size: 13px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
}

/* TABLET */

@media (max-width: 1000px) {
  .page-container {
    padding: 32px 22px 70px;
  }

  .page-header {
    flex-direction: column;
    gap: 18px;
  }

  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }

  .details-grid {
    grid-template-columns:
            minmax(0, 1fr)
            minmax(0, 1fr);
  }

  .detail-id {
    grid-column: 1 / -1;
  }
}

/* TABLET PEQUEÑA */

@media (max-width: 760px) {
  .search-fields {
    grid-template-columns: 1fr;
  }

  .search-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .search-buttons {
    width: 100%;
    justify-content: flex-end;
  }

  .results-information {
    align-items: flex-start;
    flex-direction: column;
    gap: 3px;
  }

  .criteria-text {
    text-align: left;
  }
}

/* MÓVIL */

@media (max-width: 620px) {
  .page-container {
    padding: 22px 15px 55px;
  }

  .page-title {
    font-size: 27px;
  }

  .page-subtitle {
    font-size: 14px;
  }

  .header-actions {
    display: grid;
    grid-template-columns:
            repeat(3, minmax(0, 1fr))
            44px;
  }

  .summary-chip {
    min-width: 0;
    padding: 6px 8px;
  }

  .summary-chip span {
    font-size: 9px;
  }

  .summary-chip strong {
    font-size: 15px;
  }

  .search-card {
    padding: 15px;
  }

  .search-buttons {
    display: grid;
    grid-template-columns: auto 1fr;
  }

  .anticipo-layout {
    padding: 17px;
    gap: 12px;
  }

  .anticipo-icon {
    width: 44px;
    height: 44px;
    flex-basis: 44px;
    border-radius: 13px;
  }

  .anticipo-header {
    flex-direction: column;
    gap: 13px;
  }

  .monto-box {
    width: 100%;
    padding: 11px 13px;
    border-radius: 12px;
    background: rgba(20, 128, 68, 0.055);
    text-align: left;
  }

  .details-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .detail-id {
    grid-column: auto;
  }
}

/* MÓVIL PEQUEÑO */

@media (max-width: 450px) {
  .page-container {
    padding: 18px 11px 50px;
  }

  .page-title {
    font-size: 24px;
  }

  .header-actions {
    grid-template-columns:
            repeat(3, minmax(0, 1fr));
  }

  .header-actions :deep(.v-btn) {
    width: 100%;
  }

  .summary-chip {
    min-height: 52px;
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .summary-chip :deep(.v-icon) {
    display: none;
  }

  .search-buttons {
    grid-template-columns: 1fr;
  }

  .search-buttons :deep(.v-btn) {
    width: 100%;
  }

  .anticipo-layout {
    padding: 15px 13px;
    display: block;
  }

  .anticipo-icon {
    margin-bottom: 12px;
  }

  .cliente-nombre {
    font-size: 15px;
  }

  .cliente-identidad {
    font-size: 12px;
    overflow-wrap: anywhere;
  }

  .monto-value {
    font-size: 19px;
  }

  .detail-value {
    font-size: 12px;
  }

  .alert-content {
    align-items: flex-start;
    flex-direction: column;
  }
}

/* PANTALLAS GRANDES */

@media (min-width: 1440px) {
  .page-container {
    max-width: 1260px;
  }
}
</style>
