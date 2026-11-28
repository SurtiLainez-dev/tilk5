<template>

  <div class="ct-node">

    <div
        class="ct-node-row"
        :class="{
          'ct-node-selected': seleccionado === nodo.slug,
          'ct-node-inactive': !nodo.activa,
          'ct-node-root': profundidad === 0
        }"
        :style="{ '--ct-depth': Math.min(profundidad, 8) }"
    >

      <button
          v-if="nodo.tiene_hijas"
          type="button"
          class="ct-node-toggle"
          :disabled="nodo.cargando"
          :aria-expanded="nodo.expandida"
          :aria-label="nodo.expandida ? 'Contraer cuenta' : 'Expandir cuenta'"
          @click.stop="emit('toggle', nodo)"
      >

        <v-progress-circular
            v-if="nodo.cargando"
            indeterminate
            size="15"
            width="2"
            color="primary"
        />

        <v-icon v-else size="18">
          {{ nodo.expandida ? 'mdi-chevron-down' : 'mdi-chevron-right' }}
        </v-icon>

      </button>

      <span v-else class="ct-node-toggle-space"/>

      <button
          type="button"
          class="ct-node-content"
          :aria-pressed="seleccionado === nodo.slug"
          @click="emit('seleccionar', nodo)"
      >

        <v-icon
            size="21"
            :class="nodo.permite_movimiento ? 'ct-icon-document' : 'ct-icon-folder'"
        >
          {{ iconoCuenta }}
        </v-icon>

        <div class="ct-node-text">

          <span class="ct-node-code">
            {{ nodo.codigo }}
          </span>

          <span class="ct-node-name">
            {{ nodo.nombre }}
          </span>

        </div>

        <v-icon
            v-if="!nodo.activa"
            size="15"
            color="grey"
            title="Cuenta inactiva"
        >
          mdi-lock-outline
        </v-icon>

        <span v-if="nodo.tiene_hijas" class="ct-node-count">
          {{ nodo.cantidad_hijas }}
        </span>

      </button>

    </div>

    <div v-if="nodo.expandida" class="ct-node-children">

      <div
          v-if="nodo.cargando"
          class="ct-node-loading"
          :style="{ '--ct-depth': Math.min(profundidad + 1, 8) }"
      >
        Cargando subcuentas...
      </div>

      <div
          v-else-if="nodo.error"
          class="ct-node-error"
          :style="{ '--ct-depth': Math.min(profundidad + 1, 8) }"
      >

        <span>{{ nodo.error }}</span>

        <v-btn
            size="x-small"
            variant="text"
            color="primary"
            @click="emit('reintentar', nodo)"
        >
          Reintentar
        </v-btn>

      </div>

      <div
          v-else-if="nodo.cargada && !nodo.hijas.length"
          class="ct-node-loading"
          :style="{ '--ct-depth': Math.min(profundidad + 1, 8) }"
      >
        No hay subcuentas.
      </div>

      <template v-else>

        <CatalogoCuentaNodo
            v-for="hija in nodo.hijas"
            :key="hija.slug"
            :nodo="hija"
            :profundidad="profundidad + 1"
            :seleccionado="seleccionado"
            @toggle="emit('toggle', $event)"
            @seleccionar="emit('seleccionar', $event)"
            @reintentar="emit('reintentar', $event)"
        />

      </template>

    </div>

  </div>

</template>

<script setup lang="ts">

import { computed } from 'vue';

import type {
  CuentaContable,
  CatalogoCuentaNodo as NodoCuenta,
} from '@apptypes/response/contabilidad/catalogo-contable.types';

defineOptions({
  name: 'CatalogoCuentaNodo',
});

const props = withDefaults(defineProps<{
  nodo: NodoCuenta;
  profundidad?: number;
  seleccionado?: string | null;
}>(), {
  profundidad: 0,
  seleccionado: null,
});

const emit = defineEmits<{
  toggle: [nodo: NodoCuenta];
  seleccionar: [cuenta: CuentaContable];
  reintentar: [nodo: NodoCuenta];
}>();

const iconoCuenta = computed(() => {

  if (props.nodo.permite_movimiento) return 'mdi-file-document-outline';

  return props.nodo.expandida
      ? 'mdi-folder-open-outline'
      : 'mdi-folder-outline';

});

</script>