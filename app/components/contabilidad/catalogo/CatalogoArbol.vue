<template>

  <section class="ct-panel ct-tree-panel">

    <div class="ct-panel-header">

      <div class="ct-panel-heading">

        <v-icon size="21" color="primary">
          mdi-file-tree-outline
        </v-icon>

        <div>

          <h3>
            {{ modoBusqueda ? 'Resultados de búsqueda' : 'Estructura contable' }}
          </h3>

          <p>
            {{ modoBusqueda
              ? `${resultados.length} resultados`
              : `${cuentas.length} grupos principales` }}
          </p>

        </div>

      </div>

      <v-btn
          v-if="!modoBusqueda"
          icon="mdi-arrow-collapse-vertical"
          variant="text"
          size="small"
          color="primary"
          title="Contraer todas las cuentas"
          aria-label="Contraer todas las cuentas"
          @click="emit('contraer')"
      />

    </div>

    <div class="ct-tree-body">

      <!-- CARGANDO -->

      <div
          v-if="modoBusqueda ? buscando : cargando"
          class="ct-empty-state"
      >

        <v-progress-circular
            indeterminate
            color="primary"
            size="32"
            width="3"
        />

        <p>
          {{ modoBusqueda ? 'Buscando cuentas...' : 'Cargando catálogo...' }}
        </p>

      </div>

      <!-- ERROR -->

      <div
          v-else-if="modoBusqueda ? errorBusqueda : error"
          class="ct-empty-state"
      >

        <v-icon size="38" color="error">
          mdi-alert-circle-outline
        </v-icon>

        <h4>No se pudo completar la consulta</h4>

        <p>{{ modoBusqueda ? errorBusqueda : error }}</p>

        <v-btn
            color="primary"
            variant="tonal"
            size="small"
            prepend-icon="mdi-refresh"
            @click="emit('reintentar')"
        >
          Reintentar
        </v-btn>

      </div>

      <!-- RESULTADOS DE BUSQUEDA -->

      <template v-else-if="modoBusqueda">

        <div v-if="!resultados.length" class="ct-empty-state">

          <v-icon size="40" color="grey">
            mdi-file-search-outline
          </v-icon>

          <h4>No encontramos cuentas</h4>

          <p>Intenta buscar utilizando otro código o nombre.</p>

        </div>

        <button
            v-for="cuenta in resultados"
            :key="cuenta.slug"
            type="button"
            class="ct-search-result"
            :class="{ 'ct-node-selected': seleccionado === cuenta.slug }"
            @click="emit('seleccionar', cuenta)"
        >

          <v-icon
              size="23"
              :class="cuenta.permite_movimiento ? 'ct-icon-document' : 'ct-icon-folder'"
          >
            {{ cuenta.permite_movimiento
              ? 'mdi-file-document-outline'
              : 'mdi-folder-outline' }}
          </v-icon>

          <div class="ct-search-result-text">

            <strong>{{ cuenta.codigo }} — {{ cuenta.nombre }}</strong>

            <small>
              {{ cuenta.clase }} · Nivel {{ cuenta.nivel }}
            </small>

          </div>

          <v-icon size="17" color="grey">
            mdi-chevron-right
          </v-icon>

        </button>

      </template>

      <!-- ARBOL CONTABLE -->

      <template v-else>

        <div v-if="!cuentas.length" class="ct-empty-state">

          <v-icon size="42" color="grey">
            mdi-folder-open-outline
          </v-icon>

          <h4>Catálogo sin cuentas</h4>

          <p>No existen cuentas principales registradas.</p>

        </div>

        <CatalogoCuentaNodo
            v-for="cuenta in cuentas"
            :key="cuenta.slug"
            :nodo="cuenta"
            :seleccionado="seleccionado"
            @toggle="emit('toggle', $event)"
            @seleccionar="emit('seleccionar', $event)"
            @reintentar="emit('reintentarHijas', $event)"
        />

      </template>

    </div>

    <div class="ct-tree-footer">

      <span>
        <v-icon size="16" class="ct-icon-folder">
          mdi-folder-outline
        </v-icon>
        Agrupación
      </span>

      <span>
        <v-icon size="16" class="ct-icon-document">
          mdi-file-document-outline
        </v-icon>
        Movimiento
      </span>

    </div>

  </section>

</template>

<script setup lang="ts">

import CatalogoCuentaNodo from './CatalogoCuentaNodo.vue';

import type {
  CuentaContable,
  CatalogoCuentaNodo as NodoCuenta,
} from '@apptypes/response/contabilidad/catalogo-contable.types';

defineProps<{
  cuentas: NodoCuenta[];
  resultados: CuentaContable[];
  seleccionado: string | null;
  modoBusqueda: boolean;
  cargando: boolean;
  buscando: boolean;
  error: string | null;
  errorBusqueda: string | null;
}>();

const emit = defineEmits<{
  toggle: [nodo: NodoCuenta];
  seleccionar: [cuenta: CuentaContable];
  reintentarHijas: [nodo: NodoCuenta];
  reintentar: [];
  contraer: [];
}>();

</script>