<template>
  <div class="board-column">

    <!-- HEADER -->

    <div class="column-header">

      <div class="column-header-left">

        <div class="column-icon">
          <v-icon size="20">
            mdi-package-variant-closed
          </v-icon>
        </div>

        <div>

          <div class="column-title">
            Pendientes de asignación
          </div>

          <div class="column-subtitle">
            Órdenes nuevas
          </div>

        </div>

      </div>


      <div class="column-actions">

        <div class="counter">
          {{ ordenesFiltradas.length }}
        </div>

        <v-btn
            icon
            variant="text"
            size="small"
            :loading="loading"
            @click="$emit('refresh')"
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


    <!-- BUSCADOR -->

    <div class="search-container">

      <v-text-field
          v-model="buscar"
          density="compact"
          variant="outlined"
          hide-details
          clearable
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar orden, cliente, sucursal..."
      />

    </div>


    <!-- LOADING GENERAL -->

    <v-progress-linear
        v-if="loading"
        indeterminate
        height="2"
    />


    <!-- CONTENIDO -->

    <div class="column-content">

      <template v-if="ordenesFiltradas.length">

        <div
            v-for="orden in ordenesFiltradas"
            :key="orden.id"
            class="order-card"
            :class="{
              'order-card-loading':
                loadingOrden && ordenCargandoId === orden.id
            }"
            @click="seleccionarOrden(orden)"
        >

          <div class="order-top">

            <div>

              <div class="order-code">
                {{ orden.cod }}
              </div>

              <div class="order-date">
                {{ formatFecha(orden.created_at) }}
              </div>

            </div>


            <v-progress-circular
                v-if="
                  loadingOrden &&
                  ordenCargandoId === orden.id
                "
                indeterminate
                size="18"
                width="2"
                color="primary"
            />


            <v-icon
                v-else
                size="19"
                color="grey-darken-1"
            >
              mdi-chevron-right
            </v-icon>

          </div>


          <div class="order-client">
            {{ nombreCompleto(orden.venta?.cliente) }}
          </div>


          <div class="order-row">

            <v-icon size="15">
              mdi-store-outline
            </v-icon>

            <span>
              {{ orden.venta?.sucursal?.nombre || 'Sin sucursal' }}
            </span>

          </div>


          <div class="order-row">

            <v-icon size="15">
              mdi-account-outline
            </v-icon>

            <span>
              Vendedor:
              {{ nombreCompleto(orden.venta?.colaborador) }}
            </span>

          </div>


          <div class="articles-box">

            <div class="articles-title">

              <v-icon size="14">
                mdi-package-variant
              </v-icon>

              {{ cantidadArticulos(orden) }}

              {{
                cantidadArticulos(orden) === 1
                    ? 'artículo'
                    : 'artículos'
              }}

            </div>

          </div>

        </div>

      </template>


      <!-- VACÍO -->

      <div
          v-else-if="!loading"
          class="empty-state"
      >

        <v-icon
            size="34"
            color="grey-lighten-1"
        >
          {{
            buscar
                ? 'mdi-magnify'
                : 'mdi-check-circle-outline'
          }}
        </v-icon>

        <div class="empty-title">

          {{
            buscar
                ? 'Sin resultados'
                : 'Sin órdenes pendientes'
          }}

        </div>

        <div class="empty-description">

          {{
            buscar
                ? 'No encontramos órdenes con esa búsqueda.'
                : 'No hay órdenes esperando asignación.'
          }}

        </div>

      </div>

    </div>


    <!-- MODAL -->

    <OrdenEntregaModal
        v-model="modal"
        :orden="ordenSeleccionada"
        :loading="loadingOrden"
        @actualizado="ordenActualizada"
    />

  </div>
</template>


<script setup lang="ts">

import OrdenEntregaModal from './OrdenEntregaModal.vue'

import { LogisticaAdminService }
  from '~/services/logistica/logistica_admin.service'


/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const props = defineProps<{
  ordenes: any[]
  loading?: boolean
}>()


/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits([
  'refresh',
  'actualizado'
])


/*
|--------------------------------------------------------------------------
| SERVICE
|--------------------------------------------------------------------------
|
| El loading del SHOW lo manejaremos localmente en este componente.
|
*/

const {
  showOrdenEntrega
} = LogisticaAdminService()


/*
|--------------------------------------------------------------------------
| STATE
|--------------------------------------------------------------------------
*/

const buscar = ref('')

const modal = ref(false)

const ordenSeleccionada = ref<any>(null)

/*
 * Loading exclusivo para consultar el detalle de una orden.
 */
const loadingOrden = ref(false)

/*
 * Nos permite saber específicamente qué card está cargando.
 */
const ordenCargandoId = ref<number | null>(null)


/*
|--------------------------------------------------------------------------
| FILTRAR
|--------------------------------------------------------------------------
*/

const ordenesFiltradas = computed(() => {

  if (!buscar.value) {
    return props.ordenes ?? []
  }

  const texto = buscar.value
      .toLowerCase()
      .trim()


  return (props.ordenes ?? []).filter(
      (orden: any) => {

        const cliente = nombreCompleto(
            orden.venta?.cliente
        )

        const vendedor = nombreCompleto(
            orden.venta?.colaborador
        )

        const sucursal =
            orden.venta?.sucursal?.nombre ?? ''

        const codigo =
            orden.cod ?? ''


        return [
          codigo,
          cliente,
          vendedor,
          sucursal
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
| Al presionar una card:
|
| 1. Abrimos el modal.
| 2. Activamos loading.
| 3. Consultamos el SHOW.
| 4. Guardamos la orden completa.
| 5. El modal muestra la información.
|
*/

const seleccionarOrden = async (
    orden: any
) => {

  /*
   * Evitamos doble click mientras
   * una orden está cargando.
   */

  if (loadingOrden.value) {
    return
  }


  /*
   * Guardamos qué card se está cargando.
   */

  ordenCargandoId.value = orden.id


  /*
   * Limpiamos cualquier orden anterior.
   */

  ordenSeleccionada.value = null


  /*
   * Abrimos inmediatamente el modal.
   *
   * Mientras llega el SHOW,
   * OrdenEntregaModal mostrará el loading.
   */

  modal.value = true

  loadingOrden.value = true


  try {

    const detalle = await showOrdenEntrega(
        orden.id
    )


    /*
     * Si el backend no devuelve información,
     * cerramos el modal.
     */

    if (!detalle) {

      modal.value = false

      return

    }


    /*
     * Guardamos la orden completa.
     */

    ordenSeleccionada.value = detalle


  } catch (error) {

    console.error(
        'Error cargando orden de entrega:',
        error
    )


    /*
     * Si falla el SHOW no dejamos
     * el modal abierto vacío.
     */

    modal.value = false

    ordenSeleccionada.value = null


  } finally {

    loadingOrden.value = false

    ordenCargandoId.value = null

  }

}


/*
|--------------------------------------------------------------------------
| ORDEN ACTUALIZADA
|--------------------------------------------------------------------------
|
| El modal emite "actualizado" cuando posteriormente guardemos
| colaborador, fecha programada, etc.
|
*/

const ordenActualizada = () => {

  modal.value = false

  ordenSeleccionada.value = null

  /*
   * Avisamos al padre para volver
   * a consultar las órdenes pendientes.
   */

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
| CANTIDAD ARTÍCULOS
|--------------------------------------------------------------------------
|
| En la columna solamente mostramos el resumen.
|
| Aquí mantenemos length porque las órdenes pendientes que ya
| cargamos traen facturas_contados.
|
*/

const cantidadArticulos = (
    orden: any
) => {

  return orden
      ?.venta
      ?.facturas_contados
      ?.length ?? 0

}


/*
|--------------------------------------------------------------------------
| FORMATEAR FECHA
|--------------------------------------------------------------------------
*/

const formatFecha = (
    fecha: string
) => {

  if (!fecha) {
    return ''
  }


  const date = new Date(fecha)


  /*
   * Evitamos error si llega una fecha inválida.
   */

  if (Number.isNaN(date.getTime())) {
    return fecha
  }


  return new Intl.DateTimeFormat(
      'es-HN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      }
  ).format(date)

}

</script>


<style scoped>

/* ============================================================
   COLUMNA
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
  margin-top: 3px;

  font-size: 11px;

  color: #87919c;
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
   BUSCADOR
============================================================ */

.search-container {
  padding: 10px;

  background: #ffffff;

  border-bottom: 1px solid #e5e8ec;

  flex-shrink: 0;
}


.search-container :deep(.v-field) {
  border-radius: 8px;
}


.search-container :deep(.v-field__input) {
  min-height: 38px;

  font-size: 12px;
}


/* ============================================================
   CONTENIDO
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
   CARD
============================================================ */

.order-card {
  display: block;

  width: 100%;

  padding: 14px;

  margin-bottom: 10px;

  background: #ffffff;

  border: 1px solid #e1e5e9;
  border-radius: 10px;

  cursor: pointer;

  transition:
      border-color .15s ease,
      box-shadow .15s ease,
      transform .15s ease,
      opacity .15s ease;
}


.order-card:last-child {
  margin-bottom: 0;
}


.order-card:hover {
  border-color: #b9c4ce;

  box-shadow:
      0 3px 10px rgba(30, 45, 60, .06);

  transform: translateY(-1px);
}


.order-card-loading {
  pointer-events: none;
  opacity: .65;
}


/* ============================================================
   CABECERA CARD
============================================================ */

.order-top {
  display: flex;

  justify-content: space-between;
  align-items: flex-start;

  gap: 10px;
}


.order-code {
  font-size: 13px;

  font-weight: 750;

  line-height: 1.3;

  color: #24303b;
}


.order-date {
  margin-top: 3px;

  font-size: 10px;

  line-height: 1.3;

  color: #939ca5;
}


/* ============================================================
   CLIENTE
============================================================ */

.order-client {
  margin-top: 13px;

  font-size: 13px;

  line-height: 1.35;

  font-weight: 650;

  color: #34404b;

  word-break: break-word;
}


/* ============================================================
   INFORMACIÓN
============================================================ */

.order-row {
  display: flex;

  align-items: flex-start;

  gap: 6px;

  margin-top: 6px;

  font-size: 11px;

  line-height: 1.4;

  color: #687581;
}


.order-row .v-icon {
  margin-top: 1px;

  flex-shrink: 0;
}


/* ============================================================
   ARTÍCULOS
============================================================ */

.articles-box {
  margin-top: 12px;

  padding-top: 10px;

  border-top: 1px solid #edf0f2;
}


.articles-title {
  display: flex;

  align-items: center;

  gap: 5px;

  font-size: 10px;

  line-height: 1.3;

  font-weight: 650;

  color: #64717d;
}


/* ============================================================
   EMPTY
============================================================ */

.empty-state {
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


/* ============================================================
   TABLET
============================================================ */

@media (max-width: 1279px) {

  .board-column {
    min-height: 450px;
  }


  .column-content {
    max-height: 550px;
  }

}


/* ============================================================
   MOBILE
============================================================ */

@media (max-width: 600px) {

  .board-column {
    min-height: auto;
  }


  .column-header {
    padding: 13px;
  }


  .column-icon {
    width: 36px;
    height: 36px;

    flex-basis: 36px;
  }


  .column-title {
    font-size: 12px;
  }


  .column-subtitle {
    font-size: 10px;
  }


  .search-container {
    padding: 9px;
  }


  .column-content {
    max-height: none;

    min-height: 250px;

    padding: 9px;
  }


  .order-card {
    padding: 13px;
  }


  .order-code {
    font-size: 12px;
  }


  .order-client {
    font-size: 12px;
  }


  .order-row {
    font-size: 10.5px;
  }

}

</style>
