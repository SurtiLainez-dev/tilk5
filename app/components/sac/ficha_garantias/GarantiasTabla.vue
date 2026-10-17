
<template>
  <v-card
      class="tabla-panel"
      rounded="lg"
      elevation="0"
  >
    <div class="tabla-header">
      <div class="d-flex justify-space-between align-center ga-2">
        <div>
          <div class="font-weight-bold text-body-2">
            Fichas en seguimiento
          </div>
          <div class="text-caption text-medium-emphasis">
            Garantías pendientes, recibidas y en proceso
          </div>
        </div>

        <v-chip
            color="primary"
            variant="tonal"
            size="x-small"
        >
          {{ total }} registros
        </v-chip>
      </div>

      <v-tabs
          :model-value="vista"
          color="primary"
          density="compact"
          class="tabs-garantias mt-2"
          show-arrows
          @update:model-value="emit('update:vista', $event as VistaGarantias)"
      >
        <v-tab value="activas">En trabajo</v-tab>
        <v-tab value="pendientes">Pendientes</v-tab>
        <v-tab value="procesando">Procesando</v-tab>
        <v-tab value="cerradas">Cerradas</v-tab>
      </v-tabs>

      <div class="filtros-tabla mt-2">
        <v-text-field
            :model-value="buscar"
            placeholder="Buscar ficha, venta, cliente o artículo..."
            prepend-inner-icon="mdi-magnify"
            density="compact"
            variant="outlined"
            hide-details
            clearable
            class="campo-busqueda"
            @update:model-value="emit('update:buscar', $event || '')"
            @keyup.enter="emit('buscar')"
            @click:clear="emit('buscar')"
        />

        <v-btn
            color="primary"
            variant="tonal"
            size="small"
            prepend-icon="mdi-magnify"
            @click="emit('buscar')"
        >
          Buscar
        </v-btn>
      </div>
    </div>

    <div class="tabla-scroll">
      <v-table
          density="compact"
          class="garantias-table"
      >
        <thead>
        <tr>
          <th>Ficha</th>
          <th>Artículo / Cliente</th>
          <th>Estado</th>
          <th>Ubicación</th>
          <th>Fecha</th>
          <th class="text-end">Acción</th>
        </tr>
        </thead>

        <tbody>
        <tr v-if="loading">
          <td colspan="6" class="text-center py-8">
            <v-progress-circular
                indeterminate
                color="primary"
                size="28"
                width="3"
            />
          </td>
        </tr>

        <tr v-else-if="error">
          <td colspan="6" class="text-center py-6">
            <v-icon
                icon="mdi-alert-circle-outline"
                color="error"
                size="26"
            />

            <div class="text-body-2 mt-2">
              {{ error }}
            </div>

            <v-btn
                color="primary"
                variant="tonal"
                size="small"
                class="mt-2"
                @click="emit('actualizar')"
            >
              Reintentar
            </v-btn>
          </td>
        </tr>

        <tr v-else-if="!fichas.length">
          <td colspan="6" class="text-center py-8">
            <v-icon
                icon="mdi-clipboard-check-outline"
                size="30"
                color="grey"
            />

            <div class="text-body-2 mt-2">
              No hay fichas en esta vista.
            </div>
          </td>
        </tr>

        <tr
            v-for="ficha in loading || error ? [] : fichas"
            :key="ficha.id"
            class="ficha-row"
            @click="emit('abrir-ficha', ficha)"
        >
          <td>
            <div class="codigo-ficha">
              {{ ficha.cod }}
            </div>
          </td>

          <td>
            <div class="nombre-articulo">
              {{ ficha.articulo_nombre || 'Sin asignar' }}
            </div>

            <div class="texto-secundario">
              {{ ficha.cliente_nombre || nombreCliente(ficha) }}
            </div>

            <div
                v-if="ficha.venta_cod"
                class="texto-secundario"
            >
              Venta: {{ ficha.venta_cod }}
            </div>
          </td>

          <td>
            <v-chip
                :color="colorEstado(ficha)"
                size="x-small"
                variant="tonal"
            >
              {{ ficha.is_rechazado ? 'Rechazada' : ficha.estado }}
            </v-chip>
          </td>

          <td>
            {{ nombreUbicacion(ficha.ubicacion_articulo) }}
          </td>

          <td class="text-no-wrap">
            {{ formatearFecha(ficha.created_at) }}
          </td>

          <td class="text-end">
            <v-btn
                icon="mdi-chevron-right"
                variant="text"
                color="primary"
                size="x-small"
                @click.stop="emit('abrir-ficha', ficha)"
            />
          </td>
        </tr>
        </tbody>
      </v-table>
    </div>

    <footer class="tabla-footer">
      <span class="text-caption text-medium-emphasis">
        Página {{ pagina }} de {{ totalPaginas }}
      </span>

      <v-pagination
          :model-value="pagina"
          :length="totalPaginas"
          :total-visible="smAndDown ? 3 : 5"
          density="compact"
          size="small"
          @update:model-value="emit('pagina', $event)"
      />
    </footer>
  </v-card>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

import type {
  FichaGarantiaType
} from '@apptypes/response/sac/FichasGarantiasResponse'

type VistaGarantias =
    | 'activas'
    | 'pendientes'
    | 'procesando'
    | 'cerradas'

type FichaListado = FichaGarantiaType & {
  venta_cod?: string | null
  cliente_nombre?: string | null
  cliente_nombres?: string | null
  cliente_apellidos?: string | null
  articulo_nombre?: string | null
}

defineProps<{
  fichas: FichaListado[]
  loading: boolean
  error: string
  total: number
  pagina: number
  totalPaginas: number
  vista: VistaGarantias
  buscar: string
}>()

const emit = defineEmits<{
  (e: 'update:vista', value: VistaGarantias): void
  (e: 'update:buscar', value: string): void
  (e: 'buscar'): void
  (e: 'pagina', value: number): void
  (e: 'actualizar'): void
  (e: 'abrir-ficha', ficha: FichaListado): void
}>()

const { smAndDown } = useDisplay()

function nombreCliente(ficha: FichaListado) {
  const nombre = [
    ficha.cliente_nombres,
    ficha.cliente_apellidos
  ]
      .filter(Boolean)
      .join(' ')

  return nombre || 'Cliente no disponible'
}

function colorEstado(ficha: FichaListado) {
  if (ficha.is_rechazado) return 'error'

  const colores: Record<string, string> = {
    Pendiente: 'warning',
    Recibido: 'secondary',
    Procesando: 'info',
    Cerrado: 'success'
  }

  return colores[ficha.estado] || 'grey'
}

function nombreUbicacion(valor: string | null | undefined) {
  const ubicaciones: Record<string, string> = {
    CASA_CLIENTE: 'Casa del cliente',
    PISO_VENTA: 'Piso de venta',
    PROVEEDOR: 'Proveedor',
    BODEGA: 'Bodega',
    BASURA: 'Basura'
  }

  return valor
      ? (ubicaciones[valor] || valor)
      : 'Sin ubicación'
}

function formatearFecha(valor: string | null | undefined) {
  if (!valor) return '—'

  const fecha = new Date(valor)

  if (isNaN(fecha.getTime())) return '—'

  return fecha.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<style scoped>
.tabla-panel {
  height: 100%;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), .12);
}

.tabla-header {
  flex: 0 0 auto;
  padding: 12px 12px 9px;
  border-bottom: 1px solid rgba(var(--v-border-color), .1);
}

.tabs-garantias {
  min-height: 34px;
}

.tabs-garantias :deep(.v-tab) {
  font-size: 11px;
  min-width: 90px;
  height: 34px;
}

.filtros-tabla {
  display: flex;
  align-items: center;
  gap: 7px;
}

.campo-busqueda {
  flex: 1;
  min-width: 0;
}

.tabla-scroll {
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: auto;
  overscroll-behavior: contain;
}

.garantias-table {
  width: 100%;
  min-width: 670px;
  font-size: 12px;
}

.garantias-table :deep(.v-table__wrapper) {
  overflow: visible;
}

.garantias-table :deep(thead th) {
  position: sticky;
  top: 0;
  z-index: 2;
  height: 34px !important;
  padding: 0 9px !important;
  background: rgb(var(--v-theme-surface));
  font-size: 11px;
  white-space: nowrap;
  border-bottom: 1px solid rgba(var(--v-border-color), .16);
}

.garantias-table :deep(tbody td) {
  height: 39px !important;
  padding: 4px 9px !important;
  border-bottom: 1px solid rgba(var(--v-border-color), .07);
}

.ficha-row {
  cursor: pointer;
}

.ficha-row:hover {
  background: rgba(var(--v-theme-primary), .055);
}

.codigo-ficha {
  font-size: 12px;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
  white-space: nowrap;
}

.nombre-articulo {
  font-size: 11px;
  font-weight: 600;
  max-width: 340px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.texto-secundario {
  font-size: 10px;
  line-height: 14px;
  color: rgba(var(--v-theme-on-surface), .55);
}

.tabla-footer {
  flex: 0 0 auto;
  min-height: 44px;
  padding: 4px 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  border-top: 1px solid rgba(var(--v-border-color), .12);
  background: rgb(var(--v-theme-surface));
}

@media (max-width: 600px) {
  .tabla-header {
    padding: 9px;
  }

  .tabla-footer {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
