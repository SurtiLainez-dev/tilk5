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
            Anticipos pendientes
          </h1>

          <p class="page-subtitle">
            Consulta los anticipos que todavía están disponibles
            para aplicar.
          </p>
        </div>

        <div class="header-actions">
          <!-- TOTAL -->
          <div class="total-badge">
            <div class="total-badge-icon">
              <v-icon size="21">
                mdi-progress-clock
              </v-icon>
            </div>

            <div class="total-badge-content">
                            <span class="total-badge-label">
                                Pendientes
                            </span>

              <strong class="total-badge-value">
                {{ totalAnticipos }}
              </strong>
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

          <!-- ACTUALIZAR -->
          <v-btn
              icon
              color="primary"
              variant="tonal"
              size="default"
              :loading="cargandoInicial"
              @click="recargarAnticipos"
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

      <!-- BUSCADOR -->
      <section class="search-section">
        <v-text-field
            v-model="search"
            label="Buscar anticipos"
            placeholder="Nombre, identidad, motivo o número de anticipo"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            clearable
            hide-details
            :loading="buscando"
            @click:clear="limpiarBusqueda"
        />

        <div class="search-help">
                    <span v-if="search.trim()">
                        Resultados encontrados:
                        <strong>{{ totalAnticipos }}</strong>
                    </span>

          <span v-else>
                        Mostrando los anticipos pendientes más recientes.
                    </span>
        </div>
      </section>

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
              @click="recargarAnticipos"
          >
            Reintentar
          </v-btn>
        </div>
      </v-alert>

      <!-- CARGA INICIAL -->
      <div
          v-if="cargandoInicial"
          class="loading-container"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="46"
            width="4"
        />

        <div class="loading-text">
          Cargando anticipos pendientes...
        </div>
      </div>

      <!-- SIN RESULTADOS -->
      <v-card
          v-else-if="!anticipos.length && !error"
          class="empty-state"
          rounded="xl"
          elevation="0"
          variant="outlined"
      >
        <v-icon
            size="56"
            color="primary"
        >
          {{
            search.trim()
                ? 'mdi-file-search-outline'
                : 'mdi-check-circle-outline'
          }}
        </v-icon>

        <div class="empty-title">
          {{
            search.trim()
                ? 'No se encontraron anticipos'
                : 'No hay anticipos pendientes'
          }}
        </div>

        <div class="empty-description">
          <template v-if="search.trim()">
            No encontramos coincidencias para
            <strong>“{{ search }}”</strong>.
          </template>

          <template v-else>
            Actualmente no existen anticipos disponibles para
            aplicar.
          </template>
        </div>

        <v-btn
            v-if="search.trim()"
            color="primary"
            variant="tonal"
            class="mt-5"
            prepend-icon="mdi-close"
            @click="limpiarBusqueda"
        >
          Limpiar búsqueda
        </v-btn>
      </v-card>

      <!-- LISTA -->
      <section
          v-else
          class="anticipos-list"
      >
        <v-card
            v-for="anticipo in anticipos"
            :key="anticipo.id"
            class="anticipo-card"
            rounded="xl"
            @click="abrirAnticipo(anticipo)"
            @keydown.enter="abrirAnticipo(anticipo)"
            @keydown.space.prevent="abrirAnticipo(anticipo)"
            elevation="0"
            variant="outlined"
        >
          <div class="anticipo-layout">
            <!-- ICONO -->
            <div class="anticipo-icon">
              <v-icon size="27">
                mdi-cash-clock
              </v-icon>
            </div>

            <!-- INFORMACIÓN -->
            <div class="anticipo-main">
              <div class="anticipo-header">
                <div class="cliente-info">
                  <div class="cliente-nombre">
                    {{ nombreCompleto(anticipo) }}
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
                    Monto disponible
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

                <!-- NÚMERO -->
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

        <!-- CARGA INFINITA -->
        <div
            v-if="hayMasPaginas"
            v-intersect="{
                        handler: alIntersectarFinal,
                        options: {
                            rootMargin: '250px',
                            threshold: 0
                        }
                    }"
            class="infinite-loader"
        >
          <template v-if="cargandoMas">
            <v-progress-circular
                indeterminate
                color="primary"
                size="32"
                width="3"
            />

            <div class="infinite-loader-text">
              Cargando más anticipos...
            </div>
          </template>
        </div>

        <!-- FINAL -->
        <div
            v-else-if="anticipos.length"
            class="end-message"
        >
          <v-icon size="18">
            mdi-check-circle-outline
          </v-icon>

          <span>
                        Se mostraron
                        <strong>{{ anticipos.length }}</strong>
                        anticipos.
                    </span>
        </div>
      </section>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch
} from 'vue'

import { AnticiposService} from "~/services/contabilidad/anticipos.service";

import type {AnticipoPendienteType, AnticiposPaginationType} from '@apptypes/api/AnticiposType'
import {AnticipoType} from "@apptypes/api/AnticiposType";
import {useRouter} from "vue-router";

const router = useRouter()
const {obtenerPendientes} = AnticiposService()

const anticipos = ref<AnticipoPendienteType[]>([])

const paginacion = ref<AnticiposPaginationType>({
  current_page: 1,
  last_page: 1,
  per_page: 50,
  total: 0,
  from: null,
  to: null,
  has_more_pages: false,
  next_page_url: null
})

const search = ref('')
const cargandoInicial = ref(false)
const cargandoMas = ref(false)
const buscando = ref(false)
const error = ref('')

let searchTimeout: ReturnType<typeof setTimeout> | null = null

const totalAnticipos = computed<number>(() => {
  return Number(paginacion.value.total ?? 0)
})

const hayMasPaginas = computed<boolean>(() => {
  return Boolean(paginacion.value.has_more_pages)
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

const nombreCompleto = (
    anticipo: AnticipoPendienteType
): string => {
  const nombres = anticipo.nombres ?? ''
  const apellidos = anticipo.apellidos ?? ''

  const nombre = `${nombres} ${apellidos}`.trim()

  return nombre || 'Cliente sin nombre'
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

  const fechaNormalizada = fecha.includes('T')
      ? fecha
      : fecha.replace(' ', 'T')

  const date = new Date(fechaNormalizada)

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

const establecerPaginacionInicial = (): void => {
  paginacion.value = {
    current_page: 1,
    last_page: 1,
    per_page: 30,
    total: 0,
    from: null,
    to: null,
    has_more_pages: false,
    next_page_url: null
  }
}

const cargarAnticipos = async (
    pagina = 1,
    agregar = false
): Promise<void> => {
  if (agregar) {
    if (
        cargandoMas.value ||
        cargandoInicial.value ||
        buscando.value ||
        !hayMasPaginas.value
    ) {
      return
    }

    cargandoMas.value = true
  } else {
    if (cargandoInicial.value) {
      return
    }

    cargandoInicial.value = true
  }

  error.value = ''

  try {
    const response = await obtenerPendientes({
      page: pagina,
      per_page: 30,
      search: search.value
    })

    const nuevosAnticipos =
        response.anticipos ?? []

    if (agregar) {
      const idsExistentes = new Set(
          anticipos.value.map(item => item.id)
      )

      const registrosNuevos =
          nuevosAnticipos.filter(
              item => !idsExistentes.has(item.id)
          )

      anticipos.value.push(...registrosNuevos)
    } else {
      anticipos.value = nuevosAnticipos
    }

    paginacion.value = response.pagination
  } catch (err: any) {
    console.error(
        'Error cargando anticipos pendientes:',
        err
    )

    error.value =
        err?.response?.data?.message ??
        err?.response?._data?.message ??
        err?.data?.message ??
        err?.message ??
        'No se pudieron cargar los anticipos pendientes.'
  } finally {
    cargandoInicial.value = false
    cargandoMas.value = false
    buscando.value = false
  }
}

const cargarSiguientePagina = async (): Promise<void> => {
  if (
      !hayMasPaginas.value ||
      cargandoMas.value ||
      cargandoInicial.value ||
      buscando.value
  ) {
    return
  }

  const siguientePagina =
      paginacion.value.current_page + 1

  await cargarAnticipos(
      siguientePagina,
      true
  )
}

const alIntersectarFinal = (
    isIntersecting: boolean
): void => {
  if (!isIntersecting) {
    return
  }

  cargarSiguientePagina()
}

const recargarAnticipos = async (): Promise<void> => {
  anticipos.value = []
  establecerPaginacionInicial()

  await cargarAnticipos(1, false)
}

const ejecutarBusqueda = async (): Promise<void> => {
  buscando.value = true
  anticipos.value = []
  establecerPaginacionInicial()

  await cargarAnticipos(1, false)
}

const limpiarBusqueda = async (): Promise<void> => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
    searchTimeout = null
  }

  search.value = ''
  buscando.value = true
  anticipos.value = []
  establecerPaginacionInicial()

  await cargarAnticipos(1, false)
}

watch(search, () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  buscando.value = true

  searchTimeout = setTimeout(() => {
    ejecutarBusqueda()
  }, 500)
})

onMounted(() => {
  cargarAnticipos(1, false)
})

onBeforeUnmount(() => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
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
  max-width: 1120px;
  margin: 0 auto;
  padding: 42px 28px 80px;
}

/* ENCABEZADO */

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 32px;
  margin-bottom: 24px;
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
  gap: 10px;
}

.total-badge {
  min-height: 48px;
  padding: 6px 13px 6px 7px;
  border: 1px solid rgba(var(--v-theme-primary), 0.18);
  border-radius: 14px;
  background: rgba(var(--v-theme-primary), 0.055);
  display: flex;
  align-items: center;
  gap: 10px;
}

.total-badge-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 11px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.11);
  display: flex;
  align-items: center;
  justify-content: center;
}

.total-badge-content {
  min-width: 65px;
  display: flex;
  flex-direction: column;
}

.total-badge-label {
  color: #748091;
  font-size: 11px;
  line-height: 1.1;
}

.total-badge-value {
  margin-top: 2px;
  color: #263548;
  font-size: 18px;
  line-height: 1;
}

/* BUSCADOR */

.search-section {
  margin-bottom: 26px;
}

.search-section :deep(.v-field) {
  background: #ffffff;
}

.search-help {
  min-height: 20px;
  margin-top: 8px;
  padding-left: 4px;
  color: #7b8794;
  font-size: 12px;
}

/* ESTADOS */

.alert-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.loading-container {
  min-height: 330px;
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
  max-width: 450px;
  margin-top: 8px;
  color: #748091;
  font-size: 14px;
  line-height: 1.5;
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
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
  display: flex;
  align-items: center;
  justify-content: center;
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

/* SCROLL INFINITO */

.infinite-loader {
  min-height: 110px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.infinite-loader-text {
  margin-top: 10px;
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

@media (max-width: 960px) {
  .page-container {
    padding: 32px 22px 70px;
  }

  .page-header {
    gap: 22px;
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

/* MÓVIL GRANDE */

@media (max-width: 700px) {
  .page-container {
    padding: 24px 16px 60px;
  }

  .page-header {
    flex-direction: column;
    gap: 18px;
    margin-bottom: 20px;
  }

  .page-title {
    font-size: 28px;
  }

  .page-subtitle {
    font-size: 15px;
  }

  .header-actions {
    width: 100%;
  }

  .total-badge {
    flex: 1;
  }

  .search-section {
    margin-bottom: 20px;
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

  .anticipos-list {
    gap: 12px;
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

@media (max-width: 480px) {
  .page-container {
    padding: 20px 12px 50px;
  }

  .page-kicker {
    font-size: 12px;
  }

  .page-title {
    font-size: 25px;
  }

  .page-subtitle {
    margin-top: 8px;
    font-size: 14px;
  }

  .header-actions {
    display: grid;
    grid-template-columns: 1fr 44px 44px;
    gap: 8px;
  }

  .total-badge {
    min-width: 0;
    padding-right: 9px;
  }

  .total-badge-icon {
    width: 33px;
    height: 33px;
  }

  .total-badge-label {
    font-size: 10px;
  }

  .total-badge-value {
    font-size: 17px;
  }

  .anticipo-layout {
    position: relative;
    padding: 16px 14px;
    display: block;
  }

  .anticipo-icon {
    width: 40px;
    height: 40px;
    margin-bottom: 12px;
  }

  .cliente-nombre {
    font-size: 15px;
  }

  .cliente-identidad {
    margin-top: 4px;
    font-size: 12px;
    overflow-wrap: anywhere;
  }

  .monto-value {
    font-size: 19px;
  }

  .detail-value {
    font-size: 12px;
  }

  .card-divider {
    margin: 14px 0;
  }

  .alert-content {
    align-items: flex-start;
    flex-direction: column;
  }
}

/* PANTALLAS GRANDES */

@media (min-width: 1440px) {
  .page-container {
    max-width: 1240px;
  }

  .anticipos-list {
    gap: 16px;
  }

  .anticipo-layout {
    padding: 22px;
  }
}
</style>
