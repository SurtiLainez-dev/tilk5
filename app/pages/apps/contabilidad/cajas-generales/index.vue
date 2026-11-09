
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useGoInOrNew } from '@app/composables/useGoInOrNew'
import {
  CajasGeneralesService,
  type CajaGeneral,
} from '@app/services/caja/cajas-generales.service'

const service = CajasGeneralesService()
const { goInOrNew } = useGoInOrNew()

// DATOS
const cajas = ref<CajaGeneral[]>([])
const cargando = ref(false)
const error = ref<string | null>(null)

// FILTROS
const buscar = ref('')
const filtroEstado = ref('todas')

const opcionesEstado = [
  { title: 'Todas las cajas', value: 'todas' },
  { title: 'Activas', value: 'activas' },
  { title: 'Inactivas', value: 'inactivas' },
]

// CONTADORES
const totalCajas = computed(() => cajas.value.length)

const totalActivas = computed(() =>
    cajas.value.filter(caja => Number(caja.activa) === 1).length
)

const totalInactivas = computed(() =>
    totalCajas.value - totalActivas.value
)

// FILTRAR CAJAS
const cajasFiltradas = computed(() => {
  const texto = buscar.value.trim().toLowerCase()

  return cajas.value.filter(caja => {
    const activa = Number(caja.activa) === 1

    if (filtroEstado.value === 'activas' && !activa) {
      return false
    }

    if (filtroEstado.value === 'inactivas' && activa) {
      return false
    }

    if (!texto) return true

    const contenido = [
      caja.codigo,
      caja.num_caja,
      caja.usuario,
      caja.responsable,
      caja.sucursal,
      caja.sucursal_id,
      caja.slug,
    ]
        .filter(valor => valor != null)
        .join(' ')
        .toLowerCase()

    return contenido.includes(texto)
  })
})

// CARGAR DESDE NESTJS
const cargarCajas = async () => {
  cargando.value = true
  error.value = null

  try {
    cajas.value = await service.listar()
  } catch (err) {
    cajas.value = []
    error.value = service.obtenerMensajeError(err)
  } finally {
    cargando.value = false
  }
}

// ABRIR DETALLE EN UNA NUEVA TAB INTERNA
const verCaja = (caja: CajaGeneral) => {
  if (!caja.slug) {
    error.value = 'Esta caja no tiene un slug válido.'
    return
  }

  goInOrNew(null, {
    appKey: 'tilk',
    path: `/apps/contabilidad/cajas-generales/caja/${encodeURIComponent(caja.slug)}`,
    title: `Caja ${caja.codigo || caja.num_caja}`,
    icon: 'mdi-cash-register',
    forceNew: true,
    focus: true,
  })
}

const nombreCaja = (codigo: number | string) => {
  return `Caja ${String(codigo).padStart(2, '0')}`
}

const esActiva = (caja: CajaGeneral) => {
  return Number(caja.activa) === 1
}

onMounted(cargarCajas)
</script>

<template>
  <section class="cajas-page">

    <!-- ENCABEZADO -->
    <div class="page-header">
      <div class="header-text">
        <p class="page-kicker">
          Contabilidad
        </p>

        <h1 class="page-title">
          Cajas Generales
        </h1>

        <p class="page-description">
          Consulta las cajas registradas, sus sucursales y responsables.
        </p>
      </div>

      <v-btn
          color="primary"
          variant="tonal"
          prepend-icon="mdi-refresh"
          :loading="cargando"
          @click="cargarCajas"
      >
        Actualizar
      </v-btn>
    </div>

    <!-- ERROR -->
    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="comfortable"
        closable
        class="mb-4"
        @click:close="error = null"
    >
      {{ error }}
    </v-alert>

    <!-- RESUMEN COMPACTO -->
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-icon summary-icon-blue">
          <v-icon
              icon="mdi-cash-register"
              size="22"
          />
        </div>

        <div>
          <div class="summary-number">
            {{ totalCajas }}
          </div>
          <div class="summary-label">
            Total de cajas
          </div>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon summary-icon-green">
          <v-icon
              icon="mdi-check-circle-outline"
              size="22"
          />
        </div>

        <div>
          <div class="summary-number">
            {{ totalActivas }}
          </div>
          <div class="summary-label">
            Activas
          </div>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon summary-icon-grey">
          <v-icon
              icon="mdi-close-circle-outline"
              size="22"
          />
        </div>

        <div>
          <div class="summary-number">
            {{ totalInactivas }}
          </div>
          <div class="summary-label">
            Inactivas
          </div>
        </div>
      </div>
    </div>

    <!-- FILTROS -->
    <div class="filters">
      <v-text-field
          v-model="buscar"
          placeholder="Buscar caja, código, sucursal, usuario o responsable..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          class="search-field"
      />

      <v-select
          v-model="filtroEstado"
          :items="opcionesEstado"
          variant="outlined"
          density="compact"
          hide-details
          class="state-field"
      />
    </div>

    <!-- CABECERA DE RESULTADOS -->
    <div class="results-header">
      <span>
        {{ cajasFiltradas.length }}
        {{ cajasFiltradas.length === 1 ? 'caja encontrada' : 'cajas encontradas' }}
      </span>

      <span class="results-hint">
        Selecciona una caja para ver sus detalles
      </span>
    </div>

    <!-- SKELETON -->
    <div
        v-if="cargando"
        class="cajas-list"
    >
      <v-skeleton-loader
          v-for="n in 6"
          :key="n"
          type="list-item-two-line"
          class="mb-2 rounded-lg"
      />
    </div>

    <!-- SIN RESULTADOS -->
    <div
        v-else-if="!cajasFiltradas.length"
        class="empty-state"
    >
      <v-icon
          icon="mdi-cash-register"
          size="45"
          color="grey-lighten-1"
      />

      <h3>No se encontraron cajas</h3>

      <p>
        Revisa los filtros o actualiza el listado.
      </p>

      <v-btn
          variant="tonal"
          color="primary"
          prepend-icon="mdi-refresh"
          class="mt-3"
          @click="cargarCajas"
      >
        Actualizar
      </v-btn>
    </div>

    <!-- LISTADO DE CARDS COMPACTAS -->
    <div
        v-else
        class="cajas-list"
    >
      <v-card
          v-for="caja in cajasFiltradas"
          :key="caja.id"
          class="caja-list-card"
          variant="outlined"
          rounded="lg"
          :ripple="true"
          @click="verCaja(caja)"
      >
        <div class="caja-list-content">

          <!-- IDENTIFICACIÓN -->
          <div class="caja-identidad">
            <div class="caja-icon">
              <v-icon
                  icon="mdi-cash-register"
                  size="23"
              />
            </div>

            <div class="caja-identidad-text">
              <div class="caja-title-row">
                <h3>
                  {{ nombreCaja(caja.codigo) }}
                </h3>

                <span class="caja-code">
                  {{ caja.num_caja || 'Sin código' }}
                </span>
              </div>

              <div class="caja-sucursal">
                <v-icon
                    icon="mdi-map-marker-outline"
                    size="15"
                />

                <span>
                  {{ caja.sucursal || 'Sucursal sin asignar' }}
                </span>
              </div>
            </div>
          </div>

          <!-- USUARIO -->
          <div class="caja-detail">
            <span class="detail-label">
              Usuario
            </span>

            <span class="detail-value">
              {{ caja.usuario || 'Sin asignar' }}
            </span>
          </div>

          <!-- RESPONSABLE -->
          <div class="caja-detail">
            <span class="detail-label">
              Responsable
            </span>

            <span class="detail-value">
              {{ caja.responsable || 'Sin asignar' }}
            </span>
          </div>

          <!-- ESTADO -->
          <div class="caja-status">
            <v-chip
                :color="esActiva(caja) ? 'success' : 'grey'"
                variant="tonal"
                size="small"
                :prepend-icon="
                esActiva(caja)
                  ? 'mdi-check-circle-outline'
                  : 'mdi-close-circle-outline'
              "
            >
              {{ esActiva(caja) ? 'Activa' : 'Inactiva' }}
            </v-chip>
          </div>

          <!-- FLECHA -->
          <div class="caja-action">
            <v-icon
                icon="mdi-chevron-right"
                size="23"
            />
          </div>
        </div>
      </v-card>
    </div>

    <!-- PIE -->
    <div
        v-if="!cargando && cajasFiltradas.length"
        class="list-footer"
    >
      Mostrando {{ cajasFiltradas.length }} de {{ totalCajas }} cajas
    </div>
  </section>
</template>

<style scoped>
/* PÁGINA */
.cajas-page {
  width: 100%;
  min-height: 100%;
  padding: 22px 24px;
  background: #ffffff;
  box-sizing: border-box;
}

/* ENCABEZADO */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 20px;
}

.page-kicker {
  margin: 0 0 4px;
  color: #155a9c;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .05em;
  text-transform: uppercase;
}

.page-title {
  margin: 0;
  font-size: clamp(23px, 3vw, 29px);
  font-weight: 800;
  color: #26313d;
}

.page-description {
  margin: 5px 0 0;
  font-size: 13px;
  color: #77818c;
}

/* RESUMEN */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
  padding: 13px 16px;
  background: #ffffff;
  border: 1px solid #e5e9ee;
  border-radius: 12px;
}

.summary-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 39px;
  height: 39px;
  border-radius: 10px;
}

.summary-icon-blue {
  background: #edf5ff;
  color: #155a9c;
}

.summary-icon-green {
  background: #edf9f1;
  color: #26834a;
}

.summary-icon-grey {
  background: #f2f3f5;
  color: #77818c;
}

.summary-number {
  font-size: 23px;
  line-height: 1.2;
  font-weight: 800;
  color: #26313d;
}

.summary-label {
  margin-top: 2px;
  font-size: 12px;
  color: #77818c;
}

/* FILTROS */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 15px;
}

.search-field {
  flex: 1 1 350px;
  min-width: 0;
}

.state-field {
  flex: 0 1 205px;
  min-width: 0;
}

/* RESULTADOS */
.results-header {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
  color: #687582;
  font-size: 12px;
  font-weight: 600;
}

.results-hint {
  font-weight: 400;
  color: #939da7;
}

/* LISTADO */
.cajas-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* CARD COMPACTA */
.caja-list-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #e5e9ee;
  cursor: pointer;
  transition:
      background .15s ease,
      border-color .15s ease,
      box-shadow .15s ease;
}

.caja-list-card:hover {
  background: #f8fbff;
  border-color: #a8c8e6;
  box-shadow: 0 3px 12px rgba(15, 39, 71, .05);
}

.caja-list-content {
  display: grid;
  grid-template-columns:
    minmax(220px, 1.5fr)
    minmax(120px, .8fr)
    minmax(160px, 1.1fr)
    minmax(100px, .6fr)
    25px;
  align-items: center;
  gap: 14px;
  min-height: 78px;
  padding: 12px 17px;
}

/* IDENTIDAD */
.caja-identidad {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.caja-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 11px;
  background: #eef5fc;
  color: #155a9c;
}

.caja-identidad-text {
  min-width: 0;
}

.caja-title-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  column-gap: 9px;
  row-gap: 2px;
}

.caja-title-row h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 750;
  color: #26313d;
}

.caja-code {
  font-size: 11px;
  color: #88939e;
  font-weight: 600;
}

.caja-sucursal {
  display: flex;
  align-items: center;
  gap: 3px;
  margin-top: 4px;
  font-size: 12px;
  color: #77818c;
  min-width: 0;
}

.caja-sucursal span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* DETALLES */
.caja-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.detail-label {
  font-size: 11px;
  color: #89939c;
}

.detail-value {
  font-size: 13px;
  font-weight: 650;
  color: #313b45;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ESTADO */
.caja-status {
  display: flex;
  align-items: center;
}

/* FLECHA */
.caja-action {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  color: #a2acb6;
}

.caja-list-card:hover .caja-action {
  color: #155a9c;
}

/* VACÍO */
.empty-state {
  padding: 45px 20px;
  text-align: center;
  border: 1px dashed #dfe5eb;
  border-radius: 12px;
}

.empty-state h3 {
  margin-top: 12px;
  color: #313b45;
  font-size: 17px;
}

.empty-state p {
  margin-top: 5px;
  color: #89939c;
  font-size: 13px;
}

/* PIE */
.list-footer {
  margin-top: 17px;
  text-align: right;
  font-size: 12px;
  color: #89939c;
}

/* TABLETS */
@media (max-width: 1100px) {
  .caja-list-content {
    grid-template-columns:
      minmax(180px, 1.5fr)
      minmax(110px, .8fr)
      minmax(130px, 1fr)
      minmax(85px, .6fr)
      20px;
    gap: 10px;
    padding: 12px;
  }
}

/* TABLETS PEQUEÑAS */
@media (max-width: 850px) {
  .caja-list-content {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 10px;
  }

  .caja-identidad {
    grid-column: 1;
  }

  .caja-detail {
    grid-column: 1;
    padding-left: 56px;
  }

  .caja-status {
    grid-column: 2;
    grid-row: 1;
    justify-content: flex-end;
  }

  .caja-action {
    grid-column: 2;
    grid-row: 2 / span 2;
    align-self: center;
  }
}

/* MÓVILES */
@media (max-width: 600px) {
  .cajas-page {
    padding: 12px;
  }

  .page-header {
    margin-bottom: 16px;
  }

  .page-title {
    font-size: 23px;
  }

  .page-description {
    font-size: 12px;
  }

  .summary-grid {
    gap: 7px;
    margin-bottom: 16px;
  }

  .summary-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    padding: 10px;
  }

  .summary-icon {
    width: 32px;
    height: 32px;
  }

  .summary-number {
    font-size: 20px;
  }

  .summary-label {
    font-size: 10px;
  }

  .search-field,
  .state-field {
    flex: 1 1 100%;
  }

  .results-hint {
    display: none;
  }

  .caja-list-content {
    padding: 12px;
    gap: 8px;
  }

  .caja-icon {
    width: 39px;
    height: 39px;
  }

  .caja-detail {
    padding-left: 51px;
  }

  .caja-title-row h3 {
    font-size: 14px;
  }

  .detail-value {
    font-size: 12px;
  }
}
</style>
