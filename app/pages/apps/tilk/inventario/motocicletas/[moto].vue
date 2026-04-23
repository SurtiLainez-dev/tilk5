<template>
  <div class="moto-detalle-page">
    <div class="page-head">
      <div>
        <div class="page-kicker">Sac · Motocicletas</div>
        <h1 class="page-title">
          {{ motoTitulo }}
        </h1>
        <p class="page-subtitle">
          Información completa de la motocicleta, artículo, marca, proveedor, sucursal y estado actual.
        </p>
      </div>

      <div class="page-head-actions">
        <v-btn
            variant="tonal"
            color="primary"
            prepend-icon="mdi-arrow-left"
            @click="goBack"
        >
          Volver
        </v-btn>
      </div>
    </div>

    <v-row>
      <v-col cols="12" xl="8">
        <v-card class="detail-card" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Información general</div>
              <div class="section-subtitle">
                Datos principales de la motocicleta.
              </div>
            </div>

            <div class="d-flex flex-wrap ga-2">
              <v-chip
                  variant="tonal"
                  color="primary"
                  class="font-weight-bold"
              >
                {{ Moto?.placa || 'Sin placa' }}
              </v-chip>

              <v-chip
                  variant="tonal"
                  :color="getEstadoPlacaColor(Moto?.estado_placa)"
                  class="font-weight-bold"
              >
                Placa: {{ Moto?.estado_placa || '—' }}
              </v-chip>

              <v-chip
                  variant="tonal"
                  :color="getEstadoBoletaColor(Moto?.estado_boleta)"
                  class="font-weight-bold"
              >
                Boleta: {{ Moto?.estado_boleta || '—' }}
              </v-chip>
            </div>
          </div>

          <v-row class="mt-1">
            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">ID</div>
                <div class="info-value">{{ Moto?.id || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Propietario</div>
                <div class="info-value">{{ Moto?.propietario || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Placa</div>
                <div class="info-value">{{ Moto?.placa || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Motor</div>
                <div class="info-value break-all">{{ Moto?.motor || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Chasis</div>
                <div class="info-value break-all">{{ Moto?.chasis || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Serie sistema</div>
                <div class="info-value break-all">
                  {{ Moto?.remision_articulo?.serie_sistema || '—' }}
                </div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Año</div>
                <div class="info-value">{{ Moto?.anio || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Color</div>
                <div class="info-value">{{ Moto?.color || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Cilindraje</div>
                <div class="info-value">{{ Moto?.cilindraje || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Facturado</div>
                <div class="info-value">{{ yesNo(Moto?.facturado) }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Pago placa</div>
                <div class="info-value">{{ yesNo(Moto?.pago_placa) }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Estado notificar</div>
                <div class="info-value">{{ yesNo(Moto?.estado_notificar) }}</div>
              </div>
            </v-col>
          </v-row>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Artículo</div>
              <div class="section-subtitle">
                Información del artículo relacionado a la motocicleta.
              </div>
            </div>
          </div>

          <v-row class="mt-1">
            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Artículo</div>
                <div class="info-value">{{ Articulo.nombre_articulo }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Referencia</div>
                <div class="info-value">{{ Articulo.modelo || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Precio inicial</div>
                <div class="info-value">{{ formatMoney(RemisionArticulo?.precio_inicial) }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Precio actual</div>
                <div class="info-value">{{ formatMoney(RemisionArticulo?.precio_actual) }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <div class="info-item">
                <div class="info-label">Color artículo</div>
                <div class="info-value">{{ RemisionArticulo?.color || '—' }}</div>
              </div>
            </v-col>
          </v-row>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Marca y proveedor</div>
              <div class="section-subtitle">
                Datos comerciales relacionados al artículo.
              </div>
            </div>
          </div>

          <v-row class="mt-1">
            <v-col cols="12" md="6">
              <button class="linked-card linked-card--blue" @click="goToMarca">
                <div class="linked-card__icon">
                  <v-icon size="26">mdi-tag-outline</v-icon>
                </div>

                <div class="linked-card__content">
                  <div class="linked-card__label">Marca</div>
                  <div class="linked-card__title">{{ Marca?.nombre || 'Sin marca' }}</div>
                  <div class="linked-card__subtitle">
                    {{ Marca?.detalle || 'Sin detalle disponible' }}
                  </div>
                </div>

                <div class="linked-card__action">
                  <v-icon>mdi-chevron-right</v-icon>
                </div>
              </button>
            </v-col>

            <v-col cols="12" md="6">
              <button class="linked-card linked-card--blue" @click="goToProveedor">
                <div class="linked-card__icon">
                  <v-icon size="26">mdi-truck-delivery-outline</v-icon>
                </div>

                <div class="linked-card__content">
                  <div class="linked-card__label">Proveedor</div>
                  <div class="linked-card__title">{{ Proveedor?.nombre || 'Sin proveedor' }}</div>
                  <div class="linked-card__subtitle">
                    {{ Proveedor?.email || Proveedor?.telefono || 'Sin contacto disponible' }}
                  </div>
                </div>

                <div class="linked-card__action">
                  <v-icon>mdi-chevron-right</v-icon>
                </div>
              </button>
            </v-col>
          </v-row>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Sucursal y estado actual</div>
              <div class="section-subtitle">
                Ubicación actual y estado del artículo.
              </div>
            </div>
          </div>

          <v-row class="mt-1">
            <v-col cols="12" md="6">
              <button class="linked-card linked-card--soft" @click="goToSucursal">
                <div class="linked-card__icon linked-card__icon--soft">
                  <v-icon size="26">mdi-store-outline</v-icon>
                </div>

                <div class="linked-card__content">
                  <div class="linked-card__label">Sucursal actual</div>
                  <div class="linked-card__title">{{ Sucursal?.nombre || 'Sin sucursal' }}</div>
                  <div class="linked-card__subtitle">
                    {{ Sucursal?.direccion_completa || 'Sin dirección disponible' }}
                  </div>
                </div>

                <div class="linked-card__action">
                  <v-icon>mdi-chevron-right</v-icon>
                </div>
              </button>
            </v-col>

            <v-col cols="12" md="6">
              <button class="linked-card linked-card--soft" @click="goToEstadoArticulo">
                <div class="linked-card__icon linked-card__icon--soft">
                  <v-icon size="26">mdi-clipboard-check-outline</v-icon>
                </div>

                <div class="linked-card__content">
                  <div class="linked-card__label">Estado del artículo</div>
                  <div class="linked-card__title">{{ EstadoArticulo?.nombre || 'Sin estado' }}</div>
                  <div class="linked-card__subtitle">
                    {{ EstadoArticulo?.detalle || 'Sin detalle disponible' }}
                  </div>
                </div>

                <div class="linked-card__action">
                  <v-icon>mdi-chevron-right</v-icon>
                </div>
              </button>
            </v-col>
          </v-row>
        </v-card>
      </v-col>

      <v-col cols="12" xl="4">
        <v-card class="detail-card sticky-card" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Resumen rápido</div>
              <div class="section-subtitle">
                Datos más importantes de la motocicleta.
              </div>
            </div>
          </div>

          <div class="summary-list mt-3">
            <div class="summary-item">
              <span class="summary-label">Moto</span>
              <span class="summary-value">{{ motoTitulo }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Placa</span>
              <span class="summary-value">{{ Moto?.placa || '—' }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Chasis</span>
              <span class="summary-value break-all">{{ Moto?.chasis || '—' }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Motor</span>
              <span class="summary-value break-all">{{ Moto?.motor || '—' }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Sucursal</span>
              <span class="summary-value">{{ Sucursal?.nombre || '—' }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Estado artículo</span>
              <span class="summary-value">{{ EstadoArticulo?.nombre || '—' }}</span>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { useTabsStore } from "~/store/tabs.store"
import { useTilkPestanasStore } from "~/store/tilk.store"
import { computed, watchEffect } from "vue"
import { useGoInOrNew } from "~/composables/useGoInOrNew"

const { goInOrNew } = useGoInOrNew()
const route = useRoute()
const tabs = useTabsStore()
const tilk = useTilkPestanasStore()

const tabId = computed(() => tabs.activeId)
const id = computed(() => String(route.params.moto || ""))
const payload = computed(() => ({ id: id.value }))

const st = computed(() => {
  if (!tabId.value || !id.value) return null
  return tilk.getState(tabId.value, "inventario_moto", payload.value)
})
const Moto = computed(() => st.value?.data?.moto ?? null)

const RemisionArticulo = computed(() => Moto.value?.remision_articulo ?? null)
const Articulo = computed(() => RemisionArticulo.value?.articulo ?? null)
const Marca = computed(() => Articulo.value?.marca ?? null)
const Proveedor = computed(() => Marca.value?.proveedor ?? null)
const Sucursal = computed(() => RemisionArticulo.value?.sucursal ?? null)
const EstadoArticulo = computed(() => RemisionArticulo.value?.estado_articulo ?? null)

const motoTitulo = computed(() => {
  return [
    Articulo.value?.modelo,
    Moto.value?.cilindraje,
    Moto.value?.anio
  ].filter(Boolean).join(" · ") || "Detalle de motocicleta"
})

onMounted(async () => {
  await cargarDetalle()
})

async function cargarDetalle() {
  if (!tabId.value || !id.value) return
  await tilk.fetchData(tabId.value, "inventario_moto", payload.value)
}

watchEffect(() => {
  if (!Moto.value?.placa || !tabId.value) return
  tabs.updateTitle(tabId.value, `Moto ${Moto.value.placa}`)
})

function formatMoney(value?: number | string | null) {
  const n = Number(value || 0)
  return new Intl.NumberFormat("es-HN", {
    style: "currency",
    currency: "HNL"
  }).format(n)
}

function yesNo(value: any) {
  return Number(value) === 1 ? "Sí" : "No"
}

function getEstadoPlacaColor(estado?: string) {
  const v = String(estado || "").toUpperCase()
  if (v.includes("ENTREGADA")) return "green-darken-2"
  if (v.includes("PENDIENTE")) return "orange-darken-2"
  return "primary"
}

function getEstadoBoletaColor(estado?: string) {
  const v = String(estado || "").toUpperCase()
  if (v.includes("ENTREGADA")) return "green-darken-2"
  if (v.includes("PENDIENTE")) return "orange-darken-2"
  return "primary"
}

async function goBack() {
  await navigateTo("/apps/sac/traspasos")
}

async function goToMarca() {
  if (!Marca.value?.id) return
  await navigateTo(`/apps/sac/marcas/${Marca.value.id}`)
}

async function goToProveedor() {
  if (!Proveedor.value?.id) return
  await navigateTo(`/apps/sac/proveedores/${Proveedor.value.id}`)
}

async function goToSucursal() {
  if (!Sucursal.value?.id) return
  await navigateTo(`/apps/sac/sucursales/${Sucursal.value.id}`)
}

async function goToEstadoArticulo() {
  if (!EstadoArticulo.value?.id) return
  await navigateTo(`/apps/sac/estados-articulo/${EstadoArticulo.value.id}`)
}
</script>

<style scoped>
.moto-detalle-page {
  width: 100%;
}

.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.page-head-actions {
  flex: 0 0 auto;
}

.page-kicker {
  display: inline-flex;
  align-items: center;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 140, 0, 0.12);
  color: #d97706;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 12px;
}

.page-title {
  font-size: clamp(28px, 3vw, 38px);
  line-height: 1.1;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 10px;
}

.page-subtitle {
  max-width: 760px;
  font-size: 15px;
  line-height: 1.7;
  color: rgba(15, 23, 42, 0.72);
}

.detail-card {
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.05);
}

.section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 12px;
}

.section-title {
  font-size: 22px;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 4px;
}

.section-subtitle {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(15, 23, 42, 0.68);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .08em;
  font-weight: 800;
  color: rgba(15, 23, 42, 0.5);
}

.info-value {
  font-size: 15px;
  line-height: 1.6;
  font-weight: 600;
  color: #16324f;
}

.break-all {
  word-break: break-all;
}

.linked-card {
  width: 100%;
  border: none;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  border-radius: 20px;
  transition: .2s ease;
  cursor: pointer;
}

.linked-card--blue {
  background: linear-gradient(135deg, rgba(15,79,151,0.10) 0%, rgba(15,79,151,0.05) 100%);
  border: 1px solid rgba(15, 79, 151, 0.16);
}

.linked-card--soft {
  background: linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(59,130,246,0.06) 100%);
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.linked-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}

.linked-card__icon {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 79, 151, 0.14);
  color: #0f4f97;
  flex: 0 0 auto;
}

.linked-card__icon--soft {
  background: rgba(15, 23, 42, 0.08);
  color: #16324f;
}

.linked-card__content {
  flex: 1 1 auto;
  min-width: 0;
}

.linked-card__label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .08em;
  font-weight: 800;
  color: rgba(15, 79, 151, 0.7);
  margin-bottom: 6px;
}

.linked-card__title {
  font-size: 18px;
  line-height: 1.3;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 4px;
}

.linked-card__subtitle {
  font-size: 13px;
  line-height: 1.6;
  color: rgba(15, 23, 42, 0.68);
}

.linked-card__action {
  color: #0f4f97;
}

.summary-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-bottom: 12px;
  border-bottom: 1px dashed rgba(15, 23, 42, 0.08);
}

.summary-label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .08em;
  font-weight: 800;
  color: rgba(15, 23, 42, 0.5);
}

.summary-value {
  font-size: 14px;
  line-height: 1.6;
  font-weight: 600;
  color: #16324f;
  word-break: break-word;
}

.sticky-card {
  position: sticky;
  top: 88px;
}

@media (max-width: 1280px) {
  .sticky-card {
    position: static;
    top: auto;
  }
}

@media (max-width: 960px) {
  .page-head {
    flex-direction: column;
    align-items: stretch;
  }

  .detail-card {
    padding: 18px;
  }

  .section-head {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-width: 600px) {
  .page-title {
    font-size: 28px;
  }

  .page-subtitle {
    font-size: 14px;
  }

  .detail-card {
    padding: 16px;
  }

  .section-title {
    font-size: 20px;
  }

  .linked-card {
    padding: 14px;
  }

  .linked-card__title {
    font-size: 16px;
  }

  .linked-card__subtitle {
    font-size: 12px;
  }
}
</style>
