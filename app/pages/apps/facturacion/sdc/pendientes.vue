<template>
  <div class="sdc-page">
    <div class="page-container">
      <header class="page-header">
        <div class="header-main">
          <v-btn
              icon="mdi-arrow-left"
              variant="tonal"
              color="primary"
              class="back-button"
              @click="volver"
          />

          <div class="header-copy">
            <div class="page-kicker">Solicitudes de crédito</div>
            <h1 class="page-title">Pendientes de revisión</h1>
            <p class="page-description">
              Revisa las solicitudes recién enviadas antes de aprobarlas o rechazarlas.
            </p>
          </div>
        </div>

        <v-btn
            color="primary"
            variant="tonal"
            prepend-icon="mdi-refresh"
            class="refresh-button"
            @click="cargarSolicitudes"
        >
          Actualizar
        </v-btn>
      </header>

      <section class="summary-row">
        <div class="summary-card">
          <div class="summary-icon">
            <v-icon icon="mdi-file-clock-outline" />
          </div>

          <div>
            <span>Solicitudes pendientes</span>
            <strong>{{ solicitudesFiltradas.length }}</strong>
          </div>
        </div>
      </section>

      <section class="search-section">
        <v-text-field
            v-model="search"
            label="Buscar solicitudes"
            placeholder="Cliente, vendedor, sucursal o código..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
            rounded="xl"
        />
      </section>

      <section class="list-card">
        <div v-if="loading && !solicitudes.length" class="state-box">
          <v-progress-circular indeterminate color="primary" size="48" />
          <span>Cargando solicitudes pendientes...</span>
        </div>

        <div v-else-if="!solicitudesFiltradas.length" class="state-box">
          <v-icon icon="mdi-file-check-outline" size="58" color="success" />
          <strong>No hay solicitudes pendientes</strong>
          <span v-if="search">No encontramos resultados para la búsqueda.</span>
          <span v-else>Todas las solicitudes han sido revisadas.</span>
        </div>

        <div v-else class="sdc-list">
          <article
              v-for="solicitud in solicitudesVisibles"
              :key="solicitud.id"
              class="sdc-item"
              @click="abrirSolicitud(solicitud)"
          >
            <div class="sdc-icon">
              <v-icon icon="mdi-file-document-edit-outline" />
            </div>

            <div class="sdc-content">
              <div class="sdc-top">
                <div>
                  <div class="sdc-code">{{ solicitud.codigo }}</div>
                  <h2 class="client-name">{{ solicitud.cliente.nombre || 'Cliente sin nombre' }}</h2>
                  <div class="client-id">
                    Identidad: {{ solicitud.cliente.identidad || 'No disponible' }}
                  </div>
                </div>

                <v-chip
                    color="warning"
                    variant="tonal"
                    prepend-icon="mdi-clock-outline"
                    size="small"
                >
                  Pendiente
                </v-chip>
              </div>

              <div class="sdc-details">
                <div class="detail-block">
                  <span>Vendedor</span>
                  <strong>{{ solicitud.vendedor.nombre || 'No disponible' }}</strong>
                </div>

                <div class="detail-block">
                  <span>Sucursal</span>
                  <strong>{{ solicitud.sucursal.nombre || 'Sin sucursal' }}</strong>
                </div>

                <div class="detail-block">
                  <span>Fecha de creación</span>
                  <strong>{{ formatearFecha(solicitud.fecha_creacion) }}</strong>
                </div>

                <div class="detail-block total-block">
                  <span>Total de la SDC</span>
                  <strong>L {{ money(solicitud.total_credito) }}</strong>
                </div>
              </div>
            </div>

            <div class="sdc-action">
              <v-icon icon="mdi-chevron-right" />
            </div>
          </article>

          <div ref="sentinelRef" class="scroll-sentinel">
            <v-progress-circular
                v-if="puedeCargarMas"
                indeterminate
                color="primary"
                size="26"
                width="3"
            />

            <span v-else>
              Mostrando {{ solicitudesVisibles.length }} de {{ solicitudesFiltradas.length }}
            </span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  SdcV2Service,
  type SdcPendienteType,
} from '~/services/ventas/sdc.service'

const router = useRouter()
const { obtenerSdcPendientes } = SdcV2Service()

const loading = ref(false)
const search = ref('')
const solicitudes = ref<SdcPendienteType[]>([])
const cantidadVisible = ref(50)
const sentinelRef = ref<HTMLElement | null>(null)

let observer: IntersectionObserver | null = null

const solicitudesFiltradas = computed(() => {
  const termino = normalizarTexto(search.value)

  if (!termino) {
    return solicitudes.value
  }

  return solicitudes.value.filter((solicitud) => {
    const contenido = [
      solicitud.codigo,
      solicitud.cliente?.nombre,
      solicitud.cliente?.identidad,
      solicitud.vendedor?.nombre,
      solicitud.sucursal?.nombre,
      solicitud.total_credito,
    ]
        .map(normalizarTexto)
        .join(' ')

    return contenido.includes(termino)
  })
})

const solicitudesVisibles = computed(() => {
  return solicitudesFiltradas.value.slice(0, cantidadVisible.value)
})

const puedeCargarMas = computed(() => {
  return solicitudesVisibles.value.length < solicitudesFiltradas.value.length
})

watch(search, () => {
  cantidadVisible.value = 50
})

watch(
    () => solicitudesFiltradas.value.length,
    async () => {
      await nextTick()
      observarFinalLista()
    }
)

onMounted(async () => {
  await cargarSolicitudes()
  await nextTick()
  observarFinalLista()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})

async function cargarSolicitudes() {
  try {
    loading.value = true
    cantidadVisible.value = 50

    const response = await obtenerSdcPendientes()

    solicitudes.value = Array.isArray(response?.data)
        ? response.data
        : []
  } catch (error) {
    console.error('Error cargando SDC pendientes:', error)
    solicitudes.value = []
  } finally {
    loading.value = false
  }
}

function observarFinalLista() {
  observer?.disconnect()

  if (!sentinelRef.value) return

  observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]

        if (entry?.isIntersecting && puedeCargarMas.value) {
          cantidadVisible.value += 50
        }
      },
      {
        root: null,
        rootMargin: '300px 0px',
        threshold: 0.01,
      }
  )

  observer.observe(sentinelRef.value)
}

function abrirSolicitud(solicitud: SdcPendienteType) {
  router.push(
      `/apps/facturacion/sdc/${encodeURIComponent(solicitud.codigo)}`
  )
}

function volver() {
  router.back()
}

function normalizarTexto(value: any) {
  return String(value ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
}

function formatearFecha(value: string | null) {
  if (!value) return 'No disponible'

  const fecha = new Date(value)

  if (Number.isNaN(fecha.getTime())) {
    return value
  }

  return fecha.toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function money(value: any) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
</script>

<style scoped>
.sdc-page {
  min-height: 100%;
  padding: 24px;
  background:
      radial-gradient(circle at top right, rgba(var(--v-theme-primary), 0.08), transparent 32%),
      rgb(var(--v-theme-background));
}

.page-container {
  width: min(1120px, 100%);
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.header-main {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  min-width: 0;
}

.back-button {
  flex: 0 0 auto;
  margin-top: 4px;
}

.header-copy {
  min-width: 0;
}

.page-kicker {
  margin-bottom: 4px;
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.page-title {
  margin: 0;
  font-size: clamp(27px, 4vw, 40px);
  font-weight: 950;
  line-height: 1.08;
  color: rgb(var(--v-theme-on-background));
}

.page-description {
  max-width: 650px;
  margin: 9px 0 0;
  color: rgba(var(--v-theme-on-background), 0.62);
  font-size: 15px;
}

.refresh-button {
  flex: 0 0 auto;
}

.summary-row {
  display: flex;
  margin-bottom: 18px;
}

.summary-card {
  min-width: 230px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 13px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 20px;
  background: rgb(var(--v-theme-surface));
}

.summary-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 15px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.summary-card span,
.detail-block span {
  display: block;
  color: rgba(var(--v-theme-on-surface), 0.58);
  font-size: 12px;
}

.summary-card strong {
  display: block;
  margin-top: 2px;
  font-size: 25px;
  font-weight: 950;
}

.search-section {
  margin-bottom: 18px;
}

.list-card {
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 26px;
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 16px 45px rgba(0, 0, 0, 0.05);
}

.sdc-list {
  padding: 10px;
}

.sdc-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border-radius: 20px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}

.sdc-item + .sdc-item {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.sdc-item:hover {
  background: rgba(var(--v-theme-primary), 0.055);
  transform: translateY(-1px);
}

.sdc-icon {
  width: 58px;
  height: 58px;
  flex: 0 0 58px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
  font-size: 26px;
}

.sdc-content {
  min-width: 0;
  flex: 1;
}

.sdc-top {
  display: flex;
  justify-content: space-between;
  gap: 14px;
}

.sdc-code {
  margin-bottom: 3px;
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.06em;
}

.client-name {
  margin: 0;
  font-size: 19px;
  font-weight: 950;
  line-height: 1.2;
}

.client-id {
  margin-top: 4px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 13px;
}

.sdc-details {
  margin-top: 17px;
  display: flex;
  flex-wrap: wrap;
  gap: 14px 28px;
}

.detail-block {
  min-width: 150px;
  flex: 1;
}

.detail-block strong {
  display: block;
  margin-top: 3px;
  font-size: 14px;
}

.total-block strong {
  color: rgb(var(--v-theme-primary));
  font-size: 17px;
  font-weight: 950;
}

.sdc-action {
  flex: 0 0 auto;
  color: rgba(var(--v-theme-on-surface), 0.45);
}

.state-box {
  min-height: 360px;
  padding: 35px;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 10px;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.state-box strong {
  color: rgb(var(--v-theme-on-surface));
  font-size: 18px;
}

.scroll-sentinel {
  min-height: 62px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(var(--v-theme-on-surface), 0.55);
  font-size: 13px;
}

@media (max-width: 760px) {
  .sdc-page {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
  }

  .refresh-button {
    width: 100%;
  }

  .summary-card {
    width: 100%;
  }

  .sdc-item {
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
  }

  .sdc-icon {
    width: 48px;
    height: 48px;
    flex-basis: 48px;
    border-radius: 15px;
  }

  .sdc-top {
    flex-direction: column;
  }

  .sdc-top .v-chip {
    align-self: flex-start;
  }

  .sdc-details {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 13px;
  }

  .detail-block {
    min-width: 0;
  }

  .sdc-action {
    display: none;
  }
}

@media (max-width: 470px) {
  .sdc-page {
    padding: 12px;
  }

  .header-main {
    gap: 10px;
  }

  .sdc-item {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
  }

  .sdc-icon {
    width: 44px;
    height: 44px;
    flex-basis: 44px;
  }

  .client-name {
    font-size: 16px;
  }

  .sdc-details {
    grid-template-columns: 1fr;
  }

  .detail-block {
    padding: 8px 0;
    border-top: 1px dashed rgba(var(--v-border-color), var(--v-border-opacity));
  }
}
</style>
