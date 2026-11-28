<template>

  <section class="ct-page">

    <!-- ENCABEZADO -->

    <header class="ct-page-header">

      <div class="ct-page-heading">

        <p class="ct-page-kicker">
          Configuración contable
        </p>

        <h1 class="ct-page-title">
          Catálogo Contable
        </h1>

        <p class="ct-page-subtitle">
          Administración y consulta de cuentas y subcuentas contables.
        </p>

      </div>

      <div class="ct-page-actions">

        <v-btn
            color="primary"
            variant="outlined"
            size="small"
            prepend-icon="mdi-refresh"
            :loading="cargando"
            @click="recargar"
        >
          Recargar
        </v-btn>

      </div>

    </header>

    <!-- BARRA DE BUSQUEDA -->

    <div class="ct-toolbar">

      <v-text-field
          :model-value="textoBusqueda"
          class="ct-search"
          placeholder="Buscar por código o nombre de cuenta..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          autocomplete="off"
          hide-details
          clearable
          maxlength="160"
          aria-label="Buscar cuentas contables"
          @update:model-value="textoBusqueda = $event ?? ''"
          @click:clear="limpiarBusqueda"
      />

      <div class="ct-toolbar-info">

        <v-icon size="17">
          mdi-file-tree-outline
        </v-icon>

        Catálogo general de cuentas

      </div>

    </div>

    <!-- NAVEGACION PARA TABLET Y CELULAR -->

    <v-tabs
        v-model="panelMovil"
        class="ct-mobile-tabs"
        color="primary"
        density="compact"
        grow
    >

      <v-tab value="arbol">

        <v-icon start size="18">
          mdi-file-tree-outline
        </v-icon>

        Cuentas

      </v-tab>

      <v-tab
          value="detalle"
          :disabled="!cuentaSeleccionada"
      >

        <v-icon start size="18">
          mdi-information-outline
        </v-icon>

        Información

      </v-tab>

    </v-tabs>

    <!-- ESPACIO DE TRABAJO -->

    <div
        class="ct-workspace"
        :data-panel="panelMovil"
    >

      <CatalogoArbol
          :cuentas="cuentas"
          :resultados="resultados"
          :seleccionado="slugSeleccionado"
          :modo-busqueda="modoBusqueda"
          :cargando="cargando"
          :buscando="buscando"
          :error="error"
          :error-busqueda="errorBusqueda"
          @toggle="toggleCuenta"
          @seleccionar="seleccionarCuenta"
          @reintentar-hijas="reintentarHijas"
          @reintentar="reintentarConsulta"
          @contraer="contraerTodas"
      />

      <CatalogoCuentaDetalle
          :cuenta="cuentaSeleccionada"
          :cargando="cargandoDetalle"
          :error="errorDetalle"
          @recargar="seleccionarCuenta"
      />

    </div>

  </section>

</template>

<script setup lang="ts">

import CatalogoArbol from '@app/components/contabilidad/catalogo/CatalogoArbol.vue';
import CatalogoCuentaDetalle from '@app/components/contabilidad/catalogo/CatalogoCuentaDetalle.vue';

import { useCatalogoContable } from '@app/composables/contabilidad/useCatalogoContable';

definePageMeta({
  layout: 'contabilidad-general',
});

useHead({
  title: 'Catálogo Contable | Tilk ERP',
});

const {
  cuentas,
  resultados,
  cuentaSeleccionada,
  slugSeleccionado,
  textoBusqueda,
  modoBusqueda,
  cargando,
  buscando,
  cargandoDetalle,
  error,
  errorBusqueda,
  errorDetalle,
  panelMovil,
  cargarCatalogo,
  toggleCuenta,
  reintentarHijas,
  seleccionarCuenta,
  buscarCuentas,
  limpiarBusqueda,
  contraerTodas,
  recargar,
} = useCatalogoContable();

const reintentarConsulta = () => {
  return modoBusqueda.value ? buscarCuentas() : cargarCatalogo();
};

</script>

<style src="@/assets/styles/contabilidad/catalogo-contable.css"></style>