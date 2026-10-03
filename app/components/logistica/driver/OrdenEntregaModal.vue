<template>
  <v-dialog
      v-model="dialog"
      fullscreen
      transition="dialog-bottom-transition"
  >
    <v-card class="delivery-modal">

      <!-- HEADER -->
      <v-toolbar
          color="surface"
          border="b"
          class="modal-toolbar"
      >
        <v-btn
            icon="mdi-close"
            :disabled="cargando"
            @click="cerrar"
        />

        <v-toolbar-title>
          <div class="toolbar-title">
            Orden de entrega
          </div>

          <div
              v-if="orden"
              class="toolbar-code"
          >
            {{ orden.codigo }}
          </div>
        </v-toolbar-title>

        <v-btn
            v-if="orden"
            icon="mdi-refresh"
            variant="text"
            :loading="cargando"
            @click="recargarOrden"
        />
      </v-toolbar>

      <!-- LOADING -->
      <div
          v-if="cargando"
          class="loading-container"
      >
        <v-progress-circular
            indeterminate
            color="primary"
            size="45"
        />

        <div class="text-body-2 text-medium-emphasis mt-4">
          Cargando orden...
        </div>
      </div>

      <!-- ERROR -->
      <div
          v-else-if="error"
          class="error-container"
      >
        <v-alert
            type="error"
            variant="tonal"
            max-width="600"
        >
          {{ error }}
        </v-alert>

        <v-btn
            color="primary"
            variant="tonal"
            prepend-icon="mdi-refresh"
            class="mt-4"
            @click="cargar"
        >
          Intentar nuevamente
        </v-btn>
      </div>

      <!-- CONTENIDO -->
      <v-card-text
          v-else-if="orden"
          class="modal-content"
      >
        <div class="content-wrapper">

          <!-- ESTADO -->
          <div class="status-row">
            <v-chip
                :color="estadoColor"
                variant="tonal"
                size="small"
            >
              <v-icon
                  :icon="estadoIcono"
                  start
                  size="16"
              />

              {{ estadoTexto }}
            </v-chip>

            <div
                v-if="orden.fecha_programada"
                class="scheduled-date"
            >
              <v-icon
                  icon="mdi-calendar-outline"
                  size="16"
              />

              {{ formatearFecha(orden.fecha_programada) }}
            </div>
          </div>

          <!-- INFORMACIÓN GENERAL -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="info-card"
          >
            <v-card-text>

              <!-- CLIENTE -->
              <div class="info-main">
                <div class="info-icon">
                  <v-icon
                      icon="mdi-account-outline"
                      size="22"
                  />
                </div>

                <div class="info-content">
                  <div class="info-label">
                    Cliente
                  </div>

                  <div class="info-value">
                    {{ orden.cliente?.nombre || 'Sin cliente' }}
                  </div>

                  <div
                      v-if="orden.cliente?.identidad"
                      class="info-secondary"
                  >
                    {{ orden.cliente.identidad }}
                  </div>
                </div>
              </div>

              <v-divider class="my-4" />

              <!-- SUCURSAL -->
              <div class="info-main">
                <div class="info-icon">
                  <v-icon
                      icon="mdi-store-outline"
                      size="22"
                  />
                </div>

                <div class="info-content">
                  <div class="info-label">
                    Sucursal
                  </div>

                  <div class="info-value">
                    {{ orden.sucursal?.nombre || 'Sin sucursal' }}
                  </div>
                </div>
              </div>

              <!-- DIRECCIÓN -->
              <template v-if="mostrarDireccion">
                <v-divider class="my-4" />

                <div class="info-main">
                  <div class="info-icon address">
                    <v-icon
                        icon="mdi-map-marker-outline"
                        size="22"
                    />
                  </div>

                  <div class="info-content">
                    <div class="info-label">
                      Dirección de entrega
                    </div>

                    <div class="info-value">
                      {{
                        orden.direccion?.completa ||
                        'Dirección no disponible'
                      }}
                    </div>
                  </div>
                </div>

                <v-btn
                    block
                    variant="tonal"
                    color="primary"
                    prepend-icon="mdi-google-maps"
                    class="mt-4"
                    :disabled="!orden.maps?.disponible"
                    @click="abrirMaps"
                >
                  Abrir en Google Maps
                </v-btn>
              </template>

            </v-card-text>
          </v-card>

          <!-- =====================================================
               1. EVIDENCIA ANTES DE CARGAR
          ====================================================== -->

          <section class="delivery-section">

            <div class="section-header">
              <div class="section-number">
                1
              </div>

              <div>
                <div class="section-title">
                  Evidencia antes de cargar
                </div>

                <div class="section-description">
                  Registra el estado de cada artículo antes de comenzar la ruta.
                </div>
              </div>
            </div>

            <!-- TODAVÍA NO COMIENZA LA RUTA -->
            <template v-if="!orden.en_ruta_at">

              <div class="articles-list">
                <OrdenEntregaArticulo
                    v-for="(articulo, index) in orden.articulos"
                    :key="
                      articulo.remision_articulo_id ||
                      articulo.detalle_id
                    "
                    :articulo="articulo"
                    :numero="index + 1"
                    etapa="ANTES_CARGA"
                    @evidencia="
                      abrirCaptura(
                        articulo,
                        'ANTES_CARGA'
                      )
                    "
                    @ver="
                      abrirVisor(
                        articulo,
                        'ANTES_CARGA'
                      )
                    "
                />
              </div>

              <v-alert
                  v-if="evidenciaCargaCompleta"
                  type="success"
                  variant="tonal"
                  density="compact"
                  class="mt-4"
              >
                Todos los artículos tienen evidencia registrada.
              </v-alert>

              <v-alert
                  v-else
                  type="warning"
                  variant="tonal"
                  density="compact"
                  class="mt-4"
              >
                Cada artículo debe tener al menos una fotografía o un video antes de comenzar la ruta.
              </v-alert>

              <v-btn
                  block
                  size="large"
                  color="primary"
                  prepend-icon="mdi-truck-fast-outline"
                  class="mt-4"
                  :loading="iniciandoRuta"
                  :disabled="
      !evidenciaCargaCompleta ||
      iniciandoRuta
    "
                  @click="comenzarRuta"
              >
                Comenzar ruta
              </v-btn>

            </template>

            <!-- RUTA YA INICIADA -->
            <template v-else>

              <v-card
                  variant="tonal"
                  color="success"
                  class="stage-completed"
              >
                <v-card-text>
                  <div class="completed-row">
                    <v-icon
                        icon="mdi-check-circle"
                        size="25"
                    />

                    <div>
                      <div class="text-body-2 font-weight-bold">
                        Evidencia de carga completada
                      </div>

                      <div class="text-caption">
                        La ruta ya fue iniciada.
                      </div>
                    </div>
                  </div>
                </v-card-text>
              </v-card>

              <v-expansion-panels
                  variant="accordion"
                  class="mt-3"
              >
                <v-expansion-panel>
                  <v-expansion-panel-title>
                    Ver evidencia antes de cargar
                  </v-expansion-panel-title>

                  <v-expansion-panel-text>
                    <div class="articles-list">
                      <OrdenEntregaArticulo
                          v-for="(articulo, index) in orden.articulos"
                          :key="
                            articulo.remision_articulo_id ||
                            articulo.detalle_id
                          "
                          :articulo="articulo"
                          :numero="index + 1"
                          etapa="ANTES_CARGA"
                          @evidencia="
                            abrirCaptura(
                              articulo,
                              'ANTES_CARGA'
                            )
                          "
                          @ver="
                            abrirVisor(
                              articulo,
                              'ANTES_CARGA'
                            )
                          "
                      />
                    </div>
                  </v-expansion-panel-text>
                </v-expansion-panel>
              </v-expansion-panels>

            </template>

          </section>

          <!-- =====================================================
               2. EN RUTA / LLEGADA
          ====================================================== -->

          <section
              v-if="orden.en_ruta_at"
              ref="seccionDestino"
              class="delivery-section"
          >
            <div class="section-header">
              <div class="section-number">
                2
              </div>

              <div>
                <div class="section-title">
                  Entrega
                </div>

                <div class="section-description">
                  Dirígete al destino y registra tu llegada.
                </div>
              </div>
            </div>

            <template v-if="!orden.llegada_destino_at">

              <v-card
                  variant="outlined"
                  rounded="lg"
                  class="destination-card"
              >
                <v-card-text>

                  <!-- DIRECCIÓN REGISTRADA -->

                  <div class="destination-block">

                    <div class="destination-label">
                      DIRECCIÓN REGISTRADA
                    </div>

                    <template
                        v-if="
            orden.direccion
                ?.tiene_direccion_registrada
          "
                    >

                      <div class="destination-value">
                        {{
                          orden.direccion
                              ?.direccion_cliente
                              ?.detalle ||
                          'Dirección registrada'
                        }}
                      </div>

                    </template>

                    <div
                        v-else
                        class="destination-muted"
                    >
                      No trae dirección registrada desde el perfil.
                    </div>

                  </div>

                  <v-divider class="my-4" />

                  <!-- DETALLE DE ENTREGA -->

                  <div class="destination-block">

                    <div class="destination-label">
                      DIRECCIÓN DE ENTREGA
                    </div>

                    <div
                        v-if="
            orden.direccion
                ?.direccion_entrega
          "
                        class="destination-value"
                    >
                      {{
                        orden.direccion
                            .direccion_entrega
                      }}
                    </div>

                    <div
                        v-else
                        class="destination-muted"
                    >
                      No se registraron referencias adicionales.
                    </div>

                  </div>

                  <v-divider class="my-4" />

                  <!-- UBICACIÓN -->

                  <div class="destination-block">

                    <div class="destination-label">
                      UBICACIÓN
                    </div>

                    <div class="destination-location">

                      <v-icon
                          icon="mdi-map-marker-outline"
                          size="21"
                          class="mr-2"
                      />

                      <span>
          {{
                          [
                            orden.direccion?.colonia,
                            orden.direccion?.ciudad,
                            orden.direccion?.municipio,
                            orden.direccion?.departamento
                          ]
                              .filter(Boolean)
                              .join(', ')
                        }}
        </span>

                    </div>

                  </div>

                  <!-- GOOGLE MAPS -->

                  <v-btn
                      block
                      variant="tonal"
                      color="primary"
                      prepend-icon="mdi-google-maps"
                      class="mt-5"
                      :disabled="
          !orden.maps?.disponible
        "
                      @click="abrirMaps"
                  >
                    Abrir en Google Maps
                  </v-btn>

                </v-card-text>
              </v-card>

              <v-btn
                  block
                  size="large"
                  color="success"
                  prepend-icon="mdi-map-marker-check-outline"
                  :loading="registrandoLlegada"
                  :disabled="registrandoLlegada"
                  @click="registrarLlegada"
              >
                Llegada al destino
              </v-btn>

            </template>

            <v-alert
                v-else
                type="success"
                variant="tonal"
                density="compact"
            >
              Llegada al destino registrada.
            </v-alert>

          </section>

          <!-- =====================================================
               3. EVIDENCIA CONTRA ENTREGA
          ====================================================== -->

          <!-- =================================================
     ETAPA 3
     EVIDENCIA CONTRA ENTREGA
================================================== -->

          <section
              v-if="
      orden.llegada_destino_at &&
      !orden.entregado_at
    "
              ref="seccionEvidenciaEntrega"
              class="delivery-section"
          >

            <div class="section-header">

              <div class="section-number">
                3
              </div>

              <div>

                <div class="section-title">
                  Evidencia de entrega
                </div>

                <div class="section-description">
                  Registra el estado de cada artículo al momento de la entrega.
                </div>

              </div>

            </div>


            <v-alert
                type="info"
                variant="tonal"
                class="mb-4"
            >
              Cada artículo debe tener al menos una fotografía o video
              como evidencia de entrega.
            </v-alert>


            <div class="articles-list">

              <OrdenEntregaArticulo
                  v-for="(articulo, index) in orden.articulos"
                  :key="
          articulo.remision_articulo_id ||
          articulo.detalle_id
        "
                  :articulo="articulo"
                  :numero="index + 1"
                  etapa="CONTRA_ENTREGA"
                  @evidencia="
          abrirCaptura(
            articulo,
            'CONTRA_ENTREGA'
          )
        "
                  @ver="
          abrirVisor(
            articulo,
            'CONTRA_ENTREGA'
          )
        "
              />

            </div>


            <v-alert
                v-if="orden.evidencia_entrega_completa"
                type="success"
                variant="tonal"
                class="mt-4"
            >
              <div class="font-weight-bold">
                Evidencia de entrega completada
              </div>

              <div class="text-caption mt-1">
                Todos los artículos tienen evidencia registrada.
              </div>
            </v-alert>

          </section>

          <!-- =====================================================
               4. FINALIZAR ENTREGA
          ====================================================== -->

          <!-- =================================================
     ETAPA 4
     FINALIZAR ENTREGA
================================================== -->

          <section
              v-if="
      orden.llegada_destino_at &&
      !orden.entregado_at
    "
              class="delivery-section"
          >

            <div class="section-header">

              <div class="section-number">
                4
              </div>

              <div>

                <div class="section-title">
                  Finalizar entrega
                </div>

                <div class="section-description">
                  Agrega una observación si es necesario y confirma la entrega.
                </div>

              </div>

            </div>


            <v-alert
                v-if="errorFinalizar"
                type="error"
                variant="tonal"
                class="mb-4"
                closable
                @click:close="
        errorFinalizar = null
      "
            >
              {{ errorFinalizar }}
            </v-alert>


            <v-textarea
                v-model="comentariosEntrega"
                label="Observación"
                placeholder="Escribe una observación si es necesario"
                variant="outlined"
                rows="4"
                auto-grow
                maxlength="2000"
                counter
                hide-details="auto"
                class="mb-4"
            />


            <v-btn
                block
                size="large"
                color="success"
                prepend-icon="mdi-check-circle-outline"
                :loading="finalizandoEntrega"
                :disabled="
        finalizandoEntrega ||
        !orden.evidencia_entrega_completa
      "
                @click="finalizarEntrega"
            >
              Finalizar entrega
            </v-btn>


            <div
                v-if="
        !orden.evidencia_entrega_completa
      "
                class="text-caption text-medium-emphasis mt-2 text-center"
            >
              Completa la evidencia de todos los artículos para finalizar.
            </div>

          </section>

          <!-- FINALIZADA -->
          <v-alert
              v-if="orden.entregado_at"
              type="success"
              variant="tonal"
              class="mt-5"
          >
            <div class="font-weight-bold">
              Entrega finalizada
            </div>

            <div class="text-caption mt-1">
              Esta orden ya fue entregada.
            </div>
          </v-alert>

        </div>
      </v-card-text>

      <!-- MODAL CAPTURA EVIDENCIA -->
      <EvidenciaArticuloModal
          v-if="articuloSeleccionado"
          v-model="modalEvidencia"
          :orden-id="orden?.id || 0"
          :articulo="articuloSeleccionado"
          :etapa="etapaSeleccionada"
          @finalizado="evidenciaFinalizada"
      />

      <!-- MODAL VER EVIDENCIA -->
      <EvidenciaVisorModal
          v-if="articuloVisor"
          v-model="modalVisor"
          :orden-id="orden?.id || 0"
          :articulo="articuloVisor"
          :etapa="etapaVisor"
      />

    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">

import {
  computed,
  nextTick,
  ref,
  watch
} from 'vue'

import OrdenEntregaArticulo
  from '~/components/logistica/driver/OrdenEntregaArticulo.vue'

import EvidenciaArticuloModal
  from '~/components/logistica/driver/EvidenciaArticuloModal.vue'

import EvidenciaVisorModal
  from '~/components/logistica/driver/EvidenciaVisorModal.vue'

import type {
  DriverArticulo,
  DriverOrdenEntrega,
  EtapaEvidencia
} from '~/composables/logistica/useLogisticaDriver'

import {
  useLogisticaDriver
} from '~/composables/logistica/useLogisticaDriver'


/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const props = defineProps<{
  modelValue: boolean
  ordenId: number | null
}>()


/*
|--------------------------------------------------------------------------
| EMITS
|--------------------------------------------------------------------------
*/

const emit = defineEmits<{
  (
      e: 'update:modelValue',
      value: boolean
  ): void

  (
      e: 'actualizada',
      ordenId: number
  ): void
}>()


/*
|--------------------------------------------------------------------------
| COMPOSABLE
|--------------------------------------------------------------------------
*/

const {
  cargarOrden,
  comenzarRuta: comenzarRutaBackend,
  registrarLlegadaDestino,
  finalizarEntrega: finalizarEntregaBackend
} = useLogisticaDriver()


/*
|--------------------------------------------------------------------------
| STATE
|--------------------------------------------------------------------------
*/
/*
|--------------------------------------------------------------------------
| FINALIZAR ENTREGA
|--------------------------------------------------------------------------
*/

const comentariosEntrega =
    ref('')

const finalizandoEntrega =
    ref(false)

const errorFinalizar =
    ref<string | null>(null)


const registrandoLlegada =
    ref(false)

const seccionEvidenciaEntrega =
    ref<HTMLElement | null>(
        null
    )
const orden =
    ref<DriverOrdenEntrega | null>(
        null
    )

const cargando =
    ref(false)

const error =
    ref<string | null>(
        null
    )

const observacion =
    ref('')
const iniciandoRuta =
    ref(false)

const seccionDestino =
    ref<HTMLElement | null>(null)


/*
|--------------------------------------------------------------------------
| EVIDENCIA
|--------------------------------------------------------------------------
*/

const modalEvidencia =
    ref(false)

const articuloSeleccionado =
    ref<DriverArticulo | null>(
        null
    )

const etapaSeleccionada =
    ref<EtapaEvidencia>(
        'ANTES_CARGA'
    )


/*
|--------------------------------------------------------------------------
| VISOR
|--------------------------------------------------------------------------
*/

const modalVisor =
    ref(false)

const articuloVisor =
    ref<DriverArticulo | null>(
        null
    )

const etapaVisor =
    ref<EtapaEvidencia>(
        'ANTES_CARGA'
    )


/*
|--------------------------------------------------------------------------
| V-MODEL
|--------------------------------------------------------------------------
*/

const dialog = computed({
  get: () => props.modelValue,

  set: value => {
    emit(
        'update:modelValue',
        value
    )
  }
})


/*
|--------------------------------------------------------------------------
| VALIDAR EVIDENCIA
|--------------------------------------------------------------------------
|
| NUEVA REGLA:
|
| Cada artículo necesita AL MENOS UNA evidencia.
|
| Puede ser:
|
| - fotografía
| - video
|
| NO necesita tener ambos.
|
|--------------------------------------------------------------------------
*/

const articuloTieneEvidencia = (
    articulo: DriverArticulo,
    etapa: EtapaEvidencia
): boolean => {

  const evidencia =
      articulo.evidencia

  if (!evidencia) {
    return false
  }

  const resumen =
      etapa === 'ANTES_CARGA'
          ? evidencia.antes_carga
          : evidencia.contra_entrega

  if (!resumen) {
    return false
  }

  const fotos =
      Number(
          resumen.fotos || 0
      )

  const videos =
      Number(
          resumen.videos || 0
      )

  return (
      fotos > 0 ||
      videos > 0
  )
}


/*
|--------------------------------------------------------------------------
| EVIDENCIA CARGA COMPLETA
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| EVIDENCIA CARGA COMPLETA
|--------------------------------------------------------------------------
|
| Solo se exige evidencia a los artículos que tienen
| remision_articulo_id.
|
| Si el artículo no tiene remisión, no puede registrar evidencia
| y por lo tanto NO debe bloquear el inicio de la ruta.
|
|--------------------------------------------------------------------------
*/

const evidenciaCargaCompleta =
    computed(() => {

      if (!orden.value) {
        return false
      }

      if (
          !orden.value.articulos ||
          orden.value.articulos.length === 0
      ) {
        return false
      }

      return orden.value.articulos.every(
          articulo => {

            /*
             * Sin remisión:
             * no requiere evidencia y no bloquea.
             */

            if (!articulo.remision_articulo_id) {
              return true
            }

            /*
             * Con remisión:
             * necesita al menos una foto O un video.
             */

            return articuloTieneEvidencia(
                articulo,
                'ANTES_CARGA'
            )
          }
      )
    })


/*
|--------------------------------------------------------------------------
| EVIDENCIA ENTREGA COMPLETA
|--------------------------------------------------------------------------
|
| Aplicamos exactamente la misma regla al momento de entregar.
|
| Sin remisión:
| - no puede registrar evidencia
| - no bloquea finalizar la entrega
|
| Con remisión:
| - necesita foto O video
|
|--------------------------------------------------------------------------
*/

const evidenciaEntregaCompleta =
    computed(() => {

      if (!orden.value) {
        return false
      }

      if (
          !orden.value.articulos ||
          orden.value.articulos.length === 0
      ) {
        return false
      }

      return orden.value.articulos.every(
          articulo => {

            if (!articulo.remision_articulo_id) {
              return true
            }

            return articuloTieneEvidencia(
                articulo,
                'CONTRA_ENTREGA'
            )
          }
      )
    })


/*
|--------------------------------------------------------------------------
| ESTADO
|--------------------------------------------------------------------------
*/

const estadoTexto = computed(() => {

  if (!orden.value) {
    return ''
  }

  switch (orden.value.estado_driver) {

    case 'PENDIENTE_CARGA':
      return 'Pendiente de carga'

    case 'EN_RUTA':
      return 'En ruta'

    case 'EN_DESTINO':
      return 'En destino'

    case 'FINALIZADA':
      return 'Finalizada'

    default:
      return ''
  }
})


const estadoColor = computed(() => {

  if (!orden.value) {
    return 'grey'
  }

  switch (orden.value.estado_driver) {

    case 'PENDIENTE_CARGA':
      return 'warning'

    case 'EN_RUTA':
      return 'primary'

    case 'EN_DESTINO':
      return 'info'

    case 'FINALIZADA':
      return 'success'

    default:
      return 'grey'
  }
})


const estadoIcono = computed(() => {

  if (!orden.value) {
    return 'mdi-clock-outline'
  }

  switch (orden.value.estado_driver) {

    case 'PENDIENTE_CARGA':
      return 'mdi-package-variant-closed'

    case 'EN_RUTA':
      return 'mdi-truck-fast-outline'

    case 'EN_DESTINO':
      return 'mdi-map-marker-check-outline'

    case 'FINALIZADA':
      return 'mdi-check-circle-outline'

    default:
      return 'mdi-clock-outline'
  }
})


/*
|--------------------------------------------------------------------------
| DIRECCIÓN
|--------------------------------------------------------------------------
*/

const mostrarDireccion = computed(() => {

  if (!orden.value) {
    return false
  }

  return !!orden.value.en_ruta_at
})


/*
|--------------------------------------------------------------------------
| CARGAR ORDEN
|--------------------------------------------------------------------------
*/

const cargar = async () => {

  if (!props.ordenId) {
    return
  }

  cargando.value = true
  error.value = null

  try {

    orden.value =
        await cargarOrden(
            props.ordenId
        )

  } catch (e: any) {

    console.error(
        'Error cargando orden:',
        e
    )

    error.value =
        e?.response?.data?.message ||
        'No se pudo cargar la orden.'

    orden.value = null

  } finally {

    cargando.value = false
  }
}


/*
|--------------------------------------------------------------------------
| RECARGAR ORDEN
|--------------------------------------------------------------------------
*/

const recargarOrden = async () => {

  await cargar()
}


/*
|--------------------------------------------------------------------------
| ABRIR CAPTURA
|--------------------------------------------------------------------------
*/

const abrirCaptura = (
    articulo: DriverArticulo,
    etapa: EtapaEvidencia
) => {

  if (!articulo.remision_articulo_id) {
    return
  }

  articuloSeleccionado.value =
      articulo

  etapaSeleccionada.value =
      etapa

  modalEvidencia.value =
      true
}


/*
|--------------------------------------------------------------------------
| EVIDENCIA FINALIZADA
|--------------------------------------------------------------------------
*/

const evidenciaFinalizada = async () => {

  modalEvidencia.value = false

  articuloSeleccionado.value = null

  /*
   * MUY IMPORTANTE:
   *
   * Volvemos a consultar la orden.
   *
   * Así recibimos los nuevos contadores
   * de fotos/videos después de guardar.
   */

  await recargarOrden()

  if (props.ordenId) {

    emit(
        'actualizada',
        props.ordenId
    )
  }
}


/*
|--------------------------------------------------------------------------
| ABRIR VISOR
|--------------------------------------------------------------------------
*/

const abrirVisor = (
    articulo: DriverArticulo,
    etapa: EtapaEvidencia
) => {

  if (!articulo.remision_articulo_id) {
    return
  }

  articuloVisor.value =
      articulo

  etapaVisor.value =
      etapa

  modalVisor.value =
      true
}


/*
|--------------------------------------------------------------------------
| MAPS
|--------------------------------------------------------------------------
*/

const abrirMaps = () => {

  if (!orden.value?.maps?.disponible) {
    return
  }

  if (!orden.value?.maps?.url) {
    return
  }

  window.open(
      orden.value.maps.url,
      '_blank'
  )
}


/*
|--------------------------------------------------------------------------
| COMENZAR RUTA
|--------------------------------------------------------------------------
|
| Por ahora únicamente validamos el frontend.
|
| El endpoint para cambiar en_ruta_at
| todavía debe conectarse.
|
|--------------------------------------------------------------------------
*/

const comenzarRuta = async () => {

  if (!orden.value?.id) {
    return
  }

  if (!evidenciaCargaCompleta.value) {
    return
  }

  if (iniciandoRuta.value) {
    return
  }

  iniciandoRuta.value = true

  try {

    /*
    |--------------------------------------------------------------------------
    | COMENZAR RUTA EN BACKEND
    |--------------------------------------------------------------------------
    */

    await comenzarRutaBackend(
        orden.value.id
    )

    /*
    |--------------------------------------------------------------------------
    | RECARGAR ORDEN
    |--------------------------------------------------------------------------
    */

    await cargar()

    /*
    |--------------------------------------------------------------------------
    | ACTUALIZAR PADRE
    |--------------------------------------------------------------------------
    */

    if (orden.value?.id) {
      emit(
          'actualizada',
          orden.value.id
      )
    }

    /*
    |--------------------------------------------------------------------------
    | ESPERAR NUEVA VISTA
    |--------------------------------------------------------------------------
    */

    await nextTick()

    /*
    |--------------------------------------------------------------------------
    | IR A DIRECCIÓN DE ENTREGA
    |--------------------------------------------------------------------------
    */

    seccionDestino.value
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        })

  } catch (e: any) {

    console.error(
        'Error comenzando ruta:',
        e
    )

    error.value =
        e?.response?.data?.message ||
        'No se pudo comenzar la ruta.'

  } finally {

    iniciandoRuta.value = false
  }
}


/*
|--------------------------------------------------------------------------
| REGISTRAR LLEGADA
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| LLEGADA DESTINO
|--------------------------------------------------------------------------
*/

const registrarLlegada = async () => {

  if (
      !orden.value ||
      registrandoLlegada.value
  ) {
    return
  }

  registrandoLlegada.value =
      true

  error.value =
      null

  try {

    await registrarLlegadaDestino(
        orden.value.id
    )

    /*
     * Volvemos a consultar la orden.
     * Ahora debe venir:
     *
     * llegada_destino_at != null
     * estado_driver = EN_DESTINO
     */

    await cargar()

    emit(
        'actualizada',
        orden.value.id
    )

    /*
     * Llevamos al conductor directamente
     * a la sección de evidencia.
     */

    await nextTick()

    seccionEvidenciaEntrega.value
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        })

  } catch (e: any) {

    console.error(
        'Error registrando llegada:',
        e
    )

    error.value =
        e?.response?.data?.message ||
        'No se pudo registrar la llegada al destino.'

  } finally {

    registrandoLlegada.value =
        false
  }
}


/*
|--------------------------------------------------------------------------
| FINALIZAR ENTREGA
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| FINALIZAR ENTREGA
|--------------------------------------------------------------------------
*/

const finalizarEntrega = async () => {

  if (
      !orden.value ||
      finalizandoEntrega.value
  ) {
    return
  }

  if (
      !orden.value
          .evidencia_entrega_completa
  ) {

    errorFinalizar.value =
        'Todos los artículos deben tener evidencia antes de finalizar la entrega.'

    return
  }

  finalizandoEntrega.value =
      true

  errorFinalizar.value =
      null

  try {

    await finalizarEntregaBackend(
        orden.value.id,
        comentariosEntrega.value
    )

    /*
     * Recargar orden.
     *
     * Ahora debe regresar:
     *
     * estado_driver = FINALIZADA
     * entregado_at != null
     */

    await cargar()

    emit(
        'actualizada',
        orden.value.id
    )

  } catch (e: any) {

    console.error(
        'Error finalizando entrega:',
        e
    )

    errorFinalizar.value =
        e?.response?.data?.message ||
        'No se pudo finalizar la entrega.'

  } finally {

    finalizandoEntrega.value =
        false
  }
}


/*
|--------------------------------------------------------------------------
| CERRAR
|--------------------------------------------------------------------------
*/

const cerrar = () => {

  if (cargando.value) {
    return
  }

  dialog.value = false
}


/*
|--------------------------------------------------------------------------
| FORMATEAR FECHA
|--------------------------------------------------------------------------
*/

const formatearFecha = (
    fecha: string
) => {

  if (!fecha) {
    return ''
  }

  const partes =
      fecha.split('-')

  if (partes.length !== 3) {
    return fecha
  }

  return (
      partes[2] +
      '/' +
      partes[1] +
      '/' +
      partes[0]
  )
}


/*
|--------------------------------------------------------------------------
| WATCH MODAL
|--------------------------------------------------------------------------
*/

watch(
    () => props.modelValue,
    async value => {

      if (value) {

        await cargar()

        return
      }

      orden.value = null

      error.value = null

      observacion.value = ''

      articuloSeleccionado.value =
          null

      articuloVisor.value =
          null

      modalEvidencia.value =
          false

      modalVisor.value =
          false
    }
)


/*
|--------------------------------------------------------------------------
| WATCH ID
|--------------------------------------------------------------------------
*/

watch(
    () => props.ordenId,
    async (
        nuevo,
        anterior
    ) => {

      if (!props.modelValue) {
        return
      }

      if (!nuevo) {
        return
      }

      if (nuevo === anterior) {
        return
      }

      await cargar()
    }
)

</script>

<style scoped>

.delivery-modal {
  background:
      rgb(
          var(--v-theme-background)
      );
}


/*
|--------------------------------------------------------------------------
| TOOLBAR
|--------------------------------------------------------------------------
*/

.modal-toolbar {
  flex: 0 0 auto;
}

.toolbar-title {
  font-size: 16px;
  font-weight: 700;
}

.toolbar-code {
  margin-top: 1px;
  font-size: 11px;
  font-weight: 500;
  opacity: 0.65;
}


/*
|--------------------------------------------------------------------------
| LOADING / ERROR
|--------------------------------------------------------------------------
*/

.loading-container,
.error-container {
  flex: 1;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  padding: 30px;
}


/*
|--------------------------------------------------------------------------
| CONTENT
|--------------------------------------------------------------------------
*/

.modal-content {
  padding: 16px;
  overflow-y: auto;
}

.content-wrapper {
  width: 100%;
  max-width: 800px;

  margin: 0 auto;

  padding-bottom: 60px;
}


/*
|--------------------------------------------------------------------------
| STATUS
|--------------------------------------------------------------------------
*/

.status-row {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 10px;

  margin-bottom: 14px;
}

.scheduled-date {
  display: flex;
  align-items: center;

  gap: 5px;

  font-size: 12px;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.6
      );
}


/*
|--------------------------------------------------------------------------
| INFO
|--------------------------------------------------------------------------
*/

.info-card {
  background:
      rgb(
          var(--v-theme-surface)
      );
}

.info-main {
  display: flex;
  align-items: flex-start;

  gap: 12px;
}

.info-icon {
  width: 40px;
  height: 40px;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 10px;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          0.08
      );
}

.info-icon.address {
  color:
      rgb(
          var(--v-theme-success)
      );

  background:
      rgba(
          var(--v-theme-success),
          0.08
      );
}

.info-content {
  flex: 1;
  min-width: 0;
}

.info-label {
  margin-bottom: 2px;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.5
      );
}

.info-value {
  font-size: 13px;
  font-weight: 650;

  word-break: break-word;
}

.info-secondary {
  margin-top: 2px;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.55
      );
}


/*
|--------------------------------------------------------------------------
| SECTIONS
|--------------------------------------------------------------------------
*/

.delivery-section {
  margin-top: 18px;

  padding: 16px;

  border: 1px solid
  rgba(
      var(--v-border-color),
      var(--v-border-opacity)
  );

  border-radius: 13px;

  background:
      rgb(
          var(--v-theme-surface)
      );
}

.section-header {
  display: flex;
  align-items: flex-start;

  gap: 12px;

  margin-bottom: 16px;
}

.section-number {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 50%;

  color:
      rgb(
          var(--v-theme-primary)
      );

  background:
      rgba(
          var(--v-theme-primary),
          0.1
      );

  font-size: 13px;
  font-weight: 800;
}

.section-title {
  font-size: 14px;
  font-weight: 750;
}

.section-description {
  margin-top: 2px;

  font-size: 11px;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.55
      );
}


/*
|--------------------------------------------------------------------------
| ARTICLES
|--------------------------------------------------------------------------
*/

.articles-list {
  display: flex;
  flex-direction: column;

  gap: 10px;
}


/*
|--------------------------------------------------------------------------
| COMPLETED
|--------------------------------------------------------------------------
*/

.stage-completed {
  border-radius: 10px;
}

.completed-row {
  display: flex;
  align-items: center;

  gap: 10px;
}


/*
|--------------------------------------------------------------------------
| DESTINATION
|--------------------------------------------------------------------------
*/

.destination-card {
  background:
      rgb(
          var(--v-theme-surface)
      );
}

.destination-label {
  margin-bottom: 5px;

  font-size: 10px;
  font-weight: 700;

  letter-spacing: 0.8px;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.5
      );
}

.destination-address {
  font-size: 14px;
  font-weight: 650;

  line-height: 1.45;
}


/*
|--------------------------------------------------------------------------
| MOBILE
|--------------------------------------------------------------------------
*/

@media (max-width: 600px) {

  .modal-content {
    padding: 12px;
  }

  .content-wrapper {
    padding-bottom: 35px;
  }

  .delivery-section {
    padding: 13px;
  }

  .status-row {
    align-items: flex-start;
  }

}
.destination-block {
  width: 100%;
}

.destination-label {
  margin-bottom: 6px;

  font-size: 11px;
  font-weight: 700;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.55
      );

  letter-spacing: .05em;
}

.destination-value {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.55;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.88
      );
}

.destination-muted {
  font-size: 13px;
  line-height: 1.5;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.52
      );
}

.destination-location {
  display: flex;
  align-items: flex-start;

  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;

  color:
      rgba(
          var(--v-theme-on-surface),
          0.88
      );
}
</style>
