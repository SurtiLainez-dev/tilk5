
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useCajaDetallePago } from '@app/composables/caja/useCajaDetallePago'

const props = defineProps<{
  ventaSlug: string
}>()

const emit = defineEmits<{
  volver: []
}>()

const slug = computed(() => props.ventaSlug)

const {
  detalle,
  auditoria,
  planPagos,
  recibos,
  formasPago,
  cargando,
  cargandoPlan,
  cargandoRecibos,
  cargandoFormas,
  error,
  errorPlan,
  errorRecibos,
  errorFormas,
  puedePostear,
  inconsistencias,
  cargarPrincipal,
  cargarPlan,
  cargarRecibos,
  cargarFormas,
} = useCajaDetallePago(slug)

type Pestana = 'abonar' | 'pagos' | 'recibos' | 'dxc'

const pestana = ref<Pestana>('abonar')
const monto = ref<number | null>(null)
const formaPagoId = ref<string | null>(null)
const observacion = ref('')

const moneda = (valor: unknown) =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
    }).format(Number(valor) || 0)

const fecha = (valor: string | null | undefined) =>
    valor ? String(valor).slice(0, 10) : '—'

const nombreCliente = computed(() => {
  const c = detalle.value?.cliente
  if (!c) return 'Cliente no disponible'
  return `${c.nombres || ''} ${c.apellidos || ''}`.trim()
})

const opcionesFormas = computed(() =>
    formasPago.value.map(f => ({
      title: f.nombre,
      value: f.id,
    })),
)

const estadoVenta = computed(() =>
    Number(detalle.value?.venta.estado) === 2 ? 'En mora' : 'Al día',
)

const abrirPestana = async (nueva: Pestana) => {
  pestana.value = nueva

  if (nueva === 'pagos') await cargarPlan()
  if (nueva === 'recibos') await cargarRecibos()
  if (nueva === 'abonar' && !formasPago.value.length) {
    await cargarFormas()
  }
}

watch(
    slug,
    () => {
      pestana.value = 'abonar'
      monto.value = null
      formaPagoId.value = null
      observacion.value = ''
      void cargarFormas()
    },
    { immediate: true },
)
</script>

<template>
  <div class="caja-detalle">

    <!-- NAVEGACIÓN -->
    <div class="navegacion">
      <v-btn
          variant="outlined"
          color="grey-darken-3"
          rounded="lg"
          prepend-icon="mdi-arrow-left"
          class="btn-volver"
          @click="emit('volver')"
      >
        Volver a cuentas
      </v-btn>

      <div class="navegacion-titulo">
        <span>TILK / CAJA / POSTEO</span>
        <h2>Detalle de cuenta</h2>
      </div>
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        rounded="lg"
        class="mb-4"
    >
      {{ error }}
      <template #append>
        <v-btn size="small" variant="text" @click="cargarPrincipal">
          Reintentar
        </v-btn>
      </template>
    </v-alert>

    <div v-if="cargando" class="cargando">
      <v-progress-circular indeterminate size="30" />
      <span>Consultando información de la cuenta...</span>
    </div>

    <template v-else-if="detalle">

      <!-- CLIENTE Y CRÉDITO -->
      <div class="cabecera-grid">
        <section class="panel cliente-panel">
          <div class="cliente-avatar">
            <v-icon icon="mdi-account-outline" size="26" />
          </div>

          <div class="cliente-datos">
            <span class="etiqueta">CLIENTE</span>
            <h3>{{ nombreCliente }}</h3>

            <div class="cliente-meta">
              <span>
                <v-icon icon="mdi-card-account-details-outline" size="15" />
                {{ detalle.cliente?.identidad || 'Sin identidad' }}
              </span>
              <span>
                <v-icon icon="mdi-receipt-text-outline" size="15" />
                {{ detalle.venta.cod }}
              </span>
            </div>

            <div class="cliente-estados">
              <v-chip
                  size="small"
                  variant="tonal"
                  :color="Number(detalle.venta.estado) === 2 ? 'deep-orange' : 'success'"
              >
                {{ estadoVenta }}
              </v-chip>

              <v-chip size="small" variant="outlined">
                {{ detalle.venta.dias_mora }} días de mora
              </v-chip>
            </div>
          </div>
        </section>

        <section class="panel credito-panel">
          <div class="credito-superior">
            <span class="etiqueta">CRÉDITO DISPONIBLE</span>
            <v-icon icon="mdi-credit-card-outline" size="21" />
          </div>

          <strong class="credito-valor">
            {{
              detalle.cliente?.credito
                  ? moneda(detalle.cliente.credito.disponible)
                  : 'No disponible'
            }}
          </strong>

          <div v-if="detalle.cliente?.credito" class="credito-desglose">
            <div>
              <span>Aprobado</span>
              <strong>{{ moneda(detalle.cliente.credito.aprobado) }}</strong>
            </div>
            <div>
              <span>Utilizado</span>
              <strong>{{ moneda(detalle.cliente.credito.utilizado) }}</strong>
            </div>
          </div>
        </section>
      </div>

      <!-- SALDOS -->
      <section class="saldos-seccion">
        <div class="titulo-seccion">
          <v-icon icon="mdi-finance" size="19" />
          <h3>Resumen financiero</h3>
        </div>

        <div class="saldos-grid">
          <div class="saldo-card saldo-principal">
            <span>Saldo actual</span>
            <strong>{{ moneda(detalle.venta.saldo_actual) }}</strong>
            <v-icon icon="mdi-wallet-outline" size="20" />
          </div>

          <div class="saldo-card">
            <span>Para ponerse al día</span>
            <strong>{{ moneda(detalle.venta.para_ponerse_al_dia) }}</strong>
          </div>

          <div class="saldo-card">
            <span>Saldo en mora</span>
            <strong>{{ moneda(detalle.venta.saldo_en_mora) }}</strong>
          </div>

          <div class="saldo-card">
            <span>Capital en mora</span>
            <strong>{{ moneda(detalle.venta.saldo_capital_en_mora) }}</strong>
          </div>

          <div class="saldo-card">
            <span>Saldo inicial</span>
            <strong>{{ moneda(detalle.venta.saldo_inicial) }}</strong>
          </div>

          <div class="saldo-card">
            <span>Saldo capital</span>
            <strong>{{ moneda(detalle.venta.saldo_actual_cap) }}</strong>
          </div>
        </div>
      </section>

      <!-- ARTÍCULOS -->
      <section class="panel articulos-panel">
        <div class="titulo-seccion">
          <v-icon icon="mdi-package-variant-closed" size="19" />
          <h3>Artículos de la venta</h3>
          <span class="articulos-total">
            {{ detalle.articulos.length }} artículos
          </span>
        </div>

        <div v-if="!detalle.articulos.length" class="sin-datos">
          No se encontraron artículos asociados.
        </div>

        <div
            v-for="(articulo, i) in detalle.articulos"
            :key="`${articulo.codigo_sistema}-${i}`"
            class="articulo-fila"
        >
          <div class="articulo-icono">
            <v-icon icon="mdi-package-variant" size="20" />
          </div>

          <div class="articulo-info">
            <strong>{{ articulo.nombre_articulo }}</strong>
            <span>
              {{ articulo.marca || 'Sin marca' }}
              · {{ articulo.modelo || 'Sin modelo' }}
              · {{ articulo.codigo_sistema }}
            </span>
          </div>

          <span class="articulo-cantidad">
            Cant. {{ articulo.cantidad }}
          </span>
        </div>
      </section>

      <!-- AUDITORÍA -->
      <div class="auditoria">
        <v-alert
            v-if="!auditoria"
            type="warning"
            variant="tonal"
            density="compact"
            rounded="lg"
        >
          No se ha podido verificar la auditoría.
          El pago permanecerá bloqueado.
        </v-alert>

        <v-alert
            v-else-if="!puedePostear"
            type="error"
            variant="tonal"
            density="compact"
            rounded="lg"
        >
          <strong>Esta cuenta necesita revisión antes de recibir un pago.</strong>
          <p class="mt-1">{{ auditoria.mensaje }}</p>

          <div
              v-for="d in inconsistencias"
              :key="d.campo"
              class="mt-2"
          >
            <strong>{{ d.campo }}</strong>:
            registrado {{ d.almacenado ?? 'Sin dato' }},
            esperado {{ d.esperado ?? 'Sin dato' }}
          </div>
        </v-alert>

        <v-alert
            v-else
            type="success"
            variant="tonal"
            density="compact"
            rounded="lg"
        >
          Auditoría de saldos correcta. La cuenta está lista
          para continuar cuando se habilite el procesamiento de pagos.
        </v-alert>
      </div>

      <!-- PESTAÑAS -->
      <div class="pestanas" role="tablist" aria-label="Operaciones de la cuenta">
        <button
            type="button"
            role="tab"
            :aria-selected="pestana === 'abonar'"
            :class="{ activa: pestana === 'abonar' }"
            @click="abrirPestana('abonar')"
        >
          <v-icon icon="mdi-cash-plus" size="19" />
          Abonar
        </button>

        <button
            type="button"
            role="tab"
            :aria-selected="pestana === 'pagos'"
            :class="{ activa: pestana === 'pagos' }"
            @click="abrirPestana('pagos')"
        >
          <v-icon icon="mdi-calendar-month-outline" size="19" />
          Tabla de pagos
        </button>

        <button
            type="button"
            role="tab"
            :aria-selected="pestana === 'recibos'"
            :class="{ activa: pestana === 'recibos' }"
            @click="abrirPestana('recibos')"
        >
          <v-icon icon="mdi-receipt-text-outline" size="19" />
          Recibos anteriores
        </button>

        <button
            type="button"
            role="tab"
            :aria-selected="pestana === 'dxc'"
            :class="{ activa: pestana === 'dxc' }"
            @click="abrirPestana('dxc')"
        >
          <v-icon icon="mdi-file-document-outline" size="19" />
          DXC
        </button>
      </div>

      <!-- ABONAR -->
      <section v-if="pestana === 'abonar'" class="panel contenido-pestana">
        <div class="contenido-encabezado">
          <div>
            <h3>Registrar nuevo abono</h3>
            <p>Introduce el monto y selecciona la forma de pago.</p>
          </div>
          <v-icon icon="mdi-cash-register" size="24" />
        </div>

        <div class="abono-grid">
          <div class="abono-formulario">
            <div class="campos-grid">
              <v-text-field
                  v-model.number="monto"
                  label="Monto a abonar (L)"
                  type="number"
                  min="0.01"
                  step="0.01"
                  variant="outlined"
                  density="comfortable"
                  hide-details="auto"
                  prepend-inner-icon="mdi-cash"
                  :disabled="!puedePostear"
              />

              <v-select
                  v-model="formaPagoId"
                  label="Forma de pago"
                  :items="opcionesFormas"
                  :loading="cargandoFormas"
                  :disabled="!puedePostear || cargandoFormas"
                  variant="outlined"
                  density="comfortable"
                  hide-details="auto"
                  prepend-inner-icon="mdi-credit-card-outline"
              />
            </div>

            <v-alert
                v-if="errorFormas"
                type="warning"
                variant="tonal"
                density="compact"
                class="mt-3"
            >
              {{ errorFormas }}
              <v-btn size="x-small" variant="text" @click="cargarFormas">
                Reintentar
              </v-btn>
            </v-alert>

            <v-textarea
                v-model="observacion"
                label="Observación del pago"
                variant="outlined"
                density="comfortable"
                rows="2"
                auto-grow
                hide-details="auto"
                class="mt-4"
                :disabled="!puedePostear"
            />
          </div>

          <aside class="abono-resumen">
            <span class="etiqueta">RESUMEN DEL ABONO</span>

            <div class="abono-resumen-linea">
              <span>Saldo actual</span>
              <strong>{{ moneda(detalle.venta.saldo_actual) }}</strong>
            </div>

            <div class="abono-resumen-linea">
              <span>Monto ingresado</span>
              <strong>{{ moneda(monto) }}</strong>
            </div>

            <div class="abono-resumen-total">
              <span>Saldo estimado después del abono</span>
              <strong>
                {{
                  moneda(
                      Number(detalle.venta.saldo_actual) -
                      (Number(monto) || 0)
                  )
                }}
              </strong>
            </div>

            <p class="abono-advertencia">
              Cálculo visual orientativo. El saldo definitivo y la
              distribución se determinarán en NestJS.
            </p>
          </aside>
        </div>

        <div class="distribucion-info">
          <v-icon icon="mdi-information-outline" size="19" />
          <span>
            La distribución entre cuotas, capital, intereses y mora
            se habilitará cuando implementemos el cálculo en NestJS.
          </span>
        </div>

        <div class="acciones">
          <v-btn
              variant="outlined"
              color="grey-darken-3"
              prepend-icon="mdi-calculator"
              rounded="lg"
              disabled
          >
            Distribuir pago
          </v-btn>

          <v-btn
              color="primary"
              prepend-icon="mdi-check-circle-outline"
              rounded="lg"
              disabled
          >
            Procesar pago
          </v-btn>
        </div>
      </section>

      <!-- TABLA DE PAGOS -->
      <section v-if="pestana === 'pagos'" class="panel contenido-pestana">
        <div class="contenido-encabezado">
          <div>
            <h3>Tabla de pagos</h3>
            <p>Cuotas, vencimientos y saldos pendientes.</p>
          </div>
          <v-icon icon="mdi-calendar-month-outline" size="24" />
        </div>

        <v-alert
            v-if="errorPlan"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-3"
        >
          {{ errorPlan }}
          <v-btn variant="text" size="small" @click="cargarPlan(true)">
            Reintentar
          </v-btn>
        </v-alert>

        <v-progress-linear
            v-if="cargandoPlan"
            indeterminate
            color="primary"
            class="mb-3"
        />

        <div v-if="!cargandoPlan && !planPagos.length" class="sin-datos">
          No hay cuotas para mostrar.
        </div>

        <div v-else class="tabla-scroll">
          <table class="tabla-datos">
            <thead>
            <tr>
              <th>Cuota</th>
              <th>Vencimiento</th>
              <th>Estado</th>
              <th class="derecha">Total</th>
              <th class="derecha">Abonado</th>
              <th class="derecha">Saldo</th>
              <th class="derecha">Capital</th>
              <th class="derecha">Mora</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="(p, i) in planPagos" :key="i">
              <td>{{ p.detalle }}</td>
              <td>{{ fecha(p.fecha_pago) }}</td>
              <td>
                  <span :class="{ 'texto-mora': p.estado === 2 }">
                    {{
                      p.estado === 2
                          ? 'En mora'
                          : p.estado === 1
                              ? 'Pendiente'
                              : 'Finalizado'
                    }}
                  </span>
              </td>
              <td class="derecha">{{ moneda(p.total_pago) }}</td>
              <td class="derecha">{{ moneda(p.total_abonado) }}</td>
              <td class="derecha">{{ moneda(p.saldo_actual) }}</td>
              <td class="derecha">{{ moneda(p.saldo_cap) }}</td>
              <td class="derecha">{{ moneda(p.mora) }}</td>
            </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- RECIBOS -->
      <section v-if="pestana === 'recibos'" class="panel contenido-pestana">
        <div class="contenido-encabezado">
          <div>
            <h3>Recibos anteriores</h3>
            <p>Historial de pagos registrados.</p>
          </div>
          <v-icon icon="mdi-receipt-text-outline" size="24" />
        </div>

        <v-alert
            v-if="errorRecibos"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-3"
        >
          {{ errorRecibos }}
          <v-btn variant="text" size="small" @click="cargarRecibos(true)">
            Reintentar
          </v-btn>
        </v-alert>

        <v-progress-linear
            v-if="cargandoRecibos"
            indeterminate
            color="primary"
            class="mb-3"
        />

        <div v-if="!cargandoRecibos && !recibos.length" class="sin-datos">
          No hay recibos registrados para esta cuenta.
        </div>

        <div v-else class="tabla-scroll">
          <table class="tabla-datos">
            <thead>
            <tr>
              <th>Recibo</th>
              <th>Fecha</th>
              <th>Forma de pago</th>
              <th class="derecha">Monto</th>
              <th class="derecha">Saldo nuevo</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="(r, i) in recibos" :key="`${r.codigo}-${i}`">
              <td><strong>{{ r.codigo }}</strong></td>
              <td>{{ fecha(r.fecha) }} {{ r.hora }}</td>
              <td>{{ r.forma_pago }}</td>
              <td class="derecha">{{ moneda(r.total) }}</td>
              <td class="derecha">{{ moneda(r.saldo_nuevo) }}</td>
            </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- DXC -->
      <section v-if="pestana === 'dxc'" class="panel contenido-pestana">
        <div class="contenido-encabezado">
          <div>
            <h3>Documentos por cobrar (DXC)</h3>
            <p>Consulta y selección de documentos pendientes de cobro.</p>
          </div>
          <v-icon icon="mdi-file-document-multiple-outline" size="24" />
        </div>

        <div class="dxc-vacio">
          <v-icon icon="mdi-file-document-outline" size="34" />
          <h4>Selección de documentos por cobrar</h4>
          <p>
            Esta sección se conectará al módulo DXC del backend.
            Todavía no se están consultando ni modificando documentos.
          </p>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.caja-detalle {
  width: 100%;
  min-width: 0;
  padding-bottom: 30px;
  color: #253247;
}

.navegacion {
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.btn-volver {
  text-transform: none;
  letter-spacing: 0;
  font-weight: 700;
}

.navegacion-titulo span,
.etiqueta {
  display: block;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.8px;
  color: #8995a5;
}

.navegacion-titulo h2 {
  font-size: 21px;
  font-weight: 800;
  margin-top: 3px;
}

.panel {
  min-width: 0;
  background: #fff;
  border: 1px solid #e5eaf0;
  border-radius: 14px;
}

.cargando {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 13px;
  padding: 50px 15px;
  color: #8490a0;
  font-size: 12px;
}

.cabecera-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 13px;
  margin-bottom: 23px;
}

.cliente-panel {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 20px;
}

.cliente-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  border-radius: 13px;
  background: #eef3fa;
  color: #466c9e;
}

.cliente-datos {
  flex: 1;
  min-width: 0;
}

.cliente-datos h3 {
  margin: 6px 0 10px;
  font-size: 19px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.cliente-meta,
.cliente-estados {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.cliente-meta {
  font-size: 11px;
  color: #8490a0;
}

.cliente-meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.cliente-estados {
  margin-top: 13px;
}

.credito-panel {
  padding: 20px;
}

.credito-superior {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #8090a4;
}

.credito-valor {
  display: block;
  margin: 10px 0 17px;
  font-size: clamp(20px, 2vw, 27px);
  font-weight: 800;
  overflow-wrap: anywhere;
}

.credito-desglose {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  flex-wrap: wrap;
  padding-top: 13px;
  border-top: 1px solid #edf0f4;
}

.credito-desglose div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.credito-desglose span {
  font-size: 10px;
  color: #929dad;
}

.credito-desglose strong {
  font-size: 12px;
}

.saldos-seccion {
  margin-bottom: 23px;
}

.titulo-seccion {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 13px;
  color: #40536e;
}

.titulo-seccion h3 {
  font-size: 14px;
  font-weight: 800;
}

.saldos-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11px;
}

.saldo-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 17px;
  border: 1px solid #e6eaf0;
  border-radius: 12px;
  background: #fff;
}

.saldo-card span {
  font-size: 11px;
  color: #8995a5;
}

.saldo-card strong {
  font-size: clamp(15px, 1.6vw, 21px);
  font-weight: 800;
  overflow-wrap: anywhere;
}

.saldo-principal {
  background: #f1f5fb;
  border-color: #dce6f4;
}

.saldo-principal strong {
  color: #2e5488;
}

.saldo-principal > .v-icon {
  position: absolute;
  right: 16px;
  top: 16px;
  color: #7492b8;
}

.articulos-panel {
  padding: 18px 20px;
  margin-bottom: 16px;
}

.articulos-total {
  margin-left: auto;
  font-size: 11px;
  color: #8b96a6;
}

.articulo-fila {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid #eef1f5;
}

.articulo-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 36px;
  height: 36px;
  border-radius: 9px;
  background: #f3f6fa;
  color: #8190a5;
}

.articulo-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
  min-width: 0;
}

.articulo-info strong {
  font-size: 12px;
  overflow-wrap: anywhere;
}

.articulo-info span {
  font-size: 11px;
  color: #8a96a6;
  overflow-wrap: anywhere;
}

.articulo-cantidad {
  flex-shrink: 0;
  padding: 5px 9px;
  background: #f2f5f9;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
}

.sin-datos {
  padding: 22px;
  text-align: center;
  font-size: 12px;
  color: #8995a5;
}

.auditoria {
  margin-bottom: 20px;
}

.pestanas {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding: 5px;
  margin-bottom: 15px;
  border-radius: 12px;
  background: #f2f5f9;
  scrollbar-width: thin;
}

.pestanas button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1 0 auto;
  min-height: 42px;
  padding: 10px 14px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: #758397;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.pestanas button.activa {
  background: #fff;
  border-color: #e3e8ef;
  color: #315b92;
  box-shadow: 0 1px 4px rgba(30, 45, 70, 0.06);
}

.pestanas button:focus-visible {
  outline: 2px solid #315b92;
  outline-offset: -2px;
}

.contenido-pestana {
  padding: 22px;
}

.contenido-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 23px;
}

.contenido-encabezado h3 {
  font-size: 17px;
  font-weight: 800;
}

.contenido-encabezado p {
  margin-top: 5px;
  font-size: 12px;
  color: #8995a5;
}

.contenido-encabezado > .v-icon {
  color: #8094af;
}

.abono-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(250px, 1fr);
  gap: 22px;
}

.abono-formulario {
  min-width: 0;
}

.campos-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
}

.abono-resumen {
  min-width: 0;
  padding: 19px;
  background: #f6f8fb;
  border: 1px solid #e8edf3;
  border-radius: 12px;
}

.abono-resumen-linea,
.abono-resumen-total {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 17px;
  font-size: 12px;
}

.abono-resumen-linea span {
  color: #7f8b9b;
}

.abono-resumen-linea strong {
  overflow-wrap: anywhere;
  text-align: right;
}

.abono-resumen-total {
  flex-direction: column;
  gap: 7px;
  padding-top: 14px;
  border-top: 1px solid #e0e6ee;
}

.abono-resumen-total span {
  color: #718096;
}

.abono-resumen-total strong {
  font-size: 23px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.abono-advertencia {
  margin-top: 13px;
  font-size: 10px;
  line-height: 1.6;
  color: #8a96a6;
}

.distribucion-info {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 20px;
  padding: 13px 15px;
  border-radius: 10px;
  background: #f5f7fa;
  color: #748196;
  font-size: 11px;
  line-height: 1.6;
}

.distribucion-info .v-icon {
  flex-shrink: 0;
}

.acciones {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.acciones :deep(.v-btn) {
  text-transform: none;
  letter-spacing: 0;
  font-weight: 700;
}

.tabla-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.tabla-datos {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}

.tabla-datos th {
  padding: 13px;
  background: #f5f7fa;
  color: #8490a0;
  font-weight: 700;
  text-align: left;
}

.tabla-datos td {
  padding: 13px;
  border-bottom: 1px solid #edf0f4;
}

.tabla-datos tbody tr:hover {
  background: #fafbfd;
}

.tabla-datos .derecha {
  text-align: right;
}

.texto-mora {
  color: #b65b2c;
  font-weight: 800;
}

.dxc-vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 45px 15px;
  text-align: center;
  color: #8794a6;
}

.dxc-vacio h4 {
  margin-top: 14px;
  font-size: 15px;
  color: #34445b;
}

.dxc-vacio p {
  max-width: 430px;
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.7;
}

@media (max-width: 1100px) {
  .abono-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 850px) {
  .cabecera-grid {
    grid-template-columns: 1fr;
  }

  .saldos-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pestanas button {
    flex: 0 0 auto;
  }
}

@media (max-width: 600px) {
  .navegacion {
    gap: 12px;
    align-items: flex-start;
  }

  .navegacion-titulo h2 {
    font-size: 18px;
  }

  .cliente-panel,
  .credito-panel,
  .contenido-pestana {
    padding: 15px;
  }

  .cliente-panel {
    gap: 10px;
  }

  .cliente-avatar {
    flex-basis: 40px;
    width: 40px;
    height: 40px;
  }

  .cliente-datos h3 {
    font-size: 16px;
  }

  .saldos-grid {
    gap: 8px;
  }

  .saldo-card {
    padding: 12px;
  }

  .saldo-card strong {
    font-size: 15px;
  }

  .campos-grid {
    grid-template-columns: 1fr;
  }

  .articulos-panel {
    padding: 14px;
  }

  .articulo-fila {
    flex-wrap: wrap;
  }

  .articulo-cantidad {
    margin-left: 48px;
  }

  .acciones {
    flex-direction: column;
  }

  .acciones :deep(.v-btn) {
    width: 100%;
  }

  .contenido-encabezado h3 {
    font-size: 15px;
  }
}

@media (max-width: 380px) {
  .saldos-grid {
    grid-template-columns: 1fr;
  }

  .cliente-panel {
    flex-wrap: wrap;
  }
}
</style>
