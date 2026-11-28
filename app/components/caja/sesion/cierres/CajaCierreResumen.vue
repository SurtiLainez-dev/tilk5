<template>
  <section class="resumen-cierre">
    <div class="resumen-grid">
      <div class="resumen-card principal">
        <div class="card-superior">
          <span>Efectivo esperado</span>
          <v-icon icon="mdi-wallet-outline" size="21" />
        </div>

        <strong>{{ monedaCierre(totales.efectivo) }}</strong>
        <small>{{ monedaCierre(totales.ingreso) }} en efectivo − {{ monedaCierre(totales.egreso) }} en egresos</small>
      </div>

      <div class="resumen-card">
        <div class="card-superior">
          <span>Total de ingresos</span>
          <v-icon icon="mdi-cash-multiple" color="primary" size="21" />
        </div>

        <strong>{{ monedaCierre(totales.total) }}</strong>
        <small>Todas las formas de pago</small>
      </div>

      <div class="resumen-card">
        <div class="card-superior">
          <span>Ingresos en efectivo</span>
          <v-icon icon="mdi-arrow-down-left" color="success" size="21" />
        </div>

        <strong class="texto-ingreso">{{ monedaCierre(totales.ingreso) }}</strong>
        <small>Incluye devoluciones de Caja Chica</small>
      </div>

      <div class="resumen-card">
        <div class="card-superior">
          <span>Egresos de caja</span>
          <v-icon icon="mdi-arrow-up-right" color="error" size="21" />
        </div>

        <strong class="texto-egreso">{{ monedaCierre(totales.egreso) }}</strong>
        <small>Salidas de efectivo registradas</small>
      </div>
    </div>

    <div class="panel">
      <header class="panel-header">
        <div>
          <h3>
            <v-icon icon="mdi-credit-card-multiple-outline" color="primary" size="20" />
            Formas de pago
          </h3>

          <p>Distribución de los movimientos de la fecha seleccionada.</p>
        </div>

        <v-chip v-if="mostrarDetalles" color="primary" variant="tonal" size="small">
          {{ cantidadMovimientos }} movimientos
        </v-chip>
      </header>

      <div v-if="formasPago.length" class="formas-grid">
        <div v-for="(forma, index) in formasPago" :key="forma.id ?? index" class="forma-card">
          <div class="forma-header">
            <div class="forma-icono">
              <v-icon :icon="forma.is_tarjeta ? 'mdi-credit-card-outline' : 'mdi-cash-multiple'" size="22" />
            </div>

            <div>
              <strong>{{ forma.nombre }}</strong>
              <small>{{ forma.cantidad_movimientos || 0 }} movimientos</small>
            </div>
          </div>

          <div class="forma-linea">
            <span>Ingresos</span>
            <strong class="texto-ingreso">{{ monedaCierre(forma.total_ingresos) }}</strong>
          </div>

          <div class="forma-linea">
            <span>Egresos</span>
            <strong class="texto-egreso">{{ monedaCierre(forma.total_egresos) }}</strong>
          </div>

          <div class="forma-linea neto">
            <span>Total neto</span>
            <strong>{{ monedaCierre(forma.neto) }}</strong>
          </div>
        </div>
      </div>

      <div v-else class="sin-datos">
        <v-icon icon="mdi-credit-card-off-outline" size="30" />

        {{ mostrarDetalles ? 'No hay desglose de formas de pago disponible.' : 'Desglose no disponible para esta fecha.' }}
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  monedaCierre,
  type TotalesCierre,
  type FormaPagoCierre,
} from '@app/services/caja/caja-cierres.service'

withDefaults(defineProps<{
  totales: TotalesCierre
  formasPago?: FormaPagoCierre[]
  cantidadMovimientos?: number
  mostrarDetalles?: boolean
}>(), {
  formasPago: () => [],
  cantidadMovimientos: 0,
  mostrarDetalles: true,
})
</script>

<style scoped>
.resumen-cierre { width: 100%; min-width: 0; }
.resumen-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
.resumen-card { min-width: 0; min-height: 108px; padding: 15px; background: #fff; border: 1px solid #e3eaf3; border-radius: 12px; }
.resumen-card.principal { background: #edf4ff; border-color: #d9e8fc; }
.card-superior { display: flex; justify-content: space-between; align-items: center; gap: 8px; color: #7f8b9c; font-size: 11px; margin-bottom: 12px; }
.resumen-card > strong { display: block; font-size: clamp(18px, 2vw, 25px); font-weight: 850; color: #1e344f; overflow-wrap: anywhere; }
.resumen-card.principal > strong { color: #214f8b; }
.resumen-card > small { display: block; margin-top: 6px; font-size: 10px; color: #97a1af; }
.panel { background: #fff; border: 1px solid #e3eaf3; border-radius: 12px; overflow: hidden; }
.panel-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 15px; border-bottom: 1px solid #edf0f5; }
.panel-header h3 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 14px; color: #1e344f; }
.panel-header p { margin: 4px 0 0; font-size: 11px; color: #8793a4; }
.formas-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; padding: 14px; }
.forma-card { padding: 13px; border: 1px solid #e6ebf2; border-radius: 10px; }
.forma-header { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.forma-header strong { display: block; font-size: 12px; }
.forma-header small { display: block; font-size: 10px; color: #97a1af; margin-top: 3px; }
.forma-icono { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: 9px; background: #ecfaff; color: #159ec3; }
.forma-linea { display: flex; justify-content: space-between; gap: 10px; font-size: 11px; margin-top: 7px; }
.forma-linea span { color: #64748b; }
.forma-linea.neto { border-top: 1px solid #e6ebf2; padding-top: 10px; margin-top: 10px; }
.texto-ingreso { color: #25945b !important; }
.texto-egreso { color: #d65c50 !important; }
.sin-datos { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 25px; color: #8793a4; font-size: 12px; text-align: center; }

@media (max-width: 950px) {
  .resumen-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 480px) {
  .resumen-grid { gap: 8px; }
  .resumen-card { padding: 11px; }
  .resumen-card > strong { font-size: 18px; }
  .card-superior { font-size: 10px; }
  .formas-grid { grid-template-columns: 1fr; }
}
</style>
