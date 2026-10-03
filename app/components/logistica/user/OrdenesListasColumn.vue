<script setup lang="ts">
import {
  computed,
  ref
} from 'vue'

const props = defineProps<{
  ordenes: any[]
  loading?: boolean
}>()

const emit = defineEmits<{
  (
      e: 'seleccionar',
      orden: any,
      direcciones: any[]
  ): void
}>()

const { $api } = useNuxtApp()

const search = ref('')

const ordenCargando =
    ref<number | null>(null)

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
      .trim()
}

const formatFecha = (
    fecha: string | null
) => {

  if (!fecha) {
    return '---'
  }

  const partes =
      String(fecha)
          .substring(0, 10)
          .split('-')

  if (partes.length !== 3) {
    return fecha
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

const cantidadArticulos = (
    orden: any
) => {

  return (
      orden?.venta?.facturas_contados ?? []
  ).reduce(
      (
          total: number,
          item: any
      ) =>
          total +
          Number(
              item?.cantidad || 0
          ),
      0
  )
}

const nombreDireccion = (
    orden: any
) => {

  const colonia =
      orden?.colonia

  if (!colonia) {
    return 'Sin dirección'
  }

  return [
    colonia?.nombre,
    colonia?.ciudade?.nombres,
    colonia?.ciudade
        ?.municipio?.nombre,
    colonia?.ciudade
        ?.municipio
        ?.departamento?.nombre
  ]
      .filter(Boolean)
      .join(' - ')
}

const ordenesFiltradas =
    computed(() => {

      const texto =
          search.value
              .trim()
              .toLowerCase()

      if (!texto) {
        return props.ordenes || []
      }

      return (
          props.ordenes || []
      ).filter(
          (orden: any) => {

            const cliente =
                nombreCompleto(
                    orden?.venta?.cliente
                ).toLowerCase()

            const codigo =
                String(
                    orden?.cod || ''
                ).toLowerCase()

            const direccion =
                nombreDireccion(
                    orden
                ).toLowerCase()

            return (
                codigo.includes(texto) ||
                cliente.includes(texto) ||
                direccion.includes(texto)
            )
          }
      )
    })

/*
|--------------------------------------------------------------------------
| SELECCIONAR ORDEN
|--------------------------------------------------------------------------
|
| Solamente hacemos lo necesario:
|
| 1. Recibimos la orden que ya existe.
| 2. Consultamos las direcciones del cliente.
| 3. Emitimos la MISMA orden + las direcciones.
|
|--------------------------------------------------------------------------
*/

const seleccionarOrden = async (
    orden: any
) => {

  if (!orden?.id) {
    return
  }

  ordenCargando.value =
      Number(orden.id)

  try {

    const { data } =
        await $api.get(
            `logistica/user/ordenes-entrega/${orden.id}/direcciones-cliente`
        )

    const direcciones =
        Array.isArray(data?.data)
            ? data.data
            : []

    emit(
        'seleccionar',
        orden,
        direcciones
    )

  } catch (error) {

    console.error(
        'Error cargando direcciones:',
        error
    )

    /*
    |--------------------------------------------------------------------------
    | SI FALLA LA CONSULTA
    |--------------------------------------------------------------------------
    |
    | Aun así abrimos el modal.
    |
    */

    emit(
        'seleccionar',
        orden,
        []
    )

  } finally {

    ordenCargando.value = null
  }
}
</script>

<template>

  <div class="column-wrapper">

    <v-text-field
        v-model="search"
        placeholder="Buscar orden, cliente..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        hide-details
        clearable
        class="search-field"
    />

    <div
        v-if="loading"
        class="loading-box"
    >

      <v-progress-circular
          indeterminate
          color="primary"
          size="26"
      />

    </div>

    <div
        v-else-if="
          !ordenesFiltradas.length
        "
        class="empty-box"
    >

      <v-icon
          icon="mdi-truck-check-outline"
          size="30"
      />

      <div>
        No hay órdenes listas para entregar.
      </div>

    </div>

    <div
        v-else
        class="ordenes-list"
    >

      <div
          v-for="
            orden in ordenesFiltradas
          "
          :key="orden.id"
          class="orden-card"
          @click="
            seleccionarOrden(orden)
          "
      >

        <!-- CARGANDO DIRECCIONES -->

        <div
            v-if="
              ordenCargando ===
              Number(orden.id)
            "
            class="card-loading"
        >

          <v-progress-circular
              indeterminate
              color="primary"
              size="26"
          />

          <span>
            Cargando direcciones...
          </span>

        </div>

        <div class="card-top">

          <div class="codigo">
            {{ orden.cod }}
          </div>

          <v-icon
              icon="mdi-chevron-right"
              size="22"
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

        <div class="colaborador">

          <v-icon
              icon="mdi-account-outline"
              size="17"
          />

          {{
            nombreCompleto(
                orden?.colaborador
            )
          }}

        </div>

        <div class="divider" />

        <div class="direccion">

          <v-icon
              icon="mdi-map-marker-outline"
              size="18"
              color="primary"
          />

          <span>
            {{
              nombreDireccion(
                  orden
              )
            }}
          </span>

        </div>

        <div class="card-bottom">

          <div class="articulos">

            <v-icon
                icon="mdi-package-variant-closed"
                size="18"
            />

            {{
              cantidadArticulos(
                  orden
              )
            }}

            {{
              cantidadArticulos(
                  orden
              ) === 1
                  ? 'artículo'
                  : 'artículos'
            }}

          </div>

          <div class="status">

            <v-icon
                icon="mdi-check-circle-outline"
                size="16"
            />

            Lista

          </div>

        </div>

      </div>

    </div>

  </div>

</template>

<style scoped>
.column-wrapper {
  width: 100%;
}

.search-field {
  margin-bottom: 14px;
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
  transition: .15s ease;
  overflow: hidden;
}

.orden-card:hover {
  border-color: #b8c6d3;
  transform: translateY(-1px);
}

.card-loading {
  position: absolute;
  inset: 0;
  z-index: 10;
  background: rgba(255, 255, 255, .94);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #607080;
  font-size: 12px;
  font-weight: 700;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.codigo {
  color: #273341;
  font-size: 18px;
  font-weight: 800;
}

.fecha {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #1976d2;
  font-size: 12px;
  font-weight: 700;
  margin-top: 7px;
}

.cliente {
  color: #273341;
  font-size: 14px;
  font-weight: 800;
  margin-top: 14px;
}

.colaborador {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #748394;
  font-size: 12px;
  margin-top: 8px;
}

.divider {
  height: 1px;
  background: #e8edf1;
  margin: 14px 0;
}

.direccion {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: #607080;
  font-size: 11px;
  line-height: 1.4;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
}

.articulos {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #607080;
  font-size: 12px;
  font-weight: 700;
}

.status {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #edf7f0;
  color: #388e3c;
  border-radius: 14px;
  padding: 5px 9px;
  font-size: 11px;
  font-weight: 700;
}

.loading-box,
.empty-box {
  min-height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-box {
  flex-direction: column;
  gap: 8px;
  color: #8b98a7;
  font-size: 12px;
}
</style>
