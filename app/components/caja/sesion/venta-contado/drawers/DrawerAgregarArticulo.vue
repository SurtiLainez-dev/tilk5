```

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import type {
  ArticuloDisponible,
  TipoArticuloDisponible,
} from '@app/services/caja/venta-contado/caja-venta-contado-articulos.service'

const props = withDefaults(defineProps<{
  modelValue: boolean
  articulos?: ArticuloDisponible[]
  cargando?: boolean
  error?: string | null
}>(), {
  articulos: () => [],
  cargando: false,
  error: null,
})

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  agregar: [articulo: ArticuloDisponible]
  buscar: [termino: string, tipo: TipoArticuloDisponible]
  recargar: []
}>()

// ==========================================
// ESTADO
// ==========================================

const pestana = ref<TipoArticuloDisponible>('SERIE')
const busqueda = ref('')

const abierto = computed({
  get: () => props.modelValue,
  set: (valor: boolean) => {
    emit('update:modelValue', valor)
  },
})

// ==========================================
// BÚSQUEDA LOCAL
// ==========================================

const normalizarTexto = (
    valor: string | null | undefined,
): string => {
  return (valor ?? '')
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
}

const limiteVisible = ref(50)
const resultadosRef = ref<HTMLElement | null>(null)
const articulosVisibles = computed(() => articulosFiltrados.value.slice(0, limiteVisible.value))
const cargarSiguientes = () => {
  if (limiteVisible.value < articulosFiltrados.value.length) limiteVisible.value += 50
}
const alDesplazar = (event: Event) => {
  const elemento = event.target as HTMLElement
  if (elemento.scrollTop + elemento.clientHeight >= elemento.scrollHeight - 180) {
    cargarSiguientes()
  }
}
watch([busqueda, pestana, () => props.articulos], () => {
  limiteVisible.value = 50
  if (resultadosRef.value) resultadosRef.value.scrollTop = 0
})

const articulosFiltrados = computed(() => {
  const termino = normalizarTexto(busqueda.value)

  return props.articulos.filter((articulo) => {
    if (articulo.tipo !== pestana.value) {
      return false
    }

    if (!termino) {
      return true
    }

    const contenido = normalizarTexto([
      articulo.nombreArticulo,
      articulo.modelo,
      articulo.codSistema,
      articulo.serieSistema,
      articulo.serieFabricante,
    ].filter(Boolean).join(' '))

    return contenido.includes(termino)
  })
})

// ==========================================
// CONTADORES
// ==========================================

const totalSeries = computed(() =>
    props.articulos.filter(
        articulo => articulo.tipo === 'SERIE',
    ).length,
)

const totalInventario = computed(() =>
    props.articulos.filter(
        articulo => articulo.tipo === 'INVENTARIO',
    ).length,
)

// ==========================================
// FORMATO MONEDA
// ==========================================

const formatoMoneda = (valor: number): string => {
  return `L ${Number(valor || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

// ==========================================
// ACCIONES
// ==========================================

const buscar = () => {
  emit(
      'buscar',
      busqueda.value.trim(),
      pestana.value,
  )
}

const agregar = (articulo: ArticuloDisponible) => {
  if (articulo.cantidadDisponible <= 0) {
    return
  }

  if (articulo.precio <= 0) {
    return
  }

  emit('agregar', articulo)
}

const cerrar = () => {
  abierto.value = false
}

const actualizar = () => {
  emit('recargar')
}

// ==========================================
// WATCHERS
// ==========================================

watch(pestana, () => {
  busqueda.value = ''
})

watch(
    () => props.modelValue,
    (valor) => {
      if (valor) {
        busqueda.value = ''
      }
    },
)
</script>

<template>
  <v-dialog
      v-model="abierto"
      location="right"
      transition="dialog-right-transition"
      max-width="620"
      width="100%"
      scrollable
      content-class="drawer-articulos-dialog"
  >
    <v-card
        class="drawer-card"
        rounded="0"
        elevation="12"
    >
      <!-- ================================= -->
      <!-- ENCABEZADO -->
      <!-- ================================= -->

      <div class="drawer-header">
        <div class="d-flex align-center ga-3">
          <v-avatar
              color="info"
              variant="tonal"
              rounded="lg"
              size="46"
          >
            <v-icon
                icon="mdi-cart-plus"
                size="25"
            />
          </v-avatar>

          <div>
            <div class="text-subtitle-1 font-weight-bold">
              Agregar artículos
            </div>

            <div class="text-caption text-medium-emphasis">
              Artículos disponibles en la sucursal
            </div>
          </div>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            @click="cerrar"
        />
      </div>

      <v-divider />

      <!-- ================================= -->
      <!-- CARGA LINEAL -->
      <!-- ================================= -->

      <div
          v-if="cargando"
          class="pa-4"
      >
        <div class="d-flex align-center ga-2 mb-3">
          <v-icon
              icon="mdi-package-variant-closed"
              color="info"
          />

          <div>
            <div class="text-body-2 font-weight-bold">
              Cargando artículos...
            </div>

            <div class="text-caption text-medium-emphasis">
              Consultando inventario y remisiones disponibles
            </div>
          </div>
        </div>

        <v-progress-linear
            indeterminate
            color="info"
            height="5"
            rounded
        />
      </div>

      <!-- ================================= -->
      <!-- PESTAÑAS Y BUSCADOR -->
      <!-- ================================= -->

      <div class="pa-4">
        <v-tabs
            v-model="pestana"
            color="info"
            grow
            density="comfortable"
        >
          <v-tab value="SERIE">
            <v-icon
                start
                icon="mdi-barcode-scan"
            />

            Con serie

            <v-chip
                size="x-small"
                class="ml-2"
            >
              {{ totalSeries }}
            </v-chip>
          </v-tab>

          <v-tab value="INVENTARIO">
            <v-icon
                start
                icon="mdi-package-variant"
            />

            Inventario

            <v-chip
                size="x-small"
                class="ml-2"
            >
              {{ totalInventario }}
            </v-chip>
          </v-tab>
        </v-tabs>

        <v-text-field
            v-model="busqueda"
            class="mt-4"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
            prepend-inner-icon="mdi-magnify"
            placeholder="Buscar nombre, modelo, código o serie"
            :disabled="cargando && !articulos.length"
            @keyup.enter="buscar"
        >
          <template #append-inner>
            <v-btn
                color="info"
                variant="flat"
                size="small"
                :loading="cargando"
                @click="buscar"
            >
              Buscar
            </v-btn>
          </template>
        </v-text-field>

        <!-- CONTADOR Y ACTUALIZAR -->

        <div
            v-if="!cargando"
            class="d-flex align-center justify-space-between mt-3"
        >
          <span class="text-caption text-medium-emphasis">
            {{ articulosFiltrados.length }}
            resultados
          </span>

          <v-btn
              size="small"
              color="info"
              variant="text"
              prepend-icon="mdi-refresh"
              @click="actualizar"
          >
            Actualizar
          </v-btn>
        </div>
      </div>

      <v-divider />

      <!-- ================================= -->
      <!-- RESULTADOS -->
      <!-- ================================= -->

      <div ref="resultadosRef" class="resultados" @scroll.passive="alDesplazar">
        <!-- ERROR -->

        <v-alert
            v-if="error"
            type="warning"
            variant="tonal"
            density="compact"
            class="ma-4"
        >
          {{ error }}
        </v-alert>

        <!-- CARGANDO -->

        <div
            v-if="cargando && !articulosFiltrados.length"
            class="text-center pa-8"
        >
          <v-icon
              icon="mdi-package-variant-closed"
              size="46"
              color="info"
              class="mb-3"
          />

          <div class="text-body-2 text-medium-emphasis">
            Preparando artículos disponibles...
          </div>
        </div>

        <!-- SIN RESULTADOS -->

        <v-alert
            v-else-if="!articulosFiltrados.length"
            class="ma-4"
            variant="tonal"
            type="info"
        >
          {{
            busqueda.trim()
                ? 'No se encontraron artículos con ese criterio.'
                : 'No hay artículos disponibles en esta categoría.'
          }}
        </v-alert>

        <!-- LISTADO -->

        <v-list
            v-else
            class="pa-0"
        >
          <template
              v-for="articulo in articulosVisibles"
              :key="articulo.clave"
          >
            <v-list-item class="articulo-item">
              <div class="articulo-contenido">
                <!-- INFORMACIÓN PRINCIPAL -->

                <div class="articulo-principal">
                  <v-avatar
                      color="grey-lighten-3"
                      rounded="lg"
                      size="48"
                      class="articulo-avatar"
                  >
                    <v-icon
                        icon="mdi-package-variant-closed"
                        color="info"
                    />
                  </v-avatar>

                  <div class="articulo-informacion">
                    <div class="articulo-nombre">
                      {{ articulo.nombreArticulo }}
                    </div>

                    <div class="articulo-modelo">
                      {{ articulo.modelo || 'Sin modelo' }}
                      ·
                      {{ articulo.codSistema || 'Sin código' }}
                    </div>

                    <div
                        v-if="articulo.tipo === 'SERIE'"
                        class="articulo-serie"
                    >
                      <v-icon
                          icon="mdi-barcode-scan"
                          size="15"
                          class="mr-1"
                      />

                      Serie:
                      {{
                        articulo.serieFabricante ||
                        articulo.serieSistema ||
                        'No registrada'
                      }}
                    </div>
                  </div>

                  <v-btn
                      color="info"
                      variant="tonal"
                      size="small"
                      prepend-icon="mdi-plus"
                      class="boton-agregar"
                      :disabled="
                      cargando ||
                      articulo.cantidadDisponible <= 0 ||
                      articulo.precio <= 0
                    "
                      @click="agregar(articulo)"
                  >
                    Agregar
                  </v-btn>
                </div>

                <!-- DISPONIBILIDAD Y PRECIO -->

                <div class="articulo-detalles">
                  <v-chip
                      color="success"
                      variant="tonal"
                      size="default"
                      prepend-icon="mdi-check-circle"
                      class="chip-disponibilidad"
                  >
                    Disponible:
                    {{ articulo.cantidadDisponible }}
                  </v-chip>

                  <div class="precio-contado">
                    <div class="precio-contado-label">
                      Precio de contado
                    </div>

                    <div class="precio-contado-valor">
                      {{ formatoMoneda(articulo.precio) }}
                    </div>
                  </div>
                </div>
              </div>
            </v-list-item>

            <v-divider />
          </template>
        </v-list>
        <div v-if="articulosVisibles.length < articulosFiltrados.length" class="text-center pa-3">
          <v-btn variant="tonal" color="info" @click="cargarSiguientes">
            Mostrar 50 más ({{ articulosVisibles.length }} / {{ articulosFiltrados.length }})
          </v-btn>
        </div>
      </div>

      <!-- ================================= -->
      <!-- PIE -->
      <!-- ================================= -->

      <div class="drawer-footer">
        <v-btn
            variant="outlined"
            block
            @click="cerrar"
        >
          Cerrar
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.drawer-card {
  display: flex;
  flex-direction: column;
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  flex-shrink: 0;
}

.resultados {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

.drawer-footer {
  padding: 16px;
  flex-shrink: 0;
  border-top: 1px solid rgba(128, 128, 128, 0.2);
}

/* ======================================= */
/* ARTÍCULOS */
/* ======================================= */

.articulo-item {
  padding: 16px !important;
}

.articulo-contenido {
  width: 100%;
  min-width: 0;
}

.articulo-principal {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
}

.articulo-avatar {
  flex-shrink: 0;
}

.articulo-informacion {
  flex: 1;
  min-width: 0;
}

.articulo-nombre {
  font-size: 15px;
  font-weight: 800;
  color: #263746;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.articulo-modelo {
  font-size: 13px;
  color: #75818d;
  margin-top: 4px;
  overflow-wrap: anywhere;
}

.articulo-serie {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  font-size: 12px;
  color: #607080;
  margin-top: 6px;
  overflow-wrap: anywhere;
}

.boton-agregar {
  flex-shrink: 0;
  margin-left: auto;
}

/* ======================================= */
/* DISPONIBILIDAD Y PRECIO */
/* ======================================= */

.articulo-detalles {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 14px;
  padding-left: 60px;
}

.chip-disponibilidad {
  font-weight: 800 !important;
  font-size: 13px !important;
  letter-spacing: 0.1px;
}

.precio-contado {
  display: flex;
  flex-direction: column;
  gap: 3px;
  text-align: right;
}

.precio-contado-label {
  font-size: 12px;
  color: #75818d;
  font-weight: 500;
}

.precio-contado-valor {
  font-size: 21px;
  font-weight: 900;
  color: #00a7c7;
  line-height: 1.2;
  white-space: nowrap;
}

/* ======================================= */
/* RESPONSIVE */
/* ======================================= */

@media (max-width: 600px) {
  .drawer-header {
    padding: 12px;
  }

  .articulo-item {
    padding: 12px !important;
  }

  .articulo-principal {
    gap: 9px;
  }

  .articulo-nombre {
    font-size: 14px;
  }

  .articulo-detalles {
    padding-left: 0;
  }

  .precio-contado-valor {
    font-size: 19px;
  }

  .boton-agregar {
    font-size: 11px;
  }
}

@media (max-width: 390px) {
  .articulo-principal {
    flex-wrap: wrap;
  }

  .boton-agregar {
    margin-left: 0;
  }
}
</style>

<style>
.drawer-articulos-dialog {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: auto !important;
  width: min(620px, 100vw) !important;
  max-width: 100vw !important;
  max-height: 100dvh !important;
  margin: 0 !important;
}
</style>

```
