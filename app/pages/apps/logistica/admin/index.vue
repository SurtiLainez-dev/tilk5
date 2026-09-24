<template>
  <div class="logistica-admin">

    <!-- ===================================================== -->
    <!-- ENCABEZADO -->
    <!-- ===================================================== -->

    <div class="page-header">

      <div>

        <div class="page-eyebrow">
          LOGÍSTICA ADMIN
        </div>

        <h1 class="page-title">
          Gestión de logística
        </h1>

        <div class="page-description">
          Administra entregas y traslados entre sucursales.
        </div>

      </div>


      <v-btn
          variant="outlined"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="actualizarTodo"
      >
        Actualizar
      </v-btn>

    </div>


    <!-- ===================================================== -->
    <!-- BOARD -->
    <!-- ===================================================== -->

    <v-row class="board-row">

      <!-- =================================================== -->
      <!-- COLUMNA 1: PENDIENTES DE ASIGNACIÓN -->
      <!-- =================================================== -->

      <v-col
          cols="12"
          md="6"
          xl="4"
      >

        <OrdenesPendientesColumn
            :ordenes="ordenesPendientes"
            :loading="loadingPendientes"
            @refresh="getOrdenesEntregaPendientes"
            @actualizado="index"
        />

      </v-col>


      <!-- =================================================== -->
      <!-- COLUMNA 2: PENDIENTES DE ENTREGAR -->
      <!-- =================================================== -->

      <v-col
          cols="12"
          md="6"
          xl="4"
      >

        <OrdenesPendientesEntregarColumn
            :ordenes="ordenesPendientesEntregar"
            :loading="loadingPendientesEntregar"
            @refresh="getOrdenesPendientesEntregar"
            @actualizado="index"
        />

      </v-col>


      <!-- =================================================== -->
      <!-- COLUMNA 3: TRASLADOS -->
      <!-- =================================================== -->

      <v-col
          cols="12"
          md="6"
          xl="4"
      >

        <div class="board-column">

          <div class="column-header">

            <div class="column-header-left">

              <div class="column-icon">

                <v-icon size="20">
                  mdi-swap-horizontal
                </v-icon>

              </div>

              <div>

                <div class="column-title">
                  Traslados
                </div>

                <div class="column-subtitle">
                  Pendientes de salida
                </div>

              </div>

            </div>


            <div class="column-actions">

              <div class="counter">
                0
              </div>

              <v-btn
                  icon
                  variant="text"
                  size="small"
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


          <!-- CONTENIDO -->

          <div class="column-content">

            <div class="empty-state">

              <v-icon
                  size="34"
                  color="grey-lighten-1"
              >
                mdi-swap-horizontal
              </v-icon>

              <div class="empty-title">
                Sin traslados
              </div>

              <div class="empty-description">
                No hay traslados pendientes.
              </div>

            </div>

          </div>

        </div>

      </v-col>


    </v-row>

  </div>
</template>


<script setup lang="ts">

import { onMounted } from 'vue'

import { LogisticaAdminService }
  from '~/services/logistica/logistica_admin.service'

import OrdenesPendientesColumn
  from '~/components/logistica/admin/OrdenesPendientesColumn.vue'

import OrdenesPendientesEntregarColumn
  from '~/components/logistica/admin/OrdenesPendientesEntregarColumn.vue'


/*
|--------------------------------------------------------------------------
| SERVICE
|--------------------------------------------------------------------------
*/

const {

  /*
   * GENERAL
   */
  loading,


  /*
   * COLUMNA 1
   * Pendientes de asignación
   */
  loadingPendientes,
  ordenesPendientes,
  getOrdenesEntregaPendientes,


  /*
   * COLUMNA 2
   * Pendientes de entregar
   */
  loadingPendientesEntregar,
  ordenesPendientesEntregar,
  getOrdenesPendientesEntregar,


  /*
   * CARGA GENERAL
   */
  index,

} = LogisticaAdminService()


/*
|--------------------------------------------------------------------------
| INIT
|--------------------------------------------------------------------------
*/

onMounted(async () => {

  await index()

})


/*
|--------------------------------------------------------------------------
| ACTUALIZAR TODO
|--------------------------------------------------------------------------
*/

const actualizarTodo = async () => {

  await index()

}

</script>


<style scoped>

/* ============================================================
   PAGE
============================================================ */

.logistica-admin {
  padding: 32px;

  max-width: 1900px;

  margin: 0 auto;
}


/* ============================================================
   HEADER
============================================================ */

.page-header {
  display: flex;

  justify-content: space-between;
  align-items: flex-end;

  gap: 20px;

  margin-bottom: 28px;
}


.page-eyebrow {
  color: #155a96;

  font-size: 12px;
  font-weight: 800;

  letter-spacing: .7px;

  margin-bottom: 6px;
}


.page-title {
  margin: 0;

  font-size: 28px;

  line-height: 1.2;

  color: #27313d;
}


.page-description {
  margin-top: 7px;

  color: #74808c;

  font-size: 14px;
}


/* ============================================================
   BOARD
============================================================ */

.board-row {
  align-items: stretch;
}


/* ============================================================
   COLUMNS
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
   COLUMN HEADER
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
   COLUMN CONTENT
============================================================ */

.column-content {
  padding: 11px;

  flex: 1;

  overflow-y: auto;

  overflow-x: hidden;

  max-height: calc(100vh - 310px);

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
   EMPTY STATE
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

}


/* ============================================================
   MOBILE
============================================================ */

@media (max-width: 600px) {

  .logistica-admin {
    padding: 15px;
  }


  .page-header {
    align-items: flex-start;

    flex-direction: column;
  }


  .page-title {
    font-size: 23px;
  }


  .page-description {
    font-size: 13px;
  }


  .page-header .v-btn {
    width: 100%;
  }


  .board-column {
    min-height: auto;
  }


  .column-content {
    max-height: none;

    min-height: 250px;
  }

}

</style>
