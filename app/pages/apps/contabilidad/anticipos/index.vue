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
            Anticipos del {{ anioSeleccionado }}
          </h1>

          <p class="page-subtitle">
            Consulta los anticipos abiertos y cerrados registrados
            durante el año.
          </p>
        </div>

        <div class="header-actions">
          <!-- TOTAL -->
          <div class="summary-chip summary-total">
            <v-icon size="20">
              mdi-cash-multiple
            </v-icon>

            <div>
              <span>Total</span>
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
              to="/apps/contabilidad"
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
              size="default"
              :loading="cargando"
              @click="cargarAnticipos"
          >
            <v-icon>
              mdi-refresh
            </v-icon>

            <v-tooltip
                activator="parent"
                location="bottom"
            >
              Actualizar anticipos
            </v-tooltip>
          </v-btn>
        </div>
      </header>

      <!-- FILTROS -->
      <section class="filters-section">
        <v-text-field
            v-model="buscar"
            label="Buscar anticipo"
            placeholder="Nombre, identidad, motivo, monto o número de anticipo"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            clearable
            hide-details
            class="search-field"
        />

        <v-select
            v-model="filtroEstado"
            :items="estadosDisponibles"
            item-title="nombre"
            item-value="valor"
            label="Estado"
            prepend-inner-icon="mdi-filter-variant"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            hide-details
            class="status-field"
        />
      </section>

      <div class="results-information">
                <span>
                    Mostrando
                    <strong>{{ anticiposVisibles.length }}</strong>
                    de
                    <strong>{{ totalFiltrados }}</strong>
                    resultados.
                </span>

        <span v-if="buscar.trim()">
                    Búsqueda local:
                    <strong>“{{ buscar }}”</strong>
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
              @click="cargarAnticipos"
          >
            Reintentar
          </v-btn>
        </div>
      </v-alert>

      <!-- CARGANDO -->
      <div
          v-if="cargando"
          class="loading-container"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="48"
            width="4"
        />

        <div class="loading-text">
          Cargando anticipos del {{ anioSeleccionado }}...
        </div>
      </div>

      <!-- SIN RESULTADOS -->
      <v-card
          v-else-if="!anticiposFiltrados.length && !error"
          class="empty-state"
          rounded="xl"
          elevation="0"
          variant="outlined"
      >
        <v-icon
            size="58"
            color="primary"
        >
          mdi-file-search-outline
        </v-icon>

        <div class="empty-title">
          No se encontraron anticipos
        </div>

        <div class="empty-description">
          No hay anticipos que coincidan con los filtros
          seleccionados.
        </div>

        <v-btn
            v-if="buscar.trim() || filtroEstado !== 'TODOS'"
            color="primary"
            variant="tonal"
            class="mt-5"
            prepend-icon="mdi-filter-remove-outline"
            @click="limpiarFiltros"
        >
          Limpiar filtros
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
            rounded="xl"
            elevation="0"
            @click="abrirAnticipo(anticipo)"
            @keydown.enter="abrirAnticipo(anticipo)"
            @keydown.space.prevent="abrirAnticipo(anticipo)"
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

            <!-- INFORMACIÓN PRINCIPAL -->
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

        <!-- OBSERVADOR LOCAL -->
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
  onMounted,
  ref,
  watch
} from 'vue'

import {
  AnticiposService
} from "~/services/contabilidad/anticipos.service";

import type {
  AnticipoType
} from '@apptypes/api/AnticiposType'
import { useRouter } from 'vue-router'

type EstadoFiltroType =
    | 'TODOS'
    | 'ABIERTOS'
    | 'CERRADOS'

const {
  obtenerAnticipos
} = AnticiposService()

const router = useRouter()
const anioActual = new Date().getFullYear()

const anioSeleccionado = ref<number>(anioActual)

const aniosDisponibles = computed<number[]>(() => {
  const anios: number[] = []

  for (
      let anio = anioActual;
      anio >= 2020;
      anio--
  ) {
    anios.push(anio)
  }

  return anios
})

const estadosDisponibles = [
  {
    nombre: 'Todos los estados',
    valor: 'TODOS'
  },
  {
    nombre: 'Abiertos',
    valor: 'ABIERTOS'
  },
  {
    nombre: 'Cerrados',
    valor: 'CERRADOS'
  }
]

const anticiposTodos = ref<AnticipoType[]>([])

const buscar = ref('')

const filtroEstado =
    ref<EstadoFiltroType>('TODOS')

const limiteVisible = ref(50)
const cantidadPorBloque = 50

const cargando = ref(false)
const mostrandoMas = ref(false)
const error = ref('')

const totalAnticipos = computed<number>(() => {
  return anticiposTodos.value.length
})

const totalAbiertos = computed<number>(() => {
  return anticiposTodos.value.filter(
      anticipo =>
          Number(anticipo.estado) === 0
  ).length
})

const totalCerrados = computed<number>(() => {
  return anticiposTodos.value.filter(
      anticipo =>
          Number(anticipo.estado) === 1
  ).length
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

/**
 * Filtrado completamente local.
 */
const anticiposFiltrados = computed<AnticipoType[]>(() => {
  const termino =
      normalizarTexto(buscar.value)

  return anticiposTodos.value.filter(
      anticipo => {
        const coincideEstado =
            filtroEstado.value === 'TODOS' ||
            (
                filtroEstado.value === 'ABIERTOS' &&
                Number(anticipo.estado) === 0
            ) ||
            (
                filtroEstado.value === 'CERRADOS' &&
                Number(anticipo.estado) === 1
            )

        if (!coincideEstado) {
          return false
        }

        if (!termino) {
          return true
        }

        const nombre = normalizarTexto(
            `${anticipo.nombres ?? ''} ${
                anticipo.apellidos ?? ''
            }`
        )

        const identidad = normalizarTexto(
            anticipo.identidad
        )

        const motivo = normalizarTexto(
            anticipo.motivo
        )

        const numeroAnticipo =
            normalizarTexto(
                String(anticipo.id ?? '')
            )

        const monto = normalizarTexto(
            String(anticipo.monto ?? '')
        )

        const estado =
            Number(anticipo.estado) === 0
                ? 'abierto pendiente'
                : 'cerrado aplicado'

        return (
            nombre.includes(termino) ||
            identidad.includes(termino) ||
            motivo.includes(termino) ||
            numeroAnticipo.includes(termino) ||
            monto.includes(termino) ||
            estado.includes(termino)
        )
      }
  )
})

/**
 * Solo se renderizan inicialmente 50 registros.
 */
const anticiposVisibles = computed<AnticipoType[]>(() => {
  return anticiposFiltrados.value.slice(
      0,
      limiteVisible.value
  )
})

const totalFiltrados = computed<number>(() => {
  return anticiposFiltrados.value.length
})

const hayMasRegistrosLocales = computed<boolean>(() => {
  return (
      anticiposVisibles.value.length <
      anticiposFiltrados.value.length
  )
})

const normalizarTexto = (
    valor: string | number | null | undefined
): string => {
  return String(valor ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase()
}

const nombreCompleto = (
    anticipo: AnticipoType
): string => {
  const nombres = anticipo.nombres ?? ''
  const apellidos = anticipo.apellidos ?? ''

  const nombre =
      `${nombres} ${apellidos}`.trim()

  return nombre || 'Cliente sin nombre'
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

/**
 * Esta es la única consulta al backend.
 */
const cargarAnticipos = async (): Promise<void> => {
  if (cargando.value) {
    return
  }

  cargando.value = true
  error.value = ''
  limiteVisible.value = cantidadPorBloque

  try {
    const response =
        await obtenerAnticipos({
          anio: anioSeleccionado.value
        })

    anticiposTodos.value =
        response.anticipos ?? []
  } catch (err: any) {
    console.error(
        'Error cargando anticipos:',
        err
    )

    anticiposTodos.value = []

    error.value =
        err?.response?.data?.message ??
        err?.response?._data?.message ??
        err?.data?.message ??
        err?.message ??
        'No se pudieron cargar los anticipos.'
  } finally {
    cargando.value = false
  }
}

/**
 * Muestra otros 50 registros, sin consultar al servidor.
 */
const mostrarMasRegistros = async (): Promise<void> => {
  if (
      mostrandoMas.value ||
      !hayMasRegistrosLocales.value
  ) {
    return
  }

  mostrandoMas.value = true

  /*
   * Pequeña espera para que el usuario note la transición.
   * No se hace ninguna consulta HTTP.
   */
  await new Promise(resolve => {
    setTimeout(resolve, 120)
  })

  limiteVisible.value += cantidadPorBloque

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

const limpiarFiltros = (): void => {
  buscar.value = ''
  filtroEstado.value = 'TODOS'
  limiteVisible.value = cantidadPorBloque
}

const cambiarAnio = async (): Promise<void> => {
  buscar.value = ''
  filtroEstado.value = 'TODOS'
  anticiposTodos.value = []
  limiteVisible.value = cantidadPorBloque

  await cargarAnticipos()
}

/**
 * Cuando cambia la búsqueda o el estado,
 * vuelve a mostrar los primeros 50 resultados filtrados.
 */
watch(
    [
      buscar,
      filtroEstado
    ],
    () => {
      limiteVisible.value =
          cantidadPorBloque
    }
)

onMounted(() => {
  cargarAnticipos()
})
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
  max-width: 700px;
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

/* FILTROS */

.filters-section {
  margin-bottom: 8px;
  display: grid;
  grid-template-columns:
        minmax(280px, 1fr)
        minmax(175px, 220px)
        minmax(125px, 150px);
  gap: 12px;
}

.search-field,
.status-field,
.year-field {
  min-width: 0;
}

.filters-section :deep(.v-field) {
  background: #ffffff;
}

.results-information {
  min-height: 26px;
  margin-bottom: 18px;
  padding: 2px 4px;
  color: #7b8794;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

/* ESTADOS DE LA PÁGINA */

.alert-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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

.empty-state {
  min-height: 320px;
  padding: 40px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.empty-title {
  margin-top: 16px;
  color: #263548;
  font-size: 19px;
  font-weight: 800;
}

.empty-description {
  max-width: 470px;
  margin-top: 8px;
  color: #748091;
  font-size: 14px;
}

/* LISTADO */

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
  .filters-section {
    grid-template-columns: 1fr 1fr;
  }

  .search-field {
    grid-column: 1 / -1;
  }

  .results-information {
    align-items: flex-start;
    flex-direction: column;
    gap: 3px;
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
            44px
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

  .filters-section {
    grid-template-columns: 1fr;
  }

  .search-field {
    grid-column: auto;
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
