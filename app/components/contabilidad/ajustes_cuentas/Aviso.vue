<template>
  <v-card class="rounded-lg" elevation="1">
    <v-card-title class="d-flex align-center justify-space-between py-4">
      <div class="d-flex align-center ga-3">
        <v-avatar size="34" color="grey-lighten-4">
          <v-icon icon="mdi-shield-check-outline" />
        </v-avatar>
        <div class="d-flex flex-column">
          <div class="text-subtitle-1 font-weight-bold">Aviso Importante</div>
          <div class="text-caption text-medium-emphasis">
            Ajustes de Cuentas • Control y Trazabilidad
          </div>
        </div>
      </div>

      <v-chip
          size="small"
          variant="tonal"
          color="primary"
          class="text-caption"
          prepend-icon="mdi-information-outline"
      >
        Recomendación
      </v-chip>
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-6">
      <div class="text-body-1 font-weight-medium mb-2">
        El módulo de <span class="font-weight-bold">Ajustes de Cuentas</span> permite realizar
        modificaciones controladas sobre saldos de clientes y ventas específicas, manteniendo
        <span class="font-weight-bold">trazabilidad completa</span> del recibo y del usuario que ejecuta la acción.
      </div>

      <div class="text-body-2 text-medium-emphasis mb-5">
        Utilice este módulo únicamente cuando exista una justificación válida
        (error de cajero, POS no procesado, traslado entre cuentas, deducción autorizada, etc.).
      </div>

      <v-alert
          variant="tonal"
          color="info"
          density="comfortable"
          class="mb-6"
          icon="mdi-clipboard-text-outline"
      >
        <div class="font-weight-medium mb-2">Acciones disponibles</div>

        <v-row class="mt-1" dense>
          <v-col cols="12" md="6">
            <div class="d-flex align-start ga-2">
              <v-icon icon="mdi-check-circle-outline" class="mt-1" />
              <div class="text-body-2">
                Crear <b>Notas de Crédito</b> (reducción de saldo).
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="d-flex align-start ga-2">
              <v-icon icon="mdi-check-circle-outline" class="mt-1" />
              <div class="text-body-2">
                Crear <b>Notas de Débito</b> (incremento de saldo).
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="d-flex align-start ga-2">
              <v-icon icon="mdi-check-circle-outline" class="mt-1" />
              <div class="text-body-2">
                Registrar <b>pagos no procesados</b> (POS, depósitos, etc.).
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="d-flex align-start ga-2">
              <v-icon icon="mdi-check-circle-outline" class="mt-1" />
              <div class="text-body-2">
                Corregir <b>errores de aplicación</b> de pago entre cuentas.
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="d-flex align-start ga-2">
              <v-icon icon="mdi-check-circle-outline" class="mt-1" />
              <div class="text-body-2">
                Aplicar <b>deducciones manuales</b> o <b>deducciones de planilla</b>.
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="6">
            <div class="d-flex align-start ga-2">
              <v-icon icon="mdi-check-circle-outline" class="mt-1" />
              <div class="text-body-2">
                Realizar <b>traslados de saldo</b> entre ventas del mismo o diferente cliente.
              </div>
            </div>
          </v-col>
        </v-row>
      </v-alert>

      <v-alert
          variant="tonal"
          color="warning"
          density="comfortable"
          icon="mdi-alert-outline"
          class="mb-4"
      >
        <div class="font-weight-medium mb-2">Consideraciones importantes</div>

        <ul class="pl-5 mb-0 text-body-2">
          <li>
            Todo ajuste debe estar vinculado a un <b>recibo</b>.
          </li>
          <li>
            Las transferencias entre cuentas generan movimientos compensatorios
            (<b>débito</b> y <b>crédito</b>) para mantener consistencia.
          </li>
          <li>
            Los ajustes impactan directamente el saldo de la <b>venta</b> o del <b>cliente</b>.
          </li>
          <li>
            Estas acciones quedan registradas para <b>auditoría</b> y no deben sustituir el proceso normal de cobro.
          </li>
        </ul>
      </v-alert>

      <div class="d-flex flex-wrap ga-2 align-center">
        <v-chip
            size="small"
            variant="tonal"
            color="success"
            prepend-icon="mdi-receipt-text-outline"
        >
          Recibo obligatorio
        </v-chip>

        <v-chip
            size="small"
            variant="tonal"
            color="secondary"
            prepend-icon="mdi-account-check-outline"
        >
          Auditoría y trazabilidad
        </v-chip>

        <v-chip
            size="small"
            variant="tonal"
            color="warning"
            prepend-icon="mdi-eye-check-outline"
        >
          Verificar cliente y cuenta
        </v-chip>
      </div>
    </v-card-text>

    <div>
      <div class="d-flex justify-end mt-6">
        <v-btn
            color="primary"
            append-icon="mdi-arrow-right"
            @click="$emit('next_vista')"
        >
          Aceptar Condiciones y Terminos
        </v-btn>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
defineEmits(['next_vista'])
</script>
