<script setup lang="ts">
import {
  ref,
  onMounted
} from 'vue'

import OrdenesEntregadasColumn
  from '~/components/logistica/user/OrdenesEntregadasColumn.vue'

import OrdenEntregadaModal
  from '~/components/logistica/user/OrdenEntregadaModal.vue'

import OrdenesSinColoniaColumn
  from '~/components/logistica/user/OrdenesSinColoniaColumn.vue'

import OrdenDireccionModal
  from '~/components/logistica/user/OrdenDireccionModal.vue'

import OrdenesListasColumn
  from '~/components/logistica/user/OrdenesListasColumn.vue'

import OrdenListaModal
  from '~/components/logistica/user/OrdenListaModal.vue'

import OrdenesEnRutaColumn
  from '~/components/logistica/user/OrdenesEnRutaColumn.vue'

import OrdenEnRutaModal
  from '~/components/logistica/user/OrdenEnRutaModal.vue'

import { LogisticaUserService }
  from '~/services/logistica/logistica_user.service'

definePageMeta({
  layout: 'logistica-user'
})

/*
|--------------------------------------------------------------------------
| TYPES
|--------------------------------------------------------------------------
*/

interface DireccionCliente {
  id: number
  cliente_id: number
  colonia_id: number | null
  detalle: string | null

  lat: string | number | null
  lon: string | number | null

  colonia: {
    id: number
    nombre: string
  } | null

  ciudad: {
    id: number
    nombre: string
  } | null

  municipio: {
    id: number
    nombre: string
  } | null

  departamento: {
    id: number
    nombre: string
  } | null

  localidad: string
  texto: string
}

/*
|--------------------------------------------------------------------------
| SERVICE - LOGÍSTICA
|--------------------------------------------------------------------------
*/

const {
  loading,
  sucursal,

  ordenesSinColonia,
  ordenesListas,
  ordenesEnRuta,
  ordenesEntregadas,

  totalSinColonia,
  totalListas,
  totalEnRuta,
  totalEntregadas,

  index
} = LogisticaUserService()

/*
|--------------------------------------------------------------------------
| TABS
|--------------------------------------------------------------------------
*/

const tab = ref('entregas')

/*
|--------------------------------------------------------------------------
| MODAL - PENDIENTES DE UBICACIÓN
|--------------------------------------------------------------------------
*/

const modalDireccion = ref(false)

const ordenSeleccionada =
    ref<any>(null)

const direccionesCliente =
    ref<DireccionCliente[]>([])

/*
|--------------------------------------------------------------------------
| SELECCIONAR PENDIENTE
|--------------------------------------------------------------------------
*/

const seleccionarOrdenSinColonia = (
    orden: any,
    direcciones: DireccionCliente[]
) => {

  ordenSeleccionada.value =
      orden

  direccionesCliente.value =
      Array.isArray(direcciones)
          ? direcciones
          : []

  modalDireccion.value = true
}

/*
|--------------------------------------------------------------------------
| DIRECCIÓN ACTUALIZADA
|--------------------------------------------------------------------------
*/

const direccionActualizada =
    async () => {

      modalDireccion.value = false

      ordenSeleccionada.value =
          null

      direccionesCliente.value = []

      await index()
    }

/*
|--------------------------------------------------------------------------
| MODAL - LISTAS PARA ENTREGAR
|--------------------------------------------------------------------------
*/

const modalLista = ref(false)

const ordenListaSeleccionada =
    ref<any>(null)

const direccionesClienteLista =
    ref<DireccionCliente[]>([])

/*
|--------------------------------------------------------------------------
| SELECCIONAR ORDEN LISTA
|--------------------------------------------------------------------------
*/

const seleccionarOrdenLista = (
    orden: any,
    direcciones: DireccionCliente[]
) => {

  ordenListaSeleccionada.value =
      orden

  direccionesClienteLista.value =
      Array.isArray(direcciones)
          ? direcciones
          : []

  modalLista.value = true
}

/*
|--------------------------------------------------------------------------
| ORDEN LISTA ACTUALIZADA
|--------------------------------------------------------------------------
*/

const ordenListaActualizada =
    async () => {

      modalLista.value = false

      ordenListaSeleccionada.value =
          null

      direccionesClienteLista.value = []

      await index()
    }

/*
|--------------------------------------------------------------------------
| MODAL - EN RUTA
|--------------------------------------------------------------------------
*/

const modalEnRuta = ref(false)

const ordenEnRutaSeleccionada =
    ref<any>(null)

const seleccionarOrdenEnRuta = (
    orden: any
) => {

  ordenEnRutaSeleccionada.value =
      orden

  modalEnRuta.value = true
}

/*
|--------------------------------------------------------------------------
| MODAL - ENTREGADA
|--------------------------------------------------------------------------
*/

const modalEntregada =
    ref(false)

const ordenEntregadaSeleccionada =
    ref<any>(null)

const seleccionarOrdenEntregada = (
    orden: any
) => {

  ordenEntregadaSeleccionada.value =
      orden

  modalEntregada.value = true
}

/*
|--------------------------------------------------------------------------
| ORDEN ENTREGADA ACTUALIZADA
|--------------------------------------------------------------------------
*/

const ordenEntregadaActualizada =
    async () => {

      modalEntregada.value = false

      ordenEntregadaSeleccionada.value =
          null

      await index()
    }

/*
|--------------------------------------------------------------------------
| ACTUALIZAR
|--------------------------------------------------------------------------
*/

const actualizar = async () => {

  await index()
}

/*
|--------------------------------------------------------------------------
| INIT
|--------------------------------------------------------------------------
*/

onMounted(async () => {

  await index()
})
</script>

<template>

  <div class="logistica-user-page">

    <!-- =========================================================
         HEADER
    ========================================================== -->

    <div class="page-header">

      <div>

        <div class="page-eyebrow">
          LOGÍSTICA
        </div>

        <h1 class="page-title">
          Gestión de logística
        </h1>

        <div class="page-subtitle">
          {{
            sucursal?.nombre ||
            'Cargando sucursal...'
          }}
        </div>

      </div>

      <v-btn
          variant="outlined"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="actualizar"
      >
        Actualizar
      </v-btn>

    </div>

    <!-- =========================================================
         TABS
    ========================================================== -->

    <div class="main-tabs">

      <v-tabs
          v-model="tab"
          color="primary"
      >

        <v-tab value="entregas">

          <v-icon
              icon="mdi-truck-delivery-outline"
              class="mr-2"
          />

          Entregas

        </v-tab>

        <v-tab value="traslados">

          <v-icon
              icon="mdi-swap-horizontal"
              class="mr-2"
          />

          Traslados

        </v-tab>

      </v-tabs>

    </div>

    <!-- =========================================================
         CONTENIDO
    ========================================================== -->

    <v-window v-model="tab">

      <!-- =======================================================
           ENTREGAS
      ======================================================== -->

      <v-window-item value="entregas">

        <div class="columns-grid">

          <!-- ===================================================
               PENDIENTES DE UBICACIÓN
          ==================================================== -->

          <div class="logistica-column">

            <div class="column-header">

              <div>

                <div class="column-title">
                  Pendientes de ubicación
                </div>

                <div class="column-subtitle">
                  Falta asignar ubicación
                </div>

              </div>

              <div class="column-count">
                {{ totalSinColonia }}
              </div>

            </div>

            <div class="column-content">

              <OrdenesSinColoniaColumn
                  :ordenes="ordenesSinColonia"
                  :loading="loading"
                  @seleccionar="
                    seleccionarOrdenSinColonia
                  "
              />

            </div>

          </div>

          <!-- ===================================================
               LISTAS PARA ENTREGAR
          ==================================================== -->

          <div class="logistica-column">

            <div class="column-header">

              <div>

                <div class="column-title">
                  Listas para entregar
                </div>

                <div class="column-subtitle">
                  Destino asignado
                </div>

              </div>

              <div class="column-count">
                {{ totalListas }}
              </div>

            </div>

            <div class="column-content">

              <OrdenesListasColumn
                  :ordenes="ordenesListas"
                  :loading="loading"
                  @seleccionar="
                    seleccionarOrdenLista
                  "
              />

            </div>

          </div>

          <!-- ===================================================
               EN RUTA
          ==================================================== -->

          <div class="logistica-column">

            <div class="column-header">

              <div>

                <div class="column-title">
                  En ruta
                </div>

                <div class="column-subtitle">
                  Entregas en proceso
                </div>

              </div>

              <div class="column-count">
                {{ totalEnRuta }}
              </div>

            </div>

            <div class="column-content">

              <OrdenesEnRutaColumn
                  :ordenes="ordenesEnRuta"
                  :loading="loading"
                  @seleccionar="
                    seleccionarOrdenEnRuta
                  "
              />

            </div>

          </div>

          <!-- ===================================================
               ENTREGADAS
          ==================================================== -->

          <div class="logistica-column">

            <div class="column-header">

              <div>

                <div class="column-title">
                  Entregadas
                </div>

                <div class="column-subtitle">
                  Entregas finalizadas
                </div>

              </div>

              <div class="column-count">
                {{ totalEntregadas }}
              </div>

            </div>

            <div class="column-content">

              <OrdenesEntregadasColumn
                  :ordenes="ordenesEntregadas"
                  :loading="loading"
                  @seleccionar="
                    seleccionarOrdenEntregada
                  "
              />

            </div>

          </div>

        </div>

      </v-window-item>

      <!-- =======================================================
           TRASLADOS
      ======================================================== -->

      <v-window-item value="traslados">

        <div
            class="
              columns-grid
              traslados-grid
            "
        >

          <!-- ===================================================
               PENDIENTES
          ==================================================== -->

          <div class="logistica-column">

            <div class="column-header">

              <div>

                <div class="column-title">
                  Traslados pendientes
                </div>

                <div class="column-subtitle">
                  Pendientes de salida
                </div>

              </div>

              <div class="column-count">
                0
              </div>

            </div>

            <div class="column-content">
            </div>

          </div>

          <!-- ===================================================
               EN PROCESO
          ==================================================== -->

          <div class="logistica-column">

            <div class="column-header">

              <div>

                <div class="column-title">
                  Traslados en proceso
                </div>

                <div class="column-subtitle">
                  Mercancía en tránsito
                </div>

              </div>

              <div class="column-count">
                0
              </div>

            </div>

            <div class="column-content">
            </div>

          </div>

          <!-- ===================================================
               TERMINADOS
          ==================================================== -->

          <div class="logistica-column">

            <div class="column-header">

              <div>

                <div class="column-title">
                  Traslados terminados
                </div>

                <div class="column-subtitle">
                  Traslados recibidos
                </div>

              </div>

              <div class="column-count">
                0
              </div>

            </div>

            <div class="column-content">
            </div>

          </div>

        </div>

      </v-window-item>

    </v-window>

    <!-- =========================================================
         MODAL - ASIGNAR DIRECCIÓN
    ========================================================== -->

    <OrdenDireccionModal
        v-model="modalDireccion"
        :orden="ordenSeleccionada"
        :direcciones-cliente="
          direccionesCliente
        "
        @actualizado="
          direccionActualizada
        "
    />

    <!-- =========================================================
         MODAL - ORDEN LISTA
    ========================================================== -->

    <OrdenListaModal
        v-model="modalLista"
        :orden="ordenListaSeleccionada"
        :direcciones-cliente="
          direccionesClienteLista
        "
        @actualizado="
          ordenListaActualizada
        "
    />

    <!-- =========================================================
         MODAL - ORDEN EN RUTA
    ========================================================== -->

    <OrdenEnRutaModal
        v-model="modalEnRuta"
        :orden="
          ordenEnRutaSeleccionada
        "
    />

    <!-- =========================================================
         MODAL - ORDEN ENTREGADA
    ========================================================== -->

    <OrdenEntregadaModal
        v-model="modalEntregada"
        :orden="
          ordenEntregadaSeleccionada
        "
        @actualizado="
          ordenEntregadaActualizada
        "
    />

  </div>

</template>

<style scoped>

.logistica-user-page {
  width: 100%;
  max-width: 1720px;
  margin: 0 auto;
  padding: 42px 32px;
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 28px;
}

.page-eyebrow {
  color: #1565a8;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 1.3px;
  margin-bottom: 6px;
}

.page-title {
  margin: 0;
  color: #273341;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
}

.page-subtitle {
  color: #8190a0;
  font-size: 15px;
  margin-top: 8px;
}

.main-tabs {
  border: 1px solid #dfe5eb;
  border-radius: 12px 12px 0 0;
  background: #ffffff;
}

.columns-grid {
  display: grid;
  grid-template-columns:
      repeat(
        4,
        minmax(300px, 1fr)
      );
  gap: 18px;
  padding-top: 20px;
}

.traslados-grid {
  grid-template-columns:
      repeat(
        3,
        minmax(320px, 1fr)
      );
}

.logistica-column {
  min-height: 650px;
  border: 1px solid #dfe5eb;
  border-radius: 14px;
  background: #f7f9fb;
  overflow: hidden;
}

.column-header {
  min-height: 94px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: #ffffff;
  border-bottom: 1px solid #dfe5eb;
}

.column-title {
  color: #273341;
  font-size: 16px;
  font-weight: 700;
}

.column-subtitle {
  color: #8b98a7;
  font-size: 13px;
  margin-top: 3px;
}

.column-count {
  min-width: 36px;
  height: 36px;
  padding: 0 10px;
  border-radius: 18px;
  background: #edf1f5;
  color: #607080;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
}

.column-content {
  padding: 14px;
}

@media (max-width: 1400px) {

  .columns-grid {
    grid-template-columns:
        repeat(
          2,
          minmax(300px, 1fr)
        );
  }

  .traslados-grid {
    grid-template-columns:
        repeat(
          2,
          minmax(300px, 1fr)
        );
  }
}

@media (max-width: 800px) {

  .logistica-user-page {
    padding: 24px 16px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .columns-grid,
  .traslados-grid {
    grid-template-columns: 1fr;
  }
}

</style>
