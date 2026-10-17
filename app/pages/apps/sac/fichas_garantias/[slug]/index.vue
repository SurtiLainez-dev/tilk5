```
<template>
  <div class="garantia-page">
    <!-- CABECERA -->
    <header class="workspace-header">
      <div class="header-left">
        <v-btn
            icon="mdi-arrow-left"
            size="small"
            variant="tonal"
            color="primary"
            title="Volver y cerrar pestaña"
            @click="volver"
        />

        <div class="header-icon">
          <v-icon icon="mdi-shield-check-outline" size="23" />
        </div>

        <div class="header-text">
          <div class="header-title">
            Garantía {{ ficha?.cod || slug }}
          </div>
          <div class="header-subtitle">
            Gestión y seguimiento del servicio
          </div>
        </div>
      </div>

      <div class="header-actions">
        <v-chip
            v-if="ficha"
            :color="colorEstado"
            size="small"
            variant="tonal"
            label
        >
          <v-icon
              start
              :icon="ficha.is_rechazado
              ? 'mdi-close-circle-outline'
              : 'mdi-circle-medium'"
          />
          {{ ficha.is_rechazado ? 'Rechazada' : ficha.estado }}
        </v-chip>

        <v-btn
            icon="mdi-refresh"
            size="small"
            variant="text"
            :loading="loading"
            title="Actualizar información"
            @click="cargarDetalle"
        />
      </div>
    </header>

    <div class="workspace-body">
      <div
          v-if="loading && !ficha"
          class="loading-state"
      >
        <v-progress-circular indeterminate color="primary" />
        <span>Cargando ficha de garantía...</span>
      </div>

      <v-alert
          v-else-if="error && !ficha"
          type="error"
          variant="tonal"
          density="compact"
      >
        {{ error }}
        <div class="mt-2">
          <v-btn
              size="small"
              variant="outlined"
              @click="cargarDetalle"
          >
            Reintentar
          </v-btn>
        </div>
      </v-alert>

      <template v-else-if="ficha">
        <v-alert
            v-if="error"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-3"
            closable
            @click:close="error = ''"
        >
          {{ error }}
        </v-alert>

        <!-- RESUMEN HORIZONTAL -->
        <section class="resumen-strip">
          <div class="resumen-item">
            <span class="resumen-label">Ficha</span>
            <strong class="resumen-value primary-text">
              {{ ficha.cod }}
            </strong>
          </div>

          <div class="resumen-item">
            <span class="resumen-label">Venta</span>
            <strong class="resumen-value">
              {{ ficha.venta?.cod || '—' }}
            </strong>
          </div>

          <div class="resumen-item resumen-cliente">
            <span class="resumen-label">Cliente</span>
            <strong class="resumen-value" :title="nombreCliente">
              {{ nombreCliente }}
            </strong>
          </div>

          <div class="resumen-item resumen-articulo">
            <span class="resumen-label">Artículo</span>
            <strong
                class="resumen-value"
                :title="articulo?.nombre_articulo || ''"
            >
              {{ articulo?.nombre_articulo || 'Sin asignar' }}
            </strong>
          </div>

          <div class="resumen-item">
            <span class="resumen-label">Fecha de creación</span>
            <strong class="resumen-value">
              {{ fechaCorta(ficha.created_at) }}
            </strong>
          </div>
        </section>

        <!-- INFORMACIÓN GENERAL DESPLEGABLE -->
        <v-expansion-panels
            v-model="panelInformacion"
            variant="accordion"
            class="info-panels mb-3"
        >
          <v-expansion-panel
              value="informacion"
              elevation="0"
          >
            <v-expansion-panel-title class="info-panel-title">
              <div class="d-flex align-center ga-2">
                <v-icon
                    icon="mdi-card-account-details-outline"
                    color="primary"
                    size="20"
                />
                <span class="font-weight-bold">
                  Información completa de la ficha
                </span>
                <span class="text-caption text-medium-emphasis">
                  Cliente, sucursal, artículo y proveedor
                </span>
              </div>
            </v-expansion-panel-title>

            <v-expansion-panel-text>
              <div class="info-grid">
                <div class="info-group">
                  <div class="info-group-title">
                    <v-icon
                        icon="mdi-account-outline"
                        size="18"
                        color="primary"
                    />
                    Cliente y venta
                  </div>

                  <div class="info-pair">
                    <span>Cliente</span>
                    <strong>{{ nombreCliente }}</strong>
                  </div>

                  <div class="info-pair">
                    <span>Identidad</span>
                    <strong>
                      {{ ficha.venta?.cliente?.identidad || '—' }}
                    </strong>
                  </div>

                  <div class="info-pair">
                    <span>Venta</span>
                    <strong>{{ ficha.venta?.cod || '—' }}</strong>
                  </div>

                  <div class="info-pair">
                    <span>Sucursal</span>
                    <strong>
                      {{ ficha.venta?.sucursal?.nombre || '—' }}
                    </strong>
                  </div>
                </div>

                <div class="info-group">
                  <div class="info-group-title">
                    <v-icon
                        icon="mdi-package-variant-closed"
                        size="18"
                        color="primary"
                    />
                    Artículo y proveedor
                  </div>

                  <div class="info-pair">
                    <span>Artículo</span>
                    <strong>
                      {{ articulo?.nombre_articulo || '—' }}
                    </strong>
                  </div>

                  <div class="info-pair">
                    <span>Modelo</span>
                    <strong>{{ articulo?.modelo || '—' }}</strong>
                  </div>

                  <div class="info-pair">
                    <span>Marca</span>
                    <strong>
                      {{ articulo?.marca?.nombre || '—' }}
                    </strong>
                  </div>

                  <div class="info-pair">
                    <span>Proveedor</span>
                    <strong>
                      {{ articulo?.marca?.proveedor?.nombre || '—' }}
                    </strong>
                  </div>

                  <div class="info-pair">
                    <span>Serie de fábrica</span>
                    <strong>
                      {{ ficha.remision_articulo?.serie_fabricante || '—' }}
                    </strong>
                  </div>
                </div>
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <!-- PENDIENTE -->
        <div v-if="esPendiente" class="pendiente-grid">
          <main class="min-width-0">
            <GarantiaRecepcion
                :comentario-cliente="ficha.comentario_cliente"
                :loading="guardando"
                @recibir="recibir"
            />
          </main>

          <aside v-if="archivos.length" class="min-width-0">
            <v-card
                elevation="0"
                rounded="lg"
                class="workspace-card"
            >
              <div class="card-heading">
                <v-icon icon="mdi-paperclip" color="primary" />
                Archivos existentes
                <v-spacer />
                <v-chip size="x-small" variant="tonal">
                  {{ archivos.length }}
                </v-chip>
              </div>

              <div
                  v-for="archivo in archivos"
                  :key="archivo.id"
                  class="archivo-row"
              >
                <v-icon
                    icon="mdi-file-outline"
                    size="19"
                    color="primary"
                />

                <span class="archivo-name">
                  {{ nombreArchivo(archivo) }}
                </span>

                <v-btn
                    v-if="urlArchivo(archivo)"
                    icon="mdi-open-in-new"
                    size="x-small"
                    variant="text"
                    color="primary"
                    :href="urlArchivo(archivo)"
                    target="_blank"
                    rel="noopener noreferrer"
                />
              </div>
            </v-card>
          </aside>
        </div>

        <!-- RECIBIDO / PROCESANDO / CERRADO -->
        <template v-else>
          <div class="workspace-grid">
            <!-- PANEL DE OPERACIONES -->
            <main class="operaciones-panel">
              <v-card
                  elevation="0"
                  rounded="lg"
                  class="tabs-card"
              >
                <v-tabs
                    v-model="tabActual"
                    color="primary"
                    density="compact"
                    show-arrows
                    class="workspace-tabs"
                >
                  <v-tab value="seguimiento">
                    <v-icon
                        start
                        icon="mdi-view-dashboard-outline"
                        size="18"
                    />
                    Seguimiento
                  </v-tab>

                  <v-tab value="comentarios">
                    <v-icon
                        start
                        icon="mdi-comment-text-multiple-outline"
                        size="18"
                    />
                    Comentarios
                  </v-tab>

                  <v-tab value="factura">
                    <v-icon
                        start
                        icon="mdi-file-document-check-outline"
                        size="18"
                    />
                    Factura proveedor
                  </v-tab>

                  <v-tab value="proveedor">
                    <v-icon start icon="mdi-link-variant" size="18" />
                    Proveedor
                  </v-tab>

                  <v-tab value="ubicacion">
                    <v-icon start icon="mdi-map-marker-outline" size="18" />
                    Ubicación
                  </v-tab>

                  <v-tab value="notas">
                    <v-icon start icon="mdi-receipt-text-check-outline" size="18" />
                    Notas de crédito
                  </v-tab>

                  <v-tab
                      value="estados"
                  >
                    <v-icon
                        start
                        icon="mdi-close-circle-outline"
                        size="18"
                    />
                    Estados
                  </v-tab>
                </v-tabs>

                <v-divider />

                <div class="tab-content">
                  <!-- SEGUIMIENTO -->
                  <div v-if="tabActual === 'seguimiento'">
                    <div class="section-heading">
                      <div>
                        <h3>Seguimiento de garantía</h3>
                        <p>
                          Estado actual, recepción y datos del proceso.
                        </p>
                      </div>
                    </div>

                    <div class="status-grid">
                      <div class="status-tile">
                        <div class="status-tile-icon">
                          <v-icon
                              icon="mdi-shield-check-outline"
                              color="primary"
                              size="21"
                          />
                        </div>

                        <span>Estado actual</span>
                        <strong>
                          {{ ficha.is_rechazado
                            ? 'Rechazada'
                            : ficha.estado }}
                        </strong>
                      </div>

                      <div class="status-tile">
                        <div class="status-tile-icon">
                          <v-icon
                              icon="mdi-map-marker-outline"
                              color="primary"
                              size="21"
                          />
                        </div>

                        <span>Ubicación del artículo</span>
                        <strong>{{ ubicacionNombre }}</strong>
                      </div>

                      <div class="status-tile">
                        <div class="status-tile-icon">
                          <v-icon
                              icon="mdi-email-check-outline"
                              color="primary"
                              size="21"
                          />
                        </div>

                        <span>Proveedor notificado</span>
                        <strong>
                          {{ ficha.notificado_proveedor ? 'Sí' : 'No' }}
                        </strong>
                      </div>

                      <div class="status-tile">
                        <div class="status-tile-icon">
                          <v-icon
                              icon="mdi-receipt-text-outline"
                              color="primary"
                              size="21"
                          />
                        </div>

                        <span>Factura del proveedor</span>
                        <strong>
                          {{ ficha.factura_proveedor_id || 'Sin vincular' }}
                        </strong>
                      </div>
                    </div>

                    <div class="subsection-title mt-5">
                      <v-icon
                          icon="mdi-text-box-check-outline"
                          color="primary"
                          size="19"
                      />
                      Comentarios iniciales
                    </div>

                    <div class="comentarios-iniciales-grid">
                      <div class="comentario-inicial">
                        <div class="comentario-label">
                          <v-icon
                              icon="mdi-account-voice"
                              size="16"
                          />
                          Reportado por el cliente
                        </div>

                        <div class="comentario-body">
                          {{ ficha.comentario_cliente || 'Sin comentario.' }}
                        </div>
                      </div>

                      <div class="comentario-inicial">
                        <div class="comentario-label">
                          <v-icon
                              icon="mdi-clipboard-text-outline"
                              size="16"
                          />
                          Comentario de recepción
                        </div>

                        <div class="comentario-body">
                          {{
                            ficha.comentario_inicial_usuario ||
                            'Sin comentario.'
                          }}
                        </div>
                      </div>
                    </div>

                    <div
                        v-if="ficha.notificado_proveedor_at"
                        class="detail-note mt-4"
                    >
                      <v-icon
                          icon="mdi-clock-check-outline"
                          size="18"
                          color="primary"
                      />
                      Proveedor notificado el
                      {{ fecha(ficha.notificado_proveedor_at) }}
                    </div>

                    <div
                        v-if="ficha.is_rechazado"
                        class="mt-4"
                    >
                      <v-alert
                          type="error"
                          variant="tonal"
                          density="compact"
                      >
                        <strong>
                          Rechazada por {{ nombreRechazadoPor }}
                        </strong>

                        <div class="mt-2">
                          {{ ficha.motivo_rechazo }}
                        </div>

                        <div class="text-caption mt-2">
                          {{ fecha(ficha.rechazado_at) }}
                        </div>
                      </v-alert>
                    </div>

                    <div
                        v-if="puedeModificar"
                        class="quick-actions mt-5"
                    >
                      <v-btn
                          color="primary"
                          variant="tonal"
                          size="small"
                          prepend-icon="mdi-comment-plus-outline"
                          @click="tabActual = 'comentarios'"
                      >
                        Agregar comentario
                      </v-btn>

                      <v-btn
                          color="primary"
                          variant="outlined"
                          size="small"
                          prepend-icon="mdi-file-document-outline"
                          @click="tabActual = 'factura'"
                      >
                        Vincular factura
                      </v-btn>

                      <v-btn
                          color="error"
                          variant="text"
                          size="small"
                          prepend-icon="mdi-close-circle-outline"
                          @click="tabActual = 'estados'"
                      >
                        Estados
                      </v-btn>
                    </div>
                  </div>

                  <!-- COMENTARIOS -->
                  <div
                      v-else-if="tabActual === 'comentarios'"
                      class="modulo-container"
                  >
                    <GarantiaComentarios
                        :slug="slug"
                        :comentarios="ficha.comentario_ficha_garantias || []"
                        :editable="puedeModificar"
                        @actualizado="cargarDetalle"
                    />
                  </div>

                  <!-- FACTURA DEL PROVEEDOR -->
                  <div
                      v-else-if="tabActual === 'factura'"
                      class="modulo-container"
                  >
                    <GarantiaFacturaProveedor
                        v-if="puedeModificar"
                        :key="`factura-${slug}`"
                        :slug="slug"
                        :factura-actual="ficha.factura_proveedor_id"
                        @actualizado="cargarDetalle"
                    />

                    <div v-else class="readonly-info">
                      <v-icon
                          icon="mdi-file-document-check-outline"
                          color="primary"
                          size="32"
                      />

                      <strong>Factura del proveedor</strong>

                      <span>
                        {{
                          ficha.factura_proveedor_id
                              ? `Factura vinculada #${ficha.factura_proveedor_id}`
                              : 'No se vinculó una factura.'
                        }}
                      </span>
                    </div>
                  </div>

                  <!-- ENLACES PARA EL PROVEEDOR -->
                  <div
                      v-else-if="tabActual === 'proveedor'"
                      class="modulo-container"
                  >
                    <GarantiaProveedorEnlaces
                        :key="`proveedor-${slug}`"
                        :slug="slug"
                        :editable="puedeModificar"
                        :proveedor-id-inicial="proveedorIdGarantia"
                    />
                  </div>

                  <!-- UBICACIÓN -->
                  <div v-else-if="tabActual === 'ubicacion'" class="modulo-container">
                    <GarantiaUbicacion
                        :slug="slug"
                        :ubicacion-actual="ficha.ubicacion_articulo"
                        :editable="puedeModificar"
                        @actualizado="alActualizarModulo('Ubicación actualizada.')"
                    />
                  </div>

                  <!-- NOTAS DE CRÉDITO -->
                  <div v-else-if="tabActual === 'notas'" class="modulo-container">
                    <GarantiaNotasCredito
                        :slug="slug"
                        :ficha="ficha"
                        :editable="puedeModificar"
                        @actualizado="alActualizarModulo('Nota de crédito actualizada.')"
                    />
                  </div>

                  <!-- RECHAZO -->
                  <div
                      v-else-if="tabActual === 'estados'"
                      class="modulo-container"
                  >
                    <GarantiaEstados
                        :slug="slug"
                        :ficha="ficha"
                        :editable="puedeModificar"
                        @actualizado="alActualizarEstados"
                    />

                  </div>
                </div>
              </v-card>
            </main>

            <!-- PANEL LATERAL -->
            <aside class="lateral-panel">
              <!-- ARCHIVOS -->
              <v-card
                  elevation="0"
                  rounded="lg"
                  class="workspace-card mb-3"
              >
                <GarantiaArchivos
                    :slug="slug"
                    :archivos="archivos"
                    :editable="puedeModificar"
                    @actualizado="cargarDetalle"
                />
              </v-card>

              <!-- DATOS RÁPIDOS -->
              <v-card
                  elevation="0"
                  rounded="lg"
                  class="workspace-card mb-3"
              >
                <div class="card-heading">
                  <v-icon
                      icon="mdi-information-outline"
                      color="primary"
                      size="20"
                  />
                  Datos rápidos
                </div>

                <div class="info-pair">
                  <span>Sucursal</span>
                  <strong>
                    {{ ficha.venta?.sucursal?.nombre || '—' }}
                  </strong>
                </div>

                <div class="info-pair">
                  <span>Proveedor</span>
                  <strong>
                    {{ articulo?.marca?.proveedor?.nombre || '—' }}
                  </strong>
                </div>

                <div class="info-pair">
                  <span>Serie</span>
                  <strong class="serie-text">
                    {{ ficha.remision_articulo?.serie_fabricante || '—' }}
                  </strong>
                </div>

                <div class="info-pair">
                  <span>Ubicación</span>
                  <strong>{{ ubicacionNombre }}</strong>
                </div>

                <div class="dato-rapido">
                  <span class="dato-label">Factura de venta</span>

                  <a
                      v-if="numeroFacturaVenta"
                      href="#"
                      class="factura-link"
                      @click.prevent="abrirFacturaVenta"
                  >
                    <v-icon
                        icon="mdi-file-document-outline"
                        size="16"
                        class="mr-1"
                    />

                    {{ numeroFacturaVenta }}

                    <v-icon
                        icon="mdi-open-in-new"
                        size="13"
                        class="ml-1"
                    />
                  </a>

                  <span v-else class="dato-valor">
        Sin factura
    </span>
                </div>
              </v-card>

              <!-- ACCESO DIRECTO -->
              <v-card
                  v-if="puedeModificar"
                  elevation="0"
                  rounded="lg"
                  class="workspace-card"
              >
                <div class="card-heading">
                  <v-icon
                      icon="mdi-lightning-bolt-outline"
                      color="primary"
                      size="20"
                  />
                  Acciones rápidas
                </div>

                <v-btn
                    block
                    variant="tonal"
                    color="primary"
                    size="small"
                    class="mb-2"
                    prepend-icon="mdi-comment-text-outline"
                    @click="tabActual = 'comentarios'"
                >
                  Comentarios
                </v-btn>

                <v-btn
                    block
                    variant="outlined"
                    color="primary"
                    size="small"
                    prepend-icon="mdi-receipt-text-outline"
                    class="mb-2"
                    @click="tabActual = 'factura'"
                >
                  Factura proveedor
                </v-btn>

                <v-btn
                    block
                    variant="outlined"
                    color="primary"
                    size="small"
                    class="mb-2"
                    prepend-icon="mdi-link-variant"
                    @click="tabActual = 'proveedor'"
                >
                  Enlace para proveedor
                </v-btn>

                <v-btn block variant="outlined" color="primary" size="small"
                       class="mb-2" prepend-icon="mdi-map-marker-outline"
                       @click="tabActual = 'ubicacion'">Ubicación</v-btn>
                <v-btn block variant="outlined" color="primary" size="small"
                       class="mb-2" prepend-icon="mdi-receipt-text-check-outline"
                       @click="tabActual = 'notas'">Notas de crédito</v-btn>
                <v-btn
                    v-if="puedeNotificarProveedor"
                    block
                    variant="outlined"
                    color="info"
                    size="small"
                    class="mb-2"
                    prepend-icon="mdi-email-check-outline"
                    @click="modalNotificarProveedor = true"
                >
                  Notificar al proveedor
                </v-btn>

                <v-btn
                    block
                    variant="text"
                    color="error"
                    size="small"
                    prepend-icon="mdi-close-circle-outline"
                    @click="tabActual = 'estados'"
                >
                  Estados y rechazo
                </v-btn>
              </v-card>
            </aside>
          </div>
        </template>
      </template>
    </div>

    <!-- CONFIRMACIÓN DE NOTIFICACIÓN AL PROVEEDOR -->
    <v-dialog v-model="modalNotificarProveedor" max-width="480" persistent>
      <v-card rounded="lg">
        <v-card-title class="d-flex align-center ga-2 pa-4">
          <v-icon icon="mdi-email-check-outline" color="info" />
          Notificar al proveedor
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <p class="mb-3">
            ¿Confirmas que la ficha <strong>{{ ficha?.cod }}</strong>
            ya fue notificada al proveedor?
          </p>
          <v-alert type="info" variant="tonal" density="compact" class="mb-3">
            Se guardará la fecha y hora de notificación. Esta acción no envía correos ni mensajes.
          </v-alert>
          <v-alert v-if="errorNotificacion" type="error" variant="tonal" density="compact">
            {{ errorNotificacion }}
          </v-alert>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" :disabled="guardandoNotificacion" @click="modalNotificarProveedor = false">
            Cancelar
          </v-btn>
          <v-btn color="info" variant="flat" prepend-icon="mdi-check"
                 :loading="guardandoNotificacion" @click="confirmarNotificacionProveedor">
            Confirmar notificación
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar
        v-model="snackbar"
        color="success"
        timeout="3000"
    >
      {{ mensaje }}
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUiStore } from '~/store/ui'
import {useAuthStore} from "~/store/auth.store";

import GarantiaArchivos from '@/components/sac/ficha_garantias/GarantiaArchivos.vue'
import GarantiaRecepcion from '@/components/sac/ficha_garantias/GarantiaRecepcion.vue'
import GarantiaComentarios from '@/components/sac/ficha_garantias/GarantiaComentarios.vue'
import GarantiaFacturaProveedor from '@/components/sac/ficha_garantias/GarantiaFacturaProveedor.vue'
import GarantiaEstados from '@/components/sac/ficha_garantias/GarantiaEstados.vue'
import GarantiaUbicacion from '@/components/sac/ficha_garantias/GarantiaUbicacion.vue'
import GarantiaNotasCredito from '@/components/sac/ficha_garantias/GarantiaNotasCredito.vue'
import GarantiaProveedorEnlaces from '@/components/sac/ficha_garantias/GarantiaProveedorEnlaces.vue'

import {
  FichaGarantiaService,
  type FichaGarantiaDetalleType
} from '@/services/sac/ficha_garantia.service'

definePageMeta({
  layout: 'sac'
})

const useUI = useUiStore()
const route = useRoute()
const router = useRouter()
const service = FichaGarantiaService()

const facturaVenta = computed(() => {
  const relacion = ficha.value?.venta?.factura_ventas

  if (Array.isArray(relacion)) {
    return relacion[0] ?? null
  }

  return relacion ?? null
})

const numeroFacturaVenta = computed(() => {
  return facturaVenta.value?.contador ?? null
})

const slug = computed(() => String(route.params.slug || ''))

type FichaDetalle = FichaGarantiaDetalleType & {
  is_rechazado?: boolean | number
  motivo_rechazo?: string | null
  rechazado_por?: string | null
  rechazado_at?: string | null
  factura_proveedor_id?: number | null
  notificado_proveedor?: boolean | number
  notificado_proveedor_at?: string | null
  ubicacion_articulo?: string | null
}

const ficha = ref<FichaDetalle | null>(null)

const loading = ref(false)
const guardando = ref(false)
const error = ref('')
const snackbar = ref(false)
const mensaje = ref('')

const tabActual = ref('seguimiento')
const panelInformacion = ref<string | undefined>(undefined)

const articulo = computed(
    () => ficha.value?.remision_articulo?.articulo || null
)

// El ID procede del proveedor asociado a la marca del artículo.
// Se usa una lectura segura porque la ficha puede no tener proveedor asignado.
const proveedorIdGarantia = computed<number | null>(() => {
  const proveedor = (articulo.value?.marca as any)?.proveedor
  const id = Number(proveedor?.id)
  return Number.isInteger(id) && id > 0 ? id : null
})

const archivos = computed(
    () => ficha.value?.archivos || []
)

const esPendiente = computed(() =>
    ficha.value?.estado === 'Pendiente' &&
    !Boolean(ficha.value?.is_rechazado)
)

const puedeModificar = computed(() =>
    !!ficha.value &&
    ['Recibido', 'Procesando'].includes(ficha.value.estado) &&
    !Boolean(ficha.value.is_rechazado)
)

const modalNotificarProveedor = ref(false)
const guardandoNotificacion = ref(false)
const errorNotificacion = ref('')
const puedeNotificarProveedor = computed(() =>
    puedeModificar.value && !Boolean(ficha.value?.notificado_proveedor)
)

async function confirmarNotificacionProveedor() {
  if (!puedeNotificarProveedor.value || guardandoNotificacion.value) return

  guardandoNotificacion.value = true
  errorNotificacion.value = ''

  try {
    const respuesta = await $api.patch(
        `sac/garantias/${encodeURIComponent(slug.value)}/notificar-proveedor`
    )
    const resultado = respuesta.data

    if (!resultado?.ok) {
      throw new Error(resultado?.message || 'No se pudo registrar la notificación.')
    }

    if (ficha.value) {
      ficha.value = { ...ficha.value, ...resultado.data }
    }

    modalNotificarProveedor.value = false
    mensaje.value = resultado.message || 'Notificación registrada correctamente.'
    snackbar.value = true
    await cargarDetalle()
  } catch (e: any) {
    errorNotificacion.value = obtenerError(e, 'No se pudo registrar la notificación.')
  } finally {
    guardandoNotificacion.value = false
  }
}

const nombreCliente = computed(() => {
  const cliente = ficha.value?.venta?.cliente

  if (!cliente) return 'No disponible'

  return [
    cliente.nombres,
    cliente.apellidos
  ].filter(Boolean).join(' ') || 'No disponible'
})

const colorEstado = computed(() => {
  if (!ficha.value) return 'grey'
  if (ficha.value.is_rechazado) return 'error'

  const colores: Record<string, string> = {
    Pendiente: 'warning',
    Recibido: 'secondary',
    Procesando: 'info',
    Cerrado: 'success'
  }

  return colores[ficha.value.estado] || 'grey'
})

const nombreRechazadoPor = computed(() => {
  const valor = ficha.value?.rechazado_por

  if (valor === 'PROVEEDOR') return 'Proveedor'
  if (valor === 'SURTIDORA_LAINEZ') return 'Surtidora Laínez'

  return valor || 'No especificado'
})

const ubicacionNombre = computed(() => {
  const mapa: Record<string, string> = {
    CASA_CLIENTE: 'En poder del cliente',
    PISO_VENTA: 'Piso de venta',
    TALLER_TECNICO: 'Taller técnico',
    PROVEEDOR: 'Con el proveedor',
    BODEGA: 'Bodega',
    BASURA: 'Basura'
  }

  const valor = ficha.value?.ubicacion_articulo

  return valor
      ? (mapa[valor] || valor)
      : 'Sin ubicación registrada'
})

function fecha(valor?: string | null) {
  if (!valor) return '—'

  const date = new Date(valor)
  if (isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function fechaCorta(valor?: string | null) {
  if (!valor) return '—'

  const date = new Date(valor)
  if (isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function nombreArchivo(archivo: any) {
  return (
      archivo.nombre_original ||
      archivo.nombre ||
      archivo.detalle ||
      `Archivo #${archivo.id}`
  )
}

function urlArchivo(archivo: any) {
  return archivo.url || archivo.file_save || null
}

function obtenerError(e: any, defecto: string) {
  return (
      e?.response?.data?.message ||
      e?.message ||
      defecto
  )
}

async function cargarDetalle() {
  if (!slug.value) return

  loading.value = true
  error.value = ''

  try {
    const resultado = await service.getDetalle(slug.value)

    if (!resultado.ok) {
      throw new Error(
          resultado.message || 'No se pudo cargar la ficha.'
      )
    }

    ficha.value = resultado.data
  } catch (e: any) {
    error.value = obtenerError(
        e,
        'Error al cargar la ficha.'
    )
  } finally {
    loading.value = false
  }
}

async function recibir(comentario: string) {
  if (guardando.value) return

  guardando.value = true
  error.value = ''

  try {
    const resultado = await service.recibirFicha(
        slug.value,
        comentario
    )

    if (!resultado.ok) {
      throw new Error(
          resultado.message || 'No se pudo recibir la ficha.'
      )
    }

    ficha.value = resultado.data
    tabActual.value = 'seguimiento'

    mensaje.value =
        resultado.message || 'Ficha recibida correctamente.'

    snackbar.value = true
  } catch (e: any) {
    error.value = obtenerError(
        e,
        'No se pudo guardar la recepción.'
    )
  } finally {
    guardando.value = false
  }
}

async function alActualizarModulo(texto: string) {
  await cargarDetalle()
  mensaje.value = texto
  snackbar.value = true
}

async function alActualizarEstados() {
  await cargarDetalle()
  mensaje.value = ficha.value?.is_rechazado
      ? 'Garantía rechazada y cerrada.'
      : 'Estado actualizado correctamente.'
  snackbar.value = true
}

function volver() {
  if (!import.meta.client) return

  window.close()

  setTimeout(() => {
    if (!window.closed) {
      router.push('/apps/sac/fichas_garantias')
    }
  }, 150)
}

watch(
    slug,
    () => {
      ficha.value = null
      tabActual.value = 'seguimiento'
      panelInformacion.value = undefined
      cargarDetalle()
    },
    { immediate: true }
)
const { $api } = useNuxtApp()
async function abrirFacturaVenta() {
  console.log(numeroFacturaVenta.value)
  if (!numeroFacturaVenta.value) {
    useUI.notify(
        'La factura no tiene un número de contador válido.',
        'warning'
    )
    return
  }

  try {

    const token =
        await useUI.solicitarTokenDocumento()

    if (!token) {
      return
    }

    const usuario =
        useAuthStore().usuario

    if (!usuario) {
      useUI.notify(
          'No fue posible identificar el usuario actual.',
          'error'
      )
      return
    }

    const baseURL =
        String($api.defaults.baseURL || '')

    const separador =
        baseURL.endsWith('/') ? '' : '/'

    const ruta =
        baseURL +
        separador +
        'documentos/cajas/factura/usuario=' +
        encodeURIComponent(String(usuario)) +
        '/factura=' +
        encodeURIComponent(String(numeroFacturaVenta.value)) +
        '/' +
        encodeURIComponent(String(token))

    window.open(
        ruta,
        '_blank',
        'noopener,noreferrer'
    )

  } catch (error: any) {

    console.error(
        'Error abriendo factura:',
        error
    )

    useUI.notify(
        error?.response?.data?.message ||
        error?.message ||
        'No fue posible abrir la factura.',
        'error'
    )

  } finally {

    // La apertura del documento no requiere estado adicional.
  }
}
</script>

<style scoped>
.garantia-page {
  width: 100%;
  min-height: 100%;
  background: #f5f7fa;
  color: #263341;
}

/* CABECERA */
.workspace-header {
  min-height: 58px;
  padding: 8px 16px;
  background: #fff;
  border-bottom: 1px solid #e3e8ee;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.header-left,
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.header-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #e7f5fb;
  color: #00a4cf;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-text {
  min-width: 0;
}

.header-title {
  font-size: 15px;
  font-weight: 800;
  color: #253242;
}

.header-subtitle {
  font-size: 11px;
  color: #8995a2;
}

/* CONTENIDO */
.workspace-body {
  padding: 12px 16px 24px;
  width: 100%;
  box-sizing: border-box;
}

.loading-state {
  min-height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 14px;
  font-size: 13px;
  color: #728093;
}

/* RESUMEN */
.resumen-strip {
  display: grid;
  grid-template-columns: 110px 125px minmax(140px, 1fr) minmax(140px, 1.2fr) 135px;
  background: #fff;
  border: 1px solid #e2e8ef;
  border-radius: 10px;
  margin-bottom: 12px;
  overflow: hidden;
}

.resumen-item {
  padding: 12px 14px;
  min-width: 0;
  border-right: 1px solid #edf0f4;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.resumen-item:last-child {
  border-right: none;
}

.resumen-label {
  color: #8995a3;
  font-size: 11px;
}

.resumen-value {
  font-size: 12px;
  font-weight: 750;
  color: #253242;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.primary-text {
  color: #009dc5;
}

/* INFORMACIÓN DESPLEGABLE */
.info-panels {
  border: 1px solid #e2e8ef;
  border-radius: 10px;
  overflow: hidden;
}

.info-panel-title {
  min-height: 46px !important;
  font-size: 12px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.info-group {
  min-width: 0;
}

.info-group-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 800;
  margin-bottom: 12px;
}

.info-pair {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px solid #edf1f5;
  font-size: 12px;
}

.info-pair:last-child {
  border-bottom: none;
}

.info-pair > span {
  color: #85919f;
  flex-shrink: 0;
}

.info-pair > strong {
  font-size: 12px;
  color: #344254;
  font-weight: 650;
  text-align: right;
  overflow-wrap: anywhere;
}

/* DISTRIBUCIÓN */
.workspace-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 290px;
  gap: 12px;
  align-items: start;
}

.pendiente-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 290px;
  gap: 12px;
  align-items: start;
}

.operaciones-panel,
.lateral-panel,
.min-width-0 {
  min-width: 0;
}

.tabs-card,
.workspace-card {
  border: 1px solid #e2e8ef;
  background: #fff;
}

.workspace-tabs {
  border-radius: 10px 10px 0 0;
}

.workspace-tabs :deep(.v-tab) {
  font-size: 11px;
  font-weight: 750;
  text-transform: none;
  letter-spacing: 0;
  min-height: 46px;
}

.tab-content {
  padding: 20px;
  min-height: 350px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 18px;
}

.section-heading h3 {
  font-size: 15px;
  font-weight: 800;
  margin: 0;
}

.section-heading p {
  font-size: 12px;
  color: #8b97a5;
  margin: 4px 0 0;
}

/* TARJETAS DE ESTADO */
.status-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.status-tile {
  border: 1px solid #e5edf3;
  background: #f8fbfd;
  border-radius: 10px;
  padding: 14px;
  min-height: 108px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.status-tile-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e7f6fb;
  border-radius: 8px;
}

.status-tile > span {
  font-size: 11px;
  color: #8391a0;
}

.status-tile > strong {
  font-size: 12px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.subsection-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 12px;
}

/* COMENTARIOS INICIALES */
.comentarios-iniciales-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.comentario-inicial {
  min-width: 0;
}

.comentario-label {
  font-size: 11px;
  font-weight: 750;
  color: #687889;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 7px;
}

.comentario-body {
  background: #f1f8fb;
  border: 1px solid #e4f0f6;
  border-radius: 8px;
  padding: 13px;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  min-height: 65px;
}

.detail-note {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #687889;
}

.quick-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

/* MÓDULOS */
.modulo-container {
  max-width: 100%;
}

.modulo-container :deep(.modulo-card) {
  border: 0 !important;
  padding: 0 !important;
  box-shadow: none !important;
}

.readonly-info {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 10px;
  font-size: 13px;
}

.readonly-info > span {
  color: #8a96a3;
}

.rechazo-detalle {
  padding: 5px;
}

/* LATERAL */
.workspace-card {
  padding: 15px;
}

.card-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 800;
  margin-bottom: 14px;
}

.empty-files {
  min-height: 75px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 11px;
  color: #98a4af;
}

.archivo-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 0;
  border-bottom: 1px solid #edf1f5;
}

.archivo-row:last-child {
  border-bottom: none;
}

.archivo-icon {
  width: 29px;
  height: 29px;
  background: #edf7fb;
  color: #00a4c9;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.archivo-name {
  flex: 1;
  min-width: 0;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.serie-text {
  word-break: break-all;
}

/* TABLET */
@media (max-width: 1100px) {
  .workspace-grid,
  .pendiente-grid {
    grid-template-columns: minmax(0, 1fr) 255px;
  }

  .status-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .resumen-strip {
    grid-template-columns: 100px 115px minmax(100px, 1fr) minmax(100px, 1fr);
  }

  .resumen-item:last-child {
    display: none;
  }
}

/* MÓVIL */
@media (max-width: 760px) {
  .workspace-body {
    padding: 8px;
  }

  .workspace-header {
    padding: 8px;
  }

  .workspace-grid,
  .pendiente-grid {
    grid-template-columns: 1fr;
  }

  .resumen-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .resumen-item {
    padding: 10px;
    border-bottom: 1px solid #edf0f4;
  }

  .resumen-item:nth-child(2n) {
    border-right: none;
  }

  .resumen-articulo,
  .resumen-cliente {
    display: flex;
  }

  .info-grid,
  .comentarios-iniciales-grid {
    grid-template-columns: 1fr;
  }

  .tab-content {
    padding: 12px;
  }

  .workspace-card {
    padding: 12px;
  }

  .header-subtitle {
    display: none;
  }
}

@media (max-width: 420px) {
  .status-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .status-tile {
    padding: 10px;
  }

  .header-title {
    font-size: 13px;
  }

  .info-panel-title .text-caption {
    display: none;
  }
}

.factura-link {
  display: inline-flex;
  align-items: center;
  color: #00acc1;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.factura-link:hover {
  color: #00838f;
  text-decoration: underline;
}
</style>

```
