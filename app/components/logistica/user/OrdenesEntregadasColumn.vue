<script setup lang="ts">
import {
  computed
} from 'vue'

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
      e: 'seleccionar',
      orden: any
  ): void
}>()

/*
|--------------------------------------------------------------------------
| ORDENES
|--------------------------------------------------------------------------
*/

const ordenesFiltradas = computed(() => {
  return Array.isArray(props.ordenes)
      ? props.ordenes
      : []
})

/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

const nombreCliente = (
    orden: any
) => {

  const cliente =
      orden?.venta?.cliente

  if (!cliente) {
    return 'Cliente no disponible'
  }

  return [
    cliente?.nombres,
    cliente?.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim()
}

const nombreColaborador = (
    orden: any
) => {

  const colaborador =
      orden?.colaborador

  if (!colaborador) {
    return 'Sin colaborador'
  }

  return [
    colaborador?.nombres,
    colaborador?.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim()
}

const fechaEntrega = (
    orden: any
) => {

  if (!orden?.entregado_at) {
    return 'Sin fecha'
  }

  try {

    return new Date(
        orden.entregado_at
    ).toLocaleString()

  } catch {

    return orden.entregado_at
  }
}

const estadoDocumento = (
    orden: any
) => {

  if (orden?.entregada_at) {
    return {
      texto: 'Recepción confirmada',
      color: 'success',
      icono: 'mdi-check-circle-outline'
    }
  }

  return {
    texto: 'Pendiente de documento',
    color: 'warning',
    icono: 'mdi-file-clock-outline'
  }
}

/*
|--------------------------------------------------------------------------
| SELECCIONAR
|--------------------------------------------------------------------------
*/

const seleccionar = (
    orden: any
) => {

  emit(
      'seleccionar',
      orden
  )
}
</script>

<template>

  <div class="ordenes-entregadas">

    <!-- =========================================================
         LOADING
    ========================================================== -->

    <div
        v-if="loading"
        class="loading-container"
    >

      <v-progress-circular
          indeterminate
          color="primary"
          size="28"
      />

      <span>
        Cargando entregas...
      </span>

    </div>

    <!-- =========================================================
         VACÍO
    ========================================================== -->

    <div
        v-else-if="
          ordenesFiltradas.length === 0
        "
        class="empty-state"
    >

      <v-icon
          icon="mdi-package-check"
          size="34"
          color="grey-lighten-1"
      />

      <div class="empty-title">
        Sin entregas
      </div>

      <div class="empty-text">
        No hay entregas finalizadas.
      </div>

    </div>

    <!-- =========================================================
         ORDENES
    ========================================================== -->

    <div
        v-else
        class="ordenes-list"
    >

      <div
          v-for="orden in ordenesFiltradas"
          :key="orden.id"
          class="orden-card"
          @click="seleccionar(orden)"
      >

        <!-- HEADER -->

        <div class="orden-header">

          <div>

            <div class="orden-code">
              {{
                orden?.cod ||
                `Orden #${orden.id}`
              }}
            </div>

            <div class="orden-date">
              Entregada:
              {{ fechaEntrega(orden) }}
            </div>

          </div>

          <v-icon
              icon="mdi-chevron-right"
              size="22"
              color="grey-darken-1"
          />

        </div>

        <!-- CLIENTE -->

        <div class="orden-section">

          <div class="section-label">
            CLIENTE
          </div>

          <div class="section-value">
            {{ nombreCliente(orden) }}
          </div>

        </div>

        <!-- DELIVERY -->

        <div class="orden-section">

          <div class="section-label">
            DELIVERY
          </div>

          <div class="section-value">
            {{ nombreColaborador(orden) }}
          </div>

        </div>

        <!-- ESTADO DOCUMENTO -->

        <div class="estado-container">

          <v-chip
              :color="
                estadoDocumento(orden).color
              "
              :prepend-icon="
                estadoDocumento(orden).icono
              "
              variant="tonal"
              size="small"
          >
            {{
              estadoDocumento(orden).texto
            }}
          </v-chip>

        </div>

      </div>

    </div>

  </div>

</template>

<style scoped>

.ordenes-entregadas {
  width: 100%;
}

.loading-container {
  min-height: 140px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #8190a0;
  font-size: 13px;
}

.empty-state {
  min-height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
}

.empty-title {
  margin-top: 10px;
  color: #4d5966;
  font-size: 14px;
  font-weight: 700;
}

.empty-text {
  margin-top: 4px;
  color: #98a3ae;
  font-size: 12px;
}

.ordenes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.orden-card {
  background: #ffffff;
  border: 1px solid #dfe5eb;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease,
      transform 0.15s ease;
}

.orden-card:hover {
  border-color: #b9c5d0;
  box-shadow:
      0 4px 14px
      rgba(0, 0, 0, 0.06);
  transform: translateY(-1px);
}

.orden-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.orden-code {
  color: #273341;
  font-size: 15px;
  font-weight: 800;
}

.orden-date {
  margin-top: 4px;
  color: #8b98a7;
  font-size: 12px;
}

.orden-section {
  margin-top: 14px;
}

.section-label {
  color: #98a3ae;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.7px;
}

.section-value {
  margin-top: 3px;
  color: #3d4854;
  font-size: 13px;
  font-weight: 600;
}

.estado-container {
  margin-top: 15px;
  padding-top: 13px;
  border-top: 1px solid #edf0f3;
}

</style>
