<template>
  <section class="ventas-cliente">
    <div class="ventas-header">
      <div>
        <span class="ventas-kicker">VENTAS</span>
        <h2>Ventas del cliente</h2>
        <p>Historial de cuentas y ventas asociadas al cliente.</p>
      </div>

      <div class="ventas-counter">
        {{ ventas.length }}
      </div>
    </div>

    <div
        v-if="ventas.length"
        class="ventas-lista"
    >
      <article
          v-for="venta in ventas"
          :key="venta.id"
          class="venta-card"
      >
        <div class="venta-icon" :class="estadoClass(venta.estado)">
          <v-icon
              :icon="estadoIcon(venta.estado)"
              size="27"
          />
        </div>

        <div class="venta-info">
          <div class="venta-info__top">
            <strong class="venta-codigo">
              {{ venta.cod }}
            </strong>

            <v-chip
                :color="estadoVentaColor(venta)"
                variant="tonal"
                size="small"
                :prepend-icon="estadoVentaIcon(venta)"
                class="estado-chip"
            >
              {{ estadoVentaTexto(venta) }}
            </v-chip>
          </div>

          <div class="venta-datos">
            <div class="venta-dato">
              <span>Saldo inicial</span>
              <strong>{{ moneda(venta.total) }}</strong>
            </div>

            <div class="venta-dato">
              <span>Saldo actual</span>
              <strong
                  :class="{
                  'saldo-pendiente': Number(venta.saldo_actual || 0) > 0,
                  'saldo-cancelado': Number(venta.saldo_actual || 0) <= 0
                }"
              >
                {{ moneda(venta.saldo_actual) }}
              </strong>
            </div>

            <div class="venta-dato venta-dato--estado">
              <span>Estado</span>
              <strong>
                {{ estadoVentaTexto(venta) }}
              </strong>
            </div>
          </div>
        </div>

        <div class="venta-actions">
          <v-tooltip text="Actualizar Contrato" location="top">
            <template #activator="{ props: tooltipProps }">
              <v-btn
                  v-bind="tooltipProps"
                  icon
                  variant="text"
                  color="primary"
                  size="large"
                  v-if="venta.revisado_ventas === 1"
                  @click.stop="abrirContrato(venta)"
              >
                <v-icon
                    icon="mdi-upload"
                    size="25"
                />
              </v-btn>
            </template>
          </v-tooltip>

          <v-tooltip
              :text="Number(venta.revisado_ventas) === 0 ? 'Ir al papeleo' : 'Ver cuenta'"
              location="top"
          >
            <template #activator="{ props: tooltipProps }">
              <v-btn
                  v-bind="tooltipProps"
                  icon
                  variant="text"
                  color="primary"
                  size="large"
                  @click="abrirVenta($event, venta)"
              >
                <v-icon
                    :icon="Number(venta.revisado_ventas) === 0 ? 'mdi-file-sign' : 'mdi-arrow-right'"
                    size="25"
                />
              </v-btn>
            </template>
          </v-tooltip>
        </div>
      </article>
    </div>

    <div
        v-else
        class="ventas-empty"
    >
      <div class="ventas-empty__icon">
        <v-icon
            icon="mdi-cart-outline"
            size="32"
        />
      </div>

      <strong>No hay ventas registradas</strong>
      <span>Este cliente todavía no tiene cuentas asociadas.</span>
    </div>
  </section>

  <ContratoVentaModal
      v-model="modalContrato"
      :venta-cod="ventaContratoCod"
      @guardado="contratoGuardado"
      :slug="slugVenta"
  />
</template>

<script setup lang="ts">
import { useGoInOrNew } from "~/composables/useGoInOrNew"
import { useUiStore } from "~/store/ui"
import ContratoVentaModal from "~/components/tilk/perfiles/ventas/ContratoVentaModal.vue";

const { goInOrNew } = useGoInOrNew()
const useUi = useUiStore()
type VentaCliente = {
  id: number
  slug?: string | null
  cod: string
  total: number | string
  saldo_actual: number | string
  estado: number,
  is_aceptado: number
  revisado_ventas: number
  is_facturado: number
}
const modalContrato = ref(false)

const ventaContratoCod = ref("")
const slugVenta = ref("")
const props = withDefaults(
    defineProps<{
      ventas?: VentaCliente[]
    }>(),
    {
      ventas: () => []
    }
)

const ventas = computed(() => props.ventas || [])
const estadoVentaTexto = (venta: VentaCliente) => {
  // 1. Ventas todavía no ha revisado/documentado la venta
  if (Number(venta.revisado_ventas) === 0) {
    return "Pendiente papeleo"
  }

  // 2. Ya fue revisada por ventas, pero facturación no la ha facturado
  if (Number(venta.is_facturado) === 0) {
    return "Pendiente de facturar"
  }

  // 3. Ya fue facturada, pero todavía no se ha realizado
  //    la salida física del inventario
  if (Number(venta.is_aceptado) === 0) {
    return "Pendiente salida inventario"
  }

  // 4. Flujo terminado: mostrar estado de la cuenta
  switch (Number(venta.estado)) {
    case 1:
      return "Al día"

    case 2:
      return "En mora"

    case 3:
      return "Cancelada"

    default:
      return "Desconocido"
  }
}
const abrirContrato = (
    venta: any
) => {

  if (!venta?.cod) {

    ui.notify(
        "No se pudo identificar la venta.",
        "error"
    )

    return
  }

  ventaContratoCod.value =
      String(venta.cod)
  slugVenta.value = String(venta.slug)

  modalContrato.value =
      true
}

const contratoGuardado = async (
    response: any
) => {

  modalContrato.value =
      false

  ui.notify(
      response?.mensaje ??
      "Contrato actualizado correctamente.",
      "success"
  )

  /*
   * Aquí puedes refrescar las ventas.
   */
}
const estadoVentaColor = (venta: VentaCliente) => {
  if (Number(venta.revisado_ventas) === 0) {
    return "warning"
  }

  if (Number(venta.is_facturado) === 0) {
    return "orange"
  }

  if (Number(venta.is_aceptado) === 0) {
    return "info"
  }

  switch (Number(venta.estado)) {
    case 1:
      return "success"

    case 2:
      return "error"

    case 3:
      return "grey"

    default:
      return "grey"
  }
}

const estadoVentaIcon = (venta: VentaCliente) => {
  if (Number(venta.revisado_ventas) === 0) {
    return "mdi-file-sign"
  }

  if (Number(venta.is_facturado) === 0) {
    return "mdi-file-clock-outline"
  }

  if (Number(venta.is_aceptado) === 0) {
    return "mdi-package-variant-closed-clock"
  }

  switch (Number(venta.estado)) {
    case 1:
      return "mdi-check-circle-outline"

    case 2:
      return "mdi-alert-circle-outline"

    case 3:
      return "mdi-check-decagram-outline"

    default:
      return "mdi-help-circle-outline"
  }
}
const moneda = (valor: number | string | null | undefined) => {
  return new Intl.NumberFormat("es-HN", {
    style: "currency",
    currency: "HNL",
    minimumFractionDigits: 2
  }).format(Number(valor || 0))
}

const estadoTexto = (estado: number) => {
  switch (Number(estado)) {
    case 1:
      return "Al día"

    case 2:
      return "En mora"

    case 3:
      return "Cancelada"

    case 4:
      return "Pendiente de facturar"
    case 5:
      return  "Rec"

    default:
      return "Desconocido"
  }
}

const estadoColor = (estado: number) => {
  switch (Number(estado)) {
    case 1:
      return "success"

    case 2:
      return "error"

    case 3:
      return "grey"

    case 4:
      return "warning"

    default:
      return "grey"
  }
}

const estadoIcon = (estado: number) => {
  switch (Number(estado)) {
    case 1:
      return "mdi-check-circle-outline"

    case 2:
      return "mdi-alert-circle-outline"

    case 3:
      return "mdi-check-decagram-outline"

    case 4:
      return "mdi-file-clock-outline"

    default:
      return "mdi-help-circle-outline"
  }
}

const estadoClass = (estado: number) => {
  switch (Number(estado)) {
    case 1:
      return "estado-al-dia"

    case 2:
      return "estado-mora"

    case 3:
      return "estado-cancelada"

    case 4:
      return "estado-pendiente"

    default:
      return ""
  }
}

const abrirVenta = async (event: MouseEvent, venta: VentaCliente) => {
  const identificador = venta.slug;
  const token = await useUi.solicitarTokenDocumento()

  const pendientePapeleo = Number(venta.revisado_ventas) === 0

  const path = pendientePapeleo
      ? `/apps/tilk/ventas/${identificador}/revision_documentacion?token=${token}`
      : `/apps/tilk/ventas/${identificador}`

  goInOrNew(event, {
    appKey: "tilk",
    path,
    title: pendientePapeleo
        ? `Documentación ${venta.cod}`
        : `Cuenta ${venta.cod}`,

    icon: pendientePapeleo
        ? "mdi-file-sign"
        : "mdi-credit-card-outline",
    forceNew: true,
    params: {
      ventaId: identificador,
      ventaCod: venta.cod
    }
  })
}
</script>

<style scoped>
.ventas-cliente {
  width: 100%;
  padding: 28px 32px;
  border-radius: 22px;
  background: #f8fafb;
}

.ventas-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 24px;
}

.ventas-kicker {
  display: block;
  margin-bottom: 5px;
  color: rgb(var(--v-theme-primary));
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.ventas-header h2 {
  margin: 0;
  color: #2f3d47;
  font-size: 1.7rem;
  font-weight: 800;
  line-height: 1.15;
}

.ventas-header p {
  margin: 8px 0 0;
  color: #7e8b95;
  font-size: 0.9rem;
}

.ventas-counter {
  display: flex;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 50%;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
  font-size: 0.85rem;
  font-weight: 800;
}

.ventas-lista {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.venta-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 18px;
  min-height: 145px;
  padding: 22px 20px;
  border: 1px solid rgba(42, 57, 69, 0.11);
  border-radius: 24px;
  background: #fff;
  transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease,
      transform 0.15s ease;
}

.venta-card:hover {
  border-color: rgba(var(--v-theme-primary), 0.3);
  box-shadow: 0 7px 22px rgba(39, 55, 68, 0.06);
  transform: translateY(-1px);
}

.venta-icon {
  display: flex;
  width: 66px;
  height: 66px;
  align-items: center;
  justify-content: center;
  border-radius: 21px;
  color: #7e8b94;
  background: #edf2f5;
}

.venta-icon.estado-al-dia {
  color: #15935c;
  background: #e0f7eb;
}

.venta-icon.estado-mora {
  color: #d44747;
  background: #fde8e8;
}

.venta-icon.estado-cancelada {
  color: #76828b;
  background: #edf0f2;
}

.venta-icon.estado-pendiente {
  color: #de9400;
  background: #fff1d5;
}

.venta-info {
  min-width: 0;
}

.venta-info__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 20px;
}

.venta-codigo {
  overflow: hidden;
  color: #34424c;
  font-size: 1.06rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.estado-chip {
  flex: 0 0 auto;
  font-weight: 700;
}

.venta-datos {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(120px, 1fr));
  gap: 30px;
}

.venta-dato {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.venta-dato span {
  color: #89959e;
  font-size: 0.75rem;
  font-weight: 600;
}

.venta-dato strong {
  color: #35434d;
  font-size: 0.94rem;
  font-weight: 800;
}

.venta-dato .saldo-pendiente {
  color: rgb(var(--v-theme-primary));
}

.venta-dato .saldo-cancelado {
  color: #17925b;
}

.venta-actions {
  display: flex;
  align-items: center;
  justify-content: center;
}

.ventas-empty {
  display: flex;
  min-height: 220px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 7px;
  border: 1px dashed rgba(42, 57, 69, 0.16);
  border-radius: 20px;
  color: #7f8b94;
  background: #fff;
  text-align: center;
}

.ventas-empty__icon {
  display: flex;
  width: 62px;
  height: 62px;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.ventas-empty strong {
  color: #3e4b54;
  font-size: 0.95rem;
}

.ventas-empty span {
  font-size: 0.8rem;
}

@media (max-width: 900px) {
  .ventas-cliente {
    padding: 23px;
  }

  .venta-card {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .venta-datos {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
    gap: 15px 25px;
  }

  .venta-dato--estado {
    display: none;
  }
}

@media (max-width: 600px) {
  .ventas-cliente {
    padding: 18px 12px;
    border-radius: 18px;
  }

  .ventas-header {
    padding-inline: 4px;
  }

  .ventas-header h2 {
    font-size: 1.4rem;
  }

  .ventas-header p {
    font-size: 0.8rem;
  }

  .venta-card {
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 11px;
    min-height: auto;
    padding: 16px 12px;
    border-radius: 19px;
  }

  .venta-icon {
    width: 48px;
    height: 48px;
    border-radius: 15px;
  }

  .venta-info__top {
    align-items: flex-start;
    flex-direction: column;
    gap: 7px;
    margin-bottom: 13px;
  }

  .venta-codigo {
    width: 100%;
    font-size: 0.93rem;
  }

  .estado-chip {
    height: 25px;
    font-size: 0.67rem;
  }

  .venta-datos {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .venta-dato span {
    font-size: 0.66rem;
  }

  .venta-dato strong {
    font-size: 0.82rem;
  }

  .venta-actions .v-btn {
    width: 38px;
    height: 38px;
  }
}

@media (max-width: 390px) {
  .venta-card {
    grid-template-columns: 1fr auto;
  }

  .venta-icon {
    display: none;
  }

  .venta-datos {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
