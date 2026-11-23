
<script setup lang="ts">
import { useVentaContado } from '@app/composables/caja/venta-contado/useVentaContado'

const {
  clienteSeleccionado,
  tieneCliente,
  nombreCliente,
  abrirBuscarCliente,
  quitarCliente,
} = useVentaContado()
</script>

<template>
  <v-card
      variant="outlined"
      rounded="lg"
  >
    <v-card-title class="d-flex align-center ga-2 py-3">
      <v-icon
          icon="mdi-account-outline"
          color="primary"
          size="22"
      />

      <span class="text-subtitle-1 font-weight-bold">
                1. Identificación del cliente
            </span>

      <v-spacer />

      <v-chip
          :color="tieneCliente ? 'success' : 'warning'"
          size="small"
          variant="tonal"
      >
        {{ tieneCliente ? 'Identificado' : 'Pendiente' }}
      </v-chip>
    </v-card-title>

    <v-divider />

    <v-card-text>
      <template v-if="tieneCliente && clienteSeleccionado">
        <div class="d-flex align-start ga-3">
          <v-avatar
              color="primary"
              variant="tonal"
              size="44"
          >
            <v-icon icon="mdi-account" />
          </v-avatar>

          <div class="flex-grow-1">
            <div class="text-subtitle-1 font-weight-bold">
              {{ nombreCliente }}
            </div>

            <div class="text-body-2 text-medium-emphasis">
              Identidad:
              {{ clienteSeleccionado.identidad || 'No registrada' }}
            </div>

            <div class="text-body-2 text-medium-emphasis">
              Teléfono:
              {{ clienteSeleccionado.telefono || 'No registrado' }}
            </div>

            <div class="text-body-2 text-medium-emphasis">
              Correo:
              {{ clienteSeleccionado.email || 'No registrado' }}
            </div>
          </div>
        </div>

        <div class="d-flex flex-wrap ga-2 mt-4">
          <v-btn
              color="primary"
              variant="tonal"
              prepend-icon="mdi-account-switch-outline"
              @click="abrirBuscarCliente"
          >
            Cambiar cliente
          </v-btn>

          <v-btn
              color="error"
              variant="text"
              prepend-icon="mdi-close"
              @click="quitarCliente"
          >
            Quitar
          </v-btn>
        </div>
      </template>

      <template v-else>
        <div class="text-center py-5">
          <v-icon
              icon="mdi-account-search-outline"
              size="48"
              color="grey"
          />

          <div class="text-body-1 font-weight-medium mt-2">
            No hay un cliente seleccionado
          </div>

          <div class="text-body-2 text-medium-emphasis mt-1">
            Busca un cliente por nombre o identidad para comenzar.
          </div>

          <v-btn
              color="primary"
              prepend-icon="mdi-magnify"
              class="mt-4"
              @click="abrirBuscarCliente"
          >
            Buscar cliente
          </v-btn>
        </div>
      </template>
    </v-card-text>
  </v-card>
</template>
