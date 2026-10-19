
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
            Consulta y seguimiento de todas las garantías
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
        <v-tab value="pendientes">Pendientes</v-tab>
        <v-tab value="recibidas">Recibidas</v-tab>
        <v-tab value="procesando">Procesando</v-tab>
        <v-tab value="cerradas">Cerradas</v-tab>
        <v-tab value="todas">Todas</v-tab>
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
          <th>Sucursal</th>
          <th>Estado</th>
          <th>Ubicación</th>
          <th>Fecha</th>
          <th class="text-end">Acción</th>
        </tr>
        </thead>

        <tbody>
        <tr v-if="loading && !fichas.length">
          <td colspan="7" class="text-center py-8">
            <v-progress-circular
                indeterminate
                color="primary"
                size="28"
                width="3"
            />
          </td>
        </tr>

        <tr v-else-if="error && !fichas.length">
          <td colspan="7" class="text-center py-6">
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
          <td colspan="7" class="text-center py-8">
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
            v-for="ficha in fichas"
            :key="ficha.id"
            class="ficha-row"
            @click="emit('abrir-ficha', ficha)"
        >
          <!-- CÓDIGO -->
          <td>
            <div class="codigo-ficha">
              {{ ficha.cod }}
            </div>
          </td>

          <!-- ARTÍCULO / CLIENTE -->
          <td>
            <div class="nombre-articulo">
              {{ ficha.articulo_nombre || 'Sin asignar' }}
            </div>

            <div
                v-if="ficha.cliente_nombre"
                class="cliente-texto"
            >
              {{ ficha.cliente_nombre }}
            </div>

            <div
                v-if="ficha.venta_cod"
                class="venta-texto"
            >
              Venta: {{ ficha.venta_cod }}
            </div>
          </td>

          <!-- SUCURSAL -->
          <td>
            <div class="sucursal-texto">
              <v-icon
                  icon="mdi-store-outline"
                  size="17"
                  color="primary"
                  class="mr-1"
              />

              <span>
                  {{ ficha.sucursal_nombre || 'Sin sucursal' }}
                </span>
            </div>
          </td>

          <!-- ESTADO -->
          <td>
            <v-chip
                :color="colorEstado(ficha)"
                size="x-small"
                variant="tonal"
            >
              {{ ficha.is_rechazado ? 'Rechazada' : ficha.estado }}
            </v-chip>
          </td>

          <!-- UBICACIÓN -->
          <td>
            {{ nombreUbicacion(ficha.ubicacion_articulo) }}
          </td>

          <!-- FECHA -->
          <td class="text-no-wrap">
            {{ formatearFecha(ficha.created_at) }}
          </td>

          <!-- ACCIÓN -->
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

    <v-alert
        v-if="error && fichas.length"
        type="warning"
        density="compact"
        variant="tonal"
        class="ma-2"
    >
      {{ error }}

      <v-btn
          size="x-small"
          variant="text"
          @click="emit('actualizar')"
      >
        Reintentar
      </v-btn>
    </v-alert>

    <footer class="tabla-footer">
      <span class="text-caption text-medium-emphasis">
        Mostrando {{ fichas.length }} de {{ total }} registros
      </span>

      <v-btn
          v-if="pagina < totalPaginas"
          color="primary"
          variant="tonal"
          size="small"
          prepend-icon="mdi-chevron-down"
          :loading="loading"
          @click="emit('cargar-mas')"
      >
        Cargar más
      </v-btn>

      <span
          v-else
          class="text-caption text-medium-emphasis"
      >
        Todos los resultados cargados
      </span>
    </footer>
  </v-card>
</template>

<script setup lang="ts">
import type {
  FichaGarantiaType
} from '@apptypes/response/sac/FichasGarantiasResponse'

type VistaGarantias =
    | 'pendientes'
    | 'recibidas'
    | 'todas'
    | 'procesando'
    | 'cerradas'

type FichaListado = FichaGarantiaType & {
  venta_cod?: string | null
  cliente_nombre?: string | null
  cliente_nombres?: string | null
  cliente_apellidos?: string | null
  articulo_nombre?: string | null
  sucursal_nombre?: string | null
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
  (e: 'cargar-mas'): void
  (e: 'actualizar'): void
  (e: 'abrir-ficha', ficha: FichaListado): void
}>()

/*
|--------------------------------------------------------------------------
| CLIENTE
|--------------------------------------------------------------------------
*/

function nombreCliente(ficha: FichaListado) {
  const nombre = [
    ficha.cliente_nombres,
    ficha.cliente_apellidos
  ]
      .filter(Boolean)
      .join(' ')

  return nombre || 'Cliente no disponible'
}

/*
|--------------------------------------------------------------------------
| ESTADOS
|--------------------------------------------------------------------------
*/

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

/*
|--------------------------------------------------------------------------
| UBICACIÓN
|--------------------------------------------------------------------------
*/

function nombreUbicacion(
    valor: string | null | undefined
) {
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

/*
|--------------------------------------------------------------------------
| FECHA
|--------------------------------------------------------------------------
*/

function formatearFecha(
    valor: string | null | undefined
) {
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
/*
|--------------------------------------------------------------------------
| CONTENEDOR PRINCIPAL
|--------------------------------------------------------------------------
*/

.tabla-panel {
  height: 100%;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), .12);
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  font-size: 15px;
}

/*
|--------------------------------------------------------------------------
| ENCABEZADO
|--------------------------------------------------------------------------
*/

.tabla-header {
  flex: 0 0 auto;
  padding: 12px 12px 9px;
  border-bottom: 1px solid rgba(var(--v-border-color), .1);
}

.tabla-panel :deep(.text-caption) {
  font-size: 13px !important;
  line-height: 1.6 !important;
}

.tabla-panel :deep(.text-body-2) {
  font-size: 15px !important;
  line-height: 1.5 !important;
}

.tabla-panel :deep(.text-medium-emphasis) {
  color: rgb(var(--v-theme-on-surface)) !important;
  opacity: .85 !important;
}

/*
|--------------------------------------------------------------------------
| PESTAÑAS
|--------------------------------------------------------------------------
*/

.tabs-garantias {
  min-height: 48px;
}

.tabs-garantias :deep(.v-tab) {
  font-size: 14px !important;
  font-weight: 700 !important;
  letter-spacing: .3px !important;
  min-width: 90px;
  min-height: 48px;
}

.tabs-garantias :deep(.v-tab:not(.v-tab--selected)) {
  color: rgb(var(--v-theme-on-surface)) !important;
  opacity: .9;
}

/*
|--------------------------------------------------------------------------
| BUSCADOR
|--------------------------------------------------------------------------
*/

.filtros-tabla {
  display: flex;
  align-items: center;
  gap: 7px;
}

.campo-busqueda {
  flex: 1;
  min-width: 0;
}

.tabla-panel :deep(.v-field__input) {
  font-size: 16px !important;
  font-weight: 500;
  min-height: 46px;
  color: rgb(var(--v-theme-on-surface)) !important;
}

.tabla-panel :deep(input::placeholder) {
  color: rgb(var(--v-theme-on-surface)) !important;
  opacity: .72 !important;
}

/*
|--------------------------------------------------------------------------
| CONTENEDOR DE TABLA
|--------------------------------------------------------------------------
*/

.tabla-scroll {
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: auto;
  overscroll-behavior: contain;
}

.garantias-table {
  width: 100%;
  min-width: 850px;
  font-size: 15px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
}

.garantias-table :deep(.v-table__wrapper) {
  overflow: visible;
}

.tabla-panel :deep(table) {
  font-size: 15px !important;
}

/*
|--------------------------------------------------------------------------
| ENCABEZADOS DE TABLA
|--------------------------------------------------------------------------
*/

.garantias-table :deep(thead th) {
  position: sticky;
  top: 0;
  z-index: 2;
  height: 44px !important;
  padding: 10px 12px !important;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface)) !important;
  font-size: 14px !important;
  font-weight: 800 !important;
  white-space: nowrap;
  border-bottom: 1px solid rgba(var(--v-border-color), .16);
}

/*
|--------------------------------------------------------------------------
| FILAS Y CELDAS
|--------------------------------------------------------------------------
*/

.garantias-table :deep(tbody td) {
  height: 65px !important;
  padding: 12px !important;
  font-size: 15px !important;
  line-height: 1.55 !important;
  color: rgb(var(--v-theme-on-surface)) !important;
  border-bottom: 1px solid rgba(var(--v-border-color), .12);
  vertical-align: middle;
}

.ficha-row {
  cursor: pointer;
}

.ficha-row:hover {
  background: rgba(var(--v-theme-primary), .10);
}

.tabla-panel :deep(tbody td strong),
.tabla-panel :deep(tbody td b),
.tabla-panel :deep(tbody td a) {
  font-size: 15px !important;
  font-weight: 750 !important;
}

.tabla-panel :deep(tbody td small),
.tabla-panel :deep(tbody td .text-caption),
.tabla-panel :deep(tbody td .text-medium-emphasis) {
  font-size: 13px !important;
  line-height: 1.6 !important;
  color: rgb(var(--v-theme-on-surface)) !important;
  opacity: .9 !important;
}

/*
|--------------------------------------------------------------------------
| CÓDIGO DE FICHA
|--------------------------------------------------------------------------
*/

.codigo-ficha {
  font-size: 14px;
  font-weight: 750;
  color: rgb(var(--v-theme-primary));
  white-space: nowrap;
}

/*
|--------------------------------------------------------------------------
| NOMBRE DEL ARTÍCULO
|--------------------------------------------------------------------------
*/

.nombre-articulo {
  font-size: 14px;
  font-weight: 700;
  color: rgb(var(--v-theme-on-surface));
  max-width: 340px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/*
|--------------------------------------------------------------------------
| CLIENTE Y NÚMERO DE VENTA
|--------------------------------------------------------------------------
*/

.cliente-texto {
  font-size: 14px;
  line-height: 21px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface)) !important;
  opacity: 1 !important;
}

.venta-texto {
  font-size: 14px;
  line-height: 21px;
  font-weight: 500;
  color: rgb(var(--v-theme-on-surface)) !important;
  opacity: 1 !important;
}

.texto-secundario {
  font-size: 14px;
  line-height: 21px;
  color: rgb(var(--v-theme-on-surface));
  opacity: .9;
}

/*
|--------------------------------------------------------------------------
| SUCURSAL
|--------------------------------------------------------------------------
*/

.sucursal-texto {
  display: flex;
  align-items: center;
  gap: 3px;
  min-width: 150px;
  max-width: 250px;
  font-size: 14px;
  font-weight: 650;
  line-height: 1.5;
  color: rgb(var(--v-theme-on-surface));
  opacity: 1;
}

.sucursal-texto span {
  overflow-wrap: anywhere;
}

/*
|--------------------------------------------------------------------------
| ESTADOS
|--------------------------------------------------------------------------
*/

.tabla-panel :deep(.v-chip) {
  font-size: 13px !important;
  font-weight: 700 !important;
  min-height: 27px;
}

/*
|--------------------------------------------------------------------------
| BOTONES
|--------------------------------------------------------------------------
*/

.tabla-panel :deep(.v-btn) {
  font-size: 13px;
  font-weight: 700;
}

.tabla-panel :deep(.v-btn__content) {
  letter-spacing: .2px;
}

/*
|--------------------------------------------------------------------------
| PIE DE TABLA Y PAGINACIÓN
|--------------------------------------------------------------------------
*/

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
  color: rgb(var(--v-theme-on-surface));
}

/*
|--------------------------------------------------------------------------
| MODO NOCHE
|--------------------------------------------------------------------------
*/

:global(.v-theme--dark) .tabla-panel {
  background: #151b24 !important;
  color: #ffffff !important;
}

:global(.v-theme--dark) .garantias-table {
  background: #151b24 !important;
  color: #ffffff !important;
}

:global(.v-theme--dark) .garantias-table :deep(thead th) {
  background: #202a37 !important;
  color: #ffffff !important;
}

:global(.v-theme--dark) .garantias-table :deep(tbody td) {
  color: #f5f7fa !important;
  border-bottom-color: #354253 !important;
}

:global(.v-theme--dark) .cliente-texto,
:global(.v-theme--dark) .venta-texto,
:global(.v-theme--dark) .nombre-articulo,
:global(.v-theme--dark) .texto-secundario,
:global(.v-theme--dark) .sucursal-texto {
  color: #ffffff !important;
  opacity: 1 !important;
}

:global(.v-theme--dark) .tabla-panel :deep(.text-medium-emphasis),
:global(.v-theme--dark) .tabla-panel :deep(.text-caption) {
  color: #dce4ef !important;
  opacity: 1 !important;
}

:global(.v-theme--dark) .ficha-row:hover {
  background: #28384b !important;
}

:global(.v-theme--dark) .tabla-panel :deep(input::placeholder) {
  color: #c5d0df !important;
  opacity: 1 !important;
}

/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 600px) {
  .tabla-header {
    padding: 9px;
  }

  .tabla-footer {
    flex-wrap: wrap;
    justify-content: center;
  }

  .garantias-table :deep(tbody td) {
    font-size: 14px !important;
    padding: 10px 8px !important;
  }

  .garantias-table :deep(thead th) {
    font-size: 13px !important;
  }

  .cliente-texto,
  .venta-texto,
  .sucursal-texto {
    font-size: 14px;
  }
}
</style>
