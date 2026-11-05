
<template>
  <v-card class="tabla-panel" elevation="0">
    <div class="tabs-barra">
      <div class="tabs-scroll">
        <button
            v-for="tab in pestanasEstados"
            :key="tab.key"
            type="button"
            class="tab-escritorio"
            :class="{ activa: pestanaActiva === tab.key }"
            @click="emit('seleccionar-pestana', tab.key)"
        >
          <v-icon :icon="tab.icono" size="15" />
          <span>{{ tab.nombre }}</span>
          <span class="tab-contador">{{ tab.total }}</span>
        </button>

        <div v-if="topProveedores.length" class="tabs-separador" />

        <button
            v-for="proveedor in topProveedores"
            :key="`proveedor:${proveedor.id}`"
            type="button"
            class="tab-escritorio tab-entidad"
            :class="{
            activa: pestanaActiva === `proveedor:${proveedor.id}`
          }"
            :title="proveedor.nombre"
            @click="emit('seleccionar-pestana', `proveedor:${proveedor.id}`)"
        >
          <v-icon icon="mdi-truck-outline" size="15" />
          <span class="entidad-nombre">{{ proveedor.nombre }}</span>
          <span class="tab-contador">{{ proveedor.total }}</span>
        </button>

        <div v-if="topSucursales.length" class="tabs-separador" />

        <button
            v-for="sucursal in topSucursales"
            :key="`sucursal:${sucursal.id}`"
            type="button"
            class="tab-escritorio tab-entidad"
            :class="{
            activa: pestanaActiva === `sucursal:${sucursal.id}`
          }"
            :title="sucursal.nombre"
            @click="emit('seleccionar-pestana', `sucursal:${sucursal.id}`)"
        >
          <v-icon icon="mdi-storefront-outline" size="15" />
          <span class="entidad-nombre">{{ sucursal.nombre }}</span>
          <span class="tab-contador">{{ sucursal.total }}</span>
        </button>
      </div>
    </div>

    <div class="barra-herramientas">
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
          @click:clear="limpiarBusqueda"
      />

      <v-btn
          color="primary"
          variant="tonal"
          size="small"
          prepend-icon="mdi-magnify"
          :disabled="loading"
          @click="emit('buscar')"
      >
        Buscar
      </v-btn>

      <v-btn
          color="primary"
          variant="tonal"
          size="small"
          :prepend-icon="mostrarFiltros ? 'mdi-filter-check' : 'mdi-filter-outline'"
          @click="mostrarFiltros = !mostrarFiltros"
      >
        <span v-if="!xs">Filtros</span>
        <v-badge
            v-if="cantidadFiltros > 0"
            :content="cantidadFiltros"
            inline
            color="primary"
        />
      </v-btn>

      <v-btn
          icon="mdi-refresh"
          variant="text"
          size="small"
          :loading="loading"
          title="Actualizar tabla"
          @click="emit('actualizar')"
      />
    </div>

    <div v-if="mostrarFiltros" class="filtros-contenedor">
      <div class="filtros-estado">
        <span class="filtros-etiqueta">Estados</span>

        <v-chip
            v-for="estado in opcionesEstados"
            :key="estado.valor"
            :color="estados.includes(estado.valor) ? 'primary' : undefined"
            :variant="estados.includes(estado.valor) ? 'flat' : 'outlined'"
            size="small"
            class="estado-chip"
            @click="alternarEstado(estado.valor)"
        >
          <v-icon
              :icon="estados.includes(estado.valor) ? 'mdi-check' : 'mdi-plus'"
              size="12"
              start
          />
          {{ estado.nombre }}
        </v-chip>
      </div>

      <div class="filtros-fechas">
        <div class="campo-fecha">
          <label>Desde</label>
          <input
              type="date"
              :value="fechaDesde || ''"
              :max="fechaHasta || undefined"
              @input="cambiarFechaDesde"
          />
        </div>

        <div class="campo-fecha">
          <label>Hasta</label>
          <input
              type="date"
              :value="fechaHasta || ''"
              :min="fechaDesde || undefined"
              @input="cambiarFechaHasta"
          />
        </div>

        <v-btn
            size="small"
            variant="text"
            color="primary"
            prepend-icon="mdi-filter-remove"
            @click="emit('limpiar-filtros')"
        >
          Limpiar
        </v-btn>
      </div>

      <div class="filtros-nota">
        Los estados y las fechas filtran los registros ya cargados de
        esta pestaña. Puedes cargar más páginas para ampliar los resultados.
      </div>
    </div>

    <div class="tabla-scroll">
      <v-table density="compact" class="garantias-table">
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
        <tr v-if="loading && registrosCargados === 0">
          <td colspan="7" class="estado-vacio">
            <v-progress-circular
                indeterminate
                color="primary"
                size="25"
                width="3"
            />
            <div class="mt-2">Cargando garantías...</div>
          </td>
        </tr>

        <tr v-else-if="error && registrosCargados === 0">
          <td colspan="7" class="estado-vacio">
            <v-icon
                icon="mdi-alert-circle-outline"
                color="error"
                size="26"
            />
            <div class="mt-2">{{ error }}</div>
            <v-btn
                size="small"
                color="primary"
                variant="tonal"
                class="mt-3"
                @click="emit('actualizar')"
            >
              Reintentar
            </v-btn>
          </td>
        </tr>

        <tr v-else-if="!fichas.length">
          <td colspan="7" class="estado-vacio">
            <v-icon
                icon="mdi-clipboard-text-search-outline"
                size="32"
            />
            <div class="mt-2">
              No hay fichas que coincidan con los filtros.
            </div>
          </td>
        </tr>

        <tr
            v-for="ficha in fichas"
            :key="ficha.id"
            class="ficha-row"
            tabindex="0"
            @click="emit('abrir-ficha', ficha)"
            @keyup.enter="emit('abrir-ficha', ficha)"
        >
          <td>
            <span class="codigo-ficha">{{ ficha.cod }}</span>
          </td>

          <td>
            <div class="nombre-articulo">
              {{ ficha.articulo_nombre || 'Sin asignar' }}
            </div>

            <div class="cliente-texto">
              {{ nombreCliente(ficha) }}
            </div>

            <div v-if="ficha.venta_cod" class="venta-texto">
              Venta: {{ ficha.venta_cod }}
            </div>
          </td>

          <td>
            <div class="sucursal-texto">
              {{ ficha.sucursal_nombre || 'Sin sucursal' }}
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
                icon="mdi-open-in-new"
                variant="text"
                color="primary"
                size="x-small"
                title="Abrir ficha"
                @click.stop="emit('abrir-ficha', ficha)"
            />
          </td>
        </tr>
        </tbody>
      </v-table>
    </div>

    <v-alert
        v-if="error && registrosCargados > 0"
        type="warning"
        density="compact"
        variant="tonal"
        class="ma-2"
    >
      {{ error }}
    </v-alert>

    <footer class="tabla-footer">
      <span>
        Mostrando <strong>{{ fichas.length }}</strong>
        de <strong>{{ registrosCargados }}</strong> cargados
        <span class="footer-total">
          · {{ total }} en total
        </span>
      </span>

      <div class="footer-acciones">
        <v-progress-circular
            v-if="loading && registrosCargados > 0"
            indeterminate
            size="15"
            width="2"
            color="primary"
        />

        <v-btn
            v-if="pagina < totalPaginas"
            size="small"
            variant="tonal"
            color="primary"
            prepend-icon="mdi-chevron-down"
            :loading="loading"
            @click="emit('cargar-mas')"
        >
          Cargar más
        </v-btn>

        <span v-else class="footer-final">
          Todos los resultados cargados
        </span>
      </div>
    </footer>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import type {
  EstadoGarantia,
  OpcionRanking
} from '@/composables/sac/useGarantiasPestanas'

interface FichaListado {
  id: number
  cod: string
  estado?: string | null
  is_rechazado?: boolean
  created_at?: string | null
  articulo_nombre?: string | null
  cliente_nombre?: string | null
  cliente_nombres?: string | null
  cliente_apellidos?: string | null
  sucursal_nombre?: string | null
  venta_cod?: string | null
  ubicacion_articulo?: string | null
  [key: string]: any
}

interface Conteos {
  total: number
  pendientes: number
  recibidas: number
  procesando: number
  cerradas: number
}

const props = defineProps<{
  fichas: FichaListado[]
  loading: boolean
  error: string
  total: number
  pagina: number
  totalPaginas: number
  pestanaActiva: string
  buscar: string
  estados: EstadoGarantia[]
  fechaDesde: string | null
  fechaHasta: string | null
  topProveedores: OpcionRanking[]
  topSucursales: OpcionRanking[]
  indicadores: Conteos
  registrosCargados: number
}>()

const emit = defineEmits<{
  (e: 'seleccionar-pestana', key: string): void
  (e: 'update:buscar', valor: string): void
  (e: 'update:estados', valores: EstadoGarantia[]): void
  (e: 'update:fecha-desde', valor: string | null): void
  (e: 'update:fecha-hasta', valor: string | null): void
  (e: 'buscar'): void
  (e: 'limpiar-filtros'): void
  (e: 'cargar-mas'): void
  (e: 'actualizar'): void
  (e: 'abrir-ficha', ficha: FichaListado): void
}>()

const { xs } = useDisplay()
const mostrarFiltros = ref(false)

const opcionesEstados: {
  nombre: string
  valor: EstadoGarantia
}[] = [
  { nombre: 'Pendientes', valor: 'Pendiente' },
  { nombre: 'Recibidas', valor: 'Recibido' },
  { nombre: 'Procesando', valor: 'Procesando' },
  { nombre: 'Cerradas', valor: 'Cerrado' }
]

const cantidadFiltros = computed(() =>
    props.estados.length +
    (props.fechaDesde ? 1 : 0) +
    (props.fechaHasta ? 1 : 0)
)

const pestanasEstados = computed(() => [
  {
    key: 'estado:pendientes',
    nombre: 'Pendientes',
    icono: 'mdi-clock-outline',
    total: props.indicadores.pendientes
  },
  {
    key: 'estado:recibidas',
    nombre: 'Recibidas',
    icono: 'mdi-package-variant-closed',
    total: props.indicadores.recibidas
  },
  {
    key: 'estado:procesando',
    nombre: 'Procesando',
    icono: 'mdi-cog-outline',
    total: props.indicadores.procesando
  },
  {
    key: 'estado:cerradas',
    nombre: 'Cerradas',
    icono: 'mdi-check-circle-outline',
    total: props.indicadores.cerradas
  },
  {
    key: 'estado:todas',
    nombre: 'Todas',
    icono: 'mdi-format-list-bulleted',
    total: props.indicadores.total
  }
])

function alternarEstado(estado: EstadoGarantia) {
  const siguientes = props.estados.includes(estado)
      ? props.estados.filter(item => item !== estado)
      : [...props.estados, estado]

  emit('update:estados', siguientes)
}

function cambiarFechaDesde(evento: Event) {
  const valor = (evento.target as HTMLInputElement).value
  emit('update:fecha-desde', valor || null)
}

function cambiarFechaHasta(evento: Event) {
  const valor = (evento.target as HTMLInputElement).value
  emit('update:fecha-hasta', valor || null)
}

function limpiarBusqueda() {
  emit('update:buscar', '')
  emit('buscar')
}

function nombreCliente(ficha: FichaListado): string {
  if (ficha.cliente_nombre) return ficha.cliente_nombre

  const nombre = [
    ficha.cliente_nombres,
    ficha.cliente_apellidos
  ].filter(Boolean).join(' ')

  return nombre || 'Cliente no disponible'
}

function colorEstado(ficha: FichaListado): string {
  if (ficha.is_rechazado) return 'error'

  const colores: Record<string, string> = {
    Pendiente: 'warning',
    Recibido: 'secondary',
    Procesando: 'info',
    Cerrado: 'success'
  }

  return colores[ficha.estado || ''] || 'grey'
}

function nombreUbicacion(
    valor: string | null | undefined
): string {
  const ubicaciones: Record<string, string> = {
    CASA_CLIENTE: 'Casa del cliente',
    PISO_VENTA: 'Piso de venta',
    PROVEEDOR: 'Proveedor',
    BODEGA: 'Bodega',
    BASURA: 'Basura'
  }

  return valor
      ? ubicaciones[valor] || valor
      : 'Sin ubicación'
}

function formatearFecha(
    valor: string | null | undefined
): string {
  if (!valor) return '—'

  const fecha = new Date(valor)

  if (Number.isNaN(fecha.getTime())) {
    return '—'
  }

  return fecha.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<style scoped>
.tabla-panel {
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), .2);
  border-radius: 6px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
}

.tabs-barra {
  flex: 0 0 auto;
  padding: 8px 8px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), .28);
  background: rgba(var(--v-theme-on-surface), .035);
}

.tabs-scroll {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
}

.tab-escritorio {
  position: relative;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 37px;
  padding: 7px 11px;
  border: 1px solid rgba(var(--v-border-color), .2);
  border-bottom: 0;
  border-radius: 7px 7px 0 0;
  background: rgba(var(--v-theme-on-surface), .055);
  color: rgb(var(--v-theme-on-surface));
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.tab-escritorio:hover {
  background: rgba(var(--v-theme-primary), .09);
}

.tab-escritorio.activa {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-primary));
  border-color: rgba(var(--v-theme-primary), .35);
  z-index: 1;
}

.tab-escritorio.activa::after {
  content: '';
  position: absolute;
  height: 2px;
  left: 0;
  right: 0;
  bottom: -1px;
  background: rgb(var(--v-theme-surface));
}

.tab-contador {
  min-width: 20px;
  padding: 1px 5px;
  border-radius: 9px;
  background: rgba(var(--v-theme-primary), .11);
  color: inherit;
  font-size: 10px;
  text-align: center;
}

.tabs-separador {
  flex: 0 0 1px;
  height: 25px;
  margin: 0 5px 5px;
  background: rgba(var(--v-border-color), .3);
}

.tab-entidad {
  max-width: 230px;
}

.entidad-nombre {
  max-width: 155px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.barra-herramientas {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border-bottom: 1px solid rgba(var(--v-border-color), .15);
}

.campo-busqueda {
  flex: 1;
  min-width: 0;
}

.campo-busqueda :deep(.v-field) {
  border-radius: 5px;
  font-size: 13px;
}

.campo-busqueda :deep(.v-field__input) {
  min-height: 35px;
  padding-top: 5px;
  padding-bottom: 5px;
  font-size: 13px;
}

.filtros-contenedor {
  flex: 0 0 auto;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(var(--v-border-color), .2);
  background: rgba(var(--v-theme-primary), .035);
}

.filtros-estado,
.filtros-fechas {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.filtros-estado {
  margin-bottom: 10px;
}

.filtros-etiqueta {
  min-width: 52px;
  font-size: 11px;
  font-weight: 700;
}

.estado-chip {
  cursor: pointer;
}

.campo-fecha {
  display: flex;
  align-items: center;
  gap: 7px;
}

.campo-fecha label {
  font-size: 11px;
  font-weight: 600;
}

.campo-fecha input {
  height: 32px;
  padding: 4px 8px;
  border: 1px solid rgba(var(--v-border-color), .3);
  border-radius: 4px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  font-size: 12px;
  color-scheme: light dark;
}

.filtros-nota {
  margin-top: 8px;
  font-size: 10px;
  opacity: .7;
}

.tabla-scroll {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}

.garantias-table {
  min-width: 900px;
  background: transparent;
  color: inherit;
}

.garantias-table :deep(.v-table__wrapper) {
  overflow: visible;
}

.garantias-table :deep(thead th) {
  position: sticky;
  top: 0;
  z-index: 2;
  height: 38px !important;
  padding: 7px 11px !important;
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-border-color), .25);
  color: rgb(var(--v-theme-on-surface));
  font-size: 12px;
  font-weight: 750;
  white-space: nowrap;
}

.garantias-table :deep(tbody td) {
  height: 54px !important;
  padding: 7px 11px !important;
  border-bottom: 1px solid rgba(var(--v-border-color), .1);
  color: rgb(var(--v-theme-on-surface));
  font-size: 12px;
  vertical-align: middle;
}

.ficha-row {
  cursor: pointer;
}

.ficha-row:nth-child(even) {
  background: rgba(var(--v-theme-on-surface), .025);
}

.ficha-row:hover {
  background: rgba(var(--v-theme-primary), .1);
}

.codigo-ficha {
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 750;
  white-space: nowrap;
}

.nombre-articulo {
  font-size: 12px;
  font-weight: 700;
}

.cliente-texto,
.venta-texto {
  margin-top: 2px;
  font-size: 11px;
  opacity: .75;
}

.sucursal-texto {
  max-width: 210px;
  overflow-wrap: anywhere;
  font-size: 12px;
}

.estado-vacio {
  height: 180px !important;
  padding: 30px !important;
  text-align: center;
  font-size: 13px;
}

.tabla-footer {
  flex: 0 0 auto;
  min-height: 39px;
  padding: 5px 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-top: 1px solid rgba(var(--v-border-color), .2);
  font-size: 11px;
}

.footer-acciones {
  display: flex;
  align-items: center;
  gap: 10px;
}

.footer-final,
.footer-total {
  opacity: .65;
}

@media (max-width: 600px) {
  .tabs-barra {
    padding: 6px 5px 0;
  }

  .tab-escritorio {
    min-height: 35px;
    padding: 6px 9px;
    font-size: 11px;
  }

  .barra-herramientas {
    padding: 6px;
    gap: 4px;
  }

  .filtros-contenedor {
    padding: 8px;
  }

  .tabla-footer {
    flex-wrap: wrap;
  }
}
</style>
