<script setup lang="ts">
import AplicarNotaCuenta from '~/components/contabilidad/notas-creditos/clientes/AplicarNotaCuenta.vue'
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import { useNotaCreditoFormato } from '@app/composables/contabilidad/useNotaCreditoFormato'
import type { NotaCreditoDetalle, NotaCreditoTipoDocumento } from '@apptypes/response/contabilidad/nota-credito-consulta'

const props = defineProps<{
  modelValue: boolean
  detalle: NotaCreditoDetalle | null
  cargando: boolean
  error: string
  documentoCargando: NotaCreditoTipoDocumento | null
  anulando: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  recargar: []
  documento: [tipo: NotaCreditoTipoDocumento]
  anular: []
  rechazar: []
}>()

const { mobile } = useDisplay()

const {
  formatoMoneda, formatoFecha, colorEstado,
  nombreEstado, nombreModalidad, nombreUso, nombreAplicacion,
} = useNotaCreditoFormato()

const porcentajeUtilizado = computed(() => {
  if (!props.detalle || props.detalle.monto <= 0) return 0
  return Math.min(100, Math.max(0, props.detalle.monto_utilizado / props.detalle.monto * 100))
})

function cerrar() {
  if (!props.anulando) emit('update:modelValue', false)
}

function visualizar(tipo: NotaCreditoTipoDocumento) {
  if (!props.documentoCargando) emit('documento', tipo)
}
</script>

<template>
  <v-navigation-drawer
      :model-value="modelValue"
      location="right"
      :width="mobile ? '100%' : 560"
      temporary
      :persistent="anulando"
      class="nc-drawer"
      @update:model-value="valor => !valor && cerrar()"
  >
    <div class="nc-drawer-layout">
      <header class="nc-drawer-header">
        <div class="flex-grow-1 overflow-hidden">
          <div class="text-caption text-medium-emphasis">Detalle de nota de crédito</div>
          <div class="text-h6 font-weight-bold nc-truncar">
            {{ detalle?.codigo || 'Nota de crédito' }}
          </div>
        </div>

        <v-btn icon="mdi-refresh" variant="text" size="small" :loading="cargando" :disabled="anulando" @click="emit('recargar')" />
        <v-btn icon="mdi-close" variant="text" size="small" :disabled="anulando" @click="cerrar" />
      </header>

      <v-divider />

      <div class="nc-drawer-contenido">
        <template v-if="cargando">
          <v-skeleton-loader type="heading, list-item-two-line, divider, paragraph, list-item-two-line, paragraph" />
        </template>

        <template v-else-if="error">
          <v-alert type="error" variant="tonal" density="compact">{{ error }}</v-alert>
          <v-btn block class="mt-3" variant="outlined" color="primary" prepend-icon="mdi-refresh" @click="emit('recargar')">
            Intentar nuevamente
          </v-btn>
        </template>

        <template v-else-if="detalle">
          <!-- Estado -->
          <div class="d-flex align-center justify-space-between mb-4">
            <v-chip :color="colorEstado(detalle.estado)" variant="tonal" size="small">
              {{ nombreEstado(detalle.estado) }}
            </v-chip>
            <span class="text-caption text-medium-emphasis">{{ formatoFecha(detalle.fecha_creacion, true) }}</span>
          </div>

          <!-- Montos -->
          <div class="nc-montos-grid">
            <div class="nc-monto-card">
              <div class="text-caption text-medium-emphasis">Monto original</div>
              <div class="nc-monto-grande">{{ formatoMoneda(detalle.monto) }}</div>
            </div>

            <div class="nc-monto-card">
              <div class="text-caption text-medium-emphasis">Saldo disponible</div>
              <div class="nc-monto-grande" :class="detalle.estado === 1 ? 'text-success' : 'text-medium-emphasis'">
                {{ formatoMoneda(detalle.saldo_disponible) }}
              </div>
            </div>
          </div>

          <div class="d-flex justify-space-between mt-3 mb-2 text-caption">
            <span>Monto utilizado: {{ formatoMoneda(detalle.monto_utilizado) }}</span>
            <span>{{ porcentajeUtilizado.toFixed(0) }}%</span>
          </div>

          <v-progress-linear :model-value="porcentajeUtilizado" color="primary" rounded height="5" />

          <v-alert v-if="detalle.vencida && detalle.estado === 1" class="mt-4" type="warning" density="compact" variant="tonal">
            La fecha de vencimiento de esta nota ha finalizado.
          </v-alert>

          <!-- Cliente -->
          <section class="nc-detalle-seccion">
            <div class="nc-seccion-titulo">
              <v-icon icon="mdi-account-outline" size="19" />
              Información del cliente
            </div>

            <div class="nc-cliente-card">
              <v-avatar color="primary" variant="tonal" size="44">
                <v-icon icon="mdi-account" size="24" />
              </v-avatar>

              <div class="flex-grow-1 overflow-hidden">
                <div class="font-weight-bold">{{ detalle.cliente?.nombre_completo || 'Cliente no identificado' }}</div>
                <div class="text-caption text-medium-emphasis">Identidad: {{ detalle.cliente?.identidad || '—' }}</div>
                <div v-if="detalle.cliente?.email" class="text-caption nc-truncar">{{ detalle.cliente.email }}</div>
              </div>
            </div>
          </section>

          <!-- Información general -->
          <section class="nc-detalle-seccion">
            <div class="nc-seccion-titulo">
              <v-icon icon="mdi-information-outline" size="19" />
              Información general
            </div>

            <div class="nc-informacion-grid">
              <div class="nc-campo nc-campo-completo">
                <span>Tipo de nota de crédito</span>
                <strong>{{ detalle.tipo_nota_credito || 'Sin tipo' }}</strong>
              </div>
              <div class="nc-campo">
                <span>Modalidad</span>
                <strong>{{ nombreModalidad(detalle.modalidad) }}</strong>
              </div>
              <div class="nc-campo">
                <span>Origen</span>
                <strong>{{ detalle.origen }}</strong>
              </div>
              <div class="nc-campo">
                <span>Uso permitido</span>
                <strong>{{ nombreUso(detalle.uso) }}</strong>
              </div>
              <div class="nc-campo">
                <span>Referencia</span>
                <strong>{{ detalle.referencia || '—' }}</strong>
              </div>
              <div class="nc-campo">
                <span>Fecha de registro</span>
                <strong>{{ formatoFecha(detalle.fecha_creacion, true) }}</strong>
              </div>
              <div class="nc-campo">
                <span>Vencimiento</span>
                <strong>{{ formatoFecha(detalle.fecha_vencimiento) }}</strong>
              </div>
              <div class="nc-campo">
                <span>Registrado por</span>
                <strong>{{ detalle.usuario?.nombre || detalle.usuario?.usuario || '—' }}</strong>
              </div>
              <div class="nc-campo">
                <span>Usuario</span>
                <strong>{{ detalle.usuario?.usuario || '—' }}</strong>
              </div>
              <div class="nc-campo">
                <span>Última actualización</span>
                <strong>{{ formatoFecha(detalle.fecha_actualizacion, true) }}</strong>
              </div>
              <div class="nc-campo">
                <span>Fecha de liquidación</span>
                <strong>{{ formatoFecha(detalle.fecha_liquidacion, true) }}</strong>
              </div>
            </div>

            <div class="nc-texto-documento mt-3">
              <div class="text-caption text-medium-emphasis mb-1">Concepto</div>
              <div>{{ detalle.concepto || 'Sin concepto' }}</div>
            </div>

            <div class="nc-texto-documento mt-2">
              <div class="text-caption text-medium-emphasis mb-1">Motivo</div>
              <div>{{ detalle.motivo || 'Sin motivo registrado' }}</div>
            </div>
          </section>

          <!-- Cuenta asociada -->
          <section class="nc-detalle-seccion">
            <div class="nc-seccion-titulo">
              <v-icon icon="mdi-wallet-outline" size="19" />
              Cuenta asociada
            </div>

            <div v-if="detalle.cuenta" class="nc-informacion-grid">
              <div class="nc-campo nc-campo-completo">
                <span>Código de cuenta</span>
                <strong class="nc-codigo">{{ detalle.cuenta.codigo }}</strong>
              </div>
              <div class="nc-campo">
                <span>Total de la cuenta</span>
                <strong>{{ formatoMoneda(detalle.cuenta.total) }}</strong>
              </div>
              <div class="nc-campo">
                <span>Saldo actual de la cuenta</span>
                <strong>{{ formatoMoneda(detalle.cuenta.saldo_actual) }}</strong>
              </div>
            </div>

            <div v-else class="nc-mensaje-neutro">
              <v-icon icon="mdi-information-outline" size="18" />
              Esta nota no tiene una cuenta asociada.
            </div>

            <div v-if="detalle.recibo" class="nc-campo mt-3">
              <span>Recibo relacionado</span>
              <strong>{{ detalle.recibo.codigo }}</strong>
            </div>

            <div v-if="detalle.anticipo" class="nc-mensaje-neutro mt-3">
              <v-icon icon="mdi-cash-clock" size="18" />
              Nota vinculada a un anticipo de cliente.
            </div>
          </section>

          <!-- Documentos -->
          <section class="nc-detalle-seccion">
            <div class="nc-seccion-titulo">
              <v-icon icon="mdi-paperclip" size="19" />
              Documentos
            </div>

            <div class="nc-documento-item">
              <v-avatar color="primary" variant="tonal" rounded size="40">
                <v-icon icon="mdi-file-document-outline" />
              </v-avatar>
              <div class="flex-grow-1">
                <div class="text-body-2 font-weight-medium">Documento adjunto</div>
                <div class="text-caption text-medium-emphasis">
                  {{ detalle.archivo_adjunto ? 'Disponible para visualizar' : 'Sin documento adjunto' }}
                </div>
              </div>
              <v-btn
                  icon="mdi-eye-outline"
                  variant="tonal"
                  color="primary"
                  size="small"
                  :disabled="!detalle.archivo_adjunto || documentoCargando !== null"
                  :loading="documentoCargando === 'adjunto'"
                  @click="visualizar('adjunto')"
              >
                <v-icon icon="mdi-eye-outline" size="22" />
                <v-tooltip activator="parent" location="top">Visualizar documento</v-tooltip>
              </v-btn>
            </div>

            <div class="nc-documento-item mt-2">
              <v-avatar color="error" variant="tonal" rounded size="40">
                <v-icon icon="mdi-file-pdf-box" />
              </v-avatar>
              <div class="flex-grow-1">
                <div class="text-body-2 font-weight-medium">Comprobante oficial</div>
                <div class="text-caption text-medium-emphasis">
                  {{ detalle.comprobante_disponible ? 'Disponible para visualizar' : 'Todavía no generado' }}
                </div>
              </div>
              <v-btn
                  icon="mdi-eye-outline"
                  variant="tonal"
                  color="primary"
                  size="small"
                  :disabled="!detalle.comprobante_disponible || documentoCargando !== null"
                  :loading="documentoCargando === 'comprobante'"
                  @click="visualizar('comprobante')"
              />
            </div>
          </section>

          <!-- Aplicaciones -->
          <section class="nc-detalle-seccion">
            <div class="nc-seccion-titulo">
              <v-icon icon="mdi-history" size="19" />
              Historial de aplicaciones
              <v-spacer />
              <span class="text-caption text-medium-emphasis">{{ detalle.total_aplicaciones }}</span>
            </div>

            <div v-if="detalle.aplicaciones.length === 0" class="nc-mensaje-neutro">
              <v-icon icon="mdi-history" size="18" />
              Esta nota no tiene aplicaciones registradas.
            </div>

            <div v-for="aplicacion in detalle.aplicaciones" :key="aplicacion.slug" class="nc-aplicacion-item">
              <div class="d-flex justify-space-between align-center ga-2">
                <span class="font-weight-medium text-body-2">{{ nombreAplicacion(aplicacion.tipo_aplicacion) }}</span>
                <span class="font-weight-bold text-body-2">{{ formatoMoneda(aplicacion.monto) }}</span>
              </div>

              <div class="d-flex align-center justify-space-between mt-1">
                <span class="text-caption text-medium-emphasis">{{ formatoFecha(aplicacion.fecha, true) }}</span>
                <v-chip size="x-small" variant="tonal" :color="aplicacion.estado === 1 ? 'success' : 'grey'">
                  {{ aplicacion.estado === 1 ? 'Activa' : 'No activa' }}
                </v-chip>
              </div>

              <div class="nc-informacion-grid mt-3">
                <div class="nc-campo">
                  <span>Cuenta</span>
                  <strong>{{ aplicacion.cuenta?.codigo || '—' }}</strong>
                </div>
                <div class="nc-campo">
                  <span>Recibo</span>
                  <strong>{{ aplicacion.recibo?.codigo || '—' }}</strong>
                </div>
                <div class="nc-campo">
                  <span>Saldo anterior</span>
                  <strong>{{ formatoMoneda(aplicacion.saldo_anterior) }}</strong>
                </div>
                <div class="nc-campo">
                  <span>Saldo nuevo</span>
                  <strong>{{ formatoMoneda(aplicacion.saldo_nuevo) }}</strong>
                </div>
                <div class="nc-campo nc-campo-completo">
                  <span>Registrado por</span>
                  <strong>{{ aplicacion.usuario?.nombre || aplicacion.usuario?.usuario || '—' }}</strong>
                </div>
              </div>

              <div v-if="aplicacion.concepto" class="text-caption mt-2">{{ aplicacion.concepto }}</div>

              <v-alert v-if="aplicacion.fecha_anulacion" type="warning" variant="tonal" density="compact" class="mt-2">
                <div>Anulada: {{ formatoFecha(aplicacion.fecha_anulacion, true) }}</div>
                <div>{{ aplicacion.motivo_anulacion || 'Sin motivo' }}</div>
              </v-alert>
            </div>
          </section>

          <v-alert v-if="detalle.rechazo" type="warning" variant="tonal" class="my-4" title="Liquidada por rechazo">
            <div>{{ detalle.rechazo.motivo }}</div>
            <div class="text-caption">
              {{ detalle.rechazo.nombre || detalle.rechazo.usuario }} · {{ formatoFecha(detalle.rechazo.fecha, true) }}
            </div>
          </v-alert>

          <!-- Información de anulación -->
          <section v-if="detalle.anulacion" class="nc-detalle-seccion">
            <div class="nc-seccion-titulo text-error">
              <v-icon icon="mdi-cancel" size="19" />
              Información de anulación
            </div>

            <v-alert type="error" variant="tonal" density="compact">
              <div class="nc-informacion-grid">
                <div class="nc-campo">
                  <span>Fecha de anulación</span>
                  <strong>{{ formatoFecha(detalle.anulacion.fecha, true) }}</strong>
                </div>
                <div class="nc-campo">
                  <span>Anulada por</span>
                  <strong>{{ detalle.anulacion.nombre || detalle.anulacion.usuario || '—' }}</strong>
                </div>
                <div class="nc-campo nc-campo-completo">
                  <span>Motivo de anulación</span>
                  <strong>{{ detalle.anulacion.motivo || 'Sin motivo registrado' }}</strong>
                </div>
              </div>
            </v-alert>
          </section>
        </template>
      </div>

      <!-- Acciones inferiores -->
      <footer v-if="detalle && !cargando" class="nc-drawer-footer">
        <AplicarNotaCuenta v-if="detalle.slug && detalle.modalidad === 'CUENTA' && Number(detalle.estado) === 1 && Number(detalle.saldo_disponible) > 0"
          :key="detalle.slug" :slug="detalle.slug" @aplicada="emit('recargar')" />
        <v-btn
            v-if="detalle.permite_anular"
            block
            color="error"
            variant="outlined"
            prepend-icon="mdi-cancel"
            :disabled="anulando"
            @click="emit('anular')"
        >
          Anular nota de crédito
        </v-btn>
        <v-btn v-else-if="detalle.permite_rechazar" block variant="outlined" color="error"
            prepend-icon="mdi-cancel" :disabled="anulando" @click="emit('rechazar')">
          Rechazar nota de crédito
        </v-btn>

        <div v-else-if="!detalle.rechazo" class="nc-mensaje-neutro justify-center">
          <v-icon icon="mdi-lock-outline" size="17" />
          {{ detalle.estado === 3 ? 'Esta nota ya fue anulada.' : 'Esta nota no permite anulación directa.' }}
        </div>

        <v-btn block variant="text" size="small" class="mt-1" :disabled="anulando" @click="cerrar">Cerrar</v-btn>
      </footer>
    </div>
  </v-navigation-drawer>
</template>
