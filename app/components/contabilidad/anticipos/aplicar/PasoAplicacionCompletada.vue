<template>
  <div>
    <v-card
        class="success-card"
        rounded="xl"
        elevation="0"
        border
    >
      <div class="success-icon">
        <v-icon size="46">
          mdi-check-circle
        </v-icon>
      </div>

      <div class="success-kicker">
        Operación completada
      </div>

      <h2>
        Anticipo aplicado correctamente
      </h2>

      <p class="success-description">
        La nota de crédito fue creada, el saldo del anticipo fue actualizado
        y se generó el recibo de la operación.
      </p>

      <div class="completed-items">
        <div class="completed-item">
          <div class="completed-item-icon">
            <v-icon>
              mdi-file-document-check-outline
            </v-icon>
          </div>

          <div>
            <span>Nota de crédito</span>
            <strong>Creada correctamente</strong>
          </div>

          <v-icon color="success">
            mdi-check-circle
          </v-icon>
        </div>

        <div class="completed-item">
          <div class="completed-item-icon">
            <v-icon>
              mdi-wallet-check-outline
            </v-icon>
          </div>

          <div>
            <span>Anticipo</span>
            <strong>Saldo actualizado</strong>
          </div>

          <v-icon color="success">
            mdi-check-circle
          </v-icon>
        </div>

        <div class="completed-item">
          <div class="completed-item-icon">
            <v-icon>
              mdi-receipt-text-check-outline
            </v-icon>
          </div>

          <div>
            <span>Recibo</span>

            <strong>
              {{
                resultado?.recibo_codigo ||
                `#${resultado?.recibo_id || ''}`
              }}
            </strong>
          </div>

          <v-icon color="success">
            mdi-check-circle
          </v-icon>
        </div>

        <div
            v-if="resultado?.factura_generada"
            class="completed-item"
        >
          <div class="completed-item-icon">
            <v-icon>
              mdi-receipt-text-outline
            </v-icon>
          </div>

          <div>
            <span>Factura SAR</span>

            <strong>
              {{
                resultado.factura_codigo ||
                'Generada correctamente'
              }}
            </strong>
          </div>

          <v-icon color="success">
            mdi-check-circle
          </v-icon>
        </div>
      </div>

      <div class="result-values">
        <div>
          <span>Total aplicado</span>

          <strong class="text-success">
            {{
              formatearDinero(
                  resultado?.total_aplicado
              )
            }}
          </strong>
        </div>

        <div>
          <span>Saldo del anticipo</span>

          <strong>
            {{
              formatearDinero(
                  resultado?.saldo_anticipo
              )
            }}
          </strong>
        </div>

        <div>
          <span>Saldo de la cuenta</span>

          <strong>
            {{
              formatearDinero(
                  resultado?.saldo_venta
              )
            }}
          </strong>
        </div>
      </div>
    </v-card>

    <v-card
        class="delivery-card mt-4"
        rounded="xl"
        elevation="0"
        border
    >
      <div class="section-header">
        <div>
          <h3>Enviar comprobante</h3>

          <p>
            Seleccione cómo desea compartir el recibo con el cliente.
          </p>
        </div>
      </div>

      <div class="delivery-options">
        <v-btn
            size="large"
            variant="tonal"
            color="primary"
            rounded="lg"
            prepend-icon="mdi-email-outline"
            @click="emit('enviar-correo')"
        >
          Correo
        </v-btn>

        <v-btn
            size="large"
            variant="tonal"
            color="success"
            rounded="lg"
            prepend-icon="mdi-whatsapp"
            @click="emit('enviar-whatsapp')"
        >
          WhatsApp
        </v-btn>

        <v-btn
            size="large"
            variant="tonal"
            color="info"
            rounded="lg"
            prepend-icon="mdi-message-text-outline"
            @click="emit('enviar-texto')"
        >
          Mensaje de texto
        </v-btn>
      </div>
    </v-card>

    <div class="final-actions mt-4">
      <v-btn
          size="large"
          color="secondary"
          variant="tonal"
          rounded="lg"
          prepend-icon="mdi-exit-to-app"
          @click="emit('salir')"
      >
        Salir
      </v-btn>

      <v-btn
          size="large"
          color="primary"
          variant="flat"
          rounded="lg"
          prepend-icon="mdi-refresh"
          @click="emit('reiniciar')"
      >
        Aplicar otro anticipo
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  ResultadoAplicacionAnticipo
} from '~/types/api/AnticiposType'

import {
  formatearDinero
} from '~/utils/anticipos/aplicarAnticipo'

defineProps<{
  resultado: ResultadoAplicacionAnticipo | null
}>()

const emit = defineEmits<{
  (
      event: 'enviar-correo'
  ): void

  (
      event: 'enviar-whatsapp'
  ): void

  (
      event: 'enviar-texto'
  ): void

  (
      event: 'salir'
  ): void

  (
      event: 'reiniciar'
  ): void
}>()
</script>

<style scoped>
.success-card,
.delivery-card {
  padding: 24px;
}

.success-card {
  text-align: center;
}

.success-icon {
  width: 78px;
  height: 78px;
  display: grid;
  place-items: center;
  margin: 0 auto 16px;
  border-radius: 24px;
  color: rgb(var(--v-theme-success));
  background: rgba(var(--v-theme-success), 0.12);
}

.success-kicker {
  color: rgb(var(--v-theme-success));
  font-size: 0.73rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.success-card h2 {
  margin: 5px 0 0;
  font-size: 1.45rem;
}

.success-description {
  max-width: 580px;
  margin: 9px auto 23px;
  color: rgba(var(--v-theme-on-surface), 0.63);
}

.completed-items {
  display: grid;
  gap: 10px;
  max-width: 590px;
  margin: 0 auto;
  text-align: left;
}

.completed-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 13px;
  padding: 14px;
  border: 1px solid rgba(var(--v-border-color), 0.85);
  border-radius: 16px;
}

.completed-item-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.09);
}

.completed-item > div:nth-child(2) {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.completed-item span,
.result-values span {
  color: rgba(var(--v-theme-on-surface), 0.56);
  font-size: 0.72rem;
}

.completed-item strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-values {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 12px;
  max-width: 590px;
  margin: 19px auto 0;
}

.result-values > div {
  display: flex;
  flex-direction: column;
  padding: 13px;
  border-radius: 14px;
  background: rgba(var(--v-theme-primary), 0.05);
}

.section-header h3 {
  margin: 0;
  font-size: 1.05rem;
}

.section-header p {
  margin: 4px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.62);
  font-size: 0.84rem;
}

.delivery-options {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.final-actions {
  display: grid;
  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, 1fr);
  gap: 12px;
}

.delivery-options :deep(.v-btn),
.final-actions :deep(.v-btn) {
  width: 100%;
  min-height: 54px;
  font-weight: 700;
}

@media (max-width: 700px) {
  .delivery-options {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .success-card,
  .delivery-card {
    padding: 17px;
  }

  .result-values {
    grid-template-columns: 1fr;
  }

  .result-values > div {
    flex-direction: row;
    justify-content: space-between;
    gap: 12px;
  }

  .final-actions {
    grid-template-columns: 1fr;
  }
}
</style>
