<template>

  <section class="ct-panel ct-detail-panel">

    <div class="ct-panel-header">

      <div class="ct-panel-heading">

        <v-icon size="21" color="primary">
          mdi-information-outline
        </v-icon>

        <div>
          <h3>Información de la cuenta</h3>
          <p>Propiedades contables</p>
        </div>

      </div>

      <v-btn
          v-if="cuenta"
          icon="mdi-refresh"
          variant="text"
          size="small"
          color="primary"
          :loading="cargando"
          title="Actualizar información"
          aria-label="Actualizar información"
          @click="emit('recargar', cuenta)"
      />

    </div>

    <v-progress-linear
        v-if="cargando"
        indeterminate
        color="primary"
        height="2"
    />

    <div v-if="!cuenta" class="ct-empty-state ct-detail-empty">

      <div class="ct-empty-icon">

        <v-icon size="42">
          mdi-file-tree-outline
        </v-icon>

      </div>

      <h4>Selecciona una cuenta</h4>

      <p>
        Selecciona una cuenta del catálogo para consultar
        su información y propiedades contables.
      </p>

    </div>

    <div v-else class="ct-detail-body">

      <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          density="compact"
          class="mb-4"
      >
        {{ error }}
      </v-alert>

      <div class="ct-detail-identity">

        <div class="ct-detail-icon">

          <v-icon size="32">
            {{ cuenta.permite_movimiento
              ? 'mdi-file-document-outline'
              : 'mdi-folder-open-outline' }}
          </v-icon>

        </div>

        <div class="ct-detail-identity-text">

          <span class="ct-detail-code">
            {{ cuenta.codigo }}
          </span>

          <h2>{{ cuenta.nombre }}</h2>

          <div class="ct-detail-badges">

            <v-chip
                size="x-small"
                variant="tonal"
                :color="cuenta.activa ? 'success' : 'grey'"
            >
              {{ cuenta.activa ? 'Activa' : 'Inactiva' }}
            </v-chip>

            <v-chip
                size="x-small"
                variant="tonal"
                color="primary"
            >
              {{ cuenta.permite_movimiento ? 'Movimiento' : 'Agrupación' }}
            </v-chip>

          </div>

        </div>

      </div>

      <div class="ct-detail-properties">

        <div class="ct-property">
          <span>Código contable</span>
          <strong>{{ cuenta.codigo }}</strong>
        </div>

        <div class="ct-property">
          <span>Clase contable</span>
          <strong>{{ claseTexto }}</strong>
        </div>

        <div class="ct-property">
          <span>Naturaleza</span>
          <strong>{{ cuenta.naturaleza === 'DEUDORA' ? 'Deudora' : 'Acreedora' }}</strong>
        </div>

        <div class="ct-property">
          <span>Nivel contable</span>
          <strong>{{ cuenta.nivel }}</strong>
        </div>

        <div class="ct-property">
          <span>Permite movimientos</span>

          <strong :class="cuenta.permite_movimiento ? 'text-success' : ''">
            {{ cuenta.permite_movimiento ? 'Sí' : 'No' }}
          </strong>

        </div>

        <div class="ct-property">
          <span>Subcuentas directas</span>
          <strong>{{ cuenta.cantidad_hijas }}</strong>
        </div>

        <div class="ct-property">
          <span>Estado</span>
          <strong>{{ cuenta.activa ? 'Activa' : 'Inactiva' }}</strong>
        </div>

        <div class="ct-property">
          <span>Jerarquía</span>
          <strong>{{ cuenta.padre_slug ? 'Subcuenta' : 'Cuenta principal' }}</strong>
        </div>

      </div>

      <div class="ct-detail-description">

        <h4>Descripción</h4>

        <p>{{ cuenta.descripcion || 'No se ha registrado una descripción.' }}</p>

      </div>

      <div class="ct-detail-notice">

        <v-icon size="21">
          mdi-information-outline
        </v-icon>

        <div>

          <strong>
            {{ cuenta.permite_movimiento ? 'Cuenta de movimiento' : 'Cuenta de agrupación' }}
          </strong>

          <p v-if="!cuenta.activa">
            Esta cuenta se encuentra inactiva y no puede recibir nuevos movimientos contables.
          </p>

          <p v-else-if="cuenta.permite_movimiento">
            Esta cuenta está habilitada para recibir movimientos en partidas contables,
            siempre que exista un período abierto.
          </p>

          <p v-else>
            Esta cuenta agrupa otras cuentas contables y no recibe movimientos directamente.
          </p>

        </div>

      </div>

    </div>

  </section>

</template>

<script setup lang="ts">

import { computed } from 'vue';

import type {
  CuentaContable,
  ClaseCuentaContable,
} from '@apptypes/response/contabilidad/catalogo-contable.types';

const props = defineProps<{
  cuenta: CuentaContable | null;
  cargando: boolean;
  error: string | null;
}>();

const emit = defineEmits<{
  recargar: [cuenta: CuentaContable];
}>();

const clases: Record<ClaseCuentaContable, string> = {
  ACTIVO: 'Activo',
  PASIVO: 'Pasivo',
  PATRIMONIO: 'Patrimonio',
  INGRESO: 'Ingreso',
  COSTO: 'Costo',
  GASTO: 'Gasto',
};

const claseTexto = computed(() => {
  return props.cuenta ? clases[props.cuenta.clase] : '';
});

</script>