<template>
  <div class="driver-page">

    <!-- =========================================================
         HEADER
    ========================================================== -->

    <div class="page-header">

      <div>
        <h2 class="page-title">
          Logística Driver
        </h2>

        <div class="page-subtitle">
          Entregas y traslados asignados
        </div>
      </div>

      <v-btn
          icon="mdi-refresh"
          variant="tonal"
          color="primary"
          :loading="cargando"
          @click="actualizarTodo"
      />

    </div>


    <!-- =========================================================
         ERROR
    ========================================================== -->

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        closable
        class="mb-4"
    >
      {{ error }}
    </v-alert>


    <!-- =========================================================
         NAVEGACIÓN MÓVIL
    ========================================================== -->

    <div class="mobile-navigation">

      <v-btn-toggle
          v-model="seccionMovil"
          mandatory
          divided
          density="comfortable"
          class="mobile-toggle"
      >

        <v-btn value="entregas">

          <v-icon
              icon="mdi-truck-delivery-outline"
              class="mr-2"
          />

          Entregas

          <v-chip
              v-if="ordenes.length > 0"
              size="x-small"
              color="primary"
              class="ml-2"
          >
            {{ ordenes.length }}
          </v-chip>

        </v-btn>


        <v-btn value="traslados">

          <v-icon
              icon="mdi-swap-horizontal"
              class="mr-2"
          />

          Traslados

          <v-chip
              v-if="traslados.length > 0"
              size="x-small"
              color="purple"
              class="ml-2"
          >
            {{ traslados.length }}
          </v-chip>

        </v-btn>

      </v-btn-toggle>

    </div>


    <!-- =========================================================
         DESKTOP
    ========================================================== -->

    <div class="desktop-columns">

      <!-- =====================================================
           ÓRDENES DE ENTREGA
      ====================================================== -->

      <section class="driver-column">

        <div class="column-header">

          <div class="column-icon delivery-icon">

            <v-icon
                icon="mdi-truck-delivery-outline"
                size="21"
            />

          </div>

          <div class="column-title">

            <div class="text-body-2 font-weight-bold">
              Órdenes de entrega
            </div>

            <div class="text-caption text-medium-emphasis">

              {{ ordenes.length }}

              {{
                ordenes.length === 1
                    ? 'pendiente'
                    : 'pendientes'
              }}

            </div>

          </div>

        </div>


        <div class="column-body">

          <OrdenesEntregaLista
              :ordenes="ordenes"
              :cargando="cargando"
              @abrir="abrirOrden"
          />

        </div>

      </section>


      <!-- =====================================================
           TRASLADOS
      ====================================================== -->

      <section class="driver-column">

        <div class="column-header">

          <div class="column-icon transfer-icon">

            <v-icon
                icon="mdi-swap-horizontal"
                size="21"
            />

          </div>

          <div class="column-title">

            <div class="text-body-2 font-weight-bold">
              Traslados
            </div>

            <div class="text-caption text-medium-emphasis">
              Pendientes
            </div>

          </div>

        </div>


        <div class="column-body">

          <div class="empty-state">

            <v-icon
                icon="mdi-swap-horizontal"
                size="48"
                color="grey-lighten-1"
            />

            <div class="text-body-2 font-weight-medium mt-3">
              Traslados
            </div>

            <div class="text-caption text-medium-emphasis mt-1">
              Los traslados asignados aparecerán aquí.
            </div>

          </div>

        </div>

      </section>

    </div>


    <!-- =========================================================
         MOBILE
    ========================================================== -->

    <div class="mobile-content">

      <!-- ENTREGAS -->

      <div
          v-if="seccionMovil === 'entregas'"
      >

        <OrdenesEntregaLista
            :ordenes="ordenes"
            :cargando="cargando"
            @abrir="abrirOrden"
        />

      </div>


      <!-- TRASLADOS -->

      <div
          v-else
          class="empty-state mobile-empty"
      >

        <v-icon
            icon="mdi-swap-horizontal"
            size="48"
            color="grey-lighten-1"
        />

        <div class="text-body-2 font-weight-medium mt-3">
          Traslados
        </div>

        <div class="text-caption text-medium-emphasis mt-1">
          Los traslados asignados aparecerán aquí.
        </div>

      </div>

    </div>


    <!-- =========================================================
         MODAL ORDEN ENTREGA
    ========================================================== -->

    <OrdenEntregaModal
        v-model="modalOrden"
        :orden-id="ordenSeleccionadaId"
        @actualizada="ordenActualizada"
    />

  </div>
</template>


<script setup lang="ts">

import {
  onMounted,
  ref,
  watch
} from 'vue'

import OrdenesEntregaLista
  from '~/components/logistica/driver/OrdenesEntregaLista.vue'

import OrdenEntregaModal
  from '~/components/logistica/driver/OrdenEntregaModal.vue'

import type {
  DriverOrdenEntrega
} from '~/composables/logistica/useLogisticaDriver'

import {
  useLogisticaDriver
} from '~/composables/logistica/useLogisticaDriver'


/*
|--------------------------------------------------------------------------
| COMPOSABLE
|--------------------------------------------------------------------------
*/

const {
  ordenes,
  cargando,
  error,

  cargarOrdenes,
  refrescarOrden
} = useLogisticaDriver()


/*
|--------------------------------------------------------------------------
| TRASLADOS
|--------------------------------------------------------------------------
|
| Esto queda preparado.
| Después hacemos el composable de traslados.
|
*/

const traslados =
    ref<any[]>([])


/*
|--------------------------------------------------------------------------
| MOBILE
|--------------------------------------------------------------------------
*/

const seccionMovil =
    ref<'entregas' | 'traslados'>(
        'entregas'
    )


/*
|--------------------------------------------------------------------------
| MODAL ORDEN
|--------------------------------------------------------------------------
*/

const modalOrden =
    ref(false)

const ordenSeleccionadaId =
    ref<number | null>(
        null
    )


/*
|--------------------------------------------------------------------------
| ABRIR ORDEN
|--------------------------------------------------------------------------
*/

const abrirOrden = (
    orden: DriverOrdenEntrega
) => {

  /*
   * Guardamos únicamente el ID.
   *
   * El modal será responsable
   * de consultar la orden completa.
   */

  ordenSeleccionadaId.value =
      orden.id

  modalOrden.value =
      true
}


/*
|--------------------------------------------------------------------------
| CUANDO CIERRA EL MODAL
|--------------------------------------------------------------------------
*/

watch(
    modalOrden,
    value => {

      if (value) {
        return
      }

      ordenSeleccionadaId.value =
          null
    }
)


/*
|--------------------------------------------------------------------------
| ORDEN ACTUALIZADA
|--------------------------------------------------------------------------
|
| OrdenEntregaModal emitirá este evento cuando:
|
| - se termine de cargar evidencia
| - se comience una ruta
| - se registre llegada
| - se finalice una entrega
|
| Esto mantiene actualizado el listado principal.
|
*/

const ordenActualizada = async (
    ordenId: number
) => {

  try {

    await refrescarOrden(
        ordenId
    )

  } catch (e) {

    console.error(
        'Error refrescando orden:',
        e
    )
  }
}


/*
|--------------------------------------------------------------------------
| ACTUALIZAR TODO
|--------------------------------------------------------------------------
*/

const actualizarTodo = async () => {

  await cargarOrdenes()
}


/*
|--------------------------------------------------------------------------
| INIT
|--------------------------------------------------------------------------
*/

onMounted(async () => {

  await cargarOrdenes()
})

</script>


<style scoped>

.driver-page {
  width: 100%;
  padding: 18px;
}


/*
|--------------------------------------------------------------------------
| HEADER
|--------------------------------------------------------------------------
*/

.page-header {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 16px;

  margin-bottom: 16px;
}

.page-title {
  margin: 0;

  font-size: 20px;
  font-weight: 800;
}

.page-subtitle {
  margin-top: 3px;

  font-size: 12px;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.55
      );
}


/*
|--------------------------------------------------------------------------
| DESKTOP
|--------------------------------------------------------------------------
*/

.desktop-columns {
  display: grid;

  grid-template-columns:
      repeat(
          2,
          minmax(0, 1fr)
      );

  gap: 14px;
}

.driver-column {
  min-width: 0;

  overflow: hidden;

  border: 1px solid
  rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );

  border-radius: 13px;

  background:
      rgb(
          var(--v-theme-surface)
      );
}


/*
|--------------------------------------------------------------------------
| COLUMN HEADER
|--------------------------------------------------------------------------
*/

.column-header {
  min-height: 68px;

  display: flex;
  align-items: center;

  gap: 10px;

  padding: 12px 14px;

  border-bottom: 1px solid
  rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );
}

.column-icon {
  width: 38px;
  height: 38px;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 10px;
}

.delivery-icon {
  color: #1976d2;

  background:
      rgba(
          33,
          150,
          243,
          0.1
      );
}

.transfer-icon {
  color: #8e24aa;

  background:
      rgba(
          156,
          39,
          176,
          0.1
      );
}

.column-title {
  min-width: 0;
}

.column-body {
  min-height: 325px;
  padding: 12px;
}


/*
|--------------------------------------------------------------------------
| EMPTY
|--------------------------------------------------------------------------
*/

.empty-state {
  min-height: 260px;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  padding: 30px;

  text-align: center;
}


/*
|--------------------------------------------------------------------------
| MOBILE
|--------------------------------------------------------------------------
*/

.mobile-navigation,
.mobile-content {
  display: none;
}

.mobile-toggle {
  width: 100%;
}

.mobile-toggle :deep(.v-btn) {
  flex: 1;
}


/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 700px) {

  .driver-page {
    padding: 12px;
  }

  .page-header {
    margin-bottom: 12px;
  }

  .page-title {
    font-size: 18px;
  }

  /*
   * Ocultamos las columnas
   * de escritorio.
   */

  .desktop-columns {
    display: none;
  }

  /*
   * Mostramos navegación
   * móvil.
   */

  .mobile-navigation {
    display: block;
    margin-bottom: 12px;
  }

  .mobile-content {
    display: block;
  }

  .mobile-empty {
    min-height: 350px;
  }

}

</style>
