<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useCajaStore } from '@app/store/caja/caja.store'
import { useDocumentosPdf } from '@app/composables/documentos/useDocumentosPdf'

const props = defineProps<{ slug: string }>()
const emit = defineEmits<{ navegar: [seccion: string] }>()

const store = useCajaStore()
const { generandoPdf, errorPdf, abrirDocumento } = useDocumentosPdf()

type MovimientoCaja = (typeof store.historial)[number]

// ==========================================
// ESTADO LOCAL
// ==========================================

const limiteMovimientos = ref(5)
const movimientoImprimiendo = ref<string | null>(null)

const moneda = (valor: number | null | undefined) =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(valor ?? 0))

const listo = computed(() =>
    store.cargado &&
    !store.cargando &&
    store.detalle?.caja.slug === props.slug
)

const movimientosOrdenados = computed(() => {
  return [...store.historial].sort((a, b) => {
    const fechaA = String(a.created_at || a.fecha || '')
    const fechaB = String(b.created_at || b.fecha || '')
    const diferencia = fechaB.localeCompare(fechaA)

    if (diferencia !== 0) return diferencia

    return Number(b.id || 0) - Number(a.id || 0)
  })
})

const movimientosVisibles = computed(() =>
    movimientosOrdenados.value.slice(0, limiteMovimientos.value)
)

const hayMasMovimientos = computed(() =>
    movimientosOrdenados.value.length > limiteMovimientos.value
)

const movimientosRestantes = computed(() =>
    Math.max(0, movimientosOrdenados.value.length - limiteMovimientos.value)
)

const mostrarMas = () => {
  limiteMovimientos.value += 5
}

const mostrarMenos = () => {
  limiteMovimientos.value = 5
}

// ==========================================
// FORMATO DE MOVIMIENTOS
// ==========================================

const fechaMovimiento = (valor: string | null | undefined) => {
  if (!valor) return 'Sin fecha'
  return String(valor).slice(0, 10)
}

const referenciaMovimiento = (movimiento: MovimientoCaja) => {
  return (
      movimiento.documento?.recibo?.codigo ||
      movimiento.documento?.factura?.contador ||
      movimiento.referencia ||
      'Sin referencia'
  )
}

const iconoMovimiento = (efecto: string) => {
  if (efecto === 'INGRESO') return 'mdi-arrow-down-left'
  if (efecto === 'EGRESO') return 'mdi-arrow-up-right'
  if (efecto === 'NEUTRO') return 'mdi-minus-circle-outline'
  return 'mdi-help-circle-outline'
}

const claseMovimiento = (efecto: string) => {
  if (efecto === 'INGRESO') return 'ingreso'
  if (efecto === 'EGRESO') return 'egreso'
  return 'neutral'
}

// ==========================================
// IMPRESIÓN DE DOCUMENTOS
// ==========================================

const esRecibo = (movimiento: MovimientoCaja): boolean => {
  return Boolean(movimiento.documento?.recibo)
}

const esFactura = (movimiento: MovimientoCaja): boolean => {
  return Boolean(movimiento.documento?.factura)
}

const codigoRecibo = (movimiento: MovimientoCaja): string => {
  return String(movimiento.documento?.recibo?.codigo || '').trim()
}

const codigoFactura = (movimiento: MovimientoCaja): string => {
  return String(movimiento.documento?.factura?.contador || '').trim()
}

const mostrarBotonImprimir = (movimiento: MovimientoCaja): boolean => {
  return esRecibo(movimiento) || esFactura(movimiento)
}

const puedeImprimir = (movimiento: MovimientoCaja): boolean => {
  if (esRecibo(movimiento)) return Boolean(codigoRecibo(movimiento))
  if (esFactura(movimiento)) return Boolean(codigoFactura(movimiento))
  return false
}

const tituloImpresion = (movimiento: MovimientoCaja): string => {
  if (esRecibo(movimiento)) {
    return codigoRecibo(movimiento)
        ? 'Imprimir recibo'
        : 'Código del recibo no disponible'
  }

  if (esFactura(movimiento)) {
    return codigoFactura(movimiento)
        ? 'Imprimir factura'
        : 'Código de la factura no disponible'
  }

  return 'Imprimir documento'
}

const imprimirMovimiento = async (movimiento: MovimientoCaja) => {
  if (generandoPdf.value || movimientoImprimiendo.value !== null) return
  if (!puedeImprimir(movimiento)) return

  movimientoImprimiendo.value = String(movimiento.id)

  try {
    // ==========================================
    // IMPRESIÓN DE RECIBOS
    // ==========================================

    if (esRecibo(movimiento)) {
      await abrirDocumento('recibo', codigoRecibo(movimiento))
      return
    }

    // ==========================================
    // IMPRESIÓN DE FACTURAS
    // ==========================================

    if (esFactura(movimiento)) {
      await abrirDocumento('factura', codigoFactura(movimiento))
      return
    }

  } catch (error) {
    console.error('[CAJA INICIO PDF] Error generando documento:', error)
  } finally {
    movimientoImprimiendo.value = null
  }
}

// ==========================================
// RECARGAR DATOS
// ==========================================

const recargar = async () => {
  if (!props.slug) return

  await store.cargarDetalle(props.slug, true)
}

watch(
    () => props.slug,
    (slug) => {
      limiteMovimientos.value = 5

      if (slug) {
        void store.cargarDetalle(slug, true)
      }
    },
    { immediate: true }
)

// IMPORTANTE:
// El componente padre utiliza v-if para montar
// nuevamente CajaInicio al regresar a esta sección.

</script>

<template>
  <section class="inicio-caja">

    <!-- ENCABEZADO -->

    <div class="inicio-encabezado">
      <div class="titulo-bloque">
        <span class="subtitulo">PANEL DE CONTROL</span>
        <h2>Resumen de caja</h2>
        <p>Saldo y movimientos registrados del día.</p>
      </div>

      <v-btn
          color="primary"
          variant="outlined"
          prepend-icon="mdi-refresh"
          size="small"
          :loading="store.cargando"
          :disabled="!props.slug"
          @click="recargar"
      >
        Actualizar
      </v-btn>
    </div>

    <!-- CARGANDO -->

    <div
        v-if="store.cargando || (!store.cargado && !store.error)"
        class="cargando-contenido"
        role="status"
        aria-live="polite"
    >
      <div class="cargando-cabecera">
        <v-progress-circular
            indeterminate
            color="primary"
            :size="34"
            :width="3"
        />

        <div>
          <strong>Actualizando información de caja</strong>
          <p>Consultando saldo, formas de pago e historial.</p>
        </div>
      </div>

      <div class="resumen-grid">
        <v-skeleton-loader
            v-for="n in 4"
            :key="n"
            type="heading, text"
            class="skeleton-card"
        />
      </div>

      <div class="contenido-grid">
        <v-skeleton-loader
            type="heading, list-item-two-line, list-item-two-line"
            class="skeleton-panel"
        />

        <v-skeleton-loader
            type="heading, list-item-two-line, list-item-two-line"
            class="skeleton-panel"
        />
      </div>
    </div>

    <!-- ERROR -->

    <div v-else-if="store.error" class="error-panel">
      <v-icon
          icon="mdi-alert-circle-outline"
          size="38"
          color="error"
      />

      <h3>No fue posible cargar la caja</h3>
      <p>{{ store.error }}</p>

      <v-btn
          color="primary"
          prepend-icon="mdi-refresh"
          size="small"
          @click="recargar"
      >
        Intentar nuevamente
      </v-btn>
    </div>

    <!-- DATOS -->

    <template v-else-if="listo">

      <!-- CAJA ACTUAL -->

      <div class="caja-identidad">
        <div class="caja-identidad-info">
          <div class="caja-icono">
            <v-icon icon="mdi-cash-register" size="21" />
          </div>

          <div class="caja-identidad-texto">
            <span>CAJA ACTUAL</span>

            <strong>
              {{ store.caja?.codigo }}
              · Caja {{ store.caja?.num_caja }}
            </strong>

            <small>
              {{ store.caja?.sucursal.nombre || 'Sucursal sin nombre' }}
            </small>
          </div>
        </div>

        <v-chip
            :color="store.caja?.activa === 1 ? 'success' : 'warning'"
            variant="tonal"
            size="x-small"
        >
          {{ store.caja?.activa === 1 ? 'Activa' : 'Estado no activo' }}
        </v-chip>
      </div>

      <!-- TARJETAS RESUMEN -->

      <div class="resumen-grid">

        <!-- SALDO -->

        <div class="resumen-card principal">
          <div class="card-superior">
            <span>Saldo actual (Efectivo)</span>
            <v-icon icon="mdi-wallet-outline" size="19" />
          </div>

          <strong>
            {{ moneda(store.saldos?.saldo_actual) }}
          </strong>

          <small>Saldo disponible en caja</small>
        </div>

        <!-- INGRESOS -->

        <div class="resumen-card">
          <div class="card-superior">
            <span>Ingresos del día</span>
            <v-icon icon="mdi-arrow-down-left" color="success" size="19" />
          </div>

          <strong>
            {{ moneda(store.resumen?.total_ingresos) }}
          </strong>

          <small>
            {{ store.resumen?.cantidad_ingresos || 0 }}
            movimientos de ingreso
          </small>
        </div>

        <!-- EGRESOS -->

        <div class="resumen-card">
          <div class="card-superior">
            <span>Egresos del día</span>
            <v-icon icon="mdi-arrow-up-right" color="error" size="19" />
          </div>

          <strong>
            {{ moneda(store.resumen?.total_egresos) }}
          </strong>

          <small>
            {{ store.resumen?.cantidad_egresos || 0 }}
            movimientos de egreso
          </small>
        </div>

        <!-- MOVIMIENTOS -->

        <div class="resumen-card">
          <div class="card-superior">
            <span>Movimientos del día</span>
            <v-icon icon="mdi-swap-horizontal" color="primary" size="19" />
          </div>

          <strong>
            {{ store.resumen?.cantidad_movimientos || 0 }}
          </strong>

          <small>Operaciones registradas</small>
        </div>
      </div>

      <!-- FORMAS DE PAGO + HISTORIAL -->

      <div class="contenido-grid">

        <!-- COLUMNA IZQUIERDA: FORMAS DE PAGO -->

        <div class="panel">

          <div class="panel-encabezado">
            <div>
              <h3>
                <v-icon
                    icon="mdi-credit-card-multiple-outline"
                    size="19"
                    color="primary"
                />
                Formas de pago
              </h3>

              <p>Resumen de movimientos del día</p>
            </div>

            <v-chip size="x-small" variant="tonal" color="primary">
              {{ store.formasPago.length }}
            </v-chip>
          </div>

          <div v-if="store.formasPago.length" class="formas-lista">
            <div
                v-for="forma in store.formasPago"
                :key="forma.id"
                class="forma-card"
            >
              <div class="forma-titulo">
                <div class="forma-icono">
                  <v-icon
                      :icon="forma.is_tarjeta ? 'mdi-credit-card-outline' : 'mdi-cash-multiple'"
                      size="19"
                  />
                </div>

                <div class="forma-nombre">
                  <strong>{{ forma.nombre }}</strong>

                  <small>
                    {{ forma.cantidad_movimientos }}
                    movimientos
                  </small>
                </div>
              </div>

              <div class="forma-datos">
                <div class="forma-linea">
                  <span>Ingresos</span>

                  <strong class="texto-ingreso">
                    {{ moneda(forma.total_ingresos) }}
                  </strong>
                </div>

                <div class="forma-linea">
                  <span>Egresos</span>

                  <strong class="texto-egreso">
                    {{ moneda(forma.total_egresos) }}
                  </strong>
                </div>

                <div class="forma-linea forma-neto">
                  <span>Neto</span>

                  <strong>
                    {{ moneda(forma.neto) }}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="sin-datos">
            <v-icon icon="mdi-credit-card-off-outline" size="26" />
            <span>No hay formas de pago registradas.</span>
          </div>
        </div>

        <!-- COLUMNA DERECHA: HISTORIAL -->

        <div class="panel">

          <div class="panel-encabezado">
            <div>
              <h3>
                <v-icon icon="mdi-history" size="19" color="primary" />
                Últimos movimientos
              </h3>

              <p>
                Mostrando
                {{ movimientosVisibles.length }}
                de
                {{ movimientosOrdenados.length }}
              </p>
            </div>

            <v-btn
                variant="text"
                color="primary"
                size="x-small"
                append-icon="mdi-arrow-right"
                @click="emit('navegar', 'historial')"
            >
              Ver todos
            </v-btn>
          </div>

          <!-- ERROR DE IMPRESIÓN -->

          <v-alert
              v-if="errorPdf"
              type="error"
              variant="tonal"
              density="compact"
              class="error-impresion"
          >
            {{ errorPdf }}
          </v-alert>

          <div v-if="movimientosVisibles.length" class="movimientos-lista">

            <div
                v-for="movimiento in movimientosVisibles"
                :key="movimiento.id"
                class="movimiento-fila"
            >
              <div
                  class="movimiento-icono"
                  :class="claseMovimiento(movimiento.efecto)"
              >
                <v-icon
                    :icon="iconoMovimiento(movimiento.efecto)"
                    size="17"
                />
              </div>

              <div class="movimiento-info">
                <strong>
                  {{ movimiento.descripcion_tipo }}
                </strong>

                <small>
                  {{ referenciaMovimiento(movimiento) }}
                </small>

                <small class="movimiento-forma">
                  {{ movimiento.forma_pago?.nombre || 'Sin forma de pago' }}
                </small>
              </div>

              <div class="movimiento-derecha">
                <strong
                    :class="{
                      'texto-ingreso': movimiento.efecto === 'INGRESO',
                      'texto-egreso': movimiento.efecto === 'EGRESO',
                    }"
                >
                  {{
                    movimiento.efecto === 'INGRESO'
                        ? '+'
                        : movimiento.efecto === 'EGRESO'
                            ? '-'
                            : ''
                  }}
                  {{ moneda(movimiento.total) }}
                </strong>

                <small>
                  {{ fechaMovimiento(movimiento.fecha) }}
                </small>
              </div>

              <!-- BOTÓN IMPRIMIR RECIBO O FACTURA -->

              <div
                  v-if="mostrarBotonImprimir(movimiento)"
                  class="movimiento-imprimir"
              >
                <v-tooltip
                    location="top"
                    :text="tituloImpresion(movimiento)"
                >
                  <template #activator="{ props: tooltipProps }">
                    <span v-bind="tooltipProps" class="imprimir-activador">
                      <v-btn
                          icon="mdi-printer-outline"
                          variant="tonal"
                          color="primary"
                          size="small"
                          density="comfortable"
                          :aria-label="tituloImpresion(movimiento)"
                          :loading="movimientoImprimiendo === String(movimiento.id)"
                          :disabled="
                            !puedeImprimir(movimiento) ||
                            generandoPdf ||
                            movimientoImprimiendo !== null
                          "
                          @click.stop="imprimirMovimiento(movimiento)"
                      />
                    </span>
                  </template>
                </v-tooltip>
              </div>
            </div>

            <!-- VER MÁS -->

            <div
                v-if="hayMasMovimientos || limiteMovimientos > 5"
                class="movimientos-acciones"
            >
              <v-btn
                  v-if="hayMasMovimientos"
                  variant="tonal"
                  color="primary"
                  size="small"
                  prepend-icon="mdi-chevron-down"
                  @click="mostrarMas"
              >
                Ver más ({{ movimientosRestantes }})
              </v-btn>

              <v-btn
                  v-if="limiteMovimientos > 5"
                  variant="text"
                  color="secondary"
                  size="small"
                  prepend-icon="mdi-chevron-up"
                  @click="mostrarMenos"
              >
                Ver menos
              </v-btn>
            </div>
          </div>

          <div v-else class="sin-datos">
            <v-icon icon="mdi-history" size="26" />
            <span>Todavía no hay movimientos registrados.</span>
          </div>
        </div>
      </div>

      <!-- FECHA DE CONSULTA -->

      <div class="fecha-consulta">
        <v-icon icon="mdi-clock-outline" size="14" />

        Última consulta:
        {{ store.detalle?.consulta.fecha }}
        {{ store.detalle?.consulta.hora }}
        (Honduras)
      </div>

    </template>
  </section>
</template>

<style scoped>
.inicio-caja {
  width: 100%;
  min-width: 0;
}

/* ==========================================
   ENCABEZADO
========================================== */

.inicio-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin-bottom: 15px;
}

.subtitulo {
  color: #5481b8;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.inicio-encabezado h2 {
  margin: 3px 0;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.2;
}

.inicio-encabezado p {
  color: #8793a4;
  font-size: 11px;
  margin: 0;
}

/* ==========================================
   CARGANDO
========================================== */

.cargando-contenido {
  min-height: 300px;
}

.cargando-cabecera {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 16px;
  margin-bottom: 14px;
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
}

.cargando-cabecera strong {
  display: block;
  font-size: 13px;
}

.cargando-cabecera p {
  margin-top: 4px;
  color: #8793a4;
  font-size: 11px;
}

/* ==========================================
   IDENTIDAD CAJA
========================================== */

.caja-identidad {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 13px;
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
}

.caja-identidad-info {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.caja-icono {
  width: 37px;
  height: 37px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #326eb5;
  background: #edf4ff;
  border-radius: 10px;
}

.caja-identidad-texto {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.caja-identidad-texto span {
  font-size: 9px;
  font-weight: 800;
  color: #8793a4;
}

.caja-identidad-texto strong {
  font-size: 13px;
  line-height: 1.3;
}

.caja-identidad-texto small {
  font-size: 10px;
  color: #8793a4;
}

/* ==========================================
   RESUMEN
========================================== */

.resumen-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 11px;
  margin-bottom: 14px;
}

.resumen-card {
  min-width: 0;
  min-height: 104px;
  padding: 13px 15px;
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
}

.resumen-card.principal {
  background: #edf4ff;
  border-color: #d9e8fc;
}

.card-superior {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
  color: #7f8b9c;
  font-size: 10px;
}

.resumen-card > strong {
  display: block;
  font-size: clamp(18px, 1.7vw, 24px);
  font-weight: 800;
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.resumen-card.principal > strong {
  color: #214f8b;
}

.resumen-card > small {
  display: block;
  margin-top: 7px;
  color: #97a1af;
  font-size: 9px;
}

/* ==========================================
   DOS COLUMNAS
========================================== */

.contenido-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: 14px;
  align-items: start;
}

.panel {
  min-width: 0;
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
  overflow: hidden;
}

.panel-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 15px 16px 12px;
  border-bottom: 1px solid #edf0f5;
}

.panel-encabezado h3 {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  font-size: 13px;
  font-weight: 800;
}

.panel-encabezado p {
  margin-top: 4px;
  color: #8793a4;
  font-size: 10px;
}

/* ==========================================
   FORMAS DE PAGO
========================================== */

.formas-lista {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 13px;
}

.forma-card {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 13px;
  border: 1px solid #e6ebf2;
  border-radius: 10px;
}

.forma-titulo {
  display: flex;
  align-items: center;
  gap: 9px;
}

.forma-icono {
  width: 33px;
  height: 33px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #159ec3;
  background: #ecfaff;
  border-radius: 8px;
}

.forma-nombre {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.forma-nombre strong {
  font-size: 11px;
}

.forma-nombre small {
  color: #97a1af;
  font-size: 9px;
}

.forma-datos {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.forma-linea {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 10px;
}

.forma-neto {
  margin-top: 2px;
  padding-top: 8px;
  border-top: 1px solid #e6ebf2;
}

.texto-ingreso {
  color: #25945b;
}

.texto-egreso {
  color: #d65c50;
}

/* ==========================================
   HISTORIAL
========================================== */

.movimientos-lista {
  display: flex;
  flex-direction: column;
}

.movimiento-fila {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 13px;
  border-bottom: 1px solid #edf0f5;
}

.movimiento-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 33px;
  height: 33px;
  border-radius: 9px;
}

.movimiento-icono.ingreso {
  color: #24965a;
  background: #eaf8ef;
}

.movimiento-icono.egreso {
  color: #d15b4e;
  background: #fff0ee;
}

.movimiento-icono.neutral {
  color: #60738e;
  background: #edf3fc;
}

.movimiento-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.movimiento-info strong {
  font-size: 11px;
  line-height: 1.3;
}

.movimiento-info small {
  color: #97a1af;
  font-size: 9px;
  overflow-wrap: anywhere;
}

.movimiento-forma {
  color: #6f829c !important;
}

.movimiento-derecha {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: right;
  flex-shrink: 0;
}

.movimiento-derecha strong {
  font-size: 11px;
  white-space: nowrap;
}

.movimiento-derecha small {
  color: #97a1af;
  font-size: 9px;
}

/* ==========================================
   IMPRESIÓN
========================================== */

.movimiento-imprimir {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-left: 3px;
}

.imprimir-activador {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.movimiento-imprimir :deep(.v-btn) {
  width: 32px;
  height: 32px;
  border-radius: 8px;
}

.movimiento-imprimir :deep(.v-icon) {
  font-size: 17px;
}

.error-impresion {
  margin: 10px 12px;
  font-size: 11px;
}

.movimientos-acciones {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px;
}

/* ==========================================
   ESTADOS
========================================== */

.error-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 35px 20px;
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
  text-align: center;
}

.error-panel h3 {
  font-size: 16px;
}

.error-panel p {
  color: #8793a4;
  font-size: 12px;
}

.sin-datos {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 28px 15px;
  color: #8793a4;
  text-align: center;
  font-size: 11px;
}

.fecha-consulta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 13px;
  color: #8793a4;
  font-size: 10px;
}

.skeleton-card,
.skeleton-panel {
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
}

/* ==========================================
   RESPONSIVE
========================================== */

@media (max-width: 1100px) {
  .contenido-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 950px) {
  .resumen-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .inicio-encabezado {
    align-items: flex-start;
  }

  .inicio-encabezado h2 {
    font-size: 19px;
  }

  .resumen-grid {
    gap: 8px;
  }

  .resumen-card {
    padding: 11px;
    min-height: 98px;
  }

  .resumen-card > strong {
    font-size: 18px;
  }

  .card-superior {
    font-size: 9px;
  }

  .caja-identidad {
    padding: 10px 12px;
  }

  .panel-encabezado {
    padding: 12px;
  }

  .movimiento-fila {
    padding: 10px;
    gap: 8px;
  }

  .movimiento-derecha strong {
    font-size: 10px;
  }

  .movimiento-imprimir {
    margin-left: 0;
  }

  .movimiento-imprimir :deep(.v-btn) {
    width: 29px;
    height: 29px;
  }

  .movimiento-imprimir :deep(.v-icon) {
    font-size: 16px;
  }
}
</style>