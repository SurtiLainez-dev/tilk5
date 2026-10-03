<script setup lang="ts">
import { computed, ref } from 'vue'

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

interface DireccionesResponse {
  ok: boolean

  cliente: {
    id: number | null
    nombre: string | null
  }

  total: number

  data: DireccionCliente[]
}

const props = withDefaults(
    defineProps<{
      ordenes: any[]
      loading?: boolean
    }>(),
    {
      ordenes: () => [],
      loading: false
    }
)

const emit = defineEmits<{
  (
      e: 'seleccionar',
      orden: any,
      direcciones: DireccionCliente[]
  ): void
}>()

const { $api } = useNuxtApp()

const buscar = ref('')

/*
|--------------------------------------------------------------------------
| CARGANDO DIRECCIONES
|--------------------------------------------------------------------------
*/

const ordenCargando = ref<number | null>(null)

/*
|--------------------------------------------------------------------------
| FILTRAR ÓRDENES
|--------------------------------------------------------------------------
*/

const ordenesFiltradas = computed(() => {
  const texto = buscar.value
      .trim()
      .toLowerCase()

  if (!texto) {
    return props.ordenes ?? []
  }

  return (props.ordenes ?? []).filter(
      (orden: any) => {
        const cliente =
            nombreCompleto(
                orden?.venta?.cliente
            )

        const colaborador =
            nombreCompleto(
                orden?.colaborador
            )

        const sucursal =
            orden?.venta?.sucursal?.nombre ?? ''

        const codigo =
            orden?.cod ?? ''

        return [
          codigo,
          cliente,
          colaborador,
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
| NOMBRE COMPLETO
|--------------------------------------------------------------------------
*/

const nombreCompleto = (
    persona: any
) => {
  if (!persona) {
    return 'Sin información'
  }

  return [
    persona.nombres,
    persona.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim() || 'Sin información'
}

/*
|--------------------------------------------------------------------------
| CANTIDAD DE ARTÍCULOS
|--------------------------------------------------------------------------
*/

const cantidadArticulos = (
    orden: any
) => {
  const articulos =
      orden?.venta?.facturas_contados ?? []

  return articulos.reduce(
      (
          total: number,
          articulo: any
      ) => {
        return total +
            Number(
                articulo?.cantidad ?? 0
            )
      },
      0
  )
}

/*
|--------------------------------------------------------------------------
| FECHA
|--------------------------------------------------------------------------
*/

const formatFecha = (
    fecha: string | null
) => {
  if (!fecha) {
    return 'Sin fecha'
  }

  const partes = String(fecha)
      .substring(0, 10)
      .split('-')

  if (partes.length !== 3) {
    return fecha
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

/*
|--------------------------------------------------------------------------
| ABRIR ORDEN
|--------------------------------------------------------------------------
|
| Al hacer clic:
|
| 1. Tomamos el ID de la orden.
| 2. Consultamos las direcciones del cliente.
| 3. Cuando termina la consulta, emitimos seleccionar.
| 4. El padre recibe:
|       - orden
|       - direcciones
|
|--------------------------------------------------------------------------
*/

const seleccionar = async (
    orden: any
) => {
  if (!orden?.id) {
    return
  }

  if (ordenCargando.value !== null) {
    return
  }

  ordenCargando.value = orden.id

  try {
    const response =
        await $api.get<DireccionesResponse>(
            `logistica/user/ordenes-entrega/${orden.id}/direcciones-cliente`
        )

    const direcciones =
        response.data?.data ?? []

    emit(
        'seleccionar',
        orden,
        direcciones
    )

  } catch (error: any) {
    console.error(
        'Error cargando direcciones del cliente:',
        error
    )

    /*
    |--------------------------------------------------------------------------
    | IMPORTANTE
    |--------------------------------------------------------------------------
    |
    | Si falla la consulta NO abrimos el modal.
    | Así evitamos trabajar con información incompleta.
    |
    */

  } finally {
    ordenCargando.value = null
  }
}
</script>

<template>
  <div class="ordenes-column">

    <!-- BUSCADOR -->

    <div class="search-container">
      <v-text-field
          v-model="buscar"
          placeholder="Buscar orden, cliente..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
      />
    </div>

    <!-- CARGANDO LISTADO -->

    <div
        v-if="loading"
        class="loading-container"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          size="32"
      />
    </div>

    <!-- SIN ÓRDENES -->

    <div
        v-else-if="!ordenesFiltradas.length"
        class="empty-container"
    >
      <v-icon
          icon="mdi-map-marker-off-outline"
          size="38"
          color="grey-lighten-1"
      />

      <div class="empty-title">
        Sin órdenes
      </div>

      <div class="empty-text">
        No hay órdenes pendientes de ubicación.
      </div>
    </div>

    <!-- LISTADO -->

    <div
        v-else
        class="ordenes-list"
    >
      <div
          v-for="orden in ordenesFiltradas"
          :key="orden.id"
          class="orden-card"
          :class="{
          'orden-card-loading':
            ordenCargando === orden.id
        }"
          @click="seleccionar(orden)"
      >

        <!-- OVERLAY CARGANDO DIRECCIONES -->

        <div
            v-if="ordenCargando === orden.id"
            class="card-loading"
        >
          <v-progress-circular
              indeterminate
              color="primary"
              size="28"
              width="3"
          />

          <span>
            Cargando direcciones...
          </span>
        </div>

        <!-- CONTENIDO -->

        <div
            :class="{
            'card-content-loading':
              ordenCargando === orden.id
          }"
        >

          <div class="orden-top">
            <div class="orden-codigo">
              {{ orden.cod }}
            </div>

            <v-icon
                icon="mdi-chevron-right"
                size="22"
                color="grey-darken-1"
            />
          </div>

          <div class="fecha">
            <v-icon
                icon="mdi-calendar-outline"
                size="17"
            />

            {{
              formatFecha(
                  orden.fecha_programada
              )
            }}
          </div>

          <div class="cliente">
            {{
              nombreCompleto(
                  orden?.venta?.cliente
              )
            }}
          </div>

          <div class="detalle">
            <v-icon
                icon="mdi-account-outline"
                size="18"
            />

            <span>
              {{
                nombreCompleto(
                    orden?.colaborador
                )
              }}
            </span>
          </div>

          <div class="divider" />

          <div class="orden-footer">

            <div class="articulos">
              <v-icon
                  icon="mdi-package-variant-closed"
                  size="18"
              />

              {{
                cantidadArticulos(orden)
              }}

              {{
                cantidadArticulos(orden) === 1
                    ? 'artículo'
                    : 'artículos'
              }}
            </div>

            <div class="estado">
              <v-icon
                  icon="mdi-map-marker-alert-outline"
                  size="16"
              />

              Falta ubicación
            </div>

          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ordenes-column {
  width: 100%;
}

.search-container {
  padding-bottom: 14px;
}

.ordenes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.orden-card {
  position: relative;
  background: #ffffff;
  border: 1px solid #dfe5eb;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  overflow: hidden;

  transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;
}

.orden-card:hover {
  border-color: #b8c6d3;

  box-shadow:
      0 3px 10px
      rgba(31, 45, 61, 0.06);
}

.orden-card-loading {
  cursor: wait;
}

.card-content-loading {
  opacity: 0.25;
}

.card-loading {
  position: absolute;
  inset: 0;
  z-index: 5;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  background:
      rgba(255, 255, 255, 0.82);

  color: #526170;

  font-size: 13px;
  font-weight: 700;
}

.orden-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.orden-codigo {
  color: #273341;
  font-size: 17px;
  font-weight: 800;
}

.fecha {
  display: flex;
  align-items: center;
  gap: 6px;

  color: #1976d2;

  font-size: 13px;
  font-weight: 700;

  margin-top: 6px;
}

.cliente {
  color: #273341;

  font-size: 15px;
  font-weight: 800;

  margin-top: 14px;

  line-height: 1.35;
}

.detalle {
  display: flex;
  align-items: center;
  gap: 7px;

  color: #718092;

  font-size: 13px;

  margin-top: 8px;
}

.divider {
  height: 1px;

  background: #e3e8ed;

  margin: 14px 0 12px;
}

.orden-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 10px;
}

.articulos {
  display: flex;
  align-items: center;
  gap: 6px;

  color: #607080;

  font-size: 13px;
  font-weight: 600;
}

.estado {
  display: flex;
  align-items: center;
  gap: 5px;

  background: #fff4e5;

  color: #a86500;

  padding: 5px 9px;

  border-radius: 15px;

  font-size: 12px;
  font-weight: 700;
}

.loading-container,
.empty-container {
  min-height: 300px;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;
}

.empty-title {
  color: #607080;

  font-size: 15px;
  font-weight: 700;

  margin-top: 10px;
}

.empty-text {
  color: #98a4b1;

  font-size: 13px;

  margin-top: 4px;
}
</style>
