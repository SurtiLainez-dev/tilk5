
<template>
  <div class="indicadores-panel">
    <v-card
        class="indicador-card"
        rounded="lg"
        elevation="0"
    >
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

    <v-card
        class="indicador-card"
        rounded="lg"
        elevation="0"
    >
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

    <v-card
        class="indicador-card"
        rounded="lg"
        elevation="0"
    >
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

    <v-card
        class="indicador-card"
        rounded="lg"
        elevation="0"
    >
      <div class="text-body-2 font-weight-bold mb-3">
        Acceso rápido
      </div>

      <v-btn
          color="primary"
          variant="tonal"
          size="small"
          prepend-icon="mdi-table-large"
          block
          @click="emit('administrar')"
      >
        Ver todas las fichas
      </v-btn>

      <div class="text-caption text-medium-emphasis mt-3">
        Consulta el historial, aplica filtros y administra
        las columnas desde la vista completa.
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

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
}

.indicador-card {
  flex: 0 0 auto;
  padding: 13px;
  border: 1px solid rgba(var(--v-border-color), .12);
}

.stat-box {
  min-height: 95px;
  padding: 10px;
  border-radius: 9px;
  background: rgba(var(--v-theme-primary), .045);
  border: 1px solid rgba(var(--v-border-color), .08);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.stat-number {
  font-size: 25px;
  line-height: 28px;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
}

.stat-title {
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), .65);
}

.grafica-item {
  margin-bottom: 13px;
}

.seguimiento-fila {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 9px 0;
  font-size: 12px;
  border-bottom: 1px solid rgba(var(--v-border-color), .08);
}

.seguimiento-fila:last-child {
  border-bottom: none;
}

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
