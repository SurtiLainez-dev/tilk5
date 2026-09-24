<template>
  <div class="board-column">

    <!-- ===================================================== -->
    <!-- HEADER -->
    <!-- ===================================================== -->

    <div class="column-header">

      <div class="column-header-left">

        <div class="column-icon">
          <v-icon size="20">
            mdi-storefront-outline
          </v-icon>
        </div>

        <div>
          <div class="column-title">
            Pendiente de entregar
          </div>

          <div class="column-subtitle">
            Entregas programadas
          </div>
        </div>

      </div>

      <div class="column-actions">

        <div class="counter">
          {{ ordenes.length }}
        </div>

        <v-btn
            icon
            variant="text"
            size="small"
            :loading="loading"
            @click="emit('refresh')"
        >
          <v-icon size="19">
            mdi-refresh
          </v-icon>

          <v-tooltip
              activator="parent"
              location="top"
          >
            Actualizar
          </v-tooltip>
        </v-btn>

      </div>

    </div>

    <!-- ===================================================== -->
    <!-- BUSCADOR -->
    <!-- ===================================================== -->

    <div
        v-if="ordenes.length > 0"
        class="search-container"
    >
      <v-text-field
          v-model="buscar"
          placeholder="Buscar orden, cliente, conductor..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
      />
    </div>

    <!-- ===================================================== -->
    <!-- CONTENIDO -->
    <!-- ===================================================== -->

    <div class="column-content">

      <!-- =================================================== -->
      <!-- LOADING -->
      <!-- =================================================== -->

      <div
          v-if="loading && !ordenes.length"
          class="loading-state"
      >
        <v-progress-circular
            indeterminate
            size="28"
            width="3"
            color="primary"
        />

        <div class="loading-text">
          Cargando entregas...
        </div>
      </div>

      <!-- =================================================== -->
      <!-- VACÍO -->
      <!-- =================================================== -->

      <div
          v-else-if="!ordenes.length"
          class="empty-state"
      >
        <v-icon
            size="34"
            color="grey-lighten-1"
        >
          mdi-store-check-outline
        </v-icon>

        <div class="empty-title">
          Sin entregas
        </div>

        <div class="empty-description">
          No hay entregas pendientes.
        </div>
      </div>

      <!-- =================================================== -->
      <!-- SIN RESULTADOS -->
      <!-- =================================================== -->

      <div
          v-else-if="!ordenesFiltradas.length"
          class="empty-state"
      >
        <v-icon
            size="32"
            color="grey-lighten-1"
        >
          mdi-magnify-close
        </v-icon>

        <div class="empty-title">
          Sin resultados
        </div>

        <div class="empty-description">
          No encontramos entregas con esa búsqueda.
        </div>
      </div>

      <!-- =================================================== -->
      <!-- LISTADO -->
      <!-- =================================================== -->

      <template v-else>

        <div
            v-for="orden in ordenesFiltradas"
            :key="orden.id"
            class="order-card"
            :class="{
              'order-card-loading':
                ordenCargandoId === orden.id
            }"
            @click="seleccionarOrden(orden)"
        >

          <!-- ORDEN / FLECHA -->

          <div class="order-top">

            <div class="order-code">
              {{ orden.cod }}
            </div>

            <div class="order-arrow">

              <v-progress-circular
                  v-if="ordenCargandoId === orden.id"
                  indeterminate
                  size="17"
                  width="2"
              />

              <v-icon
                  v-else
                  size="20"
              >
                mdi-chevron-right
              </v-icon>

            </div>

          </div>

          <!-- FECHA PROGRAMADA -->

          <div class="programada">

            <v-icon size="15">
              mdi-calendar-clock-outline
            </v-icon>

            <span>
              {{
                formatFechaProgramada(
                    orden.fecha_programada
                )
              }}
            </span>

          </div>

          <!-- CLIENTE -->

          <div class="cliente">
            {{
              nombreCompleto(
                  orden.venta?.cliente
              )
            }}
          </div>

          <!-- SUCURSAL -->

          <div class="info-row">

            <v-icon size="16">
              mdi-store-outline
            </v-icon>

            <span>
              {{
                orden.venta
                    ?.sucursal
                    ?.nombre
                ?? 'Sin sucursal'
              }}
            </span>

          </div>

          <!-- COLABORADOR ASIGNADO -->

          <div class="info-row conductor">

            <v-icon size="16">
              mdi-account-outline
            </v-icon>

            <span>

              <span class="info-label">
                Asignado:
              </span>

              {{
                nombreCompleto(
                    orden.colaborador
                )
              }}

            </span>

          </div>

          <div class="card-divider" />

          <!-- FOOTER -->

          <div class="card-footer">

            <div class="articles-count">

              <v-icon size="16">
                mdi-package-variant-closed
              </v-icon>

              <span>
                {{ cantidadArticulos(orden) }}
                {{
                  cantidadArticulos(orden) === 1
                      ? 'artículo'
                      : 'artículos'
                }}
              </span>

            </div>

            <div class="status-badge">

              <v-icon size="13">
                mdi-clock-outline
              </v-icon>

              Programada

            </div>

          </div>

        </div>

      </template>

    </div>

    <!-- ===================================================== -->
    <!-- MODAL EDITAR PROGRAMACIÓN -->
    <!-- ===================================================== -->

    <EditarProgramacionEntregaModal
        v-model="modal"
        :orden="ordenSeleccionada"
        @actualizado="ordenActualizada"
    />

  </div>
</template>

<script setup lang="ts">

import {
  computed,
  ref
} from 'vue'

import { LogisticaAdminService }
  from '~/services/logistica/logistica_admin.service'

import EditarProgramacionEntregaModal
  from './EditarProgramacionEntregaModal.vue'

/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const props = withDefaults(
    defineProps<{
      ordenes?: any[]
      loading?: boolean
    }>(),
    {
      ordenes: () => [],
      loading: false
    }
)

/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits<{
  (
      e: 'refresh'
  ): void

  (
      e: 'actualizado'
  ): void
}>()

/*
|--------------------------------------------------------------------------
| SERVICE
|--------------------------------------------------------------------------
*/

const {
  showOrdenEntrega,
  loadingOrden
} = LogisticaAdminService()

/*
|--------------------------------------------------------------------------
| STATE
|--------------------------------------------------------------------------
*/

const buscar = ref('')

const modal = ref(false)

const ordenSeleccionada =
    ref<any | null>(null)

const ordenCargandoId =
    ref<number | null>(null)

/*
|--------------------------------------------------------------------------
| FILTRAR
|--------------------------------------------------------------------------
*/

const ordenesFiltradas = computed(() => {

  const texto =
      buscar.value
          ?.toLowerCase()
          .trim()

  if (!texto) {
    return props.ordenes
  }

  return props.ordenes.filter(
      (orden: any) => {

        const cliente =
            nombreCompleto(
                orden.venta?.cliente
            )

        const vendedor =
            nombreCompleto(
                orden.venta?.colaborador
            )

        const asignado =
            nombreCompleto(
                orden.colaborador
            )

        const sucursal =
            orden.venta
                ?.sucursal
                ?.nombre
            ?? ''

        const codigo =
            orden.cod
            ?? ''

        const fecha =
            orden.fecha_programada
            ?? ''

        return [
          codigo,
          cliente,
          vendedor,
          asignado,
          sucursal,
          fecha
        ]
            .join(' ')
            .toLowerCase()
            .includes(texto)
      }
  )

})

/*
|--------------------------------------------------------------------------
| SELECCIONAR ORDEN
|--------------------------------------------------------------------------
|
| Consultamos el SHOW porque así el modal recibe la orden completa.
|
*/

const seleccionarOrden = async (
    orden: any
) => {

  if (
      loadingOrden.value ||
      ordenCargandoId.value !== null
  ) {
    return
  }

  ordenCargandoId.value =
      orden.id

  try {

    const detalle =
        await showOrdenEntrega(
            orden.id
        )

    if (!detalle) {
      return
    }

    ordenSeleccionada.value =
        detalle

    modal.value = true

  } catch (error) {

    console.error(
        'Error cargando orden de entrega:',
        error
    )

  } finally {

    ordenCargandoId.value = null

  }

}

/*
|--------------------------------------------------------------------------
| ORDEN ACTUALIZADA
|--------------------------------------------------------------------------
|
| El modal ya guardó los cambios.
|
| Cerramos, limpiamos la selección y avisamos al padre para que
| vuelva a cargar la información del tablero.
|
*/

const ordenActualizada = () => {

  modal.value = false

  ordenSeleccionada.value = null

  emit('actualizado')

}

/*
|--------------------------------------------------------------------------
| NOMBRE COMPLETO
|--------------------------------------------------------------------------
*/

const nombreCompleto = (
    persona: any
) => {

  if (!persona) {
    return 'Sin información'
  }

  const nombre = [
    persona.nombres,
    persona.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim()

  return nombre || 'Sin información'

}

/*
|--------------------------------------------------------------------------
| CANTIDAD DE ARTÍCULOS
|--------------------------------------------------------------------------
*/

const cantidadArticulos = (
    orden: any
) => {

  const detalles =
      orden.venta
          ?.facturas_contados
      ?? []

  return detalles.reduce(
      (
          total: number,
          detalle: any
      ) => {

        return total +
            Number(
                detalle.cantidad || 0
            )

      },
      0
  )

}

/*
|--------------------------------------------------------------------------
| FECHA PROGRAMADA
|--------------------------------------------------------------------------
*/

const formatFechaProgramada = (
    fecha: string | null | undefined
) => {

  if (!fecha) {
    return 'Sin fecha programada'
  }

  /*
   * Laravel:
   *
   * 2026-09-23
   *
   * Construimos Date manualmente para evitar que
   * JavaScript lo interprete como UTC.
   */

  const soloFecha =
      String(fecha)
          .substring(0, 10)

  const partes =
      soloFecha.split('-')

  if (partes.length !== 3) {
    return fecha
  }

  const year =
      Number(partes[0])

  const month =
      Number(partes[1]) - 1

  const day =
      Number(partes[2])

  const date =
      new Date(
          year,
          month,
          day
      )

  return new Intl.DateTimeFormat(
      'es-HN',
      {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
  ).format(date)

}

</script>

<style scoped>

/* ============================================================
   COLUMN
============================================================ */

.board-column {
  height: 100%;
  min-height: 570px;
  background: #f6f7f9;
  border: 1px solid #e3e7eb;
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* ============================================================
   HEADER
============================================================ */

.column-header {
  min-height: 82px;
  padding: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #ffffff;
  border-bottom: 1px solid #e5e8ec;
  flex-shrink: 0;
}

.column-header-left {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.column-icon {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  border-radius: 10px;
  background: #eaf2fb;
  color: #145b98;
  display: flex;
  align-items: center;
  justify-content: center;
}

.column-title {
  font-size: 13px;
  line-height: 1.25;
  font-weight: 750;
  color: #27313d;
}

.column-subtitle {
  font-size: 11px;
  color: #87919c;
  margin-top: 3px;
}

.column-actions {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}

.counter {
  min-width: 25px;
  height: 25px;
  padding: 0 7px;
  border-radius: 20px;
  background: #e9edf2;
  color: #53606c;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ============================================================
   SEARCH
============================================================ */

.search-container {
  padding: 10px;
  background: #ffffff;
  border-bottom: 1px solid #e5e8ec;
  flex-shrink: 0;
}

.search-container :deep(.v-field) {
  border-radius: 9px;
  font-size: 12px;
}

.search-container :deep(.v-field__input) {
  min-height: 36px;
  padding-top: 6px;
  padding-bottom: 6px;
}

/* ============================================================
   CONTENT
============================================================ */

.column-content {
  padding: 11px;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  max-height: calc(100vh - 370px);
  min-height: 300px;
}

.column-content::-webkit-scrollbar {
  width: 6px;
}

.column-content::-webkit-scrollbar-track {
  background: transparent;
}

.column-content::-webkit-scrollbar-thumb {
  background: #a7adb3;
  border-radius: 20px;
}

.column-content::-webkit-scrollbar-thumb:hover {
  background: #858c93;
}

/* ============================================================
   ORDER CARD
============================================================ */

.order-card {
  position: relative;
  background: #ffffff;
  border: 1px solid #dde2e7;
  border-radius: 11px;
  padding: 14px;
  margin-bottom: 10px;
  cursor: pointer;
  transition:
      border-color .15s ease,
      box-shadow .15s ease,
      transform .15s ease;
}

.order-card:last-child {
  margin-bottom: 0;
}

.order-card:hover {
  border-color: #b9c8d8;
  box-shadow:
      0 3px 10px
      rgba(32, 53, 72, .07);
  transform: translateY(-1px);
}

.order-card-loading {
  opacity: .65;
  pointer-events: none;
}

/* ============================================================
   TOP
============================================================ */

.order-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.order-code {
  font-size: 13px;
  font-weight: 800;
  color: #27313d;
}

.order-arrow {
  width: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #747d85;
}

/* ============================================================
   PROGRAMADA
============================================================ */

.programada {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 4px;
  font-size: 10px;
  color: #1671b8;
  font-weight: 650;
}

/* ============================================================
   CLIENTE
============================================================ */

.cliente {
  margin-top: 13px;
  margin-bottom: 8px;
  font-size: 12px;
  line-height: 1.35;
  font-weight: 800;
  text-transform: uppercase;
  color: #34404c;
}

/* ============================================================
   INFORMATION
============================================================ */

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 6px;
  color: #687787;
  font-size: 10.5px;
  line-height: 1.45;
}

.info-row .v-icon {
  flex-shrink: 0;
  margin-top: 1px;
}

.info-label {
  color: #7c8791;
}

.conductor {
  color: #526373;
}

/* ============================================================
   DIVIDER
============================================================ */

.card-divider {
  height: 1px;
  background: #e8ebee;
  margin: 12px 0 10px;
}

/* ============================================================
   FOOTER
============================================================ */

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.articles-count {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #607080;
  font-size: 10px;
  font-weight: 650;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 7px;
  border-radius: 20px;
  background: #edf5fc;
  color: #1767a5;
  font-size: 9px;
  font-weight: 700;
}

/* ============================================================
   EMPTY / LOADING
============================================================ */

.empty-state,
.loading-state {
  min-height: 210px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 20px;
}

.empty-title {
  margin-top: 9px;
  font-size: 12px;
  font-weight: 650;
  color: #6e7984;
}

.empty-description {
  margin-top: 3px;
  font-size: 10px;
  color: #9ba3ab;
}

.loading-text {
  margin-top: 10px;
  font-size: 11px;
  color: #87919c;
}

/* ============================================================
   TABLET
============================================================ */

@media (max-width: 1279px) {

  .board-column {
    min-height: 450px;
  }

}

/* ============================================================
   MOBILE
============================================================ */

@media (max-width: 600px) {

  .board-column {
    min-height: auto;
  }

  .column-content {
    max-height: none;
    min-height: 250px;
  }

}

</style>
