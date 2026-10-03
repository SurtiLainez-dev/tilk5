<template>
  <div>

    <!-- CARGANDO -->

    <div
        v-if="cargando"
        class="pa-6 text-center"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          size="35"
      />

      <div class="text-caption text-medium-emphasis mt-3">
        Cargando entregas...
      </div>
    </div>


    <!-- VACÍO -->

    <div
        v-else-if="ordenes.length === 0"
        class="empty-state"
    >
      <v-icon
          icon="mdi-truck-check-outline"
          size="48"
          color="grey-lighten-1"
      />

      <div class="text-body-2 font-weight-medium mt-3">
        Sin entregas pendientes
      </div>

      <div class="text-caption text-medium-emphasis mt-1">
        No tienes órdenes de entrega asignadas.
      </div>
    </div>


    <!-- LISTA -->

    <div
        v-else
        class="ordenes-lista"
    >
      <button
          v-for="orden in ordenes"
          :key="orden.id"
          type="button"
          class="orden-card"
          @click="emit('abrir', orden)"
      >

        <div class="orden-top">

          <div
              class="orden-icon"
              :class="claseEstado(orden.estado_driver)"
          >
            <v-icon
                :icon="iconoEstado(orden.estado_driver)"
                size="21"
            />
          </div>


          <div class="orden-main">

            <div class="orden-code">
              {{ orden.codigo }}
            </div>

            <div class="orden-client">
              {{ orden.cliente?.nombre || 'Cliente' }}
            </div>

          </div>


          <v-icon
              icon="mdi-chevron-right"
              color="grey"
          />

        </div>


        <div class="orden-divider"/>


        <div class="orden-details">

          <div>
            <v-icon
                icon="mdi-calendar-outline"
                size="15"
            />

            {{ formatearFecha(orden.fecha_programada) }}
          </div>


          <div>
            <v-icon
                icon="mdi-package-variant-closed"
                size="15"
            />

            {{ orden.articulos?.length || 0 }}

            {{
              (orden.articulos?.length || 0) === 1
                  ? 'artículo'
                  : 'artículos'
            }}
          </div>

        </div>


        <div
            class="orden-status"
            :class="claseEstado(orden.estado_driver)"
        >
          <span class="status-dot"/>

          {{ textoEstado(orden.estado_driver) }}
        </div>

      </button>
    </div>

  </div>
</template>

<script setup lang="ts">

import type {
  DriverOrdenEntrega,
  EstadoDriver
} from '~/composables/logistica/useLogisticaDriver'

/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

defineProps<{
  ordenes: DriverOrdenEntrega[]
  cargando: boolean
}>()

/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits<{
  (
      e: 'abrir',
      orden: DriverOrdenEntrega
  ): void
}>()

/*
|--------------------------------------------------------------------------
| ESTADOS
|--------------------------------------------------------------------------
*/

const textoEstado = (
    estado: EstadoDriver
) => {
  switch (estado) {

    case 'PENDIENTE_CARGA':
      return 'Pendiente de carga'

    case 'EN_RUTA':
      return 'En ruta'

    case 'EN_DESTINO':
      return 'En destino'

    default:
      return estado
  }
}

const iconoEstado = (
    estado: EstadoDriver
) => {
  switch (estado) {

    case 'PENDIENTE_CARGA':
      return 'mdi-package-variant-closed'

    case 'EN_RUTA':
      return 'mdi-truck-fast-outline'

    case 'EN_DESTINO':
      return 'mdi-map-marker-check-outline'

    default:
      return 'mdi-truck-outline'
  }
}

const claseEstado = (
    estado: EstadoDriver
) => {
  switch (estado) {

    case 'PENDIENTE_CARGA':
      return 'status-pending'

    case 'EN_RUTA':
      return 'status-route'

    case 'EN_DESTINO':
      return 'status-destination'

    default:
      return ''
  }
}

/*
|--------------------------------------------------------------------------
| FECHA
|--------------------------------------------------------------------------
*/

const formatearFecha = (
    fecha: string | null
) => {
  if (!fecha) {
    return 'Sin fecha'
  }

  try {
    return new Intl.DateTimeFormat(
        'es-HN',
        {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }
    ).format(
        new Date(fecha)
    )
  } catch {
    return fecha
  }
}

</script>

<style scoped>

.ordenes-lista {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.orden-card {
  width: 100%;
  padding: 14px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
}

.orden-card:hover {
  border-color: rgba(var(--v-theme-primary), 0.35);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
  transform: translateY(-1px);
}

.orden-top {
  display: flex;
  align-items: center;
  gap: 11px;
}

.orden-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
}

.orden-main {
  min-width: 0;
  flex: 1;
}

.orden-code {
  font-size: 13px;
  font-weight: 800;
}

.orden-client {
  margin-top: 2px;
  overflow: hidden;
  color: rgba(var(--v-theme-on-surface), 0.58);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.orden-divider {
  height: 1px;
  margin: 12px 0;
  background: rgba(var(--v-border-color), var(--v-border-opacity));
}

.orden-details {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  color: rgba(var(--v-theme-on-surface), 0.58);
  font-size: 11px;
}

.orden-details > div {
  display: flex;
  align-items: center;
  gap: 5px;
}

.orden-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status-pending {
  background: rgba(245, 158, 11, 0.11);
  color: #b45309;
}

.status-route {
  background: rgba(33, 150, 243, 0.11);
  color: #1976d2;
}

.status-destination {
  background: rgba(76, 175, 80, 0.11);
  color: #388e3c;
}

.empty-state {
  min-height: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  text-align: center;
}

</style>
