<template>
  <v-card class="cart-wrap rounded-xl" elevation="1">
    <v-card-title class="cart-header">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-cart-outline" size="32" />
        <div>
          <div class="text-subtitle-1 font-weight-bold">Carritos de compra</div>
          <div class="text-caption text-medium-emphasis">
            Historial de carritos del cliente
          </div>
        </div>
      </div>

      <v-chip variant="tonal" color="primary" size="large">
        {{ carritos.length }} carritos
      </v-chip>
    </v-card-title>

    <v-divider />

    <v-card-text class="cart-body">
      <div v-if="!carritos.length" class="empty-cart">
        <v-icon icon="mdi-cart-off" size="48" />
        <div class="mt-2 font-weight-medium">
          Este cliente no tiene carritos de compra.
        </div>
      </div>

      <div v-else class="cart-list">
        <div
            v-for="carrito in carritos"
            :key="carrito.id"
            class="cart-row"
            @click="seleccionarCarrito(carrito)"
        >
          <div class="cart-main">
            <div class="cart-icon">
              <v-icon icon="mdi-cart-outline" />
            </div>

            <div class="cart-info">
              <div class="cart-name d-flex align-center ga-2">
                <span>{{ carrito.nombre || 'Carrito sin nombre' }}</span>

                <v-btn
                    v-if="carrito.estado === 'ABIERTO'"
                    icon="mdi-pencil-outline"
                    size="x-small"
                    variant="text"
                    color="primary"
                    @click.stop="$emit('editar-nombre', carrito)"
                />
              </div>

              <div class="cart-sub">
                Creado el {{ formatFecha(carrito.created_at) }}
                <span v-if="carrito.user && carrito.user.usuario">
                  · por {{ carrito.user.usuario }}
                </span>
              </div>

              <div class="cart-tags">
                <v-chip
                    size="small"
                    :color="colorEstado(carrito.estado)"
                    variant="tonal"
                >
                  {{ carrito.estado }}
                </v-chip>

                <v-chip size="small" variant="tonal">
                  {{ carrito.cantidad_articulos || 0 }} artículos
                </v-chip>
              </div>
            </div>
          </div>

          <div class="cart-money">
            <div class="money-label">Total contado</div>
            <div class="money-value">
              L {{ money(carrito.total_neto) }}
            </div>

            <div
                v-if="Number(carrito.descuento || 0) > 0"
                class="money-discount"
            >
              Descuento: L {{ money(carrito.descuento) }}
            </div>
          </div>
        </div>
      </div>
    </v-card-text>

    <CarritoDetalleModal
        v-model="modalDetalle"
        :loading="loadingDetalle"
        :detalle="detalleCarrito"
        :slug-cliente="slugCliente"
        :perfil="perfil"
        @crear-precalificacion="abrirPrecalificacionDesdeCarrito"
    />

    <ClientePrecalificaciones
        ref="precalificacionRef"
        :cliente="perfil"
        origen="carrito"
        solo-modal
        :carrito-id="precalificacionData?.carrito_id"
        :monto-credito="precalificacionData?.monto_credito"
        :prima="precalificacionData?.prima"
        :modelo-articulo="precalificacionData?.modelo_articulo"
        :nombre-articulo="precalificacionData?.nombre_articulo"
        @actualizado="precalificacionActualizada"
    />
  </v-card>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { CarritoCompraService } from '~/services/ventas/carritocompra.service'
import { CarritoCompraType } from '@apptypes/api/cliente/CarritoCompraType'
import { ClienteType } from '@apptypes/api/cliente/ClienteType'
import CarritoDetalleModal from '~/components/tilk/ventas/carritos/CarritoDetalleModal.vue'
import ClientePrecalificaciones from '~/components/tilk/perfiles/ClientePrecalificaciones.vue'

const { getDetallesCarrito } = CarritoCompraService()

const props = defineProps<{
  carritos: any[]
  slugCliente: string
  perfil: ClienteType
}>()

const emit = defineEmits<{
  (e: 'ver-carrito', carrito: any): void
  (e: 'editar-nombre', carrito: any): void
  (e: 'actualizado'): void
}>()

const modalDetalle = ref(false)
const loadingDetalle = ref(false)
const detalleCarrito = ref<any>(null)

const precalificacionRef = ref<any>(null)
const precalificacionData = ref<any>(null)

function money(value: any) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatFecha(fecha: string | null) {
  if (!fecha) return 'Sin fecha'

  return new Date(fecha).toLocaleDateString('es-HN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function colorEstado(estado: string) {
  if (estado === 'ABIERTO') return 'success'
  if (estado === 'EN_SOLICITUD') return 'warning'
  if (estado === 'APROBADO') return 'primary'
  if (estado === 'RECHAZADO') return 'error'
  if (estado === 'CANCELADO') return 'grey'
  if (estado === 'CONVERTIDO_VENTA') return 'purple'

  return 'default'
}

const seleccionarCarrito = async (data: CarritoCompraType) => {
  try {
    modalDetalle.value = true
    loadingDetalle.value = true
    detalleCarrito.value = null

    const res = await getDetallesCarrito(data.slug)
    detalleCarrito.value = res
  } catch (e) {
    console.error(e)
  } finally {
    loadingDetalle.value = false
  }
}

async function abrirPrecalificacionDesdeCarrito(data: any) {
  console.log('ABRIR PRECALIFICACION DESDE CARRITO', data)

  precalificacionData.value = {
    ...data,
    carrito_id: data?.carrito_id ?? detalleCarrito.value?.carrito?.id ?? null,
    carrito_slug: data?.carrito_slug ?? detalleCarrito.value?.carrito?.slug ?? null,
  }

  modalDetalle.value = false

  await nextTick()

  setTimeout(() => {
    precalificacionRef.value?.abrirNuevaPrecalificacion?.()
  }, 150)
}

function precalificacionActualizada() {
  emit('actualizado')
}
</script>

<style scoped>
.cart-wrap {
  overflow: hidden;
}

.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 22px 24px;
}

.cart-body {
  padding: 0;
}

.empty-cart {
  min-height: 180px;
  display: grid;
  place-items: center;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.cart-list {
  display: flex;
  flex-direction: column;
}

.cart-row {
  display: grid;
  grid-template-columns: 1fr 220px;
  gap: 24px;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  cursor: pointer;
}

.cart-row:hover {
  background: rgba(var(--v-theme-primary), 0.035);
}

.cart-main {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.cart-icon {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: rgba(var(--v-theme-primary), 0.09);
  color: rgb(var(--v-theme-primary));
  flex: 0 0 auto;
}

.cart-info {
  min-width: 0;
}

.cart-name {
  font-weight: 800;
  font-size: 17px;
  color: rgb(var(--v-theme-on-surface));
}

.cart-sub {
  margin-top: 5px;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.cart-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.cart-money {
  text-align: right;
}

.money-label {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.money-value {
  font-size: 22px;
  font-weight: 900;
  margin-top: 4px;
}

.money-discount {
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.55);
  margin-top: 4px;
}

@media (max-width: 960px) {
  .cart-row {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .cart-money {
    text-align: left;
    padding-left: 76px;
  }
}

@media (max-width: 600px) {
  .cart-header {
    padding: 18px;
  }

  .cart-row {
    padding: 18px;
  }

  .cart-main {
    align-items: flex-start;
  }

  .cart-icon {
    width: 46px;
    height: 46px;
    border-radius: 14px;
  }

  .cart-name {
    font-size: 15px;
  }

  .cart-money {
    padding-left: 64px;
  }

  .money-value {
    font-size: 19px;
  }
}
</style>
