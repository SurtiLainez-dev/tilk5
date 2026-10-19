
<template>
  <div class="indicadores-panel">

    <!-- RESUMEN GENERAL -->
    <v-card class="indicador-card" rounded="lg" elevation="0">
      <div class="d-flex align-center justify-space-between mb-3">
        <div class="text-body-2 font-weight-bold">
          Resumen general
        </div>

        <v-btn
            icon="mdi-refresh"
            size="x-small"
            variant="text"
            :loading="loading"
            title="Actualizar indicadores"
            @click="emit('actualizar')"
        />
      </div>

      <v-alert
          v-if="error"
          type="warning"
          density="compact"
          variant="tonal"
          class="mb-3"
      >
        {{ error }}
      </v-alert>

      <v-row dense>
        <v-col
            v-for="item in resumen"
            :key="item.titulo"
            cols="6"
        >
          <div class="stat-box">
            <v-icon
                :icon="item.icono"
                :color="item.color"
                size="21"
            />

            <div class="stat-number">
              {{ item.valor }}
            </div>

            <div class="stat-title">
              {{ item.titulo }}
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- ESTADOS DE LAS GARANTÍAS -->
    <v-card class="indicador-card" rounded="lg" elevation="0">
      <div class="text-body-2 font-weight-bold">
        Estado de las garantías
      </div>

      <div class="text-caption text-medium-emphasis mb-3">
        Distribución de todas las fichas
      </div>

      <div
          v-for="item in estadosGrafica"
          :key="item.nombre"
          class="grafica-item"
      >
        <div class="d-flex justify-space-between align-center mb-1">
          <span class="text-caption">
            {{ item.nombre }}
          </span>

          <strong class="text-caption">
            {{ item.total }}
          </strong>
        </div>

        <v-progress-linear
            :model-value="porcentaje(item.total)"
            :color="item.color"
            height="8"
            rounded
        />
      </div>

      <v-divider class="my-3" />

      <div class="d-flex justify-space-between">
        <span class="text-caption text-medium-emphasis">
          Total de fichas
        </span>

        <strong class="text-body-2">
          {{ indicadores.total }}
        </strong>
      </div>
    </v-card>

    <!-- TOP 5 PROVEEDORES -->
    <v-card class="indicador-card" rounded="lg" elevation="0">
      <div class="d-flex align-center ga-2 mb-1">
        <v-icon
            icon="mdi-chart-bar"
            color="primary"
            size="19"
        />

        <div class="text-body-2 font-weight-bold">
          Top 5 proveedores
        </div>
      </div>

      <div class="text-caption text-medium-emphasis mb-4">
        Proveedores con más garantías pendientes, recibidas y procesando
      </div>

      <div
          v-if="loading && !topProveedores.length"
          class="d-flex justify-center py-5"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="26"
            width="3"
        />
      </div>

      <div
          v-else-if="!topProveedores.length"
          class="ranking-empty"
      >
        No hay garantías activas por proveedor.
      </div>

      <template v-else>
        <div
            v-for="(proveedor, index) in topProveedores"
            :key="proveedor.id"
            class="ranking-item"
        >
          <div class="ranking-header">
            <div class="ranking-nombre">
              <span class="ranking-posicion">
                {{ index + 1 }}
              </span>

              <span class="ranking-texto">
                {{ proveedor.nombre }}
              </span>
            </div>

            <strong class="ranking-total">
              {{ proveedor.total }}
            </strong>
          </div>

          <v-progress-linear
              :model-value="porcentajeProveedor(proveedor.total)"
              color="cyan"
              height="8"
              rounded
          />
        </div>

        <v-divider class="my-3" />

        <div class="d-flex justify-space-between align-center ga-2">
          <span class="text-caption text-medium-emphasis">
            Garantías de estos 5 proveedores
          </span>

          <strong class="text-body-2">
            {{ totalTopProveedores }}
          </strong>
        </div>
      </template>
    </v-card>

    <!-- TOP 5 SUCURSALES -->
    <v-card class="indicador-card" rounded="lg" elevation="0">
      <div class="d-flex align-center ga-2 mb-1">
        <v-icon
            icon="mdi-storefront-outline"
            color="primary"
            size="20"
        />

        <div class="text-body-2 font-weight-bold">
          Top 5 sucursales
        </div>
      </div>

      <div class="text-caption text-medium-emphasis mb-4">
        Sucursales con más garantías sin cerrar
      </div>

      <div
          v-if="loading && !topSucursales.length"
          class="d-flex justify-center py-5"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="26"
            width="3"
        />
      </div>

      <div
          v-else-if="!topSucursales.length"
          class="ranking-empty"
      >
        No hay garantías sin cerrar por sucursal.
      </div>

      <template v-else>
        <div
            v-for="(sucursal, index) in topSucursales"
            :key="sucursal.id"
            class="ranking-item"
        >
          <div class="ranking-header">
            <div class="ranking-nombre">
              <span class="ranking-posicion">
                {{ index + 1 }}
              </span>

              <span class="ranking-texto">
                {{ sucursal.nombre }}
              </span>
            </div>

            <strong class="ranking-total">
              {{ sucursal.total }}
            </strong>
          </div>

          <v-progress-linear
              :model-value="porcentajeSucursal(sucursal.total)"
              color="deep-purple"
              height="8"
              rounded
          />
        </div>

        <v-divider class="my-3" />

        <div class="d-flex justify-space-between align-center ga-2">
          <span class="text-caption text-medium-emphasis">
            Garantías de estas 5 sucursales
          </span>

          <strong class="text-body-2">
            {{ totalTopSucursales }}
          </strong>
        </div>
      </template>
    </v-card>

    <!-- SEGUIMIENTO ADICIONAL -->
    <v-card class="indicador-card" rounded="lg" elevation="0">
      <div class="text-body-2 font-weight-bold mb-3">
        Seguimiento adicional
      </div>

      <div class="seguimiento-fila">
        <span>Notas aplicadas</span>
        <strong>{{ indicadores.notas_aplicadas }}</strong>
      </div>

      <div class="seguimiento-fila">
        <span>Proveedor sin notificar</span>
        <strong>
          {{ indicadores.proveedor_sin_notificar }}
        </strong>
      </div>

      <div class="seguimiento-fila">
        <span>Fichas recibidas</span>
        <strong>{{ indicadores.recibidas }}</strong>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface RankingGarantias {
  id: number
  nombre: string
  total: number
}

interface Indicadores {
  total: number
  abiertas: number
  pendientes: number
  recibidas: number
  procesando: number
  cerradas: number
  rechazadas: number
  notas_pendientes: number
  notas_aplicadas: number
  proveedor_sin_notificar: number
  top_proveedores?: RankingGarantias[]
  top_sucursales?: RankingGarantias[]
}

const props = defineProps<{
  indicadores: Indicadores
  loading: boolean
  error: string
}>()

const emit = defineEmits<{
  (e: 'actualizar'): void
  (e: 'administrar'): void
}>()

/*
|--------------------------------------------------------------------------
| RESUMEN GENERAL
|--------------------------------------------------------------------------
*/

const resumen = computed(() => [
  {
    titulo: 'Abiertas',
    valor: props.indicadores.abiertas,
    icono: 'mdi-clipboard-list-outline',
    color: 'primary'
  },
  {
    titulo: 'Procesando',
    valor: props.indicadores.procesando,
    icono: 'mdi-progress-clock',
    color: 'info'
  },
  {
    titulo: 'Rechazadas',
    valor: props.indicadores.rechazadas,
    icono: 'mdi-close-circle-outline',
    color: 'error'
  },
  {
    titulo: 'Notas pendientes',
    valor: props.indicadores.notas_pendientes,
    icono: 'mdi-receipt-text-outline',
    color: 'warning'
  }
])

/*
|--------------------------------------------------------------------------
| ESTADOS DE LAS GARANTÍAS
|--------------------------------------------------------------------------
*/

const estadosGrafica = computed(() => [
  {
    nombre: 'Pendientes',
    total: props.indicadores.pendientes,
    color: 'warning'
  },
  {
    nombre: 'Recibidas',
    total: props.indicadores.recibidas,
    color: 'secondary'
  },
  {
    nombre: 'Procesando',
    total: props.indicadores.procesando,
    color: 'info'
  },
  {
    nombre: 'Cerradas',
    total: props.indicadores.cerradas,
    color: 'success'
  }
])

function porcentaje(valor: number): number {
  const total = props.indicadores.total

  if (!total || total <= 0) return 0

  return Math.min(100, (valor / total) * 100)
}

/*
|--------------------------------------------------------------------------
| TOP 5 PROVEEDORES
|--------------------------------------------------------------------------
*/

const topProveedores = computed<RankingGarantias[]>(() => {
  return (props.indicadores.top_proveedores || [])
      .map((proveedor) => ({
        id: Number(proveedor.id),
        nombre: proveedor.nombre || 'Sin nombre',
        total: Number(proveedor.total || 0)
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
})

const maximoProveedor = computed(() => {
  return Math.max(
      1,
      ...topProveedores.value.map(proveedor => proveedor.total)
  )
})

const totalTopProveedores = computed(() => {
  return topProveedores.value.reduce(
      (total, proveedor) => total + proveedor.total,
      0
  )
})

function porcentajeProveedor(total: number): number {
  return Math.min(
      100,
      (Number(total) / maximoProveedor.value) * 100
  )
}

/*
|--------------------------------------------------------------------------
| TOP 5 SUCURSALES
|--------------------------------------------------------------------------
*/

const topSucursales = computed<RankingGarantias[]>(() => {
  return (props.indicadores.top_sucursales || [])
      .map((sucursal) => ({
        id: Number(sucursal.id),
        nombre: sucursal.nombre || 'Sin nombre',
        total: Number(sucursal.total || 0)
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
})

const maximoSucursal = computed(() => {
  return Math.max(
      1,
      ...topSucursales.value.map(sucursal => sucursal.total)
  )
})

const totalTopSucursales = computed(() => {
  return topSucursales.value.reduce(
      (total, sucursal) => total + sucursal.total,
      0
  )
})

function porcentajeSucursal(total: number): number {
  return Math.min(
      100,
      (Number(total) / maximoSucursal.value) * 100
  )
}
</script>

<style scoped>
.indicadores-panel {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 2px;
  overscroll-behavior: contain;
  color: rgb(var(--v-theme-on-surface));
  font-size: 15px;
}

.indicador-card {
  flex: 0 0 auto;
  padding: 16px;
  border: 1px solid rgba(var(--v-border-color), .12);
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
}

.indicador-card :deep(.text-body-2) {
  font-size: 15px !important;
  font-weight: 750 !important;
}

.indicador-card :deep(.text-caption) {
  font-size: 13px !important;
  line-height: 1.5 !important;
}

.indicador-card :deep(.text-medium-emphasis) {
  color: rgba(var(--v-theme-on-surface), .85) !important;
}

.stat-box {
  min-height: 112px;
  padding: 13px;
  border-radius: 9px;
  background: rgba(var(--v-theme-primary), .09);
  border: 1px solid rgba(var(--v-border-color), .18);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 7px;
}

.stat-number {
  font-size: 31px;
  line-height: 36px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: rgb(var(--v-theme-on-surface));
}

.stat-title {
  font-size: 14px;
  line-height: 1.5;
  font-weight: 650;
  color: rgba(var(--v-theme-on-surface), .9);
}

.grafica-item {
  margin-bottom: 17px;
}

.seguimiento-fila {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 12px 0;
  font-size: 14px;
  line-height: 1.5;
  border-bottom: 1px solid rgba(var(--v-border-color), .15);
  color: rgb(var(--v-theme-on-surface));
}

.seguimiento-fila:last-child {
  border-bottom: none;
}

.seguimiento-fila strong {
  font-size: 16px;
  font-weight: 800;
}

/*
|--------------------------------------------------------------------------
| RANKING PROVEEDORES Y SUCURSALES
|--------------------------------------------------------------------------
*/

.ranking-item {
  margin-bottom: 17px;
}

.ranking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 7px;
}

.ranking-nombre {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
}

.ranking-posicion {
  width: 23px;
  height: 23px;
  flex: 0 0 23px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  background: rgba(var(--v-theme-primary), .12);
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 800;
}

.ranking-texto {
  min-width: 0;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.5;
  overflow-wrap: anywhere;
  color: rgb(var(--v-theme-on-surface));
}

.ranking-total {
  flex: 0 0 auto;
  font-size: 15px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.ranking-empty {
  padding: 20px 12px;
  text-align: center;
  font-size: 13px;
  border-radius: 9px;
  background: rgba(var(--v-theme-primary), .05);
  color: rgb(var(--v-theme-on-surface));
}

/*
|--------------------------------------------------------------------------
| MODO OSCURO
|--------------------------------------------------------------------------
*/

:global(.v-theme--dark) .indicador-card {
  background: #151b24 !important;
  color: #ffffff !important;
  border-color: #303a48 !important;
}

:global(.v-theme--dark) .stat-box {
  background: #202a37 !important;
  border-color: #354253 !important;
}

:global(.v-theme--dark) .stat-number,
:global(.v-theme--dark) .stat-title,
:global(.v-theme--dark) .ranking-texto,
:global(.v-theme--dark) .ranking-total,
:global(.v-theme--dark) .seguimiento-fila {
  color: #ffffff !important;
}

:global(.v-theme--dark) .indicador-card :deep(.text-medium-emphasis),
:global(.v-theme--dark) .indicador-card :deep(.text-caption) {
  color: #d4dce7 !important;
}

:global(.v-theme--dark) .ranking-empty {
  background: #202a37 !important;
  color: #ffffff !important;
}

/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 960px) {
  .indicadores-panel {
    height: auto;
    overflow: visible;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
}

@media (max-width: 600px) {
  .indicadores-panel {
    grid-template-columns: 1fr;
  }

  .indicador-card {
    padding: 11px;
  }
}
</style>
