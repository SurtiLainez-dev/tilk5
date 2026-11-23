<script setup lang="ts">

import {
  computed,
  watch,
} from 'vue'

import {
  useDisplay,
} from 'vuetify'

import {
  useBuscarCuenta,
} from '@app/composables/ventas/useBuscarCuenta'

import type {
  VentaCuentaActiva,
} from '@apptypes/response/ventas/ventas.types'

// ==========================================
// PROPS
// ==========================================

const props = defineProps<{

  modelValue: boolean

  clienteSlug: string | null

  nombreCliente?: string

  ventaSlug?: string | null

}>()

// ==========================================
// EVENTOS
// ==========================================

const emit = defineEmits<{

  'update:modelValue': [valor: boolean]

  seleccionar: [cuenta: VentaCuentaActiva]

  cerrar: []

}>()

// ==========================================
// RESPONSIVE
// ==========================================

const { width } = useDisplay()

const pantallaCompleta = computed(
    () => width.value < 600,
)

const anchoDrawer = computed(() => {

  if (width.value < 600) {

    return '100%'

  }

  if (width.value < 1280) {

    return '75vw'

  }

  return '50vw'

})

// ==========================================
// COMPOSABLE
// ==========================================

const {

  resumen,

  cargando,

  error,

  terminoBusqueda,

  filtroEstado,

  cuentasFiltradas,

  totalCuentas,

  totalFiltradas,

  dinero,

  formatearFecha,

  cargarCuentas,

  recargar,

  limpiarFiltros,

  limpiar,

} = useBuscarCuenta()

// ==========================================
// CONTROL DEL DRAWER
// ==========================================

const abierto = computed({

  get: () => props.modelValue,

  set: (valor: boolean) => {

    emit('update:modelValue', valor)

    if (!valor) {

      emit('cerrar')

    }

  },

})

function cerrar(): void {

  abierto.value = false

}

// ==========================================
// ABRIR Y CARGAR CUENTAS
// ==========================================

watch(

    () => [
      props.modelValue,
      props.clienteSlug,
    ] as const,

    ([visible, slug]) => {

      limpiar()

      if (!visible || !slug) {

        return

      }

      void cargarCuentas(slug)

    },

    {
      immediate: true,
    },

)

// ==========================================
// SELECCIONAR CUENTA
// ==========================================

function seleccionarCuenta(
    cuenta: VentaCuentaActiva,
): void {

  if (!cuenta.slug || cargando.value) {

    return

  }

  emit('seleccionar', { ...cuenta })

  cerrar()

}

</script>

<template>

  <v-dialog
      v-model="abierto"
      :width="anchoDrawer"
      :fullscreen="pantallaCompleta"
      max-width="100%"
      content-class="dbcu-overlay"
      transition="slide-x-reverse-transition"
      scrollable
  >

    <v-card
        class="dbcu-panel"
        rounded="0"
    >

      <!-- ENCABEZADO -->

      <header class="dbcu-header">

        <div class="dbcu-heading">

          <div class="dbcu-header-icon">

            <v-icon
                icon="mdi-wallet-outline"
                size="26"
            />

          </div>

          <div class="dbcu-heading-text">

            <h2>Cuentas activas</h2>

            <p>
              {{ nombreCliente || 'Consultar cuentas del cliente' }}
            </p>

          </div>

        </div>

        <div class="dbcu-header-actions">

          <v-btn
              icon="mdi-refresh"
              variant="text"
              :loading="cargando"
              :disabled="!clienteSlug"
              title="Recargar cuentas"
              @click="recargar"
          />

          <v-btn
              icon="mdi-close"
              variant="text"
              title="Cerrar"
              @click="cerrar"
          />

        </div>

      </header>

      <!-- RESUMEN -->

      <section class="dbcu-resumen">

        <div class="dbcu-resumen-item">

          <span>Cuentas activas</span>

          <strong>
            {{ totalCuentas }}
          </strong>

        </div>

        <div class="dbcu-resumen-item">

          <span>Al día</span>

          <strong class="text-success">
            {{ resumen?.cuentas_al_dia ?? 0 }}
          </strong>

        </div>

        <div class="dbcu-resumen-item">

          <span>En mora</span>

          <strong class="text-error">
            {{ resumen?.cuentas_en_mora ?? 0 }}
          </strong>

        </div>

        <div class="dbcu-resumen-item dbcu-resumen-saldo">

          <span>Saldo total</span>

          <strong class="text-primary">
            {{ dinero(resumen?.saldo_actual) }}
          </strong>

        </div>

      </section>

      <!-- FILTROS -->

      <section class="dbcu-filtros">

        <v-text-field
            :model-value="terminoBusqueda"
            @update:model-value="
                        terminoBusqueda = $event ?? ''
                    "
            placeholder="Código, sucursal, vendedor..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
        />

        <div class="dbcu-filtro-estados">

          <v-btn-toggle
              v-model="filtroEstado"
              mandatory
              divided
              density="compact"
              color="primary"
              variant="outlined"
          >

            <v-btn value="TODAS">
              Todas
            </v-btn>

            <v-btn value="AL_DIA">
              Al día
            </v-btn>

            <v-btn value="EN_MORA">
              En mora
            </v-btn>

          </v-btn-toggle>

          <v-btn
              icon="mdi-filter-remove-outline"
              variant="text"
              size="small"
              title="Limpiar filtros"
              @click="limpiarFiltros"
          />

        </div>

        <div class="dbcu-resultados">

          {{ totalFiltradas }} de
          {{ totalCuentas }} cuentas

        </div>

      </section>

      <!-- CONTENIDO -->

      <main class="dbcu-body">

        <!-- SIN CLIENTE -->

        <v-alert
            v-if="!clienteSlug"
            type="warning"
            variant="tonal"
        >
          Debes seleccionar un cliente primero.
        </v-alert>

        <!-- CARGANDO -->

        <template v-else-if="cargando">

          <v-skeleton-loader
              v-for="n in 3"
              :key="n"
              type="heading, paragraph, actions"
              class="dbcu-skeleton"
          />

        </template>

        <!-- ERROR -->

        <v-alert
            v-else-if="error"
            type="error"
            variant="tonal"
        >

          {{ error }}

          <div class="mt-3">

            <v-btn
                variant="outlined"
                size="small"
                prepend-icon="mdi-refresh"
                @click="recargar"
            >
              Reintentar
            </v-btn>

          </div>

        </v-alert>

        <!-- SIN RESULTADOS -->

        <div
            v-else-if="!cuentasFiltradas.length"
            class="dbcu-vacio"
        >

          <v-icon
              icon="mdi-wallet-outline"
              size="54"
              color="medium-emphasis"
          />

          <h3>
            {{
              totalCuentas
                  ? 'Sin coincidencias'
                  : 'Sin cuentas activas'
            }}
          </h3>

          <p>
            {{
              totalCuentas
                  ? 'Prueba utilizando otros filtros.'
                  : 'El cliente no tiene cuentas activas.'
            }}
          </p>

          <v-btn
              v-if="totalCuentas"
              variant="text"
              color="primary"
              @click="limpiarFiltros"
          >
            Limpiar filtros
          </v-btn>

        </div>

        <!-- LISTADO DE CUENTAS -->

        <article
            v-for="(cuenta, index) in cuentasFiltradas"
            v-else
            :key="cuenta.slug || `${cuenta.cod}-${index}`"
            class="dbcu-cuenta"
            :class="{
                        'dbcu-cuenta-seleccionada':
                            !!cuenta.slug &&
                            cuenta.slug === ventaSlug,
                    }"
        >

          <!-- ENCABEZADO DE LA CUENTA -->

          <div class="dbcu-cuenta-header">

            <div class="dbcu-cuenta-identificacion">

              <div class="dbcu-cuenta-icon">

                <v-icon
                    icon="mdi-file-document-outline"
                    size="24"
                />

              </div>

              <div>

                <h3>{{ cuenta.cod }}</h3>

                <span>
                                    {{ cuenta.tipo_venta_nombre }}
                                    ·
                                    {{ formatearFecha(cuenta.fecha) }}
                                </span>

              </div>

            </div>

            <v-chip
                :color="
                                cuenta.estado === 2
                                    ? 'error'
                                    : cuenta.estado === 1
                                        ? 'success'
                                        : 'grey'
                            "
                size="small"
                variant="tonal"
            >

              {{ cuenta.estado_nombre }}

            </v-chip>

          </div>

          <!-- SALDOS -->

          <div class="dbcu-saldos">

            <div class="dbcu-saldo-principal">

              <span>Saldo actual</span>

              <strong>
                {{ dinero(cuenta.saldo_actual) }}
              </strong>

            </div>

            <div class="dbcu-saldo-detalle">

              <span>Saldo capital</span>

              <strong>
                {{ dinero(cuenta.saldo_actual_cap) }}
              </strong>

            </div>

            <div class="dbcu-saldo-detalle">

              <span>Mora</span>

              <strong
                  :class="{
                                    'text-error':
                                        cuenta.mora > 0
                                }"
              >

                {{ dinero(cuenta.mora) }}

              </strong>

            </div>

            <div class="dbcu-saldo-detalle">

              <span>Pagando</span>

              <strong>
                {{ dinero(cuenta.pagando) }}
              </strong>

            </div>

          </div>

          <!-- INFORMACIÓN ADICIONAL -->

          <div class="dbcu-informacion">

            <div class="dbcu-info-item">

              <v-icon
                  icon="mdi-store-outline"
                  size="19"
              />

              <div>

                <span>Sucursal</span>

                <strong>
                  {{
                    cuenta.sucursal?.nombre ||
                    'Sin asignar'
                  }}
                </strong>

              </div>

            </div>

            <div class="dbcu-info-item">

              <v-icon
                  icon="mdi-account-tie-outline"
                  size="19"
              />

              <div>

                <span>Colaborador</span>

                <strong>
                  {{
                    cuenta.colaborador?.nombre_completo ||
                    'Sin asignar'
                  }}
                </strong>

              </div>

            </div>

            <div class="dbcu-info-item">

              <v-icon
                  icon="mdi-layers-outline"
                  size="19"
              />

              <div>

                <span>Segmento</span>

                <strong>
                  {{ cuenta.segmento?.nombre || 'Sin asignar' }}
                </strong>

              </div>

            </div>

            <div class="dbcu-info-item">

              <v-icon
                  icon="mdi-folder-outline"
                  size="19"
              />

              <div>

                <span>Portafolio</span>

                <strong>
                  {{ cuenta.portafolio?.nombre || 'Sin asignar' }}
                </strong>

              </div>

            </div>

          </div>

          <!-- PIE DE LA CUENTA -->

          <footer class="dbcu-cuenta-footer">

            <div class="dbcu-dias-mora">

              <v-icon
                  icon="mdi-calendar-clock-outline"
                  size="17"
              />

              <span
                  :class="{
                                    'text-error':
                                        cuenta.dias_mora > 0
                                }"
              >

                                {{ cuenta.dias_mora }} días en mora

                            </span>

            </div>

            <v-btn
                color="primary"
                :variant="
                                cuenta.slug &&
                                cuenta.slug === ventaSlug
                                    ? 'tonal'
                                    : 'flat'
                            "
                :disabled="!cuenta.slug"
                size="small"
                append-icon="mdi-chevron-right"
                @click="seleccionarCuenta(cuenta)"
            >

              {{
                !cuenta.slug
                    ? 'Sin identificador'
                    : cuenta.slug === ventaSlug
                        ? 'Seleccionada'
                        : 'Seleccionar cuenta'
              }}

            </v-btn>

          </footer>

        </article>

      </main>

      <!-- PIE DEL DRAWER -->

      <footer class="dbcu-footer">

                <span>
                    Selecciona una cuenta para continuar.
                </span>

        <v-btn
            variant="outlined"
            @click="cerrar"
        >
          Cancelar
        </v-btn>

      </footer>

    </v-card>

  </v-dialog>

</template>

<style src="@app/assets/css/ventas/drawer-buscar-cuenta.css"></style>
