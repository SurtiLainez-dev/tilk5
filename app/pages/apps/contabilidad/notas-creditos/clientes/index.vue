<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useDisplay } from 'vuetify'

import NotasCreditoTabla from '@app/components/contabilidad/notas-creditos/clientes/NotasCreditoTabla.vue'
import NotaCreditoDrawer from '@app/components/contabilidad/notas-creditos/clientes/NotaCreditoDrawer.vue'
import NotaCreditoAnularDialog from '@app/components/contabilidad/notas-creditos/clientes/NotaCreditoAnularDialog.vue'
import { useNotasCreditoClientes } from '@app/composables/contabilidad/useNotasCreditoClientes'

const router = useRouter()
const { mobile } = useDisplay()

const {
  registros, buscar, pagina, cargando, errorListado, paginacion,
  desde, hasta, busquedaValida, drawerAbierto, detalle, slugSeleccionado,
  cargandoDetalle, errorDetalle, documentoCargando, dialogoAnular, esRechazo,
  anulando, notaParaAnular, errorAnulacion, notificacion,
  cargar, cambiarPagina, recargar, buscarAhora, abrirDetalle,
  cerrarDetalle, recargarDetalle, visualizarDocumento, solicitarAnulacion,
  cerrarAnulacion, confirmarAnulacion,
} = useNotasCreditoClientes()

const totalPaginas = computed(() => Math.max(1, paginacion.value.ultima_pagina))

function crearNota() {
  void router.push('/apps/contabilidad/notas-creditos/clientes/nueva')
}

function actualizarDrawer(valor: boolean) {
  if (!valor) cerrarDetalle()
}

function actualizarDialogoAnular(valor: boolean) {
  if (!valor) cerrarAnulacion()
}

onMounted(() => {
  void cargar(1)
})
</script>

<template>
  <section class="nc-pagina">
    <!-- Encabezado -->
    <header class="nc-encabezado">
      <div class="d-flex align-center ga-3">
        <v-avatar color="primary" variant="tonal" rounded="lg" size="44">
          <v-icon icon="mdi-file-document-outline" size="25" />
        </v-avatar>

        <div>
          <h1 class="nc-titulo">Notas de crédito de clientes</h1>
          <div class="nc-subtitulo">Contabilidad / Notas de crédito</div>
        </div>
      </div>

      <v-btn
          color="primary"
          variant="flat"
          prepend-icon="mdi-plus"
          :size="mobile ? 'small' : 'default'"
          class="nc-btn-nueva"
          @click="crearNota"
      >
        Nueva nota
      </v-btn>
    </header>

    <!-- Contenedor principal -->
    <v-card class="nc-panel" variant="outlined" rounded="lg">
      <div class="nc-barra-herramientas">
        <v-text-field
            v-model="buscar"
            placeholder="Buscar por cliente, identidad, cuenta o código..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            clearable
            hide-details
            class="nc-buscador"
            @keydown.enter.prevent="buscarAhora"
            @click:clear="buscar = ''"
            @update:model-value="valor => buscar = valor || ''"
        />

        <div class="d-flex align-center ga-2">
          <v-btn
              variant="outlined"
              density="comfortable"
              color="primary"
              prepend-icon="mdi-refresh"
              :loading="cargando"
              :disabled="!busquedaValida"
              @click="recargar"
          >
            Recargar
          </v-btn>

          <div v-if="!mobile" class="nc-contador">
            <v-icon icon="mdi-file-document-multiple-outline" size="18" />
            <span>{{ paginacion.total }} registros</span>
          </div>
        </div>
      </div>

      <div v-if="!busquedaValida" class="nc-aviso-busqueda">
        <v-icon icon="mdi-information-outline" size="16" />
        Escribe al menos 3 caracteres para buscar.
      </div>

      <v-divider />

      <v-alert v-if="errorListado" type="error" variant="tonal" density="compact" class="ma-3">
        <div class="d-flex align-center justify-space-between ga-2 flex-wrap">
          <span>{{ errorListado }}</span>
          <v-btn variant="text" size="small" prepend-icon="mdi-refresh" @click="recargar">Reintentar</v-btn>
        </div>
      </v-alert>

      <!-- Tabla principal -->
      <NotasCreditoTabla
          :registros="registros"
          :cargando="cargando"
          :slug-seleccionado="slugSeleccionado"
          @seleccionar="abrirDetalle"
      />

      <v-divider />

      <!-- Paginación -->
      <footer class="nc-paginacion">
        <div class="text-caption text-medium-emphasis">
          <template v-if="paginacion.total > 0">
            Mostrando {{ desde }}–{{ hasta }} de {{ paginacion.total }} registros
          </template>
          <template v-else>0 registros encontrados</template>
        </div>

        <v-pagination
            :model-value="pagina"
            :length="totalPaginas"
            :total-visible="mobile ? 3 : 5"
            :disabled="cargando || !busquedaValida"
            density="compact"
            size="small"
            variant="text"
            active-color="primary"
            @update:model-value="cambiarPagina"
        />

        <div v-if="!mobile" class="text-caption text-medium-emphasis">
          50 registros por página
        </div>
      </footer>
    </v-card>

    <div class="nc-pie-periodo">
      <v-icon icon="mdi-calendar-range" size="15" />
      Registros posteriores al 01 de noviembre de 2026.
    </div>

    <!-- Drawer -->
    <NotaCreditoDrawer
        :model-value="drawerAbierto"
        :detalle="detalle"
        :cargando="cargandoDetalle"
        :error="errorDetalle"
        :documento-cargando="documentoCargando"
        :anulando="anulando"
        @update:model-value="actualizarDrawer"
        @recargar="recargarDetalle"
        @documento="visualizarDocumento"
        @anular="solicitarAnulacion"
        @rechazar="solicitarAnulacion(true)"
    />

    <!-- Confirmación de anulación -->
    <NotaCreditoAnularDialog
        :model-value="dialogoAnular"
        :nota="notaParaAnular"
        :cargando="anulando"
        :error="errorAnulacion"
        :rechazo="esRechazo"
        @update:model-value="actualizarDialogoAnular"
        @confirmar="confirmarAnulacion"
    />

    <!-- Notificaciones -->
    <v-snackbar
        v-model="notificacion.mostrar"
        :color="notificacion.color"
        location="bottom right"
        :timeout="5000"
        rounded="lg"
    >
      {{ notificacion.texto }}
      <template #actions>
        <v-btn icon="mdi-close" variant="text" size="small" @click="notificacion.mostrar = false" />
      </template>
    </v-snackbar>
  </section>
</template>

<style src="@app/assets/css/notas-credito-clientes.css"></style>
