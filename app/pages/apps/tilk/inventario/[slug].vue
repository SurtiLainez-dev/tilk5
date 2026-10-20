
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTabsStore } from '~/store/tabs.store'
import { useInventarioDetalle } from '~/composables/useInventarioDetalle'
import { formatoLempiras } from '@apptypes/response/inventario/inventario-vendedor'

import InventarioGaleria from '~/components/tilk/inventario/InventarioGaleria.vue'
import InventarioStock from '~/components/tilk/inventario/InventarioStock.vue'
import InventarioPlanes from '~/components/tilk/inventario/InventarioPlanes.vue'
import InventarioCatalogoDisenos from '~/components/tilk/inventario/InventarioCatalogoDisenos.vue'
import InventarioEtiquetaModal from '~/components/tilk/inventario/InventarioEtiquetaModal.vue'

import type {
  DatosDisenoNatural
} from '~/composables/inventario/disenos/useDisenoNatural'

const route = useRoute()
const tabsStore = useTabsStore()

// DATOS DEL ARTÍCULO
const {
  detalle,
  cargando,
  error,
  cargarDetalle
} = useInventarioDetalle()

const slug = computed(() => String(route.params.slug || ''))

// MODALES INDEPENDIENTES
const dialogCatalogoDisenos = ref(false)
const dialogEtiqueta = ref(false)

// DATOS DEL CATÁLOGO DE DISEÑOS
const datosDiseno = computed<DatosDisenoNatural | null>(() => {
  const d = detalle.value

  if (!d?.articulo) return null

  return {
    articulo: {
      slug: slug.value,
      nombre_articulo: d.articulo.nombre_articulo,
      codigo_sistema: d.articulo.codigo_sistema,
      modelo: d.articulo.modelo,
      marca: d.articulo.marca
    },
    fotos: (d.fotos || []) as DatosDisenoNatural['fotos'],
    precio: d.precio,
    planes: {
      todos: (d.planes?.todos || []) as DatosDisenoNatural['planes']['todos']
    }
  }
})

// ACTUALIZAR DETALLE
function actualizar() {
  if (!slug.value) return

  cargarDetalle(slug.value)
}

// ABRIR ETIQUETA
function abrirEtiqueta() {
  if (!detalle.value?.articulo || !slug.value) return

  dialogEtiqueta.value = true
}

// ABRIR CATÁLOGO DE DISEÑOS
function abrirCatalogoDisenos() {
  if (!datosDiseno.value) return

  dialogCatalogoDisenos.value = true
}

// CERRAR PESTAÑA DE TILK
function cerrarVista() {
  const tabId = tabsStore.activeId

  if (tabId) {
    tabsStore.closeTab(tabId)
  }
}

// CARGAR Y RECARGAR AL CAMBIAR ARTÍCULO
watch(slug, () => {
  dialogEtiqueta.value = false
  dialogCatalogoDisenos.value = false
  actualizar()
})

onMounted(actualizar)
</script>

<template>
  <v-container fluid class="detalle-page pa-3 pa-md-4">

    <!-- ENCABEZADO -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
      <div class="d-flex align-center ga-3">
        <v-avatar
            color="primary"
            variant="tonal"
            rounded="lg"
            size="42"
        >
          <v-icon
              icon="mdi-package-variant-closed"
              size="23"
          />
        </v-avatar>

        <div>
          <div class="text-subtitle-1 font-weight-bold">
            Detalle del artículo
          </div>

          <div class="text-caption text-medium-emphasis">
            Consulta de inventario
          </div>
        </div>
      </div>

      <div class="d-flex align-center ga-2">
        <v-btn
            icon="mdi-refresh"
            color="primary"
            variant="tonal"
            size="small"
            :loading="cargando"
            title="Actualizar información"
            @click="actualizar"
        />

        <v-btn
            icon="mdi-close"
            color="error"
            variant="tonal"
            size="small"
            title="Cerrar pestaña"
            @click="cerrarVista"
        />
      </div>
    </div>

    <!-- ACCIONES RÁPIDAS -->
    <v-card
        variant="outlined"
        rounded="lg"
        class="mb-4 acciones-card"
    >
      <v-card-text class="pa-2">
        <div class="d-flex align-center flex-wrap ga-2">

          <div
              class="d-flex align-center ga-2 px-2 text-caption font-weight-bold text-medium-emphasis"
          >
            <v-icon
                icon="mdi-lightning-bolt-outline"
                size="17"
            />
            ACCIONES
          </div>

          <v-divider vertical class="mx-1" />

          <v-btn
              prepend-icon="mdi-whatsapp"
              color="success"
              variant="tonal"
              size="small"
              disabled
          >
            Enviar por WhatsApp
          </v-btn>

          <v-btn
              prepend-icon="mdi-email-outline"
              color="primary"
              variant="tonal"
              size="small"
              disabled
          >
            Enviar por correo
          </v-btn>

          <!-- ETIQUETA DE COMPRA -->
          <v-btn
              prepend-icon="mdi-tag-outline"
              color="secondary"
              variant="tonal"
              size="small"
              :disabled="!detalle?.articulo || cargando"
              @click="abrirEtiqueta"
          >
            Etiqueta de compra
          </v-btn>

          <!-- CATÁLOGO DE DISEÑOS -->
          <v-btn
              prepend-icon="mdi-palette-outline"
              color="deep-orange"
              variant="tonal"
              size="small"
              :disabled="!datosDiseno || cargando"
              @click="abrirCatalogoDisenos"
          >
            Catálogo de diseños
          </v-btn>

          <v-spacer />

          <v-chip
              size="x-small"
              color="warning"
              variant="tonal"
              prepend-icon="mdi-clock-outline"
          >
            Próximamente
          </v-chip>
        </div>
      </v-card-text>
    </v-card>

    <!-- CARGANDO -->
    <v-progress-linear
        v-if="cargando"
        indeterminate
        color="primary"
        rounded
        class="mb-3"
    />

    <!-- ERROR DE CARGA -->
    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="compact"
        class="mb-3"
    >
      <div class="d-flex align-center justify-space-between flex-wrap ga-2">
        <span>{{ error }}</span>

        <v-btn
            variant="text"
            size="small"
            color="error"
            @click="actualizar"
        >
          Reintentar
        </v-btn>
      </div>
    </v-alert>

    <!-- DETALLE DEL ARTÍCULO -->
    <template v-if="detalle?.articulo">

      <!-- INFORMACIÓN PRINCIPAL -->
      <div class="mb-4">
        <div class="text-caption text-medium-emphasis">
          {{ detalle.articulo.marca?.nombre || 'Sin marca' }}

          <span v-if="detalle.articulo.modelo">
            / {{ detalle.articulo.modelo }}
          </span>
        </div>

        <h2 class="text-h5 font-weight-bold mt-1">
          {{ detalle.articulo.nombre_articulo }}
        </h2>

        <div class="text-caption text-medium-emphasis mt-1">
          Código: {{ detalle.articulo.codigo_sistema }}
        </div>
      </div>

      <v-row>
        <!-- COLUMNA IZQUIERDA -->
        <v-col cols="12" lg="5">

          <!-- GALERÍA ORIGINAL -->
          <InventarioGaleria
              :fotos="detalle.fotos || []"
          />

          <!-- INFORMACIÓN DEL ARTÍCULO -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="mt-3"
          >
            <v-card-title class="text-subtitle-1 d-flex align-center ga-2">
              <v-icon
                  icon="mdi-information-outline"
                  color="primary"
                  size="21"
              />
              Información del artículo
            </v-card-title>

            <v-card-text>
              <v-table density="compact">
                <tbody>
                <tr>
                  <td>Marca</td>
                  <td class="text-end">
                    {{ detalle.articulo.marca?.nombre || '—' }}
                  </td>
                </tr>

                <tr>
                  <td>Modelo</td>
                  <td class="text-end">
                    {{ detalle.articulo.modelo || '—' }}
                  </td>
                </tr>

                <tr>
                  <td>Código</td>
                  <td class="text-end">
                    {{ detalle.articulo.codigo_sistema }}
                  </td>
                </tr>

                <tr>
                  <td>Código de barras</td>
                  <td class="text-end">
                    {{ detalle.articulo.codigo_barras || '—' }}
                  </td>
                </tr>

                <tr>
                  <td>Referencia</td>
                  <td class="text-end">
                    {{ detalle.articulo.referencia_fabricante || '—' }}
                  </td>
                </tr>

                <tr>
                  <td>Categoría</td>
                  <td class="text-end">
                    {{ detalle.articulo.sub_familia?.nombre || '—' }}
                  </td>
                </tr>
                </tbody>
              </v-table>

              <p
                  v-if="detalle.articulo.descripcion_corta"
                  class="text-body-2 text-medium-emphasis mt-3"
              >
                {{ detalle.articulo.descripcion_corta }}
              </p>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- COLUMNA DERECHA -->
        <v-col cols="12" lg="7">

          <!-- PRECIO REGULAR -->
          <v-card
              variant="tonal"
              color="primary"
              rounded="lg"
              class="mb-3"
          >
            <v-card-text class="pa-4">
              <div class="text-caption">
                Precio regular de contado
              </div>

              <div class="text-h4 font-weight-bold mt-1">
                {{ formatoLempiras(detalle.precio?.precio_contado) }}
              </div>

              <div class="d-flex align-center ga-2 mt-2">
                <v-icon
                    :icon="
                    detalle.stock?.disponible
                      ? 'mdi-check-circle'
                      : 'mdi-alert-circle-outline'
                  "
                    size="small"
                />

                <span class="text-body-2">
                  {{ detalle.stock?.total ?? 0 }} unidades en la empresa
                </span>
              </div>
            </v-card-text>
          </v-card>

          <div class="d-flex flex-column ga-3">

            <!-- EXISTENCIAS -->
            <InventarioStock
                :total="detalle.stock.total"
                :sucursales="detalle.stock.sucursales"
            />

            <!-- PLANES Y PROMOCIONES -->
            <v-card
                variant="outlined"
                rounded="lg"
            >
              <v-card-title
                  class="text-subtitle-1 d-flex align-center ga-2"
              >
                <v-icon
                    icon="mdi-credit-card-outline"
                    color="primary"
                    size="21"
                />

                Planes y promociones

                <v-chip
                    size="x-small"
                    color="primary"
                    variant="tonal"
                >
                  {{ detalle.planes?.todos?.length ?? 0 }}
                </v-chip>
              </v-card-title>

              <v-card-text>
                <InventarioPlanes
                    :planes="detalle.planes?.todos || []"
                    :precio-contado="detalle.precio?.precio_contado"
                />
              </v-card-text>
            </v-card>
          </div>
        </v-col>
      </v-row>
    </template>

    <!-- MODAL: CATÁLOGO DE DISEÑOS -->
    <InventarioCatalogoDisenos
        v-model="dialogCatalogoDisenos"
        :datos="datosDiseno"
    />

    <!-- MODAL: ELEGIR TAMAÑO DE ETIQUETA -->
    <InventarioEtiquetaModal
        v-model="dialogEtiqueta"
        :slug="slug"
    />

  </v-container>
</template>

<style scoped>
.detalle-page {
  max-width: 1600px;
  margin: 0 auto;
}

.acciones-card {
  background: rgb(var(--v-theme-surface));
}

.acciones-card .v-btn {
  text-transform: none;
  font-weight: 500;
  letter-spacing: 0;
}

@media (max-width: 600px) {
  .detalle-page {
    padding: 12px !important;
  }

  .acciones-card .v-divider {
    display: none;
  }

  .acciones-card .v-btn {
    font-size: 11px;
  }
}
</style>
