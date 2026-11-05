
<template>
  <div class="indicadores-panel">
    <section class="indicador-seccion">
      <div class="seccion-titulo">
        <span>Resumen general</span>
        <v-btn
            icon="mdi-refresh"
            variant="text"
            size="x-small"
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
          class="ma-2"
      >
        {{ error }}
      </v-alert>

      <div class="resumen-grid">
        <div
            v-for="item in resumen"
            :key="item.titulo"
            class="stat-box"
        >
          <div class="stat-encabezado">
            <v-icon :icon="item.icono" :color="item.color" size="19" />
            <span>{{ item.titulo }}</span>
          </div>
          <div class="stat-number">{{ item.valor }}</div>
        </div>
      </div>
    </section>

    <section class="indicador-seccion">
      <div class="seccion-titulo">
        <span>Estado de las garantías</span>
        <v-icon icon="mdi-chart-bar" size="17" />
      </div>

      <div class="seccion-contenido">
        <div
            v-for="item in estadosGrafica"
            :key="item.nombre"
            class="grafica-item"
        >
          <div class="grafica-header">
            <span>{{ item.nombre }}</span>
            <strong>{{ item.total }}</strong>
          </div>
          <v-progress-linear
              :model-value="porcentaje(item.total)"
              :color="item.color"
              height="7"
              rounded
          />
        </div>

        <div class="resumen-total">
          <span>Total de fichas</span>
          <strong>{{ indicadores.total }}</strong>
        </div>
      </div>
    </section>

    <section class="indicador-seccion">
      <div class="seccion-titulo">
        <span>Top 5 proveedores</span>
        <v-icon icon="mdi-truck-outline" size="17" />
      </div>

      <div class="seccion-contenido">
        <p class="descripcion">
          Proveedores con más garantías pendientes, recibidas y procesando
        </p>

        <div v-if="loading && !topProveedores.length" class="cargando">
          <v-progress-circular
              indeterminate
              color="primary"
              size="24"
          />
        </div>

        <div v-else-if="!topProveedores.length" class="sin-datos">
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
                <span class="ranking-posicion">{{ index + 1 }}</span>
                <span>{{ proveedor.nombre }}</span>
              </div>
              <strong>{{ proveedor.total }}</strong>
            </div>

            <v-progress-linear
                :model-value="porcentajeProveedor(proveedor.total)"
                color="cyan"
                height="6"
                rounded
            />
          </div>

          <div class="resumen-total">
            <span>Garantías de estos proveedores</span>
            <strong>{{ totalTopProveedores }}</strong>
          </div>
        </template>
      </div>
    </section>

    <section class="indicador-seccion">
      <div class="seccion-titulo">
        <span>Top 5 sucursales</span>
        <v-icon icon="mdi-storefront-outline" size="17" />
      </div>

      <div class="seccion-contenido">
        <p class="descripcion">
          Sucursales con más garantías sin cerrar
        </p>

        <div v-if="loading && !topSucursales.length" class="cargando">
          <v-progress-circular
              indeterminate
              color="primary"
              size="24"
          />
        </div>

        <div v-else-if="!topSucursales.length" class="sin-datos">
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
                <span class="ranking-posicion">{{ index + 1 }}</span>
                <span>{{ sucursal.nombre }}</span>
              </div>
              <strong>{{ sucursal.total }}</strong>
            </div>

            <v-progress-linear
                :model-value="porcentajeSucursal(sucursal.total)"
                color="deep-purple"
                height="6"
                rounded
            />
          </div>

          <div class="resumen-total">
            <span>Garantías de estas sucursales</span>
            <strong>{{ totalTopSucursales }}</strong>
          </div>
        </template>
      </div>
    </section>

    <section class="indicador-seccion">
      <div class="seccion-titulo">
        <span>Seguimiento adicional</span>
        <v-icon icon="mdi-clipboard-list-outline" size="17" />
      </div>

      <div class="seccion-contenido">
        <div class="seguimiento-fila">
          <span>Notas aplicadas</span>
          <strong>{{ indicadores.notas_aplicadas }}</strong>
        </div>

        <div class="seguimiento-fila">
          <span>Proveedor sin notificar</span>
          <strong>{{ indicadores.proveedor_sin_notificar }}</strong>
        </div>

        <div class="seguimiento-fila">
          <span>Fichas recibidas</span>
          <strong>{{ indicadores.recibidas }}</strong>
        </div>

        <v-btn
            block
            size="small"
            color="primary"
            variant="tonal"
            prepend-icon="mdi-table-cog"
            class="mt-3"
            @click="emit('administrar')"
        >
          Administrar fichas
        </v-btn>
      </div>
    </section>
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

const topProveedores = computed(() =>
    [...(props.indicadores.top_proveedores || [])]
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)
)

const topSucursales = computed(() =>
    [...(props.indicadores.top_sucursales || [])]
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)
)

const maximoProveedor = computed(() =>
    Math.max(1, ...topProveedores.value.map(item => item.total))
)

const maximoSucursal = computed(() =>
    Math.max(1, ...topSucursales.value.map(item => item.total))
)

const totalTopProveedores = computed(() =>
    topProveedores.value.reduce((total, item) => total + item.total, 0)
)

const totalTopSucursales = computed(() =>
    topSucursales.value.reduce((total, item) => total + item.total, 0)
)

function porcentajeProveedor(total: number): number {
  return Math.min(100, (total / maximoProveedor.value) * 100)
}

function porcentajeSucursal(total: number): number {
  return Math.min(100, (total / maximoSucursal.value) * 100)
}
</script>

<style scoped>
.indicadores-panel {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 16px;
  color: rgb(var(--v-theme-on-surface));
}

.indicador-seccion {
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), .22);
  border-radius: 6px;
  background: rgba(var(--v-theme-surface), .85);
}

.seccion-titulo {
  min-height: 37px;
  padding: 7px 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: rgba(var(--v-theme-on-surface), .045);
  border-bottom: 1px solid rgba(var(--v-border-color), .18);
  font-size: 12px;
  font-weight: 750;
}

.seccion-contenido {
  padding: 12px;
}

.resumen-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding: 10px;
}

.stat-box {
  min-height: 92px;
  padding: 11px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  border: 1px solid rgba(var(--v-border-color), .18);
  border-radius: 5px;
  background: rgba(var(--v-theme-primary), .055);
}

.stat-encabezado {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 650;
}

.stat-number {
  font-size: 27px;
  line-height: 1;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.grafica-item {
  margin-bottom: 13px;
}

.grafica-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 12px;
}

.resumen-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-top: 10px;
  margin-top: 8px;
  border-top: 1px solid rgba(var(--v-border-color), .15);
  font-size: 12px;
}

.resumen-total strong {
  font-size: 14px;
}

.descripcion {
  margin: 0 0 13px;
  font-size: 11px;
  line-height: 1.5;
  opacity: .7;
}

.ranking-item {
  margin-bottom: 13px;
}

.ranking-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 9px;
  margin-bottom: 6px;
  font-size: 12px;
}

.ranking-nombre {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-wrap: anywhere;
}

.ranking-posicion {
  width: 22px;
  height: 22px;
  flex: 0 0 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: rgba(var(--v-theme-primary), .1);
  color: rgb(var(--v-theme-primary));
  font-size: 11px;
  font-weight: 800;
}

.seguimiento-fila {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), .12);
  font-size: 12px;
}

.seguimiento-fila strong {
  font-size: 14px;
}

.cargando,
.sin-datos {
  padding: 18px;
  text-align: center;
  font-size: 12px;
}

@media (max-width: 600px) {
  .indicadores-panel {
    gap: 9px;
  }

  .seccion-contenido {
    padding: 10px;
  }

  .stat-box {
    min-height: 83px;
  }
}
</style>
