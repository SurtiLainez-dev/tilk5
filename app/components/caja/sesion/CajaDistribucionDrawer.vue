

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import type {
  CajaDistribucionRespuesta,
  CajaDistribucionCliente,
  CajaDistribucionFormaPago,
} from '@app/types/caja/caja-distribucion.types'

// ==========================================
// PROPIEDADES
// ==========================================

const props = defineProps<{
  modelValue: boolean
  resultado: CajaDistribucionRespuesta | null
  cliente: CajaDistribucionCliente | null
  formaPago: CajaDistribucionFormaPago | string | null
  observacion?: string
  errorProcesamiento?: string | null
}>()

// ==========================================
// EVENTOS
// ==========================================

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  procesar: [operacionId: string]
}>()

// ==========================================
// ESTADO
// ==========================================

const pestaña = ref<'distribucion' | 'recibo'>(
    'distribucion',
)

// ==========================================
// CONTROL DEL DRAWER
// ==========================================

const abierto = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    emit('update:modelValue', value)
  },
})

// ==========================================
// REINICIAR PESTAÑA AL ABRIR
// ==========================================

watch(
    () => props.modelValue,
    (value) => {
      if (value) {
        pestaña.value = 'distribucion'
      }
    },
)

// ==========================================
// DATOS DEL CLIENTE
// ==========================================

const nombreCliente = computed(() => {
  if (!props.cliente) {
    return 'Cliente no disponible'
  }

  return [
    props.cliente.nombres,
    props.cliente.apellidos,
  ]
      .filter(Boolean)
      .join(' ')
      .trim()
})

// ==========================================
// FORMA DE PAGO
// ==========================================

const nombreFormaPago = computed(() => {
  if (!props.formaPago) {
    return 'No seleccionada'
  }

  if (typeof props.formaPago === 'string') {
    return props.formaPago
  }

  return props.formaPago.nombre
})

// ==========================================
// DISTRIBUCIÓN Y RESUMEN
// ==========================================

const filas = computed(() => {
  return props.resultado?.distribucion ?? []
})

const resumen = computed(() => {
  return props.resultado?.resumen ?? null
})

// ==========================================
// IDENTIFICADOR DE LA OPERACIÓN
// GENERADO POR NESTJS AL DISTRIBUIR
// ==========================================

const operacionId = computed<string | null>(() => {
  const uuid = props.resultado?.operacion_id

  if (typeof uuid !== 'string') {
    return null
  }

  const valor = uuid.trim()

  return valor || null
})

// ==========================================
// ESTADO DE LA OPERACIÓN
// ==========================================

const estadoOperacion = computed(() => {
  return props.resultado?.estado_operacion ?? null
})

// ==========================================
// VALIDAR SI EL PAGO PUEDE PROCESARSE
// ==========================================

const puedeProcesar = computed(() => {
  if (!props.resultado) {
    return false
  }

  if (!operacionId.value) {
    return false
  }

  if (estadoOperacion.value !== 'PENDIENTE') {
    return false
  }

  if (!Array.isArray(props.resultado.distribucion)) {
    return false
  }

  if (props.resultado.distribucion.length === 0) {
    return false
  }

  const total = Number(
      props.resultado.resumen?.total_distribuido ?? 0,
  )

  if (!Number.isFinite(total) || total <= 0) {
    return false
  }

  return true
})

// ==========================================
// FORMATO DE DINERO
// ==========================================

const dinero = (
    valor: string | number | null | undefined,
): string => {
  const numero = Number(valor ?? 0)

  const cantidad = Number.isFinite(numero)
      ? numero
      : 0

  return `L ${cantidad.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

// ==========================================
// CERRAR DRAWER
// ==========================================

const cerrar = () => {
  abierto.value = false
}

// ==========================================
// CAMBIAR VISTA
// ==========================================

const mostrarDistribucion = () => {
  pestaña.value = 'distribucion'
}

const mostrarRecibo = () => {
  pestaña.value = 'recibo'
}

// ==========================================
// SOLICITAR PROCESAMIENTO DEL PAGO
// ==========================================
// Este componente NO registra el pago.
//
// Envía el UUID al componente padre.
// El padre realizará la petición a NestJS.
//
// No generamos un UUID nuevo.
// Utilizamos exclusivamente el que
// devolvió /caja/pagos/distribuir.
// ==========================================

const solicitarProcesamiento = () => {
  if (!puedeProcesar.value) {
    return
  }

  const uuid = operacionId.value

  if (!uuid) {
    return
  }

  emit('procesar', uuid)
}
</script>




<template>
  <!--
      Utilizamos v-dialog en lugar de
      v-navigation-drawer para evitar
      dependencia de v-layout.
  -->
  <v-dialog
      v-model="abierto"
      max-width="none"
      scrollable
      transition="slide-x-reverse-transition"
      content-class="caja-distribucion-dialog"
  >
    <v-card
        class="caja-distribucion-panel"
        rounded="0"
        elevation="8"
    >
      <!-- ==================================
           ENCABEZADO
      =================================== -->

      <div class="drawer-header">
        <div class="d-flex align-center ga-3">
          <v-avatar
              color="primary"
              variant="tonal"
              rounded="lg"
              size="44"
          >
            <v-icon
                icon="mdi-calculator-variant-outline"
                size="24"
            />
          </v-avatar>

          <div>
            <div class="drawer-titulo">
              Distribución del pago
            </div>

            <div class="drawer-subtitulo">
              Simulación de abono
            </div>
          </div>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            @click="cerrar"
        />
      </div>

      <v-divider />

      <!-- ==================================
           CONTENIDO
      =================================== -->

      <v-card-text class="drawer-contenido">
        <v-alert
            v-if="errorProcesamiento"
            type="error"
            variant="tonal"
            class="mb-4"
        >
          {{ errorProcesamiento }}
        </v-alert>
        <template v-if="resultado">
          <!-- ADVERTENCIA -->

          <v-alert
              type="info"
              variant="tonal"
              density="comfortable"
              rounded="lg"
              class="mb-4"
          >
            Esta es una simulación.
            No se ha registrado ningún pago
            ni se han modificado los saldos.
          </v-alert>

          <!-- ==================================
               CLIENTE Y CUENTA
          =================================== -->

          <v-card
              variant="outlined"
              rounded="lg"
              class="mb-4"
          >
            <v-card-text>
              <div class="seccion-etiqueta mb-2">
                INFORMACIÓN DEL CLIENTE
              </div>

              <div class="cliente-nombre">
                {{ nombreCliente }}
              </div>

              <div
                  v-if="cliente?.identidad"
                  class="text-body-2 text-medium-emphasis mt-1"
              >
                Identidad:
                {{ cliente.identidad }}
              </div>

              <div class="datos-cliente mt-3">
                <div>
                  <span>Cuenta</span>
                  <strong>
                    {{ resultado.venta.codigo }}
                  </strong>
                </div>

                <div>
                  <span>Forma de pago</span>
                  <strong>
                    {{ nombreFormaPago }}
                  </strong>
                </div>
              </div>

              <div
                  v-if="observacion"
                  class="observacion mt-3"
              >
                <strong>Observación:</strong>
                {{ observacion }}
              </div>
            </v-card-text>
          </v-card>

          <!-- ==================================
               TOTAL DEL ABONO
          =================================== -->

          <v-card
              color="primary"
              variant="tonal"
              rounded="lg"
              class="mb-4"
          >
            <v-card-text class="text-center">
              <div class="total-etiqueta">
                TOTAL DEL ABONO
              </div>

              <div class="monto-principal">
                {{
                  dinero(
                      resumen?.total_distribuido
                  )
                }}
              </div>
            </v-card-text>
          </v-card>

          <!-- ==================================
               RESUMEN
          =================================== -->

          <v-row dense class="mb-4">
            <v-col cols="12" sm="6">
              <v-card
                  variant="outlined"
                  rounded="lg"
              >
                <v-card-text>
                  <div class="resumen-etiqueta">
                    Abono a saldo_cap
                  </div>

                  <div class="resumen-valor">
                    {{
                      dinero(
                          resumen?.total_abono_saldo_cap
                      )
                    }}
                  </div>
                </v-card-text>
              </v-card>
            </v-col>

            <v-col cols="12" sm="6">
              <v-card
                  variant="outlined"
                  rounded="lg"
              >
                <v-card-text>
                  <div class="resumen-etiqueta">
                    Abono a mora
                  </div>

                  <div class="resumen-valor">
                    {{
                      dinero(
                          resumen?.total_mora
                      )
                    }}
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <!-- ==================================
               PESTAÑAS
          =================================== -->

          <div class="drawer-tabs mb-4">
            <v-btn
                :variant="
                                pestaña === 'distribucion'
                                    ? 'flat'
                                    : 'text'
                            "
                :color="
                                pestaña === 'distribucion'
                                    ? 'primary'
                                    : undefined
                            "
                prepend-icon="mdi-table"
                @click="mostrarDistribucion"
            >
              Distribución
            </v-btn>

            <v-btn
                :variant="
                                pestaña === 'recibo'
                                    ? 'flat'
                                    : 'text'
                            "
                :color="
                                pestaña === 'recibo'
                                    ? 'primary'
                                    : undefined
                            "
                prepend-icon="mdi-receipt-text-outline"
                @click="mostrarRecibo"
            >
              Vista del recibo
            </v-btn>
          </div>

          <!-- ==================================
               TABLA DE DISTRIBUCIÓN
          =================================== -->

          <template
              v-if="pestaña === 'distribucion'"
          >

            <div class="seccion-titulo mb-3">
              Obligaciones afectadas
            </div>

            <div class="tabla-scroll">
              <table class="tabla-distribucion-simple">
                <thead>
                <tr>
                  <th>Pago afectado</th>
                  <th>Concepto</th>
                  <th>Saldo anterior</th>
                  <th>Abono</th>
                  <th>Saldo restante</th>
                </tr>
                </thead>

                <tbody>
                <template
                    v-for="(fila, index) in filas"
                    :key="index"
                >
                  <!-- MORA -->
                  <tr v-if="Number(fila.abono_mora) > 0">
                    <td class="pago-nombre">
                      {{ fila.detalle }}
                    </td>

                    <td>
                      <v-chip
                          color="warning"
                          variant="tonal"
                          size="x-small"
                      >
                        Mora
                      </v-chip>
                    </td>

                    <td>
                      {{ dinero(fila.mora_antes) }}
                    </td>

                    <td class="abono-positivo">
                      {{ dinero(fila.abono_mora) }}
                    </td>

                    <td>
                      {{ dinero(fila.mora_despues) }}
                    </td>
                  </tr>

                  <!-- CAPITAL / SALDO_CAP -->
                  <tr v-if="Number(fila.abono_saldo_cap) > 0">
                    <td class="pago-nombre">
                      {{ fila.detalle }}
                    </td>

                    <td>
                      <v-chip
                          color="primary"
                          variant="tonal"
                          size="x-small"
                      >
                        Capital
                      </v-chip>
                    </td>

                    <td>
                      {{ dinero(fila.saldo_cap_antes) }}
                    </td>

                    <td class="abono-positivo">
                      {{ dinero(fila.abono_saldo_cap) }}
                    </td>

                    <td>
                      {{ dinero(fila.saldo_cap_despues) }}
                    </td>
                  </tr>
                </template>
                </tbody>

                <tfoot>
                <tr>
                  <td colspan="3">
                    TOTAL DISTRIBUIDO
                  </td>

                  <td class="abono-positivo">
                    {{ dinero(resumen?.total_distribuido) }}
                  </td>

                  <td></td>
                </tr>
                </tfoot>
              </table>
            </div>


            <!-- RESUMEN DE LA CUENTA -->

            <v-card
                color="primary"
                variant="tonal"
                rounded="lg"
                class="mt-4"
            >
              <v-card-text>
                <div class="seccion-titulo mb-3">
                  Resumen de la cuenta
                </div>

                <div class="linea-resumen">
                  <span>Saldo anterior</span>

                  <strong>
                    {{
                      dinero(
                          resultado.venta.saldo_actual
                      )
                    }}
                  </strong>
                </div>

                <div class="linea-resumen">
                  <span>Abono</span>

                  <strong>
                    -
                    {{
                      dinero(
                          resumen?.total_distribuido
                      )
                    }}
                  </strong>
                </div>

                <v-divider class="my-3" />

                <div class="linea-resumen saldo-final">
                  <span>Nuevo saldo estimado</span>

                  <strong>
                    {{
                      dinero(
                          resumen?.saldo_venta_estimado
                      )
                    }}
                  </strong>
                </div>
              </v-card-text>
            </v-card>
          </template>

          <!-- ==================================
               VISTA PREVIA DEL RECIBO
          =================================== -->

          <template v-else>
            <div class="seccion-titulo mb-3">
              Vista previa del comprobante
            </div>

            <div class="recibo-preview">
              <!-- MARCA DE AGUA -->

              <div class="recibo-marca-agua">
                NO ES UN RECIBO OFICIAL
              </div>

              <div class="recibo-contenido">
                <!-- ENCABEZADO -->

                <div class="recibo-encabezado">
                  <h2>
                    SURTIDORA LAINEZ
                  </h2>

                  <p>
                    VISTA PREVIA DE ABONO
                  </p>

                  <p class="recibo-advertencia">
                    DOCUMENTO NO OFICIAL
                  </p>
                </div>

                <div class="recibo-separador" />

                <!-- CLIENTE -->

                <div class="recibo-linea">
                  <span>Cliente:</span>

                  <strong>
                    {{ nombreCliente }}
                  </strong>
                </div>

                <div class="recibo-linea">
                  <span>Cuenta:</span>

                  <strong>
                    {{
                      resultado.venta.codigo
                    }}
                  </strong>
                </div>

                <div class="recibo-linea">
                  <span>Forma de pago:</span>

                  <strong>
                    {{ nombreFormaPago }}
                  </strong>
                </div>

                <div
                    v-if="observacion"
                    class="recibo-observacion"
                >
                  <strong>
                    Observación:
                  </strong>

                  {{ observacion }}
                </div>

                <div class="recibo-separador" />

                <!-- TOTAL -->

                <div class="recibo-total-abono">
                                    <span>
                                        TOTAL ABONADO
                                    </span>

                  <strong>
                    {{
                      dinero(
                          resumen?.total_distribuido
                      )
                    }}
                  </strong>
                </div>

                <div class="recibo-linea">
                                    <span>
                                        Abono a saldo cap.
                                    </span>

                  <strong>
                    {{
                      dinero(
                          resumen?.total_abono_saldo_cap
                      )
                    }}
                  </strong>
                </div>

                <div class="recibo-linea">
                                    <span>
                                        Intereses moratorios
                                    </span>

                  <strong>
                    {{
                      dinero(
                          resumen?.total_mora
                      )
                    }}
                  </strong>
                </div>

                <div class="recibo-separador" />

                <!-- TABLA -->

                <div class="recibo-tabla-titulo">
                  DISTRIBUCIÓN DEL ABONO
                </div>

                <div class="tabla-scroll">
                  <table class="recibo-tabla">
                    <thead>
                    <tr>
                      <th>Obligación</th>
                      <th>Saldo ant.</th>
                      <th>Abono</th>
                      <th>Saldo nuevo</th>
                    </tr>
                    </thead>

                    <tbody>
                    <tr
                        v-for="(fila, index) in filas"
                        :key="index"
                    >
                      <td>
                        {{ fila.detalle }}
                      </td>

                      <td>
                        {{
                          dinero(
                              fila.saldo_actual_antes
                          )
                        }}
                      </td>

                      <td>
                        {{
                          dinero(
                              fila.abono_total
                          )
                        }}
                      </td>

                      <td>
                        {{
                          dinero(
                              fila.saldo_actual_despues
                          )
                        }}
                      </td>
                    </tr>
                    </tbody>
                  </table>
                </div>

                <div class="recibo-separador" />

                <!-- SALDOS -->

                <div class="recibo-linea">
                                    <span>
                                        Saldo anterior
                                    </span>

                  <strong>
                    {{
                      dinero(
                          resultado.venta.saldo_actual
                      )
                    }}
                  </strong>
                </div>

                <div class="recibo-linea">
                                    <span>
                                        Abono simulado
                                    </span>

                  <strong>
                    -
                    {{
                      dinero(
                          resumen?.total_distribuido
                      )
                    }}
                  </strong>
                </div>

                <div class="recibo-linea recibo-saldo-final">
                                    <span>
                                        Saldo actual estimado
                                    </span>

                  <strong>
                    {{
                      dinero(
                          resumen?.saldo_venta_estimado
                      )
                    }}
                  </strong>
                </div>

                <div class="recibo-separador" />

                <!-- PIE -->

                <div class="recibo-pie">
                  Este documento es únicamente una
                  simulación de distribución de pago.

                  No acredita recepción de dinero,
                  no constituye comprobante oficial
                  y no modifica los saldos de la cuenta.
                </div>
              </div>
            </div>
          </template>
        </template>

        <!-- SIN RESULTADO -->

        <v-alert
            v-else
            type="warning"
            variant="tonal"
        >
          No hay una distribución disponible.
        </v-alert>
      </v-card-text>

      <!-- ==================================
           PIE DEL DRAWER
      =================================== -->

      <v-divider />

      <v-card-actions class="drawer-footer">
        <v-btn
            variant="outlined"
            color="secondary"
            prepend-icon="mdi-close"
            @click="cerrar"
        >
          Cerrar
        </v-btn>

        <v-btn
            color="success"
            variant="flat"
            prepend-icon="mdi-check-circle-outline"
            :disabled="!puedeProcesar"
            @click="solicitarProcesamiento"
        >
          Procesar pago
        </v-btn>

        <v-spacer />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
/* ==========================================
   PANEL LATERAL
========================================== */

:global(.caja-distribucion-dialog) {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: auto !important;

  margin: 0 !important;

  width: min(760px, 100vw) !important;
  max-width: 100vw !important;

  height: 100dvh !important;
  max-height: 100dvh !important;
}

.caja-distribucion-panel {
  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: column;

  background: rgb(var(--v-theme-surface));
}

/* ==========================================
   ENCABEZADO
========================================== */

.drawer-header {
  padding: 20px 24px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  flex-shrink: 0;
}

.drawer-titulo {
  font-size: 19px;
  font-weight: 800;
}

.drawer-subtitulo {
  font-size: 12px;
  opacity: 0.65;
  margin-top: 3px;
}

.drawer-contenido {
  padding: 22px;
  overflow-y: auto;
  flex: 1;
}

.drawer-footer {
  padding: 16px 22px;
  flex-shrink: 0;
}

/* ==========================================
   CLIENTE
========================================== */

.seccion-etiqueta {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.7px;
  color: rgb(var(--v-theme-primary));
}

.cliente-nombre {
  font-size: 17px;
  font-weight: 800;
}

.datos-cliente {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.datos-cliente > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.datos-cliente span {
  font-size: 11px;
  opacity: 0.65;
}

.datos-cliente strong {
  font-size: 13px;
}

.observacion {
  font-size: 12px;
}

/* ==========================================
   TOTAL Y RESUMEN
========================================== */

.total-etiqueta {
  font-size: 12px;
  font-weight: 700;
}

.monto-principal {
  font-size: 32px;
  font-weight: 900;
  margin-top: 5px;
}

.resumen-etiqueta {
  font-size: 12px;
  opacity: 0.7;
}

.resumen-valor {
  font-size: 22px;
  font-weight: 800;
  margin-top: 7px;
}

.seccion-titulo {
  font-size: 15px;
  font-weight: 800;
}

/* ==========================================
   PESTAÑAS
========================================== */

.drawer-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;

  padding: 5px;
  border-radius: 12px;

  background: rgba(
      var(--v-theme-primary),
      0.06
  );
}

/* ==========================================
   TARJETAS DE CUOTAS
========================================== */

.cuota-card {
  border: 1px solid rgba(
      var(--v-border-color),
      0.18
  );

  border-radius: 12px;
  overflow: hidden;
}

.cuota-header {
  padding: 14px;

  display: flex;
  justify-content: space-between;
  align-items: center;

  gap: 12px;

  background: rgba(
      var(--v-theme-primary),
      0.06
  );
}

/* ==========================================
   TABLA
========================================== */

.tabla-scroll {
  width: 100%;
  overflow-x: auto;
}

.tabla-distribucion,
.recibo-tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.tabla-distribucion {
  min-width: 470px;
}

.tabla-distribucion th,
.tabla-distribucion td,
.recibo-tabla th,
.recibo-tabla td {
  padding: 11px 10px;
  text-align: right;

  border-bottom: 1px solid rgba(
      var(--v-border-color),
      0.12
  );

  white-space: nowrap;
}

.tabla-distribucion th:first-child,
.tabla-distribucion td:first-child,
.recibo-tabla th:first-child,
.recibo-tabla td:first-child {
  text-align: left;
}

.tabla-distribucion th {
  font-weight: 700;

  background: rgba(
      var(--v-theme-on-surface),
      0.035
  );
}

.fila-total {
  font-weight: 800;

  background: rgba(
      var(--v-theme-primary),
      0.06
  );
}

.abono {
  color: rgb(var(--v-theme-success));
  font-weight: 700;
}

/* ==========================================
   RESUMEN FINAL
========================================== */

.linea-resumen {
  display: flex;
  justify-content: space-between;
  gap: 15px;

  padding: 7px 0;
  font-size: 13px;
}

.saldo-final {
  font-size: 17px;
  font-weight: 800;
}

/* ==========================================
   VISTA PREVIA DEL RECIBO
========================================== */

.recibo-preview {
  position: relative;
  overflow: hidden;

  padding: 28px 22px;

  background: #ffffff;
  color: #17243b;

  border: 1px solid #dce3ec;
  border-radius: 12px;
}

.recibo-contenido {
  position: relative;
  z-index: 1;
}

.recibo-marca-agua {
  position: absolute;

  top: 50%;
  left: 50%;

  transform:
      translate(-50%, -50%)
      rotate(-35deg);

  font-size: clamp(
      30px,
      5vw,
      55px
  );

  font-weight: 900;

  color: rgba(
      200,
      30,
      30,
      0.11
  );

  text-align: center;
  width: 130%;

  pointer-events: none;
  z-index: 0;
}

.recibo-encabezado {
  text-align: center;
  margin-bottom: 24px;
}

.recibo-encabezado h2 {
  font-size: 23px;
  font-weight: 900;
  margin: 0;
}

.recibo-encabezado p {
  margin: 6px 0;
  font-size: 12px;
}

.recibo-advertencia {
  color: #c62828;
  font-weight: 900;
}

.recibo-separador {
  border-top: 1px dashed #aeb9c8;
  margin: 20px 0;
}

.recibo-linea {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;

  font-size: 12px;
  padding: 6px 0;
}

.recibo-linea strong {
  text-align: right;
}

.recibo-observacion {
  font-size: 12px;
  margin-top: 12px;
}

.recibo-total-abono {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;

  font-size: 17px;
  font-weight: 900;

  padding: 8px 0 15px;
}

.recibo-tabla-titulo {
  text-align: center;
  font-size: 12px;
  font-weight: 900;
  margin-bottom: 12px;
}

.recibo-tabla {
  min-width: 450px;
  font-size: 11px;
}

.recibo-tabla th,
.recibo-tabla td {
  padding: 9px 6px;
}

.recibo-saldo-final {
  margin-top: 10px;

  font-size: 15px;
  font-weight: 900;
  color: #126a3b;
}

.recibo-pie {
  text-align: center;

  font-size: 11px;
  line-height: 1.7;

  color: #6c7788;
}

/* ==========================================
   RESPONSIVE
========================================== */

@media (max-width: 600px) {
  .drawer-header {
    padding: 15px;
  }

  .drawer-contenido {
    padding: 14px;
  }

  .drawer-footer {
    padding: 12px;
  }

  .monto-principal {
    font-size: 27px;
  }

  .recibo-preview {
    padding: 20px 12px;
  }

  .datos-cliente {
    grid-template-columns: 1fr;
  }

  .drawer-tabs :deep(.v-btn) {
    font-size: 11px;
    padding: 0 6px;
  }
}


/* ==========================================
   TABLA SIMPLE DE DISTRIBUCIÓN
========================================== */

.tabla-distribucion-simple {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
  font-size: 13px;
}

.tabla-distribucion-simple thead {
  background: rgba(var(--v-theme-primary), 0.07);
}

.tabla-distribucion-simple th {
  padding: 13px 12px;
  text-align: left;
  font-weight: 700;
  white-space: nowrap;
}

.tabla-distribucion-simple td {
  padding: 12px;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.15);
  white-space: nowrap;
}

.tabla-distribucion-simple th:nth-child(n+3),
.tabla-distribucion-simple td:nth-child(n+3) {
  text-align: right;
}

.tabla-distribucion-simple tbody tr:hover {
  background: rgba(var(--v-theme-primary), 0.035);
}

.pago-nombre {
  font-weight: 600;
}

.abono-positivo {
  color: rgb(var(--v-theme-success));
  font-weight: 800;
}

.tabla-distribucion-simple tfoot {
  background: rgba(var(--v-theme-primary), 0.07);
  font-weight: 800;
}

.tabla-distribucion-simple tfoot td {
  padding: 15px 12px;
}

</style>
