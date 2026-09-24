<script setup lang="ts">

definePageMeta({
  layout: 'logistica-user'
})

import { ref, onMounted } from 'vue'

import { LogisticaUserService }
  from '~/services/logistica/logistica_user.service'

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

const tab = ref('entregas')

const actualizar = async () => {
  await index()
}

onMounted(async () => {
  await index()
})

</script>

<template>
  <div class="logistica-user-page">

    <div class="page-header">
      <div>
        <div class="page-eyebrow">
          LOGÍSTICA
        </div>

        <h1 class="page-title">
          Gestión de logística
        </h1>

        <div class="page-subtitle">
          {{ sucursal?.nombre || 'Cargando sucursal...' }}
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

    <v-window v-model="tab">

      <v-window-item value="entregas">

        <div class="columns-grid">

          <div class="logistica-column">
            <div class="column-header">
              <div>
                <div class="column-title">
                  Pendientes de ubicación
                </div>

                <div class="column-subtitle">
                  Falta asignar colonia
                </div>
              </div>

              <div class="column-count">
                {{ totalSinColonia }}
              </div>
            </div>

            <div class="column-content">
              <!--
                Aquí colocaremos:
                OrdenesSinColoniaColumn
              -->
            </div>
          </div>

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
              <!--
                Aquí colocaremos:
                OrdenesListasColumn
              -->
            </div>
          </div>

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
              <!--
                Aquí colocaremos:
                OrdenesEnRutaColumn
              -->
            </div>
          </div>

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
              <!--
                Aquí colocaremos:
                OrdenesEntregadasColumn
              -->
            </div>
          </div>

        </div>

      </v-window-item>

      <v-window-item value="traslados">

        <div class="columns-grid traslados-grid">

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
          </div>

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
          </div>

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
          </div>

        </div>

      </v-window-item>

    </v-window>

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
  grid-template-columns: repeat(4, minmax(300px, 1fr));
  gap: 18px;
  padding-top: 20px;
}

.traslados-grid {
  grid-template-columns: repeat(3, minmax(320px, 1fr));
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
    grid-template-columns: repeat(2, minmax(300px, 1fr));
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
